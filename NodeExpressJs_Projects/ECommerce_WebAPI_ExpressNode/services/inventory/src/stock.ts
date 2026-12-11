import type { Knex } from 'knex';
import type { Logger } from 'pino';
import { Evt, Topics } from '@ecomjs/contracts';
import { Db, events, handleOnce, toKafka, uuid, withLock } from '@ecomjs/common';

export interface Item { productId: string; quantity: number }
export const stockDto = (r: any) => ({ productId: r.product_id, sku: r.sku, name: r.name, quantityOnHand: r.on_hand, reserved: r.reserved, available: r.on_hand - r.reserved, reorderLevel: r.reorder_level, isLow: r.on_hand - r.reserved <= r.reorder_level });
const movement = (trx: Knex.Transaction, productId: string, type: string, delta: number, orderId?: string, reason?: string, userId?: string) =>
  trx('ecomjs_stock_movements').insert({ id: uuid(), product_id: productId, type, delta, order_id: orderId ?? null, reason: reason ?? null, user_id: userId ?? null });

/** Stock commands (arrive on the RabbitMQ work queue). Each handler is idempotent (inbox) and answers with a Kafka event through the outbox. */
export function stockCommands(db: Db, log: Logger) {
  const ev = events(log);
  const reserve = (msgId: string, p: { orderId: string; items: Item[] }) => handleOnce(db, log, msgId, 'inventory.reserve', async (trx) => {
    if (await trx('ecomjs_reservations').where({ order_id: p.orderId }).first()) { await toKafka(trx, Topics.Inventory, p.orderId, Evt.StockReserved, { orderId: p.orderId }); return; }
    const items = [...p.items].sort((a, b) => a.productId.localeCompare(b.productId));
    for (const it of items) {
      const s: any = await trx('ecomjs_stock').where({ product_id: it.productId }).forUpdate().first();
      const avail = s ? s.on_hand - s.reserved : 0;
      if (!s || avail < it.quantity) {
        const reason = `Insufficient stock for ${s?.sku ?? it.productId} (requested ${it.quantity}, available ${Math.max(avail, 0)})`;
        ev.fail('inventory', 'reserve', `order ${p.orderId}: ${reason}`, { orderId: p.orderId, productId: it.productId });
        await toKafka(trx, Topics.Inventory, p.orderId, Evt.StockReservationFailed, { orderId: p.orderId, reason }); return;
      }
    }
    for (const it of items) {
      await trx('ecomjs_stock').where({ product_id: it.productId }).increment('reserved', it.quantity);
      await trx('ecomjs_reservations').insert({ order_id: p.orderId, product_id: it.productId, quantity: it.quantity });
      await movement(trx, it.productId, 'Reserve', -it.quantity, p.orderId, 'order reservation');
    }
    ev.ok('inventory', 'reserve', `order ${p.orderId}: ${items.length} line(s) reserved`, { orderId: p.orderId });
    await toKafka(trx, Topics.Inventory, p.orderId, Evt.StockReserved, { orderId: p.orderId });
  });
  /** Redis distributed lock per product (sorted to avoid deadlocks) around the DB transaction: prevents concurrent oversell across instances. */
  const reserveLocked = async (msgId: string, p: { orderId: string; items: Item[] }) => {
    const ids = [...new Set(p.items.map((i) => i.productId))].sort();
    const run = (i: number): Promise<boolean> => (i >= ids.length ? reserve(msgId, p) : withLock(`stock:${ids[i]}`, 8000, () => run(i + 1)));
    return run(0);
  };
  const release = (msgId: string, p: { orderId: string }) => handleOnce(db, log, msgId, 'inventory.release', async (trx) => {
    const rows: any[] = await trx('ecomjs_reservations').where({ order_id: p.orderId, status: 'Reserved' }).forUpdate();
    for (const r of rows) { await trx('ecomjs_stock').where({ product_id: r.product_id }).decrement('reserved', r.quantity); await movement(trx, r.product_id, 'Release', r.quantity, p.orderId, 'reservation released'); }
    await trx('ecomjs_reservations').where({ order_id: p.orderId, status: 'Reserved' }).update({ status: 'Released' });
    ev.ok('inventory', 'release', `order ${p.orderId}: ${rows.length} reservation(s) released`, { orderId: p.orderId });
    await toKafka(trx, Topics.Inventory, p.orderId, Evt.StockReleased, { orderId: p.orderId });
  });
  const commit = (msgId: string, p: { orderId: string }) => handleOnce(db, log, msgId, 'inventory.commit', async (trx) => {
    const rows: any[] = await trx('ecomjs_reservations').where({ order_id: p.orderId, status: 'Reserved' }).forUpdate();
    for (const r of rows) { await trx('ecomjs_stock').where({ product_id: r.product_id }).update({ on_hand: trx.raw('on_hand - ?', [r.quantity]), reserved: trx.raw('reserved - ?', [r.quantity]) }); await movement(trx, r.product_id, 'Commit', 0, p.orderId, 'sale committed'); }
    await trx('ecomjs_reservations').where({ order_id: p.orderId, status: 'Reserved' }).update({ status: 'Committed' });
    ev.ok('inventory', 'commit', `order ${p.orderId}: sale committed`, { orderId: p.orderId });
    await toKafka(trx, Topics.Inventory, p.orderId, Evt.StockCommitted, { orderId: p.orderId });
  });
  const restock = (msgId: string, p: { orderId: string; returnId?: string; items: Item[] }) => handleOnce(db, log, msgId, 'inventory.restock', async (trx) => {
    for (const it of p.items) { await trx('ecomjs_stock').where({ product_id: it.productId }).increment('on_hand', it.quantity); await movement(trx, it.productId, 'Restock', it.quantity, p.orderId, p.returnId ? `return ${p.returnId}` : 'order cancelled'); }
    ev.ok('inventory', 'restock', `order ${p.orderId}: ${p.items.length} line(s) restocked`, { orderId: p.orderId, returnId: p.returnId });
    await toKafka(trx, Topics.Inventory, p.returnId ?? p.orderId, Evt.StockRestocked, { orderId: p.orderId, returnId: p.returnId });
  });
  return { reserve: reserveLocked, release, commit, restock };
}
