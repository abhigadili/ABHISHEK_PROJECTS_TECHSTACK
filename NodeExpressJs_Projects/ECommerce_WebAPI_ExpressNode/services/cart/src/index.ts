import cron from 'node-cron';
import { z } from 'zod';
import type { Logger } from 'pino';
import { Evt, GrpcPorts, Topics } from '@ecomjs/contracts';
import { ApiRouter, Db, Migration, ServiceClient, handleOnce, inventoryGrpcClient, notFound, outboxMigration, redis, requireUser, round2, runService, startKafkaConsumer, toKafka } from '@ecomjs/common';

const migrations: Migration[] = [outboxMigration, {
  id: '001_cart_schema',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_carts (user_id CHAR(36) PRIMARY KEY, user_email VARCHAR(190) NULL, items JSON NOT NULL, coupon_code VARCHAR(40) NULL, discount DECIMAL(12,2) NOT NULL DEFAULT 0,
      updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), reminded_at DATETIME(3) NULL, INDEX ix_cart_updated (updated_at)) ENGINE=InnoDB`);
  },
}];

interface Line { productId: string; sku: string; name: string; unitPrice: number; quantity: number; lineTotal: number }
interface Cart { userId: string; items: Line[]; couponCode: string | null; discount: number }
const TTL = 30 * 86400;
const view = (c: Cart, updatedAt = new Date().toISOString(), extra: Record<string, { available: number; isLow: boolean }> = {}) => {
  const subtotal = round2(c.items.reduce((s, i) => s + i.lineTotal, 0)); const discount = c.couponCode ? Math.min(c.discount, subtotal) : 0;
  return { userId: c.userId, items: c.items.map((i) => ({ ...i, ...(extra[i.productId] ? { available: extra[i.productId].available, lowStock: extra[i.productId].isLow } : {}) })), couponCode: c.couponCode, subtotal, discount, total: round2(subtotal - discount), itemCount: c.items.reduce((s, i) => s + i.quantity, 0), updatedAt };
};

function routers(db: Db, log: Logger) {
  const r = new ApiRouter('Cart'); const catalog = new ServiceClient('catalog', log, { clientId: 'svc-cart' });
  const grpc = inventoryGrpcClient(`127.0.0.1:${GrpcPorts.inventory}`);
  const key = (u: string) => `cart:${u}`;
  /** Redis is the primary store (fast, TTL); MySQL keeps a durable snapshot written on every change and used when the cache is cold. */
  const load = async (userId: string): Promise<Cart> => {
    try { const hit = await redis().get(key(userId)); if (hit) return JSON.parse(hit); } catch { /* fall through to MySQL */ }
    const row: any = await db('ecomjs_carts').where({ user_id: userId }).first();
    const cart: Cart = row ? { userId, items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items, couponCode: row.coupon_code, discount: Number(row.discount) } : { userId, items: [], couponCode: null, discount: 0 };
    try { await redis().set(key(userId), JSON.stringify(cart), 'EX', TTL); } catch { /* ignore */ }
    return cart;
  };
  const save = async (cart: Cart, email?: string) => {
    await redis().set(key(cart.userId), JSON.stringify(cart), 'EX', TTL).catch(() => undefined);
    await db.raw('INSERT INTO ecomjs_carts (user_id, user_email, items, coupon_code, discount, reminded_at) VALUES (?,?,?,?,?,NULL) ON DUPLICATE KEY UPDATE items = VALUES(items), coupon_code = VALUES(coupon_code), discount = VALUES(discount), user_email = COALESCE(VALUES(user_email), user_email), reminded_at = NULL, updated_at = CURRENT_TIMESTAMP(3)',
      [cart.userId, email ?? null, JSON.stringify(cart.items), cart.couponCode, cart.discount]);
  };
  /** Re-price the coupon after every change; drop it if it no longer applies. */
  const reprice = async (cart: Cart, token: string) => {
    for (const i of cart.items) i.lineTotal = round2(i.unitPrice * i.quantity);
    if (!cart.couponCode) { cart.discount = 0; return; }
    const subtotal = round2(cart.items.reduce((s, i) => s + i.lineTotal, 0));
    const res = await catalog.request('POST', '/api/v1/coupons/validate', { token, body: { code: cart.couponCode, subtotal, lines: cart.items.map((i) => ({ productId: i.productId, unitPrice: i.unitPrice, quantity: i.quantity })) } });
    if (res.status === 200) cart.discount = res.body.discount; else { cart.couponCode = null; cart.discount = 0; }
  };
  const annotate = async (cart: Cart) => {
    if (!cart.items.length) return {};
    try { const lv = await grpc.checkAvailability(cart.items.map((i) => i.productId)); return Object.fromEntries(lv.map((l) => [l.product_id, { available: l.available, isLow: l.is_low }])); }
    catch (e) { log.warn({ err: (e as Error).message }, 'inventory gRPC lookup failed; cart returned without stock hints'); return {}; }
  };
  const respond = async (c: Cart) => view(c, new Date().toISOString(), await annotate(c));

  r.get('/cart', { auth: 'user', summary: 'My cart (Redis, annotated with live stock through gRPC)' }, async (req) => respond(await load(requireUser(req).id)));
  r.delete('/cart', { auth: 'user', summary: 'Empty the cart' }, async (req, res) => { const u = requireUser(req); await redis().del(key(u.id)); await db('ecomjs_carts').where({ user_id: u.id }).delete(); res.status(204).end(); });
  r.post('/cart/items', { auth: 'user', summary: 'Add an item', body: z.object({ productId: z.string().uuid(), quantity: z.number().int().min(1).max(99) }) }, async (req) => {
    const u = requireUser(req); const cart = await load(u.id);
    const p = await catalog.ok<any>('GET', `/api/v1/products/${req.body.productId}`);
    if (!p.isActive) throw notFound('Product is not available.');
    const ex = cart.items.find((i) => i.productId === p.id);
    if (ex) { ex.quantity = Math.min(99, ex.quantity + req.body.quantity); ex.unitPrice = p.price; } else cart.items.push({ productId: p.id, sku: p.sku, name: p.name, unitPrice: p.price, quantity: req.body.quantity, lineTotal: 0 });
    await reprice(cart, u.token); await save(cart, u.email); return respond(cart);
  });
  r.put('/cart/items/:productId', { auth: 'user', summary: 'Set the quantity (0 removes)', body: z.object({ quantity: z.number().int().min(0).max(99) }) }, async (req) => {
    const u = requireUser(req); const cart = await load(u.id); const ex = cart.items.find((i) => i.productId === req.params.productId); if (!ex) throw notFound('Item is not in the cart.');
    if (req.body.quantity === 0) cart.items = cart.items.filter((i) => i !== ex); else ex.quantity = req.body.quantity;
    await reprice(cart, u.token); await save(cart, u.email); return respond(cart);
  });
  r.delete('/cart/items/:productId', { auth: 'user', summary: 'Remove an item' }, async (req) => {
    const u = requireUser(req); const cart = await load(u.id); cart.items = cart.items.filter((i) => i.productId !== req.params.productId);
    await reprice(cart, u.token); await save(cart, u.email); return respond(cart);
  });
  r.post('/cart/coupon', { auth: 'user', summary: 'Apply a coupon (validated by the Catalog service)', body: z.object({ code: z.string().trim().min(1).max(40) }) }, async (req) => {
    const u = requireUser(req); const cart = await load(u.id); const subtotal = round2(cart.items.reduce((s, i) => s + i.lineTotal, 0));
    const v = await catalog.ok<any>('POST', '/api/v1/coupons/validate', { token: u.token, body: { code: req.body.code, subtotal, lines: cart.items.map((i) => ({ productId: i.productId, unitPrice: i.unitPrice, quantity: i.quantity })) } });
    cart.couponCode = v.code; cart.discount = v.discount; await save(cart, u.email); return respond(cart);
  });
  r.delete('/cart/coupon', { auth: 'user', summary: 'Remove the coupon' }, async (req) => { const u = requireUser(req); const cart = await load(u.id); cart.couponCode = null; cart.discount = 0; await save(cart, u.email); return respond(cart); });
  return [r];
}

runService({
  name: 'cart', migrations, routers: (c) => routers(c.db, c.log),
  setup: async (c) => {
    // OrderPlaced (Kafka) -> empty the cart
    const consumer = await startKafkaConsumer({
      source: 'cart', groupId: 'cart-service', topics: [Topics.Order], log: c.log,
      handler: async (env) => {
        if (env.type !== Evt.OrderPlaced) return;
        await handleOnce(c.db, c.log, env.id, 'cart.order-placed', async (trx) => { await trx('ecomjs_carts').where({ user_id: env.payload.userId }).delete(); await redis().del(`cart:${env.payload.userId}`); });
      },
    });
    // Scheduled job: abandoned-cart reminders (once per idle cart)
    const idleMin = Number(process.env.CART_ABANDON_MINUTES || 1440);
    const job = cron.schedule('*/10 * * * *', async () => {
      try {
        const rows: any[] = await c.db('ecomjs_carts').whereNull('reminded_at').whereRaw('JSON_LENGTH(items) > 0').where('updated_at', '<', new Date(Date.now() - idleMin * 60_000)).whereNotNull('user_email').limit(100);
        for (const r of rows) await c.db.transaction(async (trx) => { await toKafka(trx, Topics.Cart, r.user_id, Evt.CartAbandoned, { userId: r.user_id, userEmail: r.user_email, itemCount: JSON.parse(typeof r.items === 'string' ? r.items : JSON.stringify(r.items)).length }); await trx('ecomjs_carts').where({ user_id: r.user_id }).update({ reminded_at: new Date() }); });
        if (rows.length) c.ev.ok('cart', 'abandoned-job', `${rows.length} abandoned cart reminder(s) queued`);
      } catch (e) { c.ev.fail('cart', 'abandoned-job', 'job failed', {}, e); }
    });
    return [async () => { job.stop(); await consumer.disconnect(); }];
  },
});
