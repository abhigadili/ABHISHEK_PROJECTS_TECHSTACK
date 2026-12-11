import { z } from 'zod';

import { Cmd, Evt, Queues, Topics } from '@ecomjs/contracts';
import { ApiRouter, Db, Migration, clampPage, consumeRabbit, events, handleOnce, outboxMigration, paged, requireUser, runService, startKafkaConsumer, toRabbit, uuid } from '@ecomjs/common';

const migrations: Migration[] = [outboxMigration, {
  id: '001_notification_schema',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_notifications (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, user_email VARCHAR(190) NULL, channel VARCHAR(10) NOT NULL, type VARCHAR(40) NOT NULL, subject VARCHAR(200) NOT NULL,
      body VARCHAR(1000) NOT NULL, is_read TINYINT(1) NOT NULL DEFAULT 0, delivery_status VARCHAR(10) NOT NULL DEFAULT 'Sent', related_id VARCHAR(64) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      INDEX ix_not_user (user_id, created_at), INDEX ix_not_type (type)) ENGINE=InnoDB`);
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_audit_log (id CHAR(36) PRIMARY KEY, service VARCHAR(40) NOT NULL, action VARCHAR(60) NOT NULL, entity_id VARCHAR(64) NULL, user_id VARCHAR(64) NULL, details VARCHAR(500) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), INDEX ix_audit_created (created_at)) ENGINE=InnoDB`);
  },
}];
const dto = (n: any) => ({ id: n.id, channel: n.channel, type: n.type, subject: n.subject, body: n.body, isRead: !!n.is_read, createdAt: n.created_at });
const money = (v: unknown) => Number(v ?? 0).toFixed(2);

function routers(db: Db) {
  const r = new ApiRouter('Notifications'); const q = z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), type: z.string().optional(), unreadOnly: z.enum(['true', 'false']).optional() });
  r.get('/notifications/mine', { auth: 'user', summary: 'My notifications', query: q }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    return paged(db('ecomjs_notifications').where({ user_id: requireUser(req).id }).modify((b) => { if (req.q.unreadOnly === 'true') b.where({ is_read: 0 }); }).orderBy('created_at', 'desc'), page, pageSize, dto);
  });
  r.post('/notifications/mine/read-all', { auth: 'user', summary: 'Mark all as read' }, async (req, res) => { await db('ecomjs_notifications').where({ user_id: requireUser(req).id, is_read: 0 }).update({ is_read: 1 }); res.status(204).end(); });
  r.get('/notifications/audit', { auth: 'Staff', summary: 'Audit log (from Kafka audit events)', query: q }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    return paged(db('ecomjs_audit_log').orderBy('created_at', 'desc'), page, pageSize, (a: any) => ({ service: a.service, action: a.action, entityId: a.entity_id, userId: a.user_id, details: a.details, createdAt: a.created_at }));
  });
  r.get('/notifications', { auth: 'Staff', summary: 'All notifications', query: q }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    return paged(db('ecomjs_notifications').modify((b) => { if (req.q.type) b.where({ type: req.q.type }); }).orderBy('created_at', 'desc'), page, pageSize, (n: any) => ({ ...dto(n), userId: n.user_id, deliveryStatus: n.delivery_status }));
  });
  return [r];
}

