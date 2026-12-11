import cluster from 'node:cluster';
import os from 'node:os';
import type { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import swaggerUi from 'swagger-ui-express';
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';
import { z } from 'zod';
import { AppError, ApiRouter, SERVICES, ServiceClient, ServiceName, bearer, cfg, closeKafka, closeRabbit, closeRedis, correlationId, createLogger, createService, flushLogs, maskDeep, maskText, redis, serviceUrl, unauthorized, verifyToken } from '@ecomjs/common';

const log = createLogger('gateway');
const limiter = (name: string, limit: number) => rateLimit({ windowMs: 60_000, limit, standardHeaders: true, legacyHeaders: false, passOnStoreError: true,
  store: new RedisStore({ sendCommand: (...a: string[]) => redis().call(a[0], ...a.slice(1)) as Promise<any>, prefix: `rl:gw:${name}:` }), handler: (_q, _r, next) => next(new AppError(429, 'Too many requests', `Too many ${name} requests. Slow down.`)) });
const own = new ApiRouter('Gateway'); const logsRouter = new ApiRouter('ClientLogs');
const webLog = createLogger('web-ui');
const sc = new ServiceClient('identity', log, { clientId: 'gateway' });
const client = (n: ServiceName) => new ServiceClient(n, log, { clientId: 'gateway', timeoutMs: 5000, retries: 1 });
const [cOrder, cCatalog, cInventory, cPayment, cReview, cIdentity, cShipping] = (['order', 'catalog', 'inventory', 'payment', 'review', 'identity', 'shipping'] as ServiceName[]).map(client);

// ------------------------------------------------------------------ own endpoints
own.get('/gateway/info', { auth: 'anonymous', summary: 'Gateway and downstream health' }, async () => {
  const names = Object.keys(SERVICES) as ServiceName[];
  const health = await Promise.all(names.map(async (n) => { try { const r = await fetch(`${serviceUrl(n)}/health/live`, { signal: AbortSignal.timeout(1500) }); return { name: n, port: SERVICES[n], status: r.ok ? 'Up' : 'Down' }; } catch { return { name: n, port: SERVICES[n], status: 'Down' }; } }));
  return { name: 'ECom API Gateway (Express)', version: '1.0.0', issuer: cfg.issuer, services: health, time: new Date().toISOString() };
});
own.get('/admin/dashboard', { auth: 'Staff', summary: 'Aggregated admin dashboard (fan-out to 6 services, tolerant to partial failure)' }, async (req) => {
  const user = req.user!; const degraded: string[] = [];
  const get = async <T>(name: string, p: Promise<T>): Promise<T | null> => { try { return await p; } catch (e) { degraded.push(name); log.warn({ section: name, err: (e as Error).message }, 'dashboard section unavailable'); return null; } };
  const [sales, catalog, lowStock, payments, users, reviews] = await Promise.all([
    get('sales', cOrder.ok('GET', '/api/v1/orders/stats', { service: true })), get('catalog', cCatalog.ok('GET', '/api/v1/catalog/stats', { service: true })), get('lowStock', cInventory.ok<any[]>('GET', '/api/v1/inventory/low-stock', { service: true })),
    get('payments', cPayment.ok('GET', '/api/v1/payments/stats', { service: true })), user.roles.includes('Admin') ? get('users', cIdentity.ok('GET', '/api/v1/admin/users/stats', { token: user.token })) : Promise.resolve(null), get('reviews', cReview.ok('GET', '/api/v1/reviews/stats', { service: true })),
  ]);
  return { generatedAt: new Date().toISOString(), sales, catalog, lowStock: lowStock ?? [], payments, users, reviews, ...(degraded.length ? { degraded } : {}), correlationId: correlationId() };
});
own.get('/aggregate/orders/:id', { auth: 'user', summary: 'Order + payment + shipment in one call (caller token is forwarded: ownership rules still apply)' }, async (req) => {
  const t = req.user!.token; const id = req.params.id;
  const order = await cOrder.ok('GET', `/api/v1/orders/${id}`, { token: t });
  const [payment, shipment] = await Promise.all([cPayment.request('GET', `/api/v1/payments/order/${id}`, { token: t }), cShipping.request('GET', `/api/v1/shipments/order/${id}`, { token: t })]);
  return { order, payment: payment.status === 200 ? payment.body : null, shipment: shipment.status === 200 ? shipment.body : null };
});

// ------------------------------------------------------------------ browser log intake
const clean = (s: unknown, max: number) => String(s ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').slice(0, max);
const evSchema = z.object({ level: z.string().optional(), message: z.string().optional(), unit: z.string().optional(), route: z.string().optional(), correlationId: z.string().optional(), userId: z.string().optional(), timestamp: z.string().optional(), stack: z.string().optional(), build: z.string().optional(), data: z.record(z.unknown()).optional() });
logsRouter.post('/client-logs', { auth: 'anonymous', middleware: [limiter('client-logs', 120)], summary: 'Batched browser log events (<= 50), sanitised and masked; written with service=web-ui', body: z.object({ unit: z.string().optional(), events: z.array(evSchema).min(1) }) }, async (req, res) => {
  let n = 0;
  for (const e of req.body.events.slice(0, 50)) {
    const level = ({ debug: 'debug', warn: 'warn', warning: 'warn', error: 'error' } as Record<string, string>)[(e.level ?? 'info').toLowerCase()] ?? 'info';
    const data = e.data ? maskDeep(Object.fromEntries(Object.entries(e.data).slice(0, 20).map(([k, v]) => [clean(k, 60), clean(typeof v === 'object' ? JSON.stringify(v) : v, 300)]))) : undefined;
    (webLog as any)[level]({ event: { category: 'client', action: 'log', outcome: level === 'error' ? 'failure' : 'success' }, unit: clean(e.unit ?? req.body.unit, 40), route: clean(e.route, 200), correlationId: clean(e.correlationId, 64) || undefined, userId: clean(e.userId, 64) || undefined, build: clean(e.build, 20), clientIp: req.ip, clientData: data, stack: e.stack ? maskText(clean(e.stack, 4000)) : undefined }, maskText(clean(e.message, 1500)));
    n++;
  }
  res.status(202); return { accepted: n };
});

// ------------------------------------------------------------------ reverse proxies (mounted after the gateway's own routes)
const ROUTES: Record<ServiceName, string[]> = {
  identity: ['/api/v1/auth', '/api/v1/admin/users', '/connect', '/.well-known'], customer: ['/api/v1/customers'], catalog: ['/api/v1/products', '/api/v1/categories', '/api/v1/brands', '/api/v1/coupons', '/api/v1/catalog', '/uploads'],
  inventory: ['/api/v1/inventory'], cart: ['/api/v1/cart'], order: ['/api/v1/orders', '/api/v1/returns'], payment: ['/api/v1/payments'], shipping: ['/api/v1/shipments'], notification: ['/api/v1/notifications'], review: ['/api/v1/reviews'],
};
// anonymous-by-design endpoints skip edge token validation (a stale token must not block login / registration)
const NO_EDGE_AUTH = [/^\/api\/v1\/auth\/(login|register|refresh|forgot-password|reset-password|confirm-email)$/, /^\/connect\/token$/, /^\/\.well-known\//];
const edgeAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    delete req.headers['x-user-id']; delete req.headers['x-user-roles'];
    const t = bearer(req); if (t && !NO_EDGE_AUTH.some((r) => r.test(req.path))) await verifyToken(t);   // signature, iss/aud/exp, revocation list: reject early
    next();
  } catch (e) { next(e instanceof AppError ? e : unauthorized()); }
};

const proxies = (app: import('express').Express) => {
  app.use(['/api/v1/auth/login', '/connect/token'], limiter('login', 60)); app.use('/api/v1/auth/register', limiter('register', 30)); app.use(['/api/v1/auth/forgot-password', '/api/v1/auth/reset-password'], limiter('password-reset', 20));
  app.get('/docs/:svc/swagger.json', async (req, res, next) => {
    try { const n = String(req.params.svc) as ServiceName; if (!(n in SERVICES)) throw new AppError(404, 'Resource not found', 'Unknown service.'); const r = await fetch(`${serviceUrl(n)}/swagger/v1/swagger.json`, { signal: AbortSignal.timeout(4000) }); res.status(r.status).type('json').send(await r.text()); } catch (e) { next(e instanceof AppError ? e : new AppError(503, 'Service unavailable', 'Service is down.')); }
  });
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(undefined, { explorer: true, swaggerOptions: { urls: (Object.keys(SERVICES) as ServiceName[]).map((n) => ({ url: `/docs/${n}/swagger.json`, name: n })) } }));
  app.use(edgeAuth);
  for (const [name, paths] of Object.entries(ROUTES) as [ServiceName, string[]][]) {
    app.use(createProxyMiddleware({
      target: serviceUrl(name), pathFilter: (p) => paths.some((x) => p === x || p.startsWith(x + '/') || p.startsWith(x + '?')), changeOrigin: false, xfwd: true, proxyTimeout: 30_000, timeout: 35_000,
      on: {
        // keep canonical header casing for clients that look headers up case-sensitively (HTTP itself is case-insensitive)
        proxyRes: (proxyRes, _req, res) => { for (const [lc, canon] of [['etag', 'ETag'], ['location', 'Location'], ['retry-after', 'Retry-After']] as const) { const v = proxyRes.headers[lc]; if (v) { (res as Response).setHeader(canon, v as string); delete proxyRes.headers[lc]; } } },
        proxyReq: (proxyReq, req) => { const cid = correlationId(); if (cid) proxyReq.setHeader('x-correlation-id', cid); fixRequestBody(proxyReq, req as any); },   // headers first: fixRequestBody writes the body
        error: (err, _req, res) => { log.error({ err: (err as Error).message, service: name }, `proxy to ${name} failed`); const r = res as Response; if (!r.headersSent && typeof r.status === 'function') r.status(503).json({ title: 'Service unavailable', status: 503, detail: `${name} service is not reachable.`, correlationId: correlationId() ?? null }); },
      },
    }));
  }
};

function main() {
  const svc = createService({
    name: 'gateway', port: cfg.gatewayPort, routers: [own, logsRouter], late: proxies, rateLimitPerMinute: 6000,
    ready: async () => { await redis().ping(); },
    onStop: async () => { await closeKafka(); await closeRabbit(); await closeRedis(); await flushLogs(); },
  });
  void sc; void svc.start();
}

// optional cluster mode: GATEWAY_CLUSTER=4 starts four workers behind one port (Node cluster module)
const workers = Number(process.env.GATEWAY_CLUSTER || 0);
if (process.argv[2] === 'migrate' || process.argv[2] === 'seed') process.exit(0);
if (workers > 1 && cluster.isPrimary) {
  const n = Math.min(workers, os.cpus().length); for (let i = 0; i < n; i++) cluster.fork();
  cluster.on('exit', (w, code) => { if (code !== 0) cluster.fork(); });
  const stop = () => { for (const w of Object.values(cluster.workers ?? {})) w?.process.kill('SIGTERM'); setTimeout(() => process.exit(0), 3000); };
  process.on('SIGTERM', stop); process.on('SIGINT', stop);
  log.info(`gateway cluster primary started ${n} workers`);
} else main();
