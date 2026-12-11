import type { Knex } from 'knex';
import { Cmd, Evt, Queues, Topics } from '@ecomjs/contracts';
import { Db, iso, toKafka, toRabbit, uuid } from '@ecomjs/common';

export const SAGA_TIMEOUT_SECONDS = Number(process.env.SAGA_TIMEOUT_SECONDS || 90);
export const COUNTED = ['Confirmed', 'Shipped', 'Delivered', 'PartiallyReturned', 'Returned'];   // statuses that count as revenue
const parse = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v);

export const orderDto = async (db: Db | Knex.Transaction, o: any) => {
  const items = await db('ecomjs_order_items').where({ order_id: o.id }); const saga: any = await db('ecomjs_saga').where({ order_id: o.id }).first();
  return {
    id: o.id, orderNumber: o.order_number, status: o.status, subtotal: Number(o.subtotal), discount: Number(o.discount), shippingCost: Number(o.shipping_cost), total: Number(o.total), couponCode: o.coupon_code, paymentMethod: o.payment_method,
    transactionRef: o.transaction_ref, shippingMethod: o.shipping_method, trackingNumber: o.tracking_number, carrier: o.carrier, failureReason: o.failure_reason, confirmedAt: o.confirmed_at, deliveredAt: o.delivered_at, createdAt: o.created_at,
    shippingAddress: parse(o.shipping_address),
    items: items.map((i: any) => ({ id: i.id, productId: i.product_id, sku: i.sku, name: i.name, unitPrice: Number(i.unit_price), quantity: i.quantity, returnedQuantity: i.returned_quantity, lineTotal: Number(i.line_total) })),
    saga: saga ? { state: saga.state, history: saga.history, lastUpdatedAt: saga.last_updated_at } : null,
  };
};
export const listDto = (o: any) => ({ id: o.id, orderNumber: o.order_number, status: o.status, total: Number(o.total), itemCount: Number(o.item_count ?? 0), paymentMethod: o.payment_method, trackingNumber: o.tracking_number, createdAt: o.created_at, userId: o.user_id, userEmail: o.user_email });
export const returnDto = async (db: Db | Knex.Transaction, r: any) => ({
  id: r.id, orderId: r.order_id, orderNumber: r.order_number, status: r.status, reason: r.reason, refundAmount: Number(r.refund_amount), decisionNote: r.decision_note, isCancellation: !!r.is_cancellation,
  items: (await db('ecomjs_return_items').where({ return_id: r.id })).map((i: any) => ({ returnRequestId: i.return_id, orderItemId: i.order_item_id, productId: i.product_id, quantity: i.quantity, id: i.id, createdAt: i.created_at })),
  createdAt: iso(r.created_at),
});

/** Saga step: append "State[Event]" to the history, move to the next state, set/clear the timeout deadline. */
export async function advance(trx: Knex.Transaction, orderId: string, event: string, next: string) {
  const s: any = await trx('ecomjs_saga').where({ order_id: orderId }).forUpdate().first(); if (!s) return;
  const history = [s.history, `${s.state}[${event}]`].filter(Boolean).join(' > ');
  const terminal = next === 'Completed' || next === 'Cancelled';
  await trx('ecomjs_saga').where({ order_id: orderId }).update({ state: next, history: terminal ? `${history} > ${next}` : history, last_updated_at: new Date(), deadline_at: terminal ? null : new Date(Date.now() + SAGA_TIMEOUT_SECONDS * 1000), ...(terminal ? { payment_token: null } : {}) });
}
export const lockOrder = (trx: Knex.Transaction, id: string) => trx('ecomjs_orders').where({ id }).forUpdate().first() as Promise<any>;
export const sagaOf = (trx: Knex.Transaction, id: string) => trx('ecomjs_saga').where({ order_id: id }).first() as Promise<any>;

/** Compensation: cancel the order, release stock when it was reserved, tell the world. */
export async function cancelOrder(trx: Knex.Transaction, o: any, reason: string, event: string, opts: { release: boolean }) {
  await trx('ecomjs_orders').where({ id: o.id }).update({ status: 'Cancelled', failure_reason: reason.slice(0, 400), updated_at: new Date() });
  await advance(trx, o.id, event, 'Cancelled');
  if (opts.release) await toRabbit(trx, Queues.InventoryCommands, Cmd.ReleaseStock, { orderId: o.id });
  await toKafka(trx, Topics.Order, o.id, Evt.OrderCancelled, { orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, reason });
}

/** Creates a cancellation "return" (full refund) and sends the refund command. Used by customer cancel and by saga timeouts after payment. */
export async function startCancellation(trx: Knex.Transaction, o: any, reason: string): Promise<string> {
  const id = uuid(); const items = await trx('ecomjs_order_items').where({ order_id: o.id });
  await trx('ecomjs_returns').insert({ id, order_id: o.id, order_number: o.order_number, user_id: o.user_id, user_email: o.user_email, status: 'RefundPending', reason, refund_amount: o.total, is_cancellation: 1 });
  for (const i of items) await trx('ecomjs_return_items').insert({ id: uuid(), return_id: id, order_item_id: i.id, product_id: i.product_id, quantity: i.quantity });
  await toRabbit(trx, Queues.PaymentCommands, Cmd.RefundPayment, { orderId: o.id, returnId: id, amount: Number(o.total) });
  await toKafka(trx, Topics.Order, id, Evt.ReturnStatusChanged, { returnId: id, orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, status: 'RefundPending' });
  return id;
}