runService({
  name: 'notification', migrations, routers: (c) => routers(c.db),
  setup: async (c) => {
    const ev = events(c.log);
    /** Email worker: RabbitMQ queue -> (mock) SMTP. Failures retry with backoff, then land in the dead-letter queue. */
    await consumeRabbit(c.log, Queues.NotificationEmail, async (env) => {
      if (env.type !== Cmd.SendEmail) return; const m = env.payload;
      if (/fail-email/.test(m.to ?? '')) throw new Error('SMTP rejected the recipient (simulated)');
      await c.db('ecomjs_notifications').where({ id: m.notificationId }).update({ delivery_status: 'Sent' });
      ev.ok('notification', 'email', `email "${m.subject}" delivered to ${m.to}`, { notificationId: m.notificationId });
    }, { maxRetries: 3 });
    const add = async (trx: any, n: { userId: string; email?: string; channel: 'inapp' | 'email'; type: string; subject: string; body: string; relatedId?: string }) => {
      const id = uuid(); const email = n.channel === 'email';
      await trx('ecomjs_notifications').insert({ id, user_id: n.userId, user_email: n.email ?? null, channel: n.channel, type: n.type, subject: n.subject, body: n.body, delivery_status: email ? 'Queued' : 'Sent', related_id: n.relatedId ?? null });
      if (email && n.email) await toRabbit(trx, Queues.NotificationEmail, Cmd.SendEmail, { notificationId: id, to: n.email, subject: n.subject, body: n.body });
    };
    const both = async (trx: any, base: { userId: string; email?: string; type: string; subject: string; body: string; relatedId?: string }) => { await add(trx, { ...base, channel: 'inapp' }); await add(trx, { ...base, channel: 'email' }); };
    const consumer = await startKafkaConsumer({
      source: 'notification', groupId: 'notification-service', topics: [Topics.User, Topics.Order, Topics.Shipping, Topics.Audit, Topics.Cart, Topics.Payment], log: c.log,
      handler: async (env) => {
        const p = env.payload;
        await handleOnce(c.db, c.log, env.id, 'notification.event', async (trx) => {
          switch (env.type) {
            case Evt.UserRegistered: await add(trx, { userId: p.userId, email: p.email, channel: 'email', type: 'UserRegistered', subject: 'Welcome to ECom!', body: `Hi ${p.firstName}, your account '${p.userName}' is ready.` }); break;
            case Evt.OrderPlaced: await add(trx, { userId: p.userId, email: p.userEmail, channel: 'inapp', type: 'OrderPlaced', subject: `We received your order ${p.orderNumber}`, body: `Total ${money(p.total)}. We are checking stock and payment.`, relatedId: p.orderId }); break;
            case Evt.OrderConfirmed: await both(trx, { userId: p.userId, email: p.userEmail, type: 'OrderConfirmed', subject: `Order ${p.orderNumber} confirmed`, body: `Thanks! Your order is confirmed. Tracking: ${p.trackingNumber ?? 'pending'}.`, relatedId: p.orderId }); break;
            case Evt.OrderCancelled: await both(trx, { userId: p.userId, email: p.userEmail, type: 'OrderCancelled', subject: `Order ${p.orderNumber} was cancelled`, body: p.reason ?? 'Your order was cancelled.', relatedId: p.orderId }); break;
            case Evt.OrderStatusChanged: await add(trx, { userId: p.userId, email: p.userEmail, channel: 'inapp', type: `Order${p.status}`, subject: `Order ${p.orderNumber}: ${p.status}`, body: `Your order status is now ${p.status}.`, relatedId: p.orderId }); break;
            case Evt.RefundCompleted: if (p.userId) await both(trx, { userId: p.userId, email: p.userEmail, type: 'RefundIssued', subject: `Refund of ${money(p.amount)} issued`, body: `We refunded ${money(p.amount)} to your original payment method.`, relatedId: p.returnId }); break;
            case Evt.ReturnStatusChanged: await add(trx, { userId: p.userId, email: p.userEmail, channel: 'inapp', type: 'ReturnUpdate', subject: `Return ${p.status}`, body: `Your return request for order ${p.orderNumber} is now ${p.status}.`, relatedId: p.returnId }); break;
            case Evt.CartAbandoned: await add(trx, { userId: p.userId, email: p.userEmail, channel: 'email', type: 'CartReminder', subject: 'You left something in your cart', body: `You have ${p.itemCount} item(s) waiting in your cart.` }); break;
            case Evt.AuditRecorded: await trx('ecomjs_audit_log').insert({ id: uuid(), service: p.service, action: p.action, entity_id: p.entityId ?? null, user_id: p.userId ?? null, details: String(p.details ?? '').slice(0, 480) }); break;
            default: break;
          }
        });
      },
    });
    return [async () => { await consumer.disconnect(); }];
  },
});
