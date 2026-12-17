# API Gateway `appsettings.json` Explained (YARP Reverse Proxy)

**File:** `src/ApiGateway/ECom.Gateway.Api/appsettings.json`
**Used by:** `src/ApiGateway/ECom.Gateway.Api/Program.cs` (plus shared defaults in `src/BuildingBlocks/ECom.Common/Web/ServiceDefaults.cs`)
**Date:** 2026-12-14

---

## 1. What the gateway is

The gateway is the **single front door** of the e-commerce platform. Browsers and front-end apps (Angular, React, Vite, etc.) call **only** `http://localhost:26080`. The gateway then:

1. Applies cross-cutting concerns once: CORS, rate limiting, JWT authentication, token revocation, authorization, correlation IDs, logging, compression.
2. **Forwards (reverse-proxies)** the request to the right microservice (identity, catalog, cart, order, ...).
3. Hosts a few endpoints of its own: aggregation endpoints, a combined Swagger UI, health check, client-log intake.

The reverse proxy engine is **YARP** (Yet Another Reverse Proxy, from Microsoft). It is fully driven by the `ReverseProxy` section of `appsettings.json`:

```csharp
builder.Services.AddReverseProxy()
       .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
...
app.MapReverseProxy();   // last line before app.Run()
```

```
   Browser / SPA
        │  http://localhost:26080/api/v1/products/123
        ▼
 ┌──────────────────────────── API Gateway (26080) ───────────────────────────┐
 │ CorrelationId → Logging → Compression → CORS → RateLimiter → Authentication │
 │ → RevokedToken (Redis) → Authorization → YARP route match → forward         │
 └─────────────────────────────────────────────────────────────────────────────┘
        │  http://localhost:26103/api/v1/products/123   (cluster "catalog")
        ▼
   Catalog service
```

---

## 2. Top-level (non-proxy) settings

