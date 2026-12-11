/** Rate limiting backed by Redis (shared across cluster workers); falls back to in-memory when Redis is disabled. */
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { redis } from "../config/redis.js";
import { config } from "../config/environment.js";
import { TooManyRequestsError } from "../errors/AppError.js";

export const limiter = (name, limit, windowMs = 60_000) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    passOnStoreError: true,
    keyGenerator: (req) =>
      req.user ? `u${req.user.id}` : ipKeyGenerator(req.ip ?? ""),
    ...(config.redis.enabled
      ? {
          store: new RedisStore({
            sendCommand: (...a) => redis().call(a[0], ...a.slice(1)),
            prefix: `rl:${name}:`,
          }),
        }
      : {}),
    handler: (_req, _res, next) =>
      next(new TooManyRequestsError(`Too many ${name} requests, slow down`)),
  });
export const globalLimiter = () => limiter("api", config.rateLimit.perMinute);
export const authLimiter = () =>
  limiter("auth", config.rateLimit.loginPerMinute);
