import Redis from 'ioredis';
import { randomUUID } from 'node:crypto';
import { cfg } from './config';

let client: Redis | undefined;
/** Singleton Redis connection (cart cache, catalogue cache, rate limits, revocation list, locks, idempotency keys, OAuth2 codes). */
export function redis(): Redis {
  if (!client) {
    client = new Redis(cfg.redisUrl, { maxRetriesPerRequest: 2, enableReadyCheck: true, lazyConnect: false, retryStrategy: (n) => Math.min(n * 200, 3000) });
    client.on('error', () => undefined);   // connection problems are surfaced by the calling code / health checks, not as unhandled events
  }
  return client;
}
export const closeRedis = async () => { if (client) { await client.quit().catch(() => undefined); client = undefined; } };

/** Cache-aside: read from Redis, else load, store with TTL. */
export async function cacheAside<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
  try { const hit = await redis().get(key); if (hit !== null) return JSON.parse(hit) as T; } catch { /* cache is best effort */ }
  const v = await loader();
  try { if (v !== undefined) await redis().set(key, JSON.stringify(v), 'EX', ttlSeconds); } catch { /* ignore */ }
  return v;
}
/** Version-stamped invalidation: bump the namespace version instead of scanning keys. */
export const nsVersion = async (ns: string) => (await redis().get(`ver:${ns}`)) || '0';
export const bumpNs = async (ns: string) => { await redis().incr(`ver:${ns}`); };

/** Distributed lock (SET NX PX + Lua compare-and-delete release). */
export async function withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>, waitMs = 5000): Promise<T> {
  const token = randomUUID(); const k = `lock:${key}`; const end = Date.now() + waitMs;
  while (!(await redis().set(k, token, 'PX', ttlMs, 'NX'))) { if (Date.now() > end) throw new Error(`lock timeout: ${key}`); await new Promise((r) => setTimeout(r, 25 + Math.random() * 25)); }
  try { return await fn(); }
  finally { await redis().eval("if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", 1, k, token).catch(() => undefined); }
}
/** First caller wins: used for Idempotency-Key. */
export const claimOnce = async (key: string, ttlSeconds: number) => (await redis().set(`idem:${key}`, '1', 'EX', ttlSeconds, 'NX')) === 'OK';
