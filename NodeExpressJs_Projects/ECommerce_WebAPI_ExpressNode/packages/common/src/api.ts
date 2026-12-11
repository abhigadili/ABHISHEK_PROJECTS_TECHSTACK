import compression from 'compression';
import cors from 'cors';
import express, { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import helmet from 'helmet';
import http from 'node:http';
import swaggerUi from 'swagger-ui-express';
import { ZodError, ZodTypeAny } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { authorize, AuthPolicy } from './auth';
import { cfg } from './config';
import { newCorrelationId, runWithContext, correlationId } from './context';
import { AppError } from './errors';
import { createLogger, events, flushLogs } from './logger';
import { redis } from './redis';

export interface RouteDef { auth: AuthPolicy; summary?: string; body?: ZodTypeAny; query?: ZodTypeAny; headers?: string[]; consumes?: string; internal?: boolean; middleware?: RequestHandler[]; raw?: boolean }
/** Request with string-typed route params (our paths only use plain :name segments). */
export type Req = Request<Record<string, string>>;
export type Handler = (req: Req, res: Response) => unknown | Promise<unknown>;
interface OpDoc { method: string; path: string; def: RouteDef; tag: string }
type Method = 'get' | 'post' | 'put' | 'patch' | 'delete';

const toOpenApiPath = (p: string) => p.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
const absolute = /^\/(connect|\.well-known|api|health|internal)/;

/** Route DSL: one call registers the handler, the authorisation policy, validation and the OpenAPI operation. */
export class ApiRouter {
  readonly router: Router = express.Router(); readonly ops: OpDoc[] = [];
  constructor(readonly tag: string, readonly prefix = '/api/v1') {}
  private add(method: Method, path: string, def: RouteDef, handler: Handler) {
    const full = absolute.test(path) ? path : this.prefix + path;
    this.ops.push({ method, path: toOpenApiPath(full), def, tag: this.tag });
    const validate: RequestHandler = (req, _res, next) => {
      try { req.q = def.query ? def.query.parse(req.query) : req.query; if (def.body) req.body = def.body.parse(req.body ?? {}); next(); } catch (e) { next(e); }
    };
    const run: RequestHandler = async (req, res, next) => { try { const r = await handler(req as Req, res); if (r !== undefined && !res.headersSent) res.json(r); } catch (e) { next(e); } };
    this.router[method](full, authorize(def.auth), ...(def.middleware || []), validate, run);
  }
  get = (p: string, d: RouteDef, h: Handler) => this.add('get', p, d, h);
  post = (p: string, d: RouteDef, h: Handler) => this.add('post', p, d, h);
  put = (p: string, d: RouteDef, h: Handler) => this.add('put', p, d, h);
  patch = (p: string, d: RouteDef, h: Handler) => this.add('patch', p, d, h);
  delete = (p: string, d: RouteDef, h: Handler) => this.add('delete', p, d, h);
}

export function buildOpenApi(title: string, routers: ApiRouter[]) {
  const paths: Record<string, any> = {};
  for (const r of routers) for (const op of r.ops) {
    const params: any[] = [...[...op.path.matchAll(/\{(\w+)\}/g)].map((m) => ({ name: m[1], in: 'path', required: true, schema: { type: 'string' } }))];
    if (op.def.query) { const js: any = zodToJsonSchema(op.def.query, { target: 'openApi3' }); for (const [k, s] of Object.entries<any>(js.properties || {})) params.push({ name: k, in: 'query', required: (js.required || []).includes(k), schema: s }); }
    for (const h of op.def.headers || []) params.push({ name: h, in: 'header', schema: { type: 'string' } });
    const o: any = { tags: [op.tag], summary: op.def.summary || '', parameters: params, responses: { 200: { description: 'OK' } } };
    if (op.def.body) o.requestBody = { content: { [op.def.consumes || 'application/json']: { schema: zodToJsonSchema(op.def.body, { target: 'openApi3' }) } } };
    else if (op.def.consumes) o.requestBody = { content: { [op.def.consumes]: { schema: { type: 'object' } } } };
    if (op.def.auth !== 'anonymous') { o.security = [{ Bearer: [] }]; o['x-auth'] = op.def.auth; }
    if (op.def.internal) o['x-internal'] = true;
    (paths[op.path] ??= {})[op.method] = o;
  }
  return { openapi: '3.0.1', info: { title, version: 'v1' }, paths, components: { securitySchemes: { Bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } } };
}

export interface ServiceOptions {
  name: string; port: number; routers: ApiRouter[]; ready?: () => Promise<void>; onStop?: () => Promise<void>; configure?: (app: express.Express) => void;
  rateLimitPerMinute?: number; corsOrigins?: string[];
  /** mounted after the routers, before the 404 handler (the gateway mounts its reverse proxies here) */
  late?: (app: express.Express) => void;
}
const typed = (e: unknown) => e as { status?: number };

export function createService(o: ServiceOptions) {
  const log = createLogger(o.name); const ev = events(log);
  const app = express(); app.disable('x-powered-by'); app.set('trust proxy', true); app.set('etag', false);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: o.corsOrigins ?? cfg.corsOrigins, credentials: true, exposedHeaders: ['ETag', 'X-Correlation-Id', 'Location', 'Retry-After'], maxAge: 600 }));
  app.use(compression());
  // correlation id + request log (AsyncLocalStorage makes it available to every log line below this point)
  app.use((req, res, next) => {
    const cid = (req.headers['x-correlation-id'] as string) || newCorrelationId();
    res.setHeader('X-Correlation-Id', cid);
    runWithContext({ correlationId: cid }, () => {
      const t0 = process.hrtime.bigint();
      res.on('finish', () => {
        if (req.path.startsWith('/health') || req.path.startsWith('/swagger')) return;
        const ms = Number(process.hrtime.bigint() - t0) / 1e6; const status = res.statusCode;
        const fields = { http: { method: req.method, path: req.path, status, durationMs: Math.round(ms * 10) / 10 } };
        if (status >= 500) ev.fail('http', 'request', `${req.method} ${req.path} -> ${status}`, fields);
        else if (status >= 400) log.warn({ event: { category: 'http', action: 'request', outcome: 'failure' }, ...fields }, `http/request failure: ${req.method} ${req.path} -> ${status}`);
        else ev.ok('http', 'request', `${req.method} ${req.path} -> ${status}`, fields);
      });
      next();
    });
  });
  app.use(express.json({ limit: '1mb', type: ['application/json', 'application/*+json'] }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  const limiter = rateLimit({
    windowMs: 60_000, limit: o.rateLimitPerMinute ?? 3000, standardHeaders: true, legacyHeaders: false,
    store: new RedisStore({ sendCommand: (...args: string[]) => redis().call(args[0], ...args.slice(1)) as Promise<any>, prefix: `rl:${o.name}:` }),
    passOnStoreError: true,
    handler: (_q, _r, next) => next(new AppError(429, 'Too many requests', 'Rate limit exceeded. Try again shortly.')),
  });
  app.use(limiter);

  const health: RequestHandler = async (_req, res) => {
    try { await o.ready?.(); res.json({ status: 'Healthy', service: o.name }); } catch (e) { res.status(503).json({ status: 'Unhealthy', service: o.name, error: (e as Error).message }); }
  };
  app.get('/health', health); app.get('/health/ready', health); app.get('/health/live', (_q, r) => { r.json({ status: 'Live', service: o.name }); });
  o.configure?.(app);

  const doc = buildOpenApi(`ECom ${o.name}`, o.routers);
  app.get('/swagger/v1/swagger.json', (_q, r) => { r.json(doc); });
  app.use('/swagger', swaggerUi.serve, swaggerUi.setup(doc as any));
  for (const r of o.routers) app.use(r.router);
  o.late?.(app);

  app.use((req, _res, next) => next(new AppError(404, 'Resource not found', `No route for ${req.method} ${req.path}`)));
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const cid = correlationId() ?? null; const instance = req.originalUrl.split('?')[0];
    if (err instanceof ZodError) {
      const errors: Record<string, string[]> = {};
      for (const i of err.issues) (errors[i.path.join('.') || 'body'] ??= []).push(i.message);
      return void res.status(400).json({ type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1', title: 'One or more validation errors occurred.', status: 400, errors, instance, correlationId: cid });
    }
    if (err instanceof AppError) return void res.status(err.status).json({ title: err.title, status: err.status, detail: err.message, instance, correlationId: cid, ...(err.extra || {}) });
    if (typed(err).status === 400 || err instanceof SyntaxError) return void res.status(400).json({ title: 'Bad request', status: 400, detail: 'Malformed request body.', instance, correlationId: cid });
    if (typed(err).status === 413) return void res.status(413).json({ title: 'Payload too large', status: 413, instance, correlationId: cid });
    ev.fail('http', 'unhandled-error', `${req.method} ${instance}`, { http: { method: req.method, path: instance } }, err);
    res.status(500).json({ title: 'An unexpected error occurred.', status: 500, detail: 'See the logs with this correlation id.', instance, correlationId: cid });
  });

  let server: http.Server | undefined;
  const start = () => new Promise<void>((resolve) => {
    server = app.listen(o.port, () => { ev.ok('service', 'start', `${o.name} listening on :${o.port}`, { port: o.port }); resolve(); });
    let closing = false;
    const shutdown = async (sig: string) => {
      if (closing) return; closing = true; log.info(`received ${sig}, draining`);
      const t = setTimeout(() => process.exit(1), 10_000); t.unref();
      server?.close(async () => { try { await o.onStop?.(); await flushLogs(); } finally { process.exit(0); } });
      server?.closeIdleConnections?.();
    };
    process.on('SIGTERM', () => void shutdown('SIGTERM')); process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('unhandledRejection', (e) => ev.fail('process', 'unhandled-rejection', String((e as Error)?.message || e), {}, e));
    process.on('uncaughtException', (e) => { ev.fail('process', 'uncaught-exception', e.message, {}, e); });
  });
  return { app, start, log, ev };
}

/** CLI entry: `node dist/index.js [start|migrate|seed]`. */
export async function bootstrap(hooks: { migrate: () => Promise<void>; seed?: () => Promise<void>; start: () => Promise<void> }) {
  const cmd = process.argv[2] || 'start';
  try {
    if (cmd === 'migrate') { await hooks.migrate(); await flushLogs(); process.exit(0); }
    if (cmd === 'seed') { await hooks.migrate(); await hooks.seed?.(); await flushLogs(); process.exit(0); }
    await hooks.migrate(); await hooks.start();
  } catch (e) { process.stderr.write(`startup failed: ${(e as Error).stack || e}\n`); process.exit(1); }
}
