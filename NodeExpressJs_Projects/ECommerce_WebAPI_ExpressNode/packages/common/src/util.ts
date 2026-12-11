import { createHash, randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
export const uuid = () => randomUUID();
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const slugify = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
/** Observer pattern: tiny in-process domain-event bus (cross-service events go through Kafka/RabbitMQ). */
export const domainBus = new EventEmitter();
export const wait = async <T>(fn: () => Promise<T | undefined | null>, timeoutMs = 10000, every = 200): Promise<T | undefined> => {
  const end = Date.now() + timeoutMs; while (Date.now() < end) { const v = await fn(); if (v) return v; await sleep(every); } return undefined;
};
