/**
 * Express SUB-APPLICATION: a self-contained mini app (its own settings, middleware stack and error handler) mounted at /api/v1/ops.
 * Admin-only operational endpoints: flush caches, run background jobs on demand, inspect breakers/queues.
 */
import express from "express";
import { authenticate, authorize } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { container } from "../../core/Container.js";
import { auditMiddleware } from "../audit/audit.service.js";
import { invalidate } from "../../utils/cache.js";
import { rabbitReady } from "../../config/rabbitmq.js";
import { config } from "../../config/environment.js";

export function createOpsApp({ jobs }) {
  const ops = express();
  ops.set("json spaces", 2);
  ops.disable("x-powered-by");
  ops.locals.title = "ECommerce GPT ops console"; // sub-app settings are isolated from the parent
  ops.use((req, res, next) => {
    res.setHeader("X-Ops-App", "sub-application");
    next();
  });
  ops.use(
    asyncHandler(authenticate),
    authorize("admin"),
    auditMiddleware(() => container.resolve("auditService")),
  );
  ops.get("/", (req, res) =>
    res.ok({
      app: ops.locals.title,
      mountpath: ops.mountpath,
      endpoints: [
        "GET /jobs",
        "POST /jobs/:name/run",
        "POST /cache/flush",
        "GET /status",
      ],
    }),
  );
  ops.get(
    "/status",
    asyncHandler(async (_req, res) =>
      res.ok({
        redis: config.redis.enabled,
        rabbitmq: rabbitReady(),
        kafka: config.kafka.enabled,
        env: config.env,
        pid: process.pid,
        uptime: Math.round(process.uptime()),
      }),
    ),
  );
  ops.get("/jobs", (_req, res) => res.ok(jobs.list()));
  ops.post(
    "/jobs/:name/run",
    asyncHandler(async (req, res) =>
      res.ok(await jobs.runNow(req.params.name)),
    ),
  );
  ops.post(
    "/cache/flush",
    express.json(),
    asyncHandler(async (req, res) => {
      const ns = req.body?.namespaces ?? [
        "products",
        "categories",
        "brands",
        "cms",
        "settings",
        "discounts",
        "shipping",
        "tax",
        "analytics",
        "coupons",
      ];
      await invalidate(...ns);
      res.ok({ flushed: ns });
    }),
  );
  ops.use((err, req, res, next) => {
    void next;
    res
      .status(err.status ?? 500)
      .json({
        success: false,
        error: { code: err.code ?? "OPS_ERROR", message: err.message },
        requestId: req.id,
      });
  }); // the sub-app's own error handler
  return ops;
}