| Key | Value | What it does |
|---|---|---|
| `Service:Name` | `gateway` | Logical service name (used in logs/telemetry). |
| `Urls` | `http://localhost:26080` | Port the gateway listens on (`builder.WebHost.UseUrls(...)`). |
| `Auth:Authority` | `http://localhost:26101` | The Identity service (OpenIddict). JWT Bearer auth downloads its signing keys from `{Authority}/.well-known/openid-configuration` and validates the token issuer against it. |
| `Redis:Configuration` | `localhost:26379` | Redis connection. The gateway uses it for the **token blacklist** (`RevokedTokenMiddleware` checks key `revoked:{jti}` written on logout). |
| `Downstream:*` | 10 service URLs | **Not used by YARP.** These feed the named `HttpClient`s (`ds-identity`, `ds-catalog`, ...) used by the `Aggregator` (dashboard / order-bundle endpoints, with retry + circuit breaker). Their keys also generate the Swagger UI dropdown entries (`/docs/{key}/swagger.json`). |
| `RateLimit:PermitLimit` | `600` | Global limit: 600 requests / minute / client, fixed window, no queue → extra requests get **429**. |
| `RateLimit:AuthPermitLimit` | `20` | Stricter `auth` policy: 20 requests / minute / IP for `/api/v1/auth/**` (brute-force protection for login/register). |
| `RateLimit:ClientLogsPermitLimit` | `120` | `client-logs` policy for `POST /api/v1/client-logs`. |
| `Serilog:MinimumLevel` | Information; Microsoft/System/**Yarp** = Warning | Keeps YARP's per-request chatter out of the logs. |
| `AllowedHosts` | `*` | Accept any `Host` header. |
| `Cors:*` | 4 origins, exposed headers, 600 s preflight cache | Which front-ends may call the gateway from a browser; `X-Correlation-Id`, `Location`, `Retry-After` are readable by JS. Credentials (cookies) are not allowed — the SPA sends a Bearer token instead. |
| `Logging:Elasticsearch` | `http://localhost:29200`, prefix `ecom-logs` | Structured logs shipped to Elasticsearch (daily index). |

> **Note:** Service URLs are defined **twice** — in `Downstream` and in `ReverseProxy:Clusters`. If a service port changes, update **both**.

---

## 3. The `ReverseProxy` section — the core

YARP config has two parts:

| Part | Question it answers |
|---|---|
| **Routes** | *Which incoming requests* do I handle, and with what rules (auth, rate limit, path rewrite)? |
| **Clusters** | *Where* do I send them (one or more destination addresses + HTTP client settings)? |

A route points to a cluster through `ClusterId`. Many routes can share one cluster.

### 3.1 Anatomy of a route

```json
"identity-0": {                          // route ID (any unique name)
  "ClusterId": "identity",               // send to cluster "identity"
  "Match": {
    "Path": "/api/v1/auth/{**rest}"      // which URLs this route catches
  },
  "AuthorizationPolicy": "anonymous",    // who is allowed
  "RateLimiterPolicy": "auth"            // which rate-limit policy applies
}
```

| Property | Meaning |
|---|---|
| `ClusterId` | Name of the cluster in `Clusters` to forward to. |
| `Match.Path` | ASP.NET Core route template. `{**rest}` is a **catch-all** that matches everything after the prefix, including slashes — and also matches **nothing** (so `/api/v1/products` and `/api/v1/products/123/images` both match `/api/v1/products/{**rest}`). Match can also filter by `Methods`, `Hosts`, `Headers`, `QueryParameters` (not used here). |
| `AuthorizationPolicy` | `"anonymous"` = reserved YARP name, no login required. `"authenticated"` = custom policy defined in `Program.cs` → `RequireAuthenticatedUser()`; without a valid JWT the gateway returns **401** and the request never reaches the service. |
| `RateLimiterPolicy` | Named policy from `AddRateLimiter(...)`. Only `identity-0` uses `auth`. |
| `Transforms` | Optional request/response rewrites (used only by the `docs-*` routes). |

**Path forwarding:** when a route has no transforms, YARP forwards the **original path and query string unchanged**. `GET /api/v1/orders/42?x=1` → `GET http://localhost:26106/api/v1/orders/42?x=1`. Headers (including `Authorization: Bearer ...` and `X-Correlation-Id`) are forwarded too, and YARP adds `X-Forwarded-For/Proto/Host`.

### 3.2 All routes at a glance

| Route ID | Incoming path | Cluster → address | Auth | Extra |
|---|---|---|---|---|
| identity-0 | `/api/v1/auth/**` | identity → 26101 | anonymous | rate limit `auth` (20/min/IP) |
| identity-1 | `/api/v1/admin/users/**` | identity → 26101 | **authenticated** | |
| identity-2 | `/connect/**` (OAuth token/authorize endpoints) | identity → 26101 | anonymous | |
| identity-3 | `/.well-known/**` (OIDC discovery, JWKS) | identity → 26101 | anonymous | |
| identity-4 | `/account/**` | identity → 26101 | anonymous | |
| customer-0 | `/api/v1/customers/**` | customer → 26102 | **authenticated** | |
| catalog-0..4 | `/api/v1/products`, `categories`, `brands`, `coupons`, `catalog` `/**` | catalog → 26103 | anonymous | |
| catalog-5 | `/uploads/**` (product images) | catalog → 26103 | anonymous | |
| inventory-0 | `/api/v1/inventory/**` | inventory → 26104 | anonymous | |
| cart-0 | `/api/v1/cart/**` | cart → 26105 | **authenticated** | |
| order-0 | `/api/v1/orders/**` | order → 26106 | **authenticated** | |
| order-1 | `/api/v1/returns/**` | order → 26106 | **authenticated** | |
| payment-0 | `/api/v1/payments/**` | payment → 26107 | anonymous | |
| shipping-0 | `/api/v1/shipments/**` | shipping → 26108 | anonymous | |
| notification-0 | `/api/v1/notifications/**` | notification → 26109 | **authenticated** | |
| review-0 | `/api/v1/reviews/**` | review → 26110 | anonymous | |
| docs-{service} (×10) | `/docs/{service}/swagger.json` | that service | anonymous | path rewritten to `/swagger/v1/swagger.json` |

**Important — "anonymous" at the gateway ≠ "public endpoint".** It only means the *gateway* does not enforce login. The JWT is still forwarded, and the downstream service applies its own `[Authorize]` rules. E.g. catalog is anonymous at the gateway so anyone can browse products, but `POST /api/v1/products` is still protected by the catalog service's own admin/staff policy. Same for payments, shipments, inventory, reviews. The gateway is the first line of defence; services are the final one.

### 3.3 The `docs-*` routes and `Transforms`

```json
"docs-catalog": {
  "ClusterId": "catalog",
  "AuthorizationPolicy": "anonymous",
  "Match": { "Path": "/docs/catalog/swagger.json" },
  "Transforms": [ { "PathPattern": "/swagger/v1/swagger.json" } ]
}
```

- Every service exposes its OpenAPI doc at the **same** path `/swagger/v1/swagger.json`, so the gateway needs a unique public path per service.
- Public path `/docs/catalog/swagger.json` → `PathPattern` transform **replaces the whole path** → forwarded as `http://localhost:26103/swagger/v1/swagger.json`.
- In `Program.cs`, the gateway's Swagger UI (`/swagger`) registers one entry per `Downstream` key pointing to `/docs/{key}/swagger.json`. Result: **one Swagger UI for the whole platform**, with a dropdown to switch services, and "Try it out" calls go through the gateway (so auth/rate limits apply).

### 3.4 Clusters

```json
"catalog": {
  "Destinations": {
    "d1": { "Address": "http://localhost:26103" }
  },
  "HttpRequest": {
    "ActivityTimeout": "00:00:30"
  }
}
```

| Property | Meaning |
|---|---|
| `Destinations` | One or more backend instances. Here each cluster has a single instance `d1`. Add `d2`, `d3`... to scale out — YARP will load-balance (default policy: `PowerOfTwoChoices`). |
| `Address` | Base URL; the request path is appended to it. |
| `HttpRequest.ActivityTimeout` | If no data is sent/received on the proxied request for **30 seconds**, YARP cancels it and returns **504 Gateway Timeout**. (Default is 100 s.) |

Not configured here but available: `LoadBalancingPolicy`, `HealthCheck` (active/passive), `SessionAffinity`, `HttpClient` (TLS, max connections). Example for scaling the catalog:

```json
"catalog": {
  "LoadBalancingPolicy": "RoundRobin",
  "HealthCheck": { "Active": { "Enabled": true, "Interval": "00:00:10", "Path": "/health" } },
  "Destinations": {
    "d1": { "Address": "http://localhost:26103" },
    "d2": { "Address": "http://localhost:26203" }
  }
}
```

---

## 4. How a request flows — step by step

Middleware order from `Program.cs`:

```
UseExceptionHandler
→ CorrelationIdMiddleware             (create/read X-Correlation-Id)
→ copy correlation id into request headers (so YARP forwards it)
→ RequestLoggingMiddleware
→ UseResponseCompression
→ UseCors                             (Cors:* settings)
→ UseRateLimiter                      (global 600/min + route policy e.g. "auth")
→ UseAuthentication                   (validate JWT against Auth:Authority)
→ UserLogContextMiddleware
→ RevokedTokenMiddleware              (Redis revoked:{jti} → 401)
→ UseAuthorization                    (route's AuthorizationPolicy)
→ endpoints: own MapGet/MapPost ... then MapReverseProxy()
```

### Example A — `GET /api/v1/cart` with a token

1. Correlation ID assigned, request logged.
2. CORS check passes (origin e.g. `http://localhost:4200`).
3. Rate limiter: under 600/min → continue.
4. JWT validated using signing keys from the identity service.
5. Redis: `revoked:{jti}` not present → continue.
6. Route `cart-0` matched; policy `authenticated` → user is authenticated → OK.
7. YARP forwards to `http://localhost:26105/api/v1/cart` with the same headers.
8. Cart service response is streamed back to the client.

### Example B — same request without a token
Steps 1–5 pass (no user), step 6 fails → **401 Unauthorized** returned by the gateway; the cart service is never called.

### Example C — 25 login attempts in 1 minute from one IP
`/api/v1/auth/login` matches `identity-0` with `RateLimiterPolicy: auth` → after 20 requests → **429 Too Many Requests**.

### Example D — user logged out, then reuses old token
Logout writes `revoked:{jti}` into Redis → `RevokedTokenMiddleware` returns **401 "Token revoked"** before routing. (If Redis is down, the check is skipped — "fail open".)

### Example E — downstream service is down / slow
- Service not running → YARP returns **502 Bad Gateway**.
- Service hangs > 30 s with no activity → **504 Gateway Timeout**.

---

## 5. Gateway's own endpoints (not proxied)

These are mapped *before* `MapReverseProxy()` and are handled by the gateway itself:

| Endpoint | Purpose |
|---|---|
| `GET /` | Redirects to `/swagger`. |
| `GET /swagger` | Combined Swagger UI for all services. |
| `GET /health` | Health check. |
| `GET /api/v1/gateway/info` | Name, engine ("YARP"), number of configured routes. |
| `POST /api/v1/client-logs` | Front-end error/event intake (rate limit `client-logs`). |
| `GET /api/v1/admin/dashboard` | **Aggregation**: calls several services via `Downstream` HttpClients and merges results (Staff only). |
| `GET /api/v1/aggregate/orders/{id}` | **Aggregation**: order + related data in one response (authenticated). |

**Reverse proxy vs aggregation:** proxy = 1 request in → 1 request out to one service. Aggregation = 1 request in → several calls to services → one combined response. That's why there are two sets of URLs (`ReverseProxy:Clusters` for YARP, `Downstream` for the aggregator's resilient HttpClients).

---

## 6. How to add a new service / route

Say a new **wishlist** service runs on port 26111 and exposes `/api/v1/wishlist/...`:

1. Add a cluster:
   ```json
   "wishlist": {
     "Destinations": { "d1": { "Address": "http://localhost:26111" } },
     "HttpRequest": { "ActivityTimeout": "00:00:30" }
   }
   ```
2. Add a route:
   ```json
   "wishlist-0": {
     "ClusterId": "wishlist",
     "Match": { "Path": "/api/v1/wishlist/{**rest}" },
     "AuthorizationPolicy": "authenticated"
   }
   ```
3. Add a docs route (`docs-wishlist`, same pattern as others) for Swagger.
4. Add `"wishlist": "http://localhost:26111"` to `Downstream` so it appears in the Swagger UI dropdown (and is available to the aggregator).
5. Add a CORS origin only if a new front-end host is involved.

No C# code change is needed for steps 1–3 — YARP reads it all from config (and `LoadFromConfig` even reloads changes at runtime when `appsettings.json` is edited).

---

## 7. Observations / gotchas

- **Duplicate URLs**: `Downstream` and `Clusters` both list every service address — keep them in sync (or per-environment override both in `appsettings.Production.json` / environment variables, e.g. `ReverseProxy__Clusters__catalog__Destinations__d1__Address`).
- **Global rate limit partition key**: the shared limiter partitions by the `sub` claim, falling back to IP. But `UseRateLimiter()` runs *before* `UseAuthentication()` in the gateway, so `ctx.User` is not populated yet → in practice the global 600/min limit is **per IP**, not per user. Users behind one NAT/office IP share the bucket.
- **"anonymous" routes rely on downstream auth** for write operations (catalog, payments, inventory, shipping, reviews). Make sure every write endpoint in those services has `[Authorize]`.
- **HTTP only, `RequireHttpsMetadata = false`**: fine for local dev; production should use HTTPS for both the gateway and the authority.
- **Route precedence**: YARP routes are normal ASP.NET Core endpoints; more specific templates win. No overlaps exist today, but avoid adding a broad route like `/api/{**rest}` that could shadow others (or set `Order` on routes).
