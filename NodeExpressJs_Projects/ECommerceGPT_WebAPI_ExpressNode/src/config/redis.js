/** Redis (ioredis): cache, sessions-ish temp data, guest-cart cache, rate-limit store, distributed locks, idempotency keys, pub/sub for Socket.IO. */
import Redis from "ioredis";
import { config } from "./environment.js";
import { logger } from "./logger.js";

let client;
let subscriber;
const make = (name) => {
  const r = new Redis(config.redis.url, {
    maxRetriesPerRequest: 2,
    lazyConnect: false,
    enableReadyCheck: true,
    retryStrategy: (n) => Math.min(n * 200, 3000),
  });
  r.on("error", (e) => logger.warn(`redis(${name}) error: ${e.message}`));
  return r;
};
export const redis = () => (client ??= make("main"));
export const redisDuplicate = () => redis().duplicate();
export const closeRedis = async () => {
  await Promise.allSettled([client?.quit(), subscriber?.quit()]);
  client = subscriber = undefined;
};
