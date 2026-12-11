# 04 - Express features: where each one is used

Express **5.x** (async handlers and rejected promises are forwarded to the error middleware natively; no `express-async-errors`, no try/catch boilerplate).

| Feature | Implementation |
|---|---|
| Router, modular routing | each module exports a router built by `defineRoutes({ tag, prefix, router, routes })`; `routes/index.js` mounts them under `/api/v1`; `products.v2.routes.js` mounts under `/api/v2` |
| Route chaining | the DSL registers routes per path with `router.route(path).get(...).patch(...).delete(...)` (declaration order matters: literal paths such as `/products/featured` are registered before `/products/:id`) |
| Route parameters, query | `:id`, `:code` etc. validated and coerced by zod (`params` schema), `?page&pageSize&sort&q&...` validated by a `query` schema; because `req.query` is a getter in Express 5, the validator replaces it with `Object.defineProperty` |
| Application-level middleware | `requestId`, `helmet`, `cors`, `compression`, `morgan` (to winston), `cookie-parser`, `express.json` (with raw-body capture for webhooks), `responseFormatter`, global rate limiter, `audit`, static files |
| Router-level middleware | `authenticate(mode)`, `authorize(roles/permissions)`, `validate({body,query,params})`, `idempotency()`, `upload.*`, `csrfProtect` attached per route in the DSL |
| Third-party middleware | helmet, cors, compression, morgan, cookie-parser, express-rate-limit (+ rate-limit-redis), multer, swagger-ui-express, hpp-style parameter handling in `validate` |
| Custom middleware | request-id (accepts/propagates `X-Request-Id`, stores it in `AsyncLocalStorage`), audit logger (mutating requests -> `audit_logs`, bodies masked), response formatter (`res.ok/created/accepted/paginated/noContent`), idempotency, CSRF, XSS sanitiser |
| Error-handling middleware | one 4-arg `errorHandler`: maps `AppError`, zod, Sequelize (validation/unique/FK/optimistic-lock), Multer, JSON-parse and unknown errors to the standard error envelope; stack only in development; 404 handler before it |
| Request validation | zod 4 schemas per route; the same schemas generate the OpenAPI document (`z.toJSONSchema`) so docs cannot drift |
| Response formatting | `{ success, data, meta?, requestId }`; errors `{ success:false, error:{ code, message, details? }, requestId }` |
| Content negotiation | `reports` endpoints honour `Accept` / `?format=` (`application/json`, `text/csv`, Excel `.xlsx`); invoice endpoint returns PDF; `/system/metrics` returns Prometheus text; `res.format()` is used in the ops sub-app |
| Static serving | `/static/uploads` (cache headers, `nosniff`, no directory listing), `/static` for `public/` (tracking demo page) |
| Sub-applications | `modules/system/ops.app.js` is a separate `express()` app mounted at `/api/v1/ops` with its own middleware, error handler and `app.on('mount')` hook; `/api/v1/ops/ping`, `/api/v1/ops/status` |
| File upload | Multer memory storage, 5 MB limit, MIME allow-list (jpeg/png/webp), magic-byte check, then `StorageProvider` (local or Cloudinary) |
| Cookies | HttpOnly `ecgpt_rt` refresh cookie (path `/api/v1/auth`, SameSite=Strict, Secure in production) and readable `ecgpt_csrf` cookie |
| Sessions/tokens | stateless JWT access token + rotating refresh token rows in `sessions`; no express-session |
| API versioning | `/api/v1` (everything) and `/api/v2` (keyset-paginated product listing as the example of a breaking change); Swagger has path-level server overrides so "Try it out" hits the right base |
| Swagger/OpenAPI | `/docs` (UI) and `/docs.json`; generated from the route registry at boot |
| Health | `/health/live` (process), `/health/ready` (13 DBs, Redis, RabbitMQ, Kafka status; 503 when a required dependency is down) |
| Rate limiting | global 600/min per IP (or user), auth endpoints 30/min; `RateLimit` / `Retry-After` headers; Redis-backed so it holds across cluster workers |
| async errors | every route handler may `throw` or reject; verified via `/system/errors/async` |

## The route DSL (the one piece of custom infrastructure)

```js
defineRoutes({ tag: 'Wishlist', prefix: '/wishlists', router, routes: [
  { method: 'get',  path: '/', auth: 'user', summary: 'My wishlists', handler: (req, res) => res.ok(...) },
  { method: 'post', path: '/:id/items', auth: 'user', body: addItemSchema, params: idParams, handler: ... },
]});
```

Per route: `auth` (`public` | `optional` | `user` | `apiKey`), `roles`, `permission`, `body`/`query`/`params` zod schemas, `headers` (documented, e.g. `Idempotency-Key`), `middleware: []`, `summary`, `handler`. The DSL builds the middleware chain in a fixed, safe order (auth -> authorise -> validate -> custom -> handler) and records the route in the registry, which feeds Swagger and the Postman generator - **251 operations** at the time of writing.

## Response/error examples

```json
{ "success": true, "data": { "id": 7, "name": "Nova X1 5G Smartphone" }, "requestId": "b80dc30b-..." }
{ "success": true, "data": [ ... ], "meta": { "page": 1, "pageSize": 20, "total": 34, "totalPages": 2 }, "requestId": "..." }
{ "success": false, "error": { "code": "BUSINESS_RULE_VIOLATION", "message": "Only 1 unit(s) available", "details": { "available": 1 } }, "requestId": "..." }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Validation failed", "details": [ { "in": "body", "field": "quantity", "message": "..." } ] }, "requestId": "..." }
```

HTTP status map: 400 validation/bad request, 401 unauthenticated, 402 payment failed, 403 forbidden, 404 not found, 409 conflict / concurrent update / bad state transition, 422 business rule, 429 rate limited, 500 unexpected (message hidden in production), 503 dependency unavailable.
