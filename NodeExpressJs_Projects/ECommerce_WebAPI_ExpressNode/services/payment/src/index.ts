import { z } from 'zod';

import { Cmd, Evt, PAYMENT_METHODS, Queues, Topics } from '@ecomjs/contracts';
import { ApiRouter, Db, Migration, business, clampPage, consumeRabbit, events, forbidden, handleOnce, isStaff, notFound, outboxMigration, paged, redis, requireUser, round2, runService, sleep, toKafka, uuid } from '@ecomjs/common';

const migrations: Migration[] = [outboxMigration, {
  id: '001_payment_schema',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_payments (id CHAR(36) PRIMARY KEY, order_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, amount DECIMAL(12,2) NOT NULL, currency CHAR(3) NOT NULL DEFAULT 'INR',
      method VARCHAR(20) NOT NULL, status VARCHAR(20) NOT NULL, transaction_ref VARCHAR(60) NULL, failure_reason VARCHAR(300) NULL, refunded_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL, UNIQUE KEY ux_pay_order (order_id), INDEX ix_pay_status (status)) ENGINE=InnoDB`);
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_refunds (id CHAR(36) PRIMARY KEY, payment_id CHAR(36) NOT NULL, return_id CHAR(36) NULL, amount DECIMAL(12,2) NOT NULL, status VARCHAR(12) NOT NULL, transaction_ref VARCHAR(60) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), UNIQUE KEY ux_refund_return (payment_id, return_id), CONSTRAINT fk_refund_pay FOREIGN KEY (payment_id) REFERENCES ecomjs_payments(id)) ENGINE=InnoDB`);
  },
}];

// ------------------------------------------------------------------ Strategy + Adapter: one provider adapter per payment method
class TransientGatewayError extends Error {}
class DeclinedError extends Error {}
interface Provider { method: string; name: string; charge(p: { orderId: string; amount: number; token?: string }): Promise<string> }
const ref = (prefix: string) => `${prefix}_${uuid().replace(/-/g, '').slice(0, 25)}`;
const tokenProvider = (method: string, name: string, prefix: string): Provider => ({
  method, name,
  async charge({ orderId, token }) {
    if (!token) throw new DeclinedError('A payment token is required.');
    if (token === 'tok_decline') throw new DeclinedError('Your card was declined by the issuer.');
    if (token === 'tok_flaky') { const n = await redis().incr(`flaky:${orderId}`); await redis().expire(`flaky:${orderId}`, 600); if (n <= 2) throw new TransientGatewayError('gateway timeout (simulated)'); }
    else if (token !== 'tok_ok') throw new DeclinedError('Unknown payment token.');
    return ref(prefix);
  },
});
const providers: Record<string, Provider> = {
  card: tokenProvider('card', 'Credit / Debit card', 'ch'), upi: tokenProvider('upi', 'UPI', 'upi'), netbanking: tokenProvider('netbanking', 'Net banking', 'nb'), wallet: tokenProvider('wallet', 'Wallet', 'wl'),
  cod: { method: 'cod', name: 'Cash on delivery', async charge() { return ref('cod'); } },
};

const dto = async (db: Db, p: any) => ({
  orderId: p.order_id, userId: p.user_id, amount: Number(p.amount), currency: p.currency, method: p.method, status: p.status, transactionRef: p.transaction_ref, failureReason: p.failure_reason, refundedAmount: Number(p.refunded_amount),
  refunds: (await db('ecomjs_refunds').where({ payment_id: p.id }).orderBy('created_at')).map((r: any) => ({ id: r.id, returnId: r.return_id, amount: Number(r.amount), status: r.status, transactionRef: r.transaction_ref, createdAt: r.created_at })),
  ownerUserId: p.user_id, id: p.id, createdAt: p.created_at, updatedAt: p.updated_at,
});

function routers(db: Db) {
  const r = new ApiRouter('Payments');
  r.get('/payments/methods', { auth: 'anonymous', summary: 'Supported payment methods' }, async () => PAYMENT_METHODS.map((m) => ({ code: m, name: providers[m].name, requiresToken: m !== 'cod' })));
  r.get('/payments/stats', { auth: 'StaffOrService', summary: 'Payment statistics for the dashboard' }, async () => {
    const [rows] = (await db.raw('SELECT status, COUNT(*) AS cnt, SUM(amount) AS amt FROM ecomjs_payments GROUP BY status')) as any; const [[t]] = (await db.raw('SELECT COALESCE(SUM(refunded_amount),0) AS refunded FROM ecomjs_payments')) as any;
    return { byStatus: rows.map((x: any) => ({ status: x.status, count: Number(x.cnt), amount: Number(x.amt) })), totalRefunded: Number(t.refunded) };
  });
  r.get('/payments', { auth: 'Staff', summary: 'All payments', query: z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), status: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize); const res = await paged(db('ecomjs_payments').modify((b) => { if (req.q.status) b.where({ status: req.q.status }); }).orderBy('created_at', 'desc'), page, pageSize);
    return { ...res, items: await Promise.all(res.items.map((p: any) => dto(db, p))) };
  });
  r.get('/payments/order/:orderId', { auth: 'user', summary: 'Payment of an order (owner or staff)' }, async (req) => {
    const p: any = await db('ecomjs_payments').where({ order_id: req.params.orderId }).first(); if (!p) throw notFound('No payment for this order.');
    if (p.user_id !== requireUser(req).id && !isStaff(req.user)) throw forbidden(); return dto(db, p);
  });
  void business; void round2; return [r];
}

