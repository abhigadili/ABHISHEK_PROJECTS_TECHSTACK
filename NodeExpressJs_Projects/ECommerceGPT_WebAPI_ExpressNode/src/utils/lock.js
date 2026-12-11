/** Distributed lock on Redis: SET NX PX with an owner token, released by a Lua script that checks ownership (so a slow holder can never free someone else's lock). */
import { redis } from "../config/redis.js";
import { randomToken } from "./crypto.js";
import { ServiceUnavailableError } from "../errors/AppError.js";

const RELEASE = `if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function acquireLock(
  name,
  { ttlMs = 10000, waitMs = 3000, retryMs = 50 } = {},
) {
  const token = randomToken(12);
  const key = `lock:${name}`;
  const until = Date.now() + waitMs;
  do {
    if ((await redis().set(key, token, "PX", ttlMs, "NX")) === "OK")
      return {
        key,
        token,
        release: () => redis().eval(RELEASE, 1, key, token),
      };
    await sleep(retryMs);
  } while (Date.now() < until);
  return null;
}
/** Runs `fn` while holding the lock; throws 503 when it cannot be acquired in time. */
export async function withLock(name, fn, opts) {
  const lock = await acquireLock(name, opts);
  if (!lock)
    throw new ServiceUnavailableError(
      `Resource is busy (${name}), please retry`,
    );
  try {
    return await fn();
  } finally {
    await lock.release().catch(() => {});
  }
}
/** Non-blocking variant for scheduled jobs: only ONE instance in the cluster runs the job per tick. */
export async function runExclusive(name, ttlMs, fn) {
  const lock = await acquireLock(name, { ttlMs, waitMs: 0 });
  if (!lock) return { skipped: true };
  try {
    return { skipped: false, result: await fn() };
  } finally {
    await lock.release().catch(() => {});
  }
}
