/** Redis cache-aside with namespace versioning: invalidating a namespace is one INCR instead of scanning keys. Degrades to a direct load if Redis is down. */
import { redis } from "../config/redis.js";
import { config } from "../config/environment.js";
import { logger } from "../config/logger.js";

const nsKey = (ns) => `cache:ns:${ns}`;
export async function cached(ns, key, ttlSeconds, loader) {
  if (!config.redis.enabled) return loader();
  try {
    const v = (await redis().get(nsKey(ns))) || "0";
    const k = `cache:${ns}:${v}:${key}`;
    const hit = await redis().get(k);
    if (hit) return JSON.parse(hit);
    const value = await loader();
    if (value !== undefined)
      await redis().set(k, JSON.stringify(value), "EX", ttlSeconds);
    return value;
  } catch (e) {
    logger.warn(`cache bypass (${ns}): ${e.message}`);
    return loader();
  }
}
export const invalidate = async (...namespaces) => {
  if (!config.redis.enabled) return;
  try {
    await Promise.all(namespaces.map((n) => redis().incr(nsKey(n))));
  } catch (e) {
    logger.warn("cache invalidate failed: " + e.message);
  }
};
