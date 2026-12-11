import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { Worker } from 'node:worker_threads';
import { z } from 'zod';
import type { Logger } from 'pino';
import { Cmd, Evt, PAYMENT_METHODS, Queues, ShippingStrategies, Topics, shippingFor } from '@ecomjs/contracts';
import { AppError, ApiRouter, Db, ServiceClient, business, claimOnce, clampPage, conflict, events, forbidden, isStaff, notFound, paged, requireUser, round2, toKafka, toRabbit, uuid } from '@ecomjs/common';
import { COUNTED, SAGA_TIMEOUT_SECONDS, listDto, orderDto, returnDto, startCancellation } from './model';

const num = z.coerce.number();
const address = z.object({ fullName: z.string().trim().min(2).max(120), line1: z.string().trim().min(2).max(200), line2: z.string().max(200).optional().nullable(), city: z.string().trim().min(2).max(80), state: z.string().trim().min(2).max(80), postalCode: z.string().trim().min(3).max(20), country: z.string().max(60).optional(), phone: z.string().max(30).optional().nullable() });
const orderNumber = () => { const d = new Date(); return `ORD-${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`; };
const RETURN_EVENTS: Record<string, { from: string[]; to: string }> = { Approve: { from: ['Requested'], to: 'Approved' }, Reject: { from: ['Requested', 'Approved'], to: 'Rejected' }, MarkReceived: { from: ['Approved'], to: 'RefundPending' } };

