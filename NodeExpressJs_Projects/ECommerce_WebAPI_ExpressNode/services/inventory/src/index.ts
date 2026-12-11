import { z } from 'zod';
import { Cmd, Evt, GrpcPorts, Queues, Topics } from '@ecomjs/contracts';
import { ApiRouter, clampPage, consumeRabbit, Db, events, handleOnce, notFound, paged, runService, startInventoryGrpc, startKafkaConsumer, toKafka, uuid, business, redis } from '@ecomjs/common';
import type { Logger } from 'pino';
import { migrations } from './migrations';
import { stockCommands, stockDto } from './stock';

const num = z.coerce.number(); const bool = z.enum(['true', 'false']).transform((v) => v === 'true');

function routers(db: Db, log: Logger) {
  const r = new ApiRouter('Inventory'); const ev = events(log);
  r.get('/inventory/availability', { auth: 'anonymous', summary: 'Public stock availability for product ids (comma separated)', query: z.object({ ids: z.union([z.string(), z.array(z.string())]).optional() }) }, async (req) => {
    const ids = [req.q.ids].flat().filter(Boolean).flatMap((s: string) => s.split(',')).map((s: string) => s.trim()).filter(Boolean).slice(0, 100);
    if (!ids.length) return [];
    return (await db('ecomjs_stock').whereIn('product_id', ids)).map((s: any) => ({ productId: s.product_id, available: s.on_hand - s.reserved, isLow: s.on_hand - s.reserved <= s.reorder_level }));
  });
  r.get('/inventory/low-stock', { auth: 'StaffOrService', summary: 'Products at or below their reorder level' }, async () =>
    (await db('ecomjs_stock').whereRaw('on_hand - reserved <= reorder_level').orderByRaw('on_hand - reserved').limit(50)).map((s: any) => ({ productId: s.product_id, sku: s.sku, name: s.name, available: s.on_hand - s.reserved, reorderLevel: s.reorder_level })));
  r.get('/inventory', { auth: 'Staff', summary: 'Stock list', query: z.object({ page: num.optional(), pageSize: num.optional(), q: z.string().optional(), lowOnly: bool.optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    const qb = db('ecomjs_stock').modify((b) => { if (req.q.q) b.where((w) => w.where('sku', 'like', `%${req.q.q}%`).orWhere('name', 'like', `%${req.q.q}%`)); if (req.q.lowOnly) b.whereRaw('on_hand - reserved <= reorder_level'); }).orderBy('name');
    return paged(qb, page, pageSize, stockDto);
  });
  r.get('/inventory/:productId', { auth: 'Staff', summary: 'Stock of one product' }, async (req) => { const s = await db('ecomjs_stock').where({ product_id: req.params.productId }).first(); if (!s) throw notFound('No stock record for this product.'); return stockDto(s); });
  r.get('/inventory/:productId/movements', { auth: 'Staff', summary: 'Stock movement history' }, async (req) =>
    (await db('ecomjs_stock_movements').where({ product_id: req.params.productId }).orderBy('created_at', 'desc').limit(200)).map((m: any) => ({ id: m.id, type: m.type, delta: m.delta, reason: m.reason, orderId: m.order_id, userId: m.user_id, createdAt: m.created_at })));
  r.post('/inventory/:productId/adjust', { auth: 'Staff', summary: 'Manual stock adjustment (+/-)', body: z.object({ delta: z.number().int().refine((n) => n !== 0, 'Delta must not be zero.'), reason: z.string().trim().min(3).max(300) }) }, async (req) => {
    const pid = req.params.productId;
    await db.transaction(async (trx) => {
      const s: any = await trx('ecomjs_stock').where({ product_id: pid }).forUpdate().first(); if (!s) throw notFound('No stock record for this product.');
      if (s.on_hand + req.body.delta < s.reserved) throw business('On-hand quantity cannot drop below reserved quantity.');
      await trx('ecomjs_stock').where({ product_id: pid }).update({ on_hand: s.on_hand + req.body.delta });
      await trx('ecomjs_stock_movements').insert({ id: uuid(), product_id: pid, type: 'Adjustment', delta: req.body.delta, reason: req.body.reason, user_id: req.user!.id });
      await toKafka(trx, Topics.Audit, pid, Evt.AuditRecorded, { service: 'inventory', action: 'StockAdjust', entityId: pid, userId: req.user!.id, details: `${req.body.delta} (${req.body.reason})` });
    });
    ev.ok('inventory', 'adjust', `stock of ${pid} adjusted by ${req.body.delta}`, { productId: pid });
    return stockDto(await db('ecomjs_stock').where({ product_id: pid }).first());
  });
  return [r];
}

runService({
  name: 'inventory', migrations, routers: (c) => routers(c.db, c.log),
  setup: async (c) => {
    const cmds = stockCommands(c.db, c.log);
    await consumeRabbit(c.log, Queues.InventoryCommands, async (env) => {
      switch (env.type) {
        case Cmd.ReserveStock: await cmds.reserve(env.id, env.payload); break; case Cmd.ReleaseStock: await cmds.release(env.id, env.payload); break;
        case Cmd.CommitStock: await cmds.commit(env.id, env.payload); break; case Cmd.RestockItems: await cmds.restock(env.id, env.payload); break;
        default: c.log.warn({ type: env.type }, 'unknown inventory command');
      }
    });
    const consumer = await startKafkaConsumer({
      source: 'inventory', groupId: 'inventory-service', topics: [Topics.Product], log: c.log,
      handler: async (env) => {
        if (env.type !== Evt.ProductCreated) return; const p = env.payload;
        await handleOnce(c.db, c.log, env.id, 'inventory.product-created', async (trx) => {
          const r = await trx.raw('INSERT IGNORE INTO ecomjs_stock (product_id, sku, name, on_hand, reserved, reorder_level) VALUES (?,?,?,?,0,?)', [p.productId, p.sku, p.name, p.initialStock ?? 0, p.reorderLevel ?? 5]);
          if ((r[0] as any).affectedRows) await trx('ecomjs_stock_movements').insert({ id: uuid(), product_id: p.productId, type: 'Initial', delta: p.initialStock ?? 0, reason: 'ProductCreated' });
        });
      },
    });
    const grpc = await startInventoryGrpc(GrpcPorts.inventory, async (ids) =>
      (await c.db('ecomjs_stock').whereIn('product_id', ids)).map((s: any) => ({ product_id: s.product_id, available: s.on_hand - s.reserved, reorder_level: s.reorder_level, is_low: s.on_hand - s.reserved <= s.reorder_level })));
    c.ev.ok('grpc', 'listen', `InventoryGrpc on :${GrpcPorts.inventory}`);
    void redis;
    return [async () => { await consumer.disconnect(); grpc.forceShutdown(); }];
  },
});
