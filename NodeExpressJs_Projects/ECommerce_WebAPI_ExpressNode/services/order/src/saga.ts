import cron from 'node-cron';
import type { Logger } from 'pino';
import { Cmd, Evt, Queues, Topics } from '@ecomjs/contracts';
import { Db, events, handleOnce, startKafkaConsumer, toKafka, toRabbit, uuid } from '@ecomjs/common';
import { advance, cancelOrder, lockOrder, sagaOf, startCancellation } from './model';

/** Order saga (orchestration). Replies from Inventory / Payment / Shipping arrive as Kafka events; commands leave through the outbox (RabbitMQ). */
export async function startSaga(db: Db, log: Logger) {
  const ev = events(log);
  const once = (id: string, name: string, fn: Parameters<typeof handleOnce>[4]) => handleOnce(db, log, id, `order.${name}`, fn);

  const consumer = await startKafkaConsumer({
    source: 'order', groupId: 'order-saga', topics: [Topics.Inventory, Topics.Payment, Topics.Shipping], log,
    handler: async (env) => {
      const p = env.payload;
      switch (env.type) {
        case Evt.StockReserved: return void (await once(env.id, 'stock-reserved', async (trx) => {
          const o = await lockOrder(trx, p.orderId); const s = await sagaOf(trx, p.orderId); if (!o || !s) return;
          if (o.status !== 'Pending' || s.state !== 'AwaitingInventory') { await toRabbit(trx, Queues.InventoryCommands, Cmd.ReleaseStock, { orderId: o.id }); return; }   // order was cancelled meanwhile: give the stock back
          await advance(trx, o.id, 'InventoryReserved', 'AwaitingPayment');
          await toRabbit(trx, Queues.PaymentCommands, Cmd.ProcessPayment, { orderId: o.id, userId: o.user_id, amount: Number(o.total), method: o.payment_method, token: s.payment_token });
          ev.ok('saga', 'step', `order ${o.order_number}: stock reserved -> awaiting payment`, { orderId: o.id });
        }));
        case Evt.StockReservationFailed: return void (await once(env.id, 'stock-failed', async (trx) => {
          const o = await lockOrder(trx, p.orderId); if (!o || o.status !== 'Pending') return;
          await cancelOrder(trx, o, p.reason, 'InventoryFailed', { release: false }); ev.fail('saga', 'compensate', `order ${o.order_number} cancelled: ${p.reason}`, { orderId: o.id });
        }));
        case Evt.PaymentSucceeded: return void (await once(env.id, 'payment-ok', async (trx) => {
          const o = await lockOrder(trx, p.orderId); const s = await sagaOf(trx, p.orderId); if (!o || !s) return;
          if (o.status !== 'Pending' || s.state !== 'AwaitingPayment') {   // late success for an order we already gave up on: refund the customer
            if (o.status === 'Cancelled') { const rid = uuid(); await toRabbit(trx, Queues.PaymentCommands, Cmd.RefundPayment, { orderId: o.id, returnId: rid, amount: Number(o.total) }); ev.fail('saga', 'compensate', `order ${o.order_number}: late payment refunded`, { orderId: o.id }); }
            return;
          }
          await trx('ecomjs_orders').where({ id: o.id }).update({ transaction_ref: p.transactionRef, updated_at: new Date() });
          await advance(trx, o.id, 'PaymentSucceeded', 'AwaitingShipment');
          await toRabbit(trx, Queues.ShippingCommands, Cmd.CreateShipment, { orderId: o.id, userId: o.user_id, shippingMethod: o.shipping_method, cost: Number(o.shipping_cost), address: typeof o.shipping_address === 'string' ? JSON.parse(o.shipping_address) : o.shipping_address });
          ev.ok('saga', 'step', `order ${o.order_number}: paid -> awaiting shipment`, { orderId: o.id });
        }));
        case Evt.PaymentFailed: return void (await once(env.id, 'payment-failed', async (trx) => {
          const o = await lockOrder(trx, p.orderId); if (!o || o.status !== 'Pending') return;
          const reason = /declin/i.test(p.reason || '') ? `Payment declined: ${p.reason}` : `Payment failed: ${p.reason}`;
          await cancelOrder(trx, o, reason, 'PaymentFailed', { release: true }); ev.fail('saga', 'compensate', `order ${o.order_number} cancelled: ${reason}`, { orderId: o.id });
        }));
        case Evt.ShipmentCreated: return void (await once(env.id, 'shipment-created', async (trx) => {
          const o = await lockOrder(trx, p.orderId); const s = await sagaOf(trx, p.orderId); if (!o || !s || s.state !== 'AwaitingShipment') return;
          await trx('ecomjs_orders').where({ id: o.id }).update({ status: 'Confirmed', tracking_number: p.trackingNumber, carrier: p.carrier, confirmed_at: new Date(), updated_at: new Date() });
          await advance(trx, o.id, 'ShipmentCreated', 'Completed');
          await toRabbit(trx, Queues.InventoryCommands, Cmd.CommitStock, { orderId: o.id });
          await toKafka(trx, Topics.Order, o.id, Evt.OrderConfirmed, { orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, couponCode: o.coupon_code, discount: Number(o.discount), total: Number(o.total), trackingNumber: p.trackingNumber });
          ev.ok('saga', 'complete', `order ${o.order_number} confirmed (${p.carrier} ${p.trackingNumber})`, { orderId: o.id });
        }));
        case Evt.ShipmentStatusChanged: return void (await once(env.id, 'shipment-status', async (trx) => {
          const o = await lockOrder(trx, p.orderId); if (!o || ['Cancelled', 'Pending'].includes(o.status)) return;
          const map: Record<string, string> = { Shipped: 'Shipped', OutForDelivery: 'Shipped', Delivered: 'Delivered' }; const next = map[p.status]; if (!next || o.status === next || o.status === 'Returned' || o.status === 'PartiallyReturned') return;
          await trx('ecomjs_orders').where({ id: o.id }).update({ status: next, updated_at: new Date(), ...(next === 'Delivered' ? { delivered_at: new Date() } : {}) });
          await toKafka(trx, Topics.Order, o.id, Evt.OrderStatusChanged, { orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, status: next });
        }));
        case Evt.RefundCompleted: return void (await once(env.id, 'refund-ok', async (trx) => {
          const ret: any = await trx('ecomjs_returns').where({ id: p.returnId }).forUpdate().first(); if (!ret) return;   // compensation refunds have no return row
          const o = await lockOrder(trx, ret.order_id); const items: any[] = await trx('ecomjs_return_items').where({ return_id: ret.id });
          await trx('ecomjs_returns').where({ id: ret.id }).update({ status: 'Completed', updated_at: new Date() });
          if (ret.is_cancellation) await trx('ecomjs_orders').where({ id: o.id }).update({ status: 'Cancelled', failure_reason: ret.reason, updated_at: new Date() });
          else {
            for (const i of items) await trx('ecomjs_order_items').where({ id: i.order_item_id }).increment('returned_quantity', i.quantity);
            const left: any[] = await trx('ecomjs_order_items').where({ order_id: o.id }).whereRaw('returned_quantity < quantity').select('id');
            await trx('ecomjs_orders').where({ id: o.id }).update({ status: left.length ? 'PartiallyReturned' : 'Returned', updated_at: new Date() });
          }
          // a timeout-cancellation never committed stock (it was released), so only real returns / cancellations of confirmed orders restock
          if (!String(ret.reason).startsWith('Order processing timed out')) await toRabbit(trx, Queues.InventoryCommands, Cmd.RestockItems, { orderId: o.id, returnId: ret.id, items: items.map((i) => ({ productId: i.product_id, quantity: i.quantity })) });
          await toKafka(trx, Topics.Order, ret.id, Evt.RefundCompleted, { orderId: o.id, returnId: ret.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, amount: Number(ret.refund_amount) });
          if (ret.is_cancellation) await toKafka(trx, Topics.Order, o.id, Evt.OrderCancelled, { orderId: o.id, orderNumber: o.order_number, userId: o.user_id, userEmail: o.user_email, reason: 'Cancelled by you. Your refund has been issued.' });
          ev.ok('saga', 'refund', `return ${ret.id} refunded ${ret.refund_amount}`, { orderId: o.id, returnId: ret.id });
        }));
        case Evt.RefundFailed: return void (await once(env.id, 'refund-failed', async (trx) => {
          const ret: any = await trx('ecomjs_returns').where({ id: p.returnId }).first(); if (!ret) return;
          await trx('ecomjs_returns').where({ id: ret.id }).update({ status: 'RefundFailed', decision_note: String(p.reason).slice(0, 480), updated_at: new Date() });
          await toKafka(trx, Topics.Order, ret.id, Evt.ReturnStatusChanged, { returnId: ret.id, orderId: ret.order_id, orderNumber: ret.order_number, userId: ret.user_id, userEmail: ret.user_email, status: 'RefundFailed' });
          ev.fail('saga', 'refund', `return ${ret.id} refund failed: ${p.reason}`, { returnId: ret.id });
        }));
        default: return;
      }
    },
  });

  /** Timeout watchdog: sagas that stopped moving are compensated (release stock; refund when the customer was already charged). */
  const job = cron.schedule('*/15 * * * * *', async () => {
    try {
      const stuck: any[] = await db('ecomjs_saga').whereIn('state', ['AwaitingInventory', 'AwaitingPayment', 'AwaitingShipment']).where('deadline_at', '<', new Date()).limit(20);
      for (const s of stuck) await db.transaction(async (trx) => {
        const o = await lockOrder(trx, s.order_id); const cur = await sagaOf(trx, s.order_id); if (!o || o.status !== 'Pending' || cur.state !== s.state) return;
        await cancelOrder(trx, o, 'Order processing timed out. Please try again.', `Timeout`, { release: true });
        if (s.state === 'AwaitingShipment') await startCancellation(trx, { ...o, status: 'Cancelled' }, 'Order processing timed out after payment');
        ev.fail('saga', 'timeout', `order ${o.order_number} timed out in ${s.state}`, { orderId: o.id });
      });
    } catch (e) { ev.fail('saga', 'timeout-job', 'watchdog failed', {}, e); }
  });
  return [async () => { job.stop(); await consumer.disconnect(); }];
}
