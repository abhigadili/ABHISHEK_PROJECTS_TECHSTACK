/** Express application factory (no listening here: server.js owns the process, which keeps the app testable and cluster-friendly). */
import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "node:path";
import swaggerUi from "swagger-ui-express";
import { config } from "./config/environment.js";
import { httpLogStream } from "./config/logger.js";
import { pingAll } from "./config/database.js";
import { rabbitReady } from "./config/rabbitmq.js";
import { redis } from "./config/redis.js";
import { requestId } from "./middleware/requestId.js";
import { responseFormatter } from "./middleware/responseFormatter.js";
import { globalLimiter } from "./middleware/rateLimit.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { auditMiddleware } from "./modules/audit/audit.service.js";
import { container } from "./core/Container.js";
import { buildOpenApi } from "./core/routing.js";
import { v1Router, v2Router } from "./routes/index.js";
import { createOpsApp } from "./modules/system/ops.app.js";

export function createApp({ jobs } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.isProd ? 1 : false);
  app.set("etag", "strong");
  app.set("query parser", "extended");
  app.set("json spaces", config.isProd ? 0 : 2);

  // ---- security + transport (third-party middleware)
  app.use(requestId);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://cdn.socket.io",
            "https://cdn.jsdelivr.net",
          ],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'", "ws:", "wss:"],
        },
      },
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: (origin, cb) =>
        cb(
          null,
          !origin ||
            config.corsOrigins.includes("*") ||
            config.corsOrigins.includes(origin),
        ),
      credentials: true,
      exposedHeaders: [
        "X-Request-Id",
        "X-Cart-Token",
        "X-RateLimit-Limit",
        "X-RateLimit-Remaining",
        "Retry-After",
      ],
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Cart-Token",
        "Idempotency-Key",
        "X-CSRF-Token",
        "X-API-Key",
        "X-Request-Id",
        "X-Signature",
      ],
    }),
  );
  app.use(
    compression({
      filter: (req, res) =>
        !String(res.getHeader("Content-Type") ?? "").includes(
          "spreadsheetml",
        ) && compression.filter(req, res),
    }),
  );
  app.use(
    morgan(
      ":method :url :status :res[content-length] - :response-time ms [:req[x-request-id]]",
      { stream: httpLogStream, skip: (req) => req.url.startsWith("/health") },
    ),
  );
  app.use(cookieParser());
  app.use(
    express.json({
      limit: "1mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf.toString("utf8");
      },
    }),
  ); // raw body kept for webhook HMAC verification
  app.use(express.urlencoded({ extended: true, limit: "100kb" }));

  // ---- static files: user uploads + the realtime demo page
  app.use(
    "/static/uploads",
    express.static(path.resolve("uploads"), {
      maxAge: "7d",
      index: false,
      dotfiles: "deny",
      setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
    }),
  );
  app.use("/static", express.static(path.resolve("public"), { maxAge: "1h" }));

  app.use(responseFormatter);

  // ---- health / docs (outside the rate limiter and the API prefix)
  app.get("/health/live", (req, res) =>
    res
      .status(200)
      .json({
        status: "ok",
        uptime: Math.round(process.uptime()),
        pid: process.pid,
        requestId: req.id,
      }),
  );
  app.get("/health/ready", async (req, res) => {
    const db = await pingAll();
    let cache = "disabled";
    if (config.redis.enabled) {
      try {
        cache = (await redis().ping()) === "PONG" ? "up" : "down";
      } catch {
        cache = "down";
      }
    }
    const dbOk = Object.values(db).every((v) => v === "up");
    res
      .status(dbOk ? 200 : 503)
      .json({
        status: dbOk ? "ready" : "degraded",
        databases: db,
        redis: cache,
        rabbitmq: config.rabbit.enabled
          ? rabbitReady()
            ? "up"
            : "down"
          : "disabled",
        kafka: config.kafka.enabled ? "enabled" : "disabled",
        requestId: req.id,
      });
  });
  let spec;
  const getSpec = () =>
    (spec ??= buildOpenApi({
      title: "ECommerce GPT API",
      version: "1.0.0",
      serverUrl: `${config.publicUrl}/api/v1`,
      description:
        "Modular-monolith e-commerce backend. All JSON responses use the envelope { success, data, meta?, requestId }.",
    }));
  app.get("/openapi.json", (_req, res) => res.json(getSpec()));
  app.use("/docs", swaggerUi.serve, (req, res, next) =>
    swaggerUi.setup(getSpec(), {
      customSiteTitle: "ECommerce GPT API",
      swaggerOptions: { persistAuthorization: true },
    })(req, res, next),
  );
  app.get("/", (_req, res) =>
    res.json({
      name: config.appName,
      version: "1.0.0",
      docs: "/docs",
      openapi: "/openapi.json",
      health: ["/health/live", "/health/ready"],
      api: ["/api/v1", "/api/v2"],
      realtimeDemo: "/static/tracking.html",
    }),
  );

  // ---- API
  const api = express.Router();
  api.use(globalLimiter());
  api.use(auditMiddleware(() => container.resolve("auditService")));
  api.use("/v1", v1Router());
  api.use("/", v2Router());
  app.use("/api", api);
  if (jobs) app.use("/api/v1/ops", createOpsApp({ jobs })); // sub-application

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
