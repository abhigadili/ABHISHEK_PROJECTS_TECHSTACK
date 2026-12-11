import { z } from 'zod';
import type { Logger } from 'pino';
import { Cmd, Evt, Queues, ShippingStrategies, Topics, shippingFor } from '@ecomjs/contracts';
import { ApiRouter, Db, Migration, business, clampPage, consumeRabbit, events, forbidden, handleOnce, isStaff, notFound, outboxMigration, paged, requireUser, runService, toKafka, uuid } from '@ecomjs/common';

const migrations: Migration[] = [outboxMigration, {
  id: '001_shipping_schema',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_shipments (id CHAR(36) PRIMARY KEY, order_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, tracking_number VARCHAR(30) NOT NULL, carrier VARCHAR(40) NOT NULL,
      shipping_method VARCHAR(20) NOT NULL, status VARCHAR(20) NOT NULL, cost DECIMAL(12,2) NOT NULL, estimated_delivery DATETIME NOT NULL, shipped_at DATETIME NULL, delivered_at DATETIME NULL, address JSON NOT NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL, UNIQUE KEY ux_ship_order (order_id), UNIQUE KEY ux_ship_track (tracking_number), INDEX ix_ship_status (status)) ENGINE=InnoDB`);
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_shipment_events (id CHAR(36) PRIMARY KEY, shipment_id CHAR(36) NOT NULL, status VARCHAR(20) NOT NULL, note VARCHAR(300) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), INDEX ix_se_ship (shipment_id), CONSTRAINT fk_se_ship FOREIGN KEY (shipment_id) REFERENCES ecomjs_shipments(id) ON DELETE CASCADE) ENGINE=InnoDB`);
  },
}];

/** State machine: legal shipment transitions. */
const NEXT: Record<string, string[]> = { Created: ['Packed', 'Cancelled'], Packed: ['Shipped', 'Cancelled'], Shipped: ['OutForDelivery', 'Delivered'], OutForDelivery: ['Delivered'], Delivered: [], Cancelled: [] };
const STATUSES = Object.keys(NEXT);
const parse = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v);
const full = async (db: Db, s: any) => ({
  orderId: s.order_id, userId: s.user_id, trackingNumber: s.tracking_number, carrier: s.carrier, shippingMethod: s.shipping_method, status: s.status, cost: Number(s.cost), estimatedDelivery: s.estimated_delivery, shippedAt: s.shipped_at, deliveredAt: s.delivered_at, address: parse(s.address),
  events: (await db('ecomjs_shipment_events').where({ shipment_id: s.id }).orderBy('created_at')).map((e: any) => ({ shipmentId: e.shipment_id, status: e.status, note: e.note, id: e.id, createdAt: e.created_at })),
  ownerUserId: s.user_id, id: s.id, createdAt: s.created_at, updatedAt: s.updated_at,
});
const trackingNo = () => { const d = new Date(); return `ECM${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`; };

