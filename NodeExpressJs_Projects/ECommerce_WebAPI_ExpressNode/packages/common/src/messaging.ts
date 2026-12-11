import { Kafka, logLevel, Producer, Consumer } from 'kafkajs';
import amqp from 'amqplib';
import type { Logger } from 'pino';
import { cfg } from './config';
import { correlationId, newCorrelationId, runWithContext } from './context';
import { events } from './logger';
import { uuid, sleep } from './util';
import type { Envelope } from '@ecomjs/contracts';
import { AllTopics, Queues } from '@ecomjs/contracts';

export const makeEnvelope = <T>(source: string, type: string, payload: T, id = uuid()): Envelope<T> => ({ id, type, source, occurredAt: new Date().toISOString(), correlationId: correlationId(), payload });

// ================================================================= Kafka
let kafkaClient: Kafka | undefined; let prod: Producer | undefined; let prodReady: Promise<Producer> | undefined;
const kafka = (clientId: string) => (kafkaClient ??= new Kafka({ clientId, brokers: cfg.kafkaBrokers, logLevel: logLevel.NOTHING, retry: { retries: 8, initialRetryTime: 300 } }));
export async function kafkaProducer(source: string): Promise<Producer> {
  if (prod) return prod;
  prodReady ??= (async () => { const p = kafka(`ecomjs-${source}`).producer({ allowAutoTopicCreation: true, idempotent: false }); await p.connect(); prod = p; return p; })().catch((e) => { prodReady = undefined; throw e; });
  return prodReady;
}
export async function ensureTopics(source: string, topics: string[] = [...AllTopics]) {
  const admin = kafka(`ecomjs-${source}`).admin(); await admin.connect();
  try { const existing = new Set(await admin.listTopics()); const missing = topics.filter((t) => !existing.has(t)); if (missing.length) await admin.createTopics({ waitForLeaders: true, topics: missing.map((topic) => ({ topic, numPartitions: 3, replicationFactor: 1 })) }); }
  finally { await admin.disconnect(); }
}
export async function publishKafka(source: string, log: Logger, topic: string, key: string, env: Envelope) {
  const ev = events(log);
  try {
    const p = await kafkaProducer(source);
    await p.send({ topic, messages: [{ key, value: JSON.stringify(env), headers: { type: env.type, correlationId: env.correlationId || '' } }] });
    ev.ok('kafka', 'publish', `${env.type} -> ${topic}`, { topic, messageType: env.type, messageId: env.id });
  } catch (e) { ev.fail('kafka', 'publish', `${env.type} -> ${topic}`, { topic, messageType: env.type, messageId: env.id }, e); throw e; }
}
export interface KafkaConsumerOpts { source: string; groupId: string; topics: string[]; log: Logger; handler: (env: Envelope, topic: string) => Promise<void>; maxAttempts?: number }
export async function startKafkaConsumer(o: KafkaConsumerOpts): Promise<Consumer> {
  const ev = events(o.log);
  const c = kafka(`ecomjs-${o.source}`).consumer({ groupId: o.groupId, sessionTimeout: 15000, heartbeatInterval: 3000, retry: { retries: 8 } });
  await c.connect();
  for (const t of o.topics) await c.subscribe({ topic: t, fromBeginning: true });
  await c.run({
    eachMessage: async ({ topic, message, partition }) => {
      if (!message.value) return;
      let env: Envelope; try { env = JSON.parse(message.value.toString()); } catch { ev.fail('kafka', 'consume', 'unparseable message', { topic, partition }); return; }
      await runWithContext({ correlationId: env.correlationId || newCorrelationId() }, async () => {
        const max = o.maxAttempts ?? 3;
        for (let attempt = 1; attempt <= max; attempt++) {
          try { await o.handler(env, topic); ev.ok('kafka', 'consume', `${env.type} <- ${topic}`, { topic, messageType: env.type, messageId: env.id, attempt }); return; }
          catch (e) {
            ev.fail('kafka', 'consume', `${env.type} <- ${topic} (attempt ${attempt}/${max})`, { topic, messageType: env.type, messageId: env.id, attempt }, e);
            if (attempt < max) await sleep(300 * 2 ** attempt);
          }
        }
        try { const p = await kafkaProducer(o.source); await p.send({ topic: `${topic}.dlq`, messages: [{ key: message.key, value: message.value }] }); ev.ok('kafka', 'dead-letter', `${env.type} -> ${topic}.dlq`, { topic }); }
        catch (e) { ev.fail('kafka', 'dead-letter', `${env.type} could not be dead-lettered`, { topic }, e); }
      });
    },
  });
  return c;
}
export const closeKafka = async () => { await prod?.disconnect().catch(() => undefined); prod = undefined; prodReady = undefined; };