runService({
  name: 'payment', migrations, routers: (c) => routers(c.db),
  setup: async (c) => {
    const ev = events(c.log);
    const process = async (msgId: string, p: { orderId: string; userId: string; amount: number; method: string; token?: string }) => {
      const existing: any = await c.db('ecomjs_payments').where({ order_id: p.orderId }).first();
      if (existing) { await handleOnce(c.db, c.log, msgId, 'payment.process', async (trx) => { await toKafka(trx, Topics.Payment, p.orderId, existing.status === 'Failed' ? Evt.PaymentFailed : Evt.PaymentSucceeded, { orderId: p.orderId, transactionRef: existing.transaction_ref, reason: existing.failure_reason }); }); return; }
      const provider = providers[p.method]; let txn: string | undefined; let reason: string | undefined;
      if (!provider) reason = `Unsupported payment method ${p.method}`;
      else {
        // retry with exponential backoff for transient gateway errors (Polly-style); declines are final
        for (let attempt = 1; attempt <= 4 && !txn && !reason; attempt++) {
          try { txn = await provider.charge({ orderId: p.orderId, amount: p.amount, token: p.token }); }
          catch (e) {
            if (e instanceof TransientGatewayError && attempt < 4) { ev.fail('payment', 'charge-retry', `order ${p.orderId} attempt ${attempt}/4: ${e.message}`, { orderId: p.orderId, method: p.method, attempt }); await sleep(250 * 2 ** (attempt - 1)); }
            else reason = e instanceof DeclinedError ? e.message : `Gateway error: ${(e as Error).message}`;
          }
        }
      }
      await handleOnce(c.db, c.log, msgId, 'payment.process', async (trx) => {
        const status = txn ? 'Succeeded' : 'Failed';
        await trx('ecomjs_payments').insert({ id: uuid(), order_id: p.orderId, user_id: p.userId, amount: p.amount, method: p.method, status, transaction_ref: txn ?? null, failure_reason: reason ?? null });
        if (txn) { ev.ok('payment', 'charge', `order ${p.orderId}: ${p.method} charged ${p.amount}`, { orderId: p.orderId, method: p.method, amount: p.amount }); await toKafka(trx, Topics.Payment, p.orderId, Evt.PaymentSucceeded, { orderId: p.orderId, transactionRef: txn }); }
        else { ev.fail('payment', 'charge', `order ${p.orderId}: ${reason}`, { orderId: p.orderId, method: p.method }); await toKafka(trx, Topics.Payment, p.orderId, Evt.PaymentFailed, { orderId: p.orderId, reason }); }
      });
    };
    const refund = (msgId: string, p: { orderId: string; returnId: string; amount: number }) => handleOnce(c.db, c.log, msgId, 'payment.refund', async (trx) => {
      const pay: any = await trx('ecomjs_payments').where({ order_id: p.orderId }).forUpdate().first();
      if (!pay || pay.status === 'Failed' || Number(pay.refunded_amount) + p.amount > Number(pay.amount) + 0.01) {
        ev.fail('payment', 'refund', `order ${p.orderId}: refund of ${p.amount} rejected`, { orderId: p.orderId, returnId: p.returnId });
        await toKafka(trx, Topics.Payment, p.returnId, Evt.RefundFailed, { orderId: p.orderId, returnId: p.returnId, reason: pay ? 'Refund exceeds the captured amount.' : 'No payment found.' }); return;
      }
      const total = round2(Number(pay.refunded_amount) + p.amount); const refundRef = ref('re'); const id = uuid();
      await trx('ecomjs_refunds').insert({ id, payment_id: pay.id, return_id: p.returnId, amount: p.amount, status: 'Succeeded', transaction_ref: refundRef });
      await trx('ecomjs_payments').where({ id: pay.id }).update({ refunded_amount: total, status: total >= Number(pay.amount) - 0.01 ? 'Refunded' : 'PartiallyRefunded', updated_at: new Date() });
      ev.ok('payment', 'refund', `order ${p.orderId}: refunded ${p.amount}`, { orderId: p.orderId, returnId: p.returnId, amount: p.amount });
      await toKafka(trx, Topics.Payment, p.returnId, Evt.RefundCompleted, { orderId: p.orderId, returnId: p.returnId, amount: p.amount, refundId: id });
    });
    await consumeRabbit(c.log, Queues.PaymentCommands, async (env) => { if (env.type === Cmd.ProcessPayment) await process(env.id, env.payload); else if (env.type === Cmd.RefundPayment) await refund(env.id, env.payload); });
    return [];
  },
});
