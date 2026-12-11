import type { Knex } from 'knex';
import type { Logger } from 'pino';
import { correlationId } from './context';
import type { Db, Migration } from './db';
import { events } from './logger';
import { makeEnvelope, publishKafka, publishRabbit } from './messaging';
import { sleep, uuid } from './util';

/** Transactional outbox + idempotent inbox (both tables live in every service database). */
export const outboxMigration: Migration = {
  id: '000_outbox_inbox',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_outbox (
      id CHAR(36) PRIMARY KEY, route VARCHAR(10) NOT NULL, destination VARCHAR(160) NOT NULL, msg_key VARCHAR(160) NULL, type VARCHAR(80) NOT NULL,
      payload JSON NOT NULL, correlation_id VARCHAR(64) NULL, status VARCHAR(12) NOT NULL DEFAULT 'pending', attempts INT NOT NULL DEFAULT 0, last_error VARCHAR(500) NULL,
      created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), sent_at DATETIME(3) NULL, INDEX ix_outbox_status (status, created_at)) ENGINE=InnoDB`);
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_inbox (
      message_id VARCHAR(64) NOT NULL, consumer VARCHAR(80) NOT NULL, processed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY (message_id, consumer)) ENGINE=InnoDB`);
  },
};

type Trx = Knex.Transaction | Db;
export const toKafka = (trx: Trx, topic: string, key: string, type: string, payload: unknown) =>
  trx('ecomjs_outbox').insert({ id: uuid(), route: 'kafka', destination: topic, msg_key: key, type, payload: JSON.stringify(payload), correlation_id: correlationId() ?? null });
export const toRabbit = (trx: Trx, queue: string, type: string, payload: unknown) =>
  trx('ecomjs_outbox').insert({ id: uuid(), route: 'rabbit', destination: queue, msg_key: null, type, payload: JSON.stringify(payload), correlation_id: correlationId() ?? null });

/** Dispatcher: polls pending rows (FOR UPDATE SKIP LOCKED), publishes, marks sent. At-least-once; consumers dedupe through the inbox. */
export function startOutbox(db: Db, source: string, log: Logger) {
  let stop = false; const ev = events(log);
  const loop = (async () => {
    while (!stop) {
      let worked = 0;
      try {
        await db.transaction(async (trx) => {
          const rows = await trx('ecomjs_outbox').where({ status: 'pending' }).orderBy('created_at').limit(50).forUpdate().skipLocked();
          for (const r of rows) {
            const payload = typeof r.payload === 'string' ? JSON.parse(r.payload) : r.payload;
            const id = r.id; const env = makeEnvelope(source, r.type, payload, id); env.correlationId = r.correlation_id || undefined;
            try {
              if (r.route === 'kafka') await publishKafka(source, log, r.destination, r.msg_key || id, env); else await publishRabbit(log, r.destination, env);
              await trx('ecomjs_outbox').where({ id }).update({ status: 'sent', sent_at: trx.fn.now(3), attempts: r.attempts + 1 }); worked++;
              ev.ok('outbox', 'dispatch', `${r.type} -> ${r.destination}`, { messageId: id, messageType: r.type });
            } catch (e) {
              const attempts = r.attempts + 1;
              await trx('ecomjs_outbox').where({ id }).update({ attempts, last_error: String((e as Error).message).slice(0, 480), status: attempts >= 20 ? 'failed' : 'pending' });
              ev.fail('outbox', 'dispatch', `${r.type} -> ${r.destination} (attempt ${attempts})`, { messageId: id, messageType: r.type }, e);
              break;   // keep ordering: stop this batch, retry next tick
            }
          }
        });
      } catch (e) { log.warn({ err: (e as Error).message }, 'outbox poll failed'); await sleep(2000); }
      await sleep(worked ? 50 : 400);
    }
  })();
  return { stop: async () => { stop = true; await loop; } };
}

/** Inbox: run `fn` exactly once per (messageId, consumer) in one transaction with the business change. */
export async function handleOnce(db: Db, log: Logger, messageId: string, consumer: string, fn: (trx: Knex.Transaction) => Promise<void>): Promise<boolean> {
  return db.transaction(async (trx) => {
    const r = await trx.raw('INSERT IGNORE INTO ecomjs_inbox (message_id, consumer) VALUES (?, ?)', [messageId, consumer]);
    const affected = (r[0] as any).affectedRows;
    if (!affected) { events(log).ok('inbox', 'dedup', `duplicate ${messageId} ignored by ${consumer}`, { messageId, consumer }); return false; }
    await fn(trx); return true;
  });
}
