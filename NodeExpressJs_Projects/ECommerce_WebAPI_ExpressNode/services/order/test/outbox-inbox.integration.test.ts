// Integration test against a REAL MySQL database (ecomjs_test_order); never touches the service databases.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createDb, handleOnce, outboxMigration, runMigrations, toKafka, toRabbit, createLogger, Db } from '@ecomjs/common';
import { migrations } from '../src/migrations';
import { advance } from '../src/model';

let db: Db; const log = createLogger('test');
before(async () => {
  const root = createDb('order', 'mysql'); await root.raw('CREATE DATABASE IF NOT EXISTS ecomjs_test_order'); await root.destroy();
  db = createDb('order', 'ecomjs_test_order'); await runMigrations(db, migrations);
  for (const t of ['ecomjs_outbox', 'ecomjs_inbox', 'ecomjs_saga', 'ecomjs_orders']) await db(t).del();
});
after(async () => { await db.destroy(); });

test('migrations are idempotent and tracked', async () => { assert.deepEqual(await runMigrations(db, migrations), []); assert.ok((await db('ecomjs_migrations')).length >= 2); void outboxMigration; });
test('outbox rows are written in the same transaction and vanish on rollback', async () => {
  await db.transaction(async (t) => { await toKafka(t, 'ecomjs.order-events', 'k1', 'OrderPlaced', { a: 1 }); await toRabbit(t, 'ecomjs.inventory.commands', 'ReserveStock', { b: 2 }); });
  assert.equal((await db('ecomjs_outbox')).length, 2);
  await assert.rejects(db.transaction(async (t) => { await toKafka(t, 'ecomjs.order-events', 'k2', 'X', {}); throw new Error('boom'); }));
  assert.equal((await db('ecomjs_outbox')).length, 2, 'rolled back');
});
test('inbox: a redelivered message id is processed exactly once', async () => {
  let n = 0; const run = () => handleOnce(db, log, 'msg-1', 'test.consumer', async () => { n++; });
  assert.equal(await run(), true); assert.equal(await run(), false); assert.equal(n, 1);
  await assert.rejects(handleOnce(db, log, 'msg-2', 'test.consumer', async () => { throw new Error('fail'); })); assert.equal(await handleOnce(db, log, 'msg-2', 'test.consumer', async () => { n++; }), true, 'failed handler is retried');
});
test('saga history format and terminal state', async () => {
  const id = '11111111-1111-1111-1111-111111111111';
  await db('ecomjs_orders').insert({ id, order_number: 'ORD-T-1', user_id: 'u', status: 'Pending', subtotal: 1, total: 1, payment_method: 'card', shipping_method: 'standard', shipping_address: '{}' });
  await db('ecomjs_saga').insert({ order_id: id, state: 'AwaitingInventory' });
  await db.transaction(async (t) => { await advance(t, id, 'InventoryReserved', 'AwaitingPayment'); await advance(t, id, 'PaymentFailed', 'Cancelled'); });
  const s = await db('ecomjs_saga').where({ order_id: id }).first();
  assert.equal(s.state, 'Cancelled'); assert.equal(s.history, 'AwaitingInventory[InventoryReserved] > AwaitingPayment[PaymentFailed] > Cancelled'); assert.equal(s.deadline_at, null);
});
