/**
 * Idempotency-Key middleware: the first request with a key runs; an identical retry gets the stored response (header Idempotent-Replayed: true);
 * a concurrent duplicate is rejected with 409. State lives in Redis (24 h).
 */
import { redis } from "../config/redis.js";
import { config } from "../config/environment.js";
import { ConflictError, BadRequestError } from "../errors/AppError.js";
import { sha256 } from "../utils/crypto.js";

export const idempotent =
  ({ required = false, ttl = 86400 } = {}) =>
  async (req, res, next) => {
    const key = req.headers["idempotency-key"];
    if (!key) {
      if (required)
        throw new BadRequestError("Idempotency-Key header is required");
      return next();
    }
    if (!config.redis.enabled) return next();
    const k = `idem:${req.user?.id ?? "anon"}:${req.method}:${req.baseUrl}${req.path}:${sha256(String(key)).slice(0, 32)}`;
    const claimed = await redis().set(
      k,
      JSON.stringify({ state: "processing" }),
      "EX",
      ttl,
      "NX",
    );
    if (!claimed) {
      const prev = JSON.parse((await redis().get(k)) || "{}");
      if (prev.state === "done") {
        res.setHeader("Idempotent-Replayed", "true");
        return res.status(prev.status).json(prev.body);
      }
      throw new ConflictError(
        "A request with this Idempotency-Key is still being processed",
      );
    }
    const send = res.json.bind(res);
    res.json = (body) => {
      const ok = res.statusCode < 500;
      (ok
        ? redis().set(
            k,
            JSON.stringify({ state: "done", status: res.statusCode, body }),
            "EX",
            ttl,
          )
        : redis().del(k)
      ).catch(() => {});
      return send(body);
    };
    next();
  };