function routers(db: Db, log: Logger) {
  const r = new ApiRouter('Shipments'); const ev = events(log);
  r.get('/shipments/rates', { auth: 'anonymous', summary: 'Shipping options and cost', query: z.object({ quantity: z.coerce.number().int().min(1).default(1), country: z.string().optional() }) }, async (req) =>
    Object.values(ShippingStrategies).map((s) => ({ method: s.method, carrier: s.carrier, cost: s.cost(req.q.quantity, req.q.country), etaDays: s.etaDays, estimatedDelivery: new Date(Date.now() + s.etaDays * 86_400_000).toISOString() })));
  r.get('/shipments/track/:trackingNumber', { auth: 'anonymous', summary: 'Public tracking' }, async (req) => {
    const s: any = await db('ecomjs_shipments').where({ tracking_number: req.params.trackingNumber }).first(); if (!s) throw notFound('Tracking number not found.');
    const f = await full(db, s); return { trackingNumber: f.trackingNumber, carrier: f.carrier, status: f.status, estimatedDelivery: f.estimatedDelivery, shippedAt: f.shippedAt, deliveredAt: f.deliveredAt, events: f.events.map((e: any) => ({ status: e.status, note: e.note, at: e.createdAt })) };
  });
  r.get('/shipments/order/:orderId', { auth: 'user', summary: 'Shipment of an order (owner or staff)' }, async (req) => {
    const s: any = await db('ecomjs_shipments').where({ order_id: req.params.orderId }).first(); if (!s) throw notFound('No shipment for this order.');
    if (s.user_id !== requireUser(req).id && !isStaff(req.user)) throw forbidden(); return full(db, s);
  });
  r.get('/shipments', { auth: 'Staff', summary: 'All shipments', query: z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), status: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize); const res = await paged(db('ecomjs_shipments').modify((b) => { if (req.q.status) b.where({ status: req.q.status }); }).orderBy('created_at', 'desc'), page, pageSize);
    return { ...res, items: await Promise.all(res.items.map((s: any) => full(db, s))) };
  });
  r.post('/shipments/:id/status', { auth: 'Staff', summary: 'Advance the shipment (state machine)', body: z.object({ status: z.enum(STATUSES as [string, ...string[]]), note: z.string().max(300).optional().nullable() }) }, async (req) => {
    let result: any;
    await db.transaction(async (trx) => {
      const s: any = await trx('ecomjs_shipments').where({ id: req.params.id }).forUpdate().first(); if (!s) throw notFound('Shipment not found.');
      if (!NEXT[s.status].includes(req.body.status)) throw business(`Cannot move a shipment from ${s.status} to ${req.body.status}.`);
      const now = new Date();
      await trx('ecomjs_shipments').where({ id: s.id }).update({ status: req.body.status, updated_at: now, ...(req.body.status === 'Shipped' ? { shipped_at: now } : {}), ...(req.body.status === 'Delivered' ? { delivered_at: now, ...(s.shipped_at ? {} : { shipped_at: now }) } : {}) });
      await trx('ecomjs_shipment_events').insert({ id: uuid(), shipment_id: s.id, status: req.body.status, note: req.body.note ?? null });
      await toKafka(trx, Topics.Shipping, s.order_id, Evt.ShipmentStatusChanged, { orderId: s.order_id, userId: s.user_id, shipmentId: s.id, trackingNumber: s.tracking_number, status: req.body.status });
      await toKafka(trx, Topics.Audit, s.id, Evt.AuditRecorded, { service: 'shipping', action: 'ShipmentStatus', entityId: s.id, userId: req.user!.id, details: `${s.status} -> ${req.body.status}` });
      result = { id: s.id, status: req.body.status };
    });
    ev.ok('shipping', 'status', `shipment ${result.id} -> ${result.status}`, { shipmentId: result.id }); return result;
  });
  return [r];
}

runService({
  name: 'shipping', migrations, routers: (c) => routers(c.db, c.log),
  setup: async (c) => {
    await consumeRabbit(c.log, Queues.ShippingCommands, async (env) => {
      if (env.type !== Cmd.CreateShipment) return; const p = env.payload;
      await handleOnce(c.db, c.log, env.id, 'shipping.create', async (trx) => {
        const existing: any = await trx('ecomjs_shipments').where({ order_id: p.orderId }).first();
        if (existing) { await toKafka(trx, Topics.Shipping, p.orderId, Evt.ShipmentCreated, { orderId: p.orderId, shipmentId: existing.id, trackingNumber: existing.tracking_number, carrier: existing.carrier, estimatedDelivery: existing.estimated_delivery }); return; }
        const strat = shippingFor(p.shippingMethod); const id = uuid(); const tracking = trackingNo(); const eta = new Date(Date.now() + strat.etaDays * 86_400_000);
        await trx('ecomjs_shipments').insert({ id, order_id: p.orderId, user_id: p.userId, tracking_number: tracking, carrier: strat.carrier, shipping_method: strat.method, status: 'Created', cost: p.cost, estimated_delivery: eta, address: JSON.stringify(p.address) });
        await trx('ecomjs_shipment_events').insert({ id: uuid(), shipment_id: id, status: 'Created', note: 'Shipment created' });
        c.ev.ok('shipping', 'create', `order ${p.orderId}: ${strat.carrier} ${tracking}`, { orderId: p.orderId, carrier: strat.carrier });
        await toKafka(trx, Topics.Shipping, p.orderId, Evt.ShipmentCreated, { orderId: p.orderId, shipmentId: id, trackingNumber: tracking, carrier: strat.carrier, estimatedDelivery: eta.toISOString() });
      });
    });
    return [];
  },
});