export function buildRouters(db: Db, log: Logger) {
  const ev = events(log); const orders = new ApiRouter('Orders'); const returns = new ApiRouter('Returns'); const internal = new ApiRouter('Internal', '/api/v1/internal');
  const cart = new ServiceClient('cart', log, { clientId: 'svc-order' }); const catalog = new ServiceClient('catalog', log, { clientId: 'svc-order' });
  const ownerOrStaff = (req: any, userId: string) => { if (userId !== requireUser(req).id && !isStaff(req.user)) throw forbidden(); };

  internal.get('/orders/verify-purchase', { auth: 'ServiceOnly', internal: true, summary: 'Has this user received this product? (called by the Review service)', query: z.object({ userId: z.string(), productId: z.string() }) }, async (req) => {
    const hit = await db('ecomjs_orders as o').join('ecomjs_order_items as i', 'i.order_id', 'o.id').where({ 'o.user_id': req.q.userId, 'i.product_id': req.q.productId }).whereIn('o.status', ['Delivered', 'PartiallyReturned', 'Returned']).first('o.id');
    return { purchased: !!hit };
  });

  // ------------------------------------------------------------------ orders
  orders.get('/orders/stats', { auth: 'StaffOrService', summary: 'Sales statistics (raw SQL read model)' }, async () => {
    const ph = COUNTED.map(() => '?').join(',');
    const [[t]] = (await db.raw(`SELECT COUNT(*) AS total, SUM(CASE WHEN DATE(created_at) = UTC_DATE() THEN 1 ELSE 0 END) AS today, COALESCE(SUM(CASE WHEN status IN (${ph}) THEN total END),0) AS revenue, SUM(CASE WHEN status IN (${ph}) THEN 1 ELSE 0 END) AS counted FROM ecomjs_orders`, [...COUNTED, ...COUNTED])) as any;
    const [byStatus] = (await db.raw('SELECT status, COUNT(*) AS cnt FROM ecomjs_orders GROUP BY status')) as any;
    const [top] = (await db.raw(`SELECT i.product_id, i.sku, i.name, SUM(i.quantity) AS units, SUM(i.line_total) AS revenue FROM ecomjs_order_items i JOIN ecomjs_orders o ON o.id = i.order_id WHERE o.status IN (${ph}) GROUP BY i.product_id, i.sku, i.name ORDER BY units DESC, revenue DESC LIMIT 5`, COUNTED)) as any;
    const [days] = (await db.raw(`SELECT DATE(created_at) AS day, COUNT(*) AS orders, COALESCE(SUM(total),0) AS revenue FROM ecomjs_orders WHERE status IN (${ph}) AND created_at >= UTC_DATE() - INTERVAL 6 DAY GROUP BY DATE(created_at) ORDER BY day`, COUNTED)) as any;
    const [[pr]] = (await db.raw("SELECT COUNT(*) AS c FROM ecomjs_returns WHERE status = 'Requested'")) as any;
    const revenue = Number(t.revenue); const counted = Number(t.counted ?? 0);
    return { totalOrders: Number(t.total), revenue, averageOrderValue: counted ? round2(revenue / counted) : 0, ordersToday: Number(t.today ?? 0), ordersByStatus: Object.fromEntries(byStatus.map((s: any) => [s.status, Number(s.cnt)])),
      topProducts: top.map((x: any) => ({ productId: x.product_id, sku: x.sku, name: x.name, unitsSold: Number(x.units), revenue: Number(x.revenue) })), pendingReturns: Number(pr.c),
      salesLast7Days: days.map((d: any) => ({ day: `${new Date(d.day).toISOString().slice(0, 10)}T00:00:00`, orders: Number(d.orders), revenue: Number(d.revenue) })) };
  });
  /** Streams the whole orders table as CSV: constant memory however many rows exist (Node streams + knex stream). */
  orders.get('/orders/export', { auth: 'Staff', summary: 'CSV export of all orders (streamed)', internal: false }, async (req, res) => {
    res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
    const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    async function* lines() { yield 'orderNumber,status,userEmail,subtotal,discount,shippingCost,total,paymentMethod,createdAt\n'; for await (const o of db('ecomjs_orders').orderBy('created_at').stream() as AsyncIterable<any>) yield [o.order_number, o.status, o.user_email, o.subtotal, o.discount, o.shipping_cost, o.total, o.payment_method, new Date(o.created_at).toISOString()].map(q).join(',') + '\n'; }
    await pipeline(lines as unknown as () => AsyncIterable<string>, res); return undefined;
  });
  orders.get('/orders/mine', { auth: 'user', summary: 'My orders', query: z.object({ page: num.optional(), pageSize: num.optional(), status: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    return paged(db('ecomjs_orders as o').where('o.user_id', requireUser(req).id).modify((b) => { if (req.q.status) b.where('o.status', req.q.status); }).select('o.*', db.raw('(SELECT COUNT(*) FROM ecomjs_order_items i WHERE i.order_id = o.id) AS item_count')).orderBy('o.created_at', 'desc'), page, pageSize, listDto);
  });
  orders.get('/orders', { auth: 'Staff', summary: 'Search orders', query: z.object({ page: num.optional(), pageSize: num.optional(), status: z.string().optional(), q: z.string().optional(), from: z.string().optional(), to: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize); const q = req.q;
    return paged(db('ecomjs_orders as o').modify((b) => { if (q.status) b.where('o.status', q.status); if (q.q) b.where((w) => w.where('o.order_number', 'like', `%${q.q}%`).orWhere('o.user_email', 'like', `%${q.q}%`)); if (q.from) b.where('o.created_at', '>=', new Date(q.from)); if (q.to) b.where('o.created_at', '<=', new Date(q.to)); })
      .select('o.*', db.raw('(SELECT COUNT(*) FROM ecomjs_order_items i WHERE i.order_id = o.id) AS item_count')).orderBy('o.created_at', 'desc'), page, pageSize, listDto);
  });
  orders.post('/orders', {
    auth: 'user', summary: 'Place an order (asynchronous saga). Send an Idempotency-Key header to make retries safe.', headers: ['Idempotency-Key'],
    body: z.object({ shippingAddress: address, shippingMethod: z.enum(Object.keys(ShippingStrategies) as [string, ...string[]]).optional(), paymentMethod: z.enum(PAYMENT_METHODS as [string, ...string[]]), paymentToken: z.string().max(80).optional().nullable(), couponCode: z.string().max(40).optional().nullable() }),
  }, async (req, res) => {
    const u = requireUser(req); const b = req.body; const key = (req.headers['idempotency-key'] as string | undefined)?.slice(0, 80);
    if (key && !(await claimOnce(`order:${u.id}:${key}`, 86_400))) throw new AppError(409, 'Duplicate request', 'This Idempotency-Key was already used.');
    const c = await cart.ok<any>('GET', '/api/v1/cart', { token: u.token });
    if (!c.items?.length) throw business('Your cart is empty.');
    // never trust cart prices: re-read the current price + availability from the catalogue
    const checks = await catalog.ok<any[]>('POST', '/api/v1/products/price-check', { body: { productIds: c.items.map((i: any) => i.productId) } });
    const byId = new Map(checks.map((x) => [x.productId, x]));
    const lines = c.items.map((i: any) => { const cur = byId.get(i.productId); if (!cur || !cur.isActive) throw business(`${i.name} is no longer available.`); return { ...i, unitPrice: cur.price, lineTotal: round2(cur.price * i.quantity) }; });
    const subtotal = round2(lines.reduce((s: number, l: any) => s + l.lineTotal, 0)); const qty = lines.reduce((s: number, l: any) => s + l.quantity, 0);
    const code = (b.couponCode ?? c.couponCode) || null; let discount = 0;
    if (code) { const v = await catalog.ok<any>('POST', '/api/v1/coupons/validate', { token: u.token, body: { code, subtotal, lines: lines.map((l: any) => ({ productId: l.productId, unitPrice: l.unitPrice, quantity: l.quantity })) } }); discount = v.discount; }
    const method = shippingFor(b.shippingMethod).method; const shippingCost = shippingFor(method).cost(qty, b.shippingAddress.country);
    const total = round2(subtotal - discount + shippingCost); const id = uuid(); const number = orderNumber();
    await db.transaction(async (trx) => {
      await trx('ecomjs_orders').insert({ id, order_number: number, user_id: u.id, user_email: u.email ?? null, status: 'Pending', subtotal, discount, shipping_cost: shippingCost, total, coupon_code: code, payment_method: b.paymentMethod, shipping_method: method, shipping_address: JSON.stringify({ ...b.shippingAddress, country: b.shippingAddress.country ?? 'India' }), idempotency_key: key ?? null });
      for (const l of lines) await trx('ecomjs_order_items').insert({ id: uuid(), order_id: id, product_id: l.productId, sku: l.sku, name: l.name, unit_price: l.unitPrice, quantity: l.quantity, line_total: l.lineTotal });
      await trx('ecomjs_saga').insert({ order_id: id, state: 'AwaitingInventory', payment_token: b.paymentToken ?? null, deadline_at: new Date(Date.now() + SAGA_TIMEOUT_SECONDS * 1000) });
      await toKafka(trx, Topics.Order, id, Evt.OrderPlaced, { orderId: id, orderNumber: number, userId: u.id, userEmail: u.email, total, couponCode: code, items: lines.map((l: any) => ({ productId: l.productId, quantity: l.quantity })) });
      await toRabbit(trx, Queues.InventoryCommands, Cmd.ReserveStock, { orderId: id, items: lines.map((l: any) => ({ productId: l.productId, quantity: l.quantity })) });
    });
    ev.ok('order', 'place', `order ${number} accepted (${lines.length} line(s), total ${total})`, { orderId: id, total });
    res.status(202); return { orderId: id, orderNumber: number, status: 'Pending', subtotal, discount, shippingCost, total };
  });
  orders.get('/orders/:id', { auth: 'user', summary: 'Order detail incl. saga trail (owner or staff)' }, async (req) => {
    const o: any = await db('ecomjs_orders').where({ id: req.params.id }).first(); if (!o) throw notFound('Order not found.'); ownerOrStaff(req, o.user_id); return orderDto(db, o);
  });
  orders.get('/orders/:id/invoice', { auth: 'user', summary: 'Invoice PDF (generated in a worker thread)' }, async (req, res) => {
    const o: any = await db('ecomjs_orders').where({ id: req.params.id }).first(); if (!o) throw notFound('Order not found.'); ownerOrStaff(req, o.user_id);
    if (o.status === 'Pending') throw business('The invoice is available once the order is processed.');
    const dto = await orderDto(db, o);
    const pdf = await new Promise<Buffer>((resolve, reject) => { const w = new Worker(path.join(__dirname, 'invoice-worker.js'), { workerData: JSON.parse(JSON.stringify(dto)) }); w.once('message', (m: Uint8Array) => resolve(Buffer.from(m))); w.once('error', reject); w.once('exit', (c) => c !== 0 && reject(new Error(`worker exited ${c}`))); });
    res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', `inline; filename="${o.order_number}.pdf"`); res.send(pdf); return undefined;
  });
  orders.post('/orders/:id/cancel', { auth: 'user', summary: 'Cancel an order that is confirmed but not shipped (refund + restock saga)' }, async (req, res) => {
    let rid = '';
    await db.transaction(async (trx) => {
      const o: any = await trx('ecomjs_orders').where({ id: req.params.id }).forUpdate().first(); if (!o) throw notFound('Order not found.'); ownerOrStaff(req, o.user_id);
      if (o.status === 'Pending') throw business('The order is still being processed. Try again in a moment.');
      if (o.status !== 'Confirmed') throw business(o.status === 'Cancelled' ? 'The order is already cancelled.' : 'Only orders that have not shipped can be cancelled. Request a return instead.');
      if (await trx('ecomjs_returns').where({ order_id: o.id, is_cancellation: 1 }).whereNotIn('status', ['Rejected', 'RefundFailed']).first()) throw conflict('A cancellation is already in progress.');
      rid = await startCancellation(trx, o, 'Order cancelled by customer');
    });
    ev.ok('order', 'cancel', `order ${req.params.id} cancellation started`, { orderId: req.params.id, returnId: rid });
    res.status(202); return { returnId: rid, message: 'Cancellation accepted; the refund is being processed.' };
  });
  orders.post('/orders/:id/returns', { auth: 'user', summary: 'Request a return for delivered items', body: z.object({ reason: z.string().trim().min(3).max(500), items: z.array(z.object({ orderItemId: z.string().uuid(), quantity: z.number().int().min(1) })).min(1) }) }, async (req, res) => {
    let result: any;
    await db.transaction(async (trx) => {
      const o: any = await trx('ecomjs_orders').where({ id: req.params.id }).forUpdate().first(); if (!o) throw notFound('Order not found.'); ownerOrStaff(req, o.user_id);
      if (!['Delivered', 'PartiallyReturned'].includes(o.status)) throw business('Only delivered orders can be returned.');
      const items: any[] = await trx('ecomjs_order_items').where({ order_id: o.id }); let refund = 0; const picked: any[] = [];
      for (const r of req.body.items) {
        const it = items.find((i) => i.id === r.orderItemId); if (!it) throw business('That item does not belong to this order.');
        const [[pend]] = (await trx.raw("SELECT COALESCE(SUM(ri.quantity),0) AS q FROM ecomjs_return_items ri JOIN ecomjs_returns r ON r.id = ri.return_id WHERE ri.order_item_id = ? AND r.status IN ('Requested','Approved','RefundPending')", [it.id])) as any;
        const left = it.quantity - it.returned_quantity - Number(pend.q);
        if (r.quantity > left) throw business(`Cannot return ${r.quantity} x ${it.sku}: only ${Math.max(left, 0)} left to return.`);
        refund += Number(it.unit_price) * r.quantity; picked.push({ it, qty: r.quantity });
      }
      refund = round2(refund - (Number(o.subtotal) > 0 ? (Number(o.discount) * refund) / Number(o.subtotal) : 0));   // refund the proportional share of the discount
      const id = uuid();
      await trx('ecomjs_returns').insert({ id, order_id: o.id, order_number: o.order_number, user_id: o.user_id, user_email: o.user_email, status: 'Requested', reason: req.body.reason, refund_amount: refund });
      for (const p of picked) await trx('ecomjs_return_items').insert({ id: uuid(), return_id: id, order_item_id: p.it.id, product_id: p.it.product_id, quantity: p.qty });
      await toKafka(trx, Topics.Order, id, Evt.ReturnStatusChanged, { returnId: id, orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, status: 'Requested' });
      result = { returnId: id, status: 'Requested' };
    });
    res.status(201); return result;
  });

  // ------------------------------------------------------------------ returns
  const rq = z.object({ page: num.optional(), pageSize: num.optional(), status: z.string().optional() });
  returns.get('/returns/mine', { auth: 'user', summary: 'My returns' }, async (req) => Promise.all((await db('ecomjs_returns').where({ user_id: requireUser(req).id }).orderBy('created_at', 'desc')).map((r: any) => returnDto(db, r))));
  returns.get('/returns', { auth: 'Staff', summary: 'All returns', query: rq }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize); const res = await paged(db('ecomjs_returns').modify((b) => { if (req.q.status) b.where({ status: req.q.status }); }).orderBy('created_at', 'desc'), page, pageSize);
    return { ...res, items: await Promise.all(res.items.map((r: any) => returnDto(db, r))) };
  });
  returns.get('/returns/:id', { auth: 'user', summary: 'A return (owner or staff)' }, async (req) => { const r: any = await db('ecomjs_returns').where({ id: req.params.id }).first(); if (!r) throw notFound('Return not found.'); ownerOrStaff(req, r.user_id); return returnDto(db, r); });
  const decide = (name: 'Approve' | 'Reject' | 'MarkReceived', path: string) => returns.post(`/returns/:id/${path}`, { auth: 'Staff', summary: `Return event: ${name}`, body: z.object({ note: z.string().max(500).optional().nullable() }) }, async (req) => {
    let status = '';
    await db.transaction(async (trx) => {
      const r: any = await trx('ecomjs_returns').where({ id: req.params.id }).forUpdate().first(); if (!r) throw notFound('Return not found.');
      const t = RETURN_EVENTS[name]; if (!t.from.includes(r.status)) throw conflict(`Event ${name} is not allowed while the return is ${r.status}.`);
      await trx('ecomjs_returns').where({ id: r.id }).update({ status: t.to, decision_note: req.body.note ?? r.decision_note, updated_at: new Date() }); status = t.to;
      if (name === 'MarkReceived') await toRabbit(trx, Queues.PaymentCommands, Cmd.RefundPayment, { orderId: r.order_id, returnId: r.id, amount: Number(r.refund_amount) });
      await toKafka(trx, Topics.Order, r.id, Evt.ReturnStatusChanged, { returnId: r.id, orderId: r.order_id, orderNumber: r.order_number, userId: r.user_id, userEmail: r.user_email, status: t.to });
      await toKafka(trx, Topics.Audit, r.id, Evt.AuditRecorded, { service: 'order', action: `Return${name}`, entityId: r.id, userId: req.user!.id, details: req.body.note ?? '' });
    });
    ev.ok('returns', name, `return ${req.params.id} -> ${status}`, { returnId: req.params.id }); return { status };
  });
  decide('Approve', 'approve'); decide('Reject', 'reject'); decide('MarkReceived', 'receive');
  return [internal, orders, returns];
}