// ================================================================= RabbitMQ
type RConn = Awaited<ReturnType<typeof amqp.connect>>; type RChan = Awaited<ReturnType<RConn['createConfirmChannel']>>;
let conn: RConn | undefined; let pubCh: RChan | undefined; let connecting: Promise<void> | undefined;
const regs: { queue: string; log: Logger; handler: (env: Envelope) => Promise<void>; prefetch: number; maxRetries: number }[] = [];
async function connectRabbit(log?: Logger) {
  const c = await amqp.connect(cfg.rabbitUrl); conn = c;
  c.on('error', () => undefined);
  c.on('close', () => { conn = undefined; pubCh = undefined; setTimeout(() => void ensureRabbit(log).then(() => Promise.all(regs.map((r) => attach(r)))).catch(() => undefined), 2000); });
  pubCh = await c.createConfirmChannel();
  for (const q of Object.values(Queues)) await declare(pubCh, q);
}
async function declare(ch: RChan, queue: string) {
  await ch.assertQueue(`${queue}.dlq`, { durable: true });
  await ch.assertQueue(queue, { durable: true, arguments: { 'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': `${queue}.dlq` } });
}
export const ensureRabbit = async (log?: Logger) => { if (conn && pubCh) return; connecting ??= connectRabbit(log).finally(() => { connecting = undefined; }); await connecting; };
export async function publishRabbit(log: Logger, queue: string, env: Envelope) {
  const ev = events(log);
  try {
    await ensureRabbit(log);
    await new Promise<void>((res, rej) => pubCh!.sendToQueue(queue, Buffer.from(JSON.stringify(env)), { persistent: true, contentType: 'application/json', messageId: env.id, correlationId: env.correlationId, headers: { type: env.type } }, (err) => (err ? rej(err) : res())));
    ev.ok('rabbitmq', 'publish', `${env.type} -> ${queue}`, { queue, messageType: env.type, messageId: env.id });
  } catch (e) { ev.fail('rabbitmq', 'publish', `${env.type} -> ${queue}`, { queue, messageType: env.type, messageId: env.id }, e); throw e; }
}
async function attach(r: (typeof regs)[number]) {
  await ensureRabbit(r.log); const ev = events(r.log);
  const ch = await conn!.createChannel(); await declare(ch as unknown as RChan, r.queue); await ch.prefetch(r.prefetch);
  await ch.consume(r.queue, async (m) => {
    if (!m) return;
    let env: Envelope; try { env = JSON.parse(m.content.toString()); } catch { ch.nack(m, false, false); return; }
    const attempt = Number(m.properties.headers?.['x-retry'] || 0);
    await runWithContext({ correlationId: env.correlationId || newCorrelationId() }, async () => {
      try { await r.handler(env); ch.ack(m); ev.ok('rabbitmq', 'consume', `${env.type} <- ${r.queue}`, { queue: r.queue, messageType: env.type, messageId: env.id, attempt: attempt + 1 }); }
      catch (e) {
        if (attempt < r.maxRetries) {
          ev.fail('rabbitmq', 'retry', `${env.type} <- ${r.queue} (retry ${attempt + 1}/${r.maxRetries})`, { queue: r.queue, messageType: env.type, messageId: env.id }, e);
          ch.ack(m); await sleep(400 * 2 ** attempt);
          pubCh?.sendToQueue(r.queue, m.content, { persistent: true, contentType: 'application/json', messageId: env.id, correlationId: env.correlationId, headers: { ...m.properties.headers, 'x-retry': attempt + 1 } });
        } else { ev.fail('rabbitmq', 'dead-letter', `${env.type} <- ${r.queue} moved to DLQ`, { queue: r.queue, messageType: env.type, messageId: env.id }, e); ch.nack(m, false, false); }
      }
    });
  });
}
export async function consumeRabbit(log: Logger, queue: string, handler: (env: Envelope) => Promise<void>, opts: { prefetch?: number; maxRetries?: number } = {}) {
  const r = { queue, log, handler, prefetch: opts.prefetch ?? 5, maxRetries: opts.maxRetries ?? 3 }; regs.push(r); await attach(r);
}
export const closeRabbit = async () => { regs.length = 0; try { await conn?.close(); } catch { /* ignore */ } conn = undefined; pubCh = undefined; };
