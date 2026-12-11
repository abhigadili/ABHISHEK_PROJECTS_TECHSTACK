# Prompt: Build `ECommerce_WebAPI_Dotnet` — .NET E-Commerce Microservices Platform

You are Claude Code. Build a complete, working E-Commerce application in **.NET** using a **microservices architecture** with an **API Gateway**, applying the design patterns and SOLID principles listed below. Do not stop at scaffolding: build it, run it, and verify it end to end against a real database and real brokers before reporting done.

---

## 1. Project location and naming

- Project name: **`ECommerce_WebAPI_Dotnet`**
- Create it at: `~/Documents/PROJECTS_TECKSTACK/DotNet_Projects/ECommerce_WebAPI_Dotnet` (that is, `/Documents/PROJECTS_TECKSTACK/DotNet_Projects` relative to the home folder).
- Use the latest .NET LTS SDK installed on the machine (check `dotnet --list-sdks`; prefer .NET 8 unless a newer LTS is already installed). Do not install SDKs without asking.
- One solution file (`ECommerce_WebAPI_Dotnet.sln`) containing all services, shared libraries, gateway and test projects.

## 2. Hard constraints

1. **NO Docker, NO Kubernetes, NO Grafana, NO monitoring stack** (no Prometheus, no Jaeger, no ELK, no App Insights). The project must run on any other laptop with only locally installed prerequisites. Plain structured console logging (Serilog console/file or built-in `ILogger`) is fine and is not "monitoring".
2. Because Docker is excluded, RabbitMQ, Kafka, Redis and MySQL must run as **locally installed native processes**. Provide scripts (see section 9) to download/start/stop them in a user-space folder where possible (e.g. `tools/` folder, no root needed), and document the native install alternative (apt/brew/winget/zip). Check what is already installed/running first (`ss -ltnp`, `which`) and reuse it. Never use `pkill -f`.
3. **MySQL: separate database per microservice** (database-per-service). The user will supply credentials — **ask for them (or read them from environment/user-secrets) before connecting; do not scavenge credentials from other projects on the machine.** Keep credentials out of source: use `appsettings.Development.json` placeholders + environment variables / `dotnet user-secrets`, plus a git-ignored `.env.local` read by the run scripts.
4. Prefix all tables (e.g. `ecom_`) and name databases `ecom_identity`, `ecom_customer`, `ecom_catalog`, `ecom_inventory`, `ecom_cart`, `ecom_order`, `ecom_payment`, `ecom_shipping`, `ecom_notification`, `ecom_review` so they cannot collide with other projects on the same MySQL server. Use unique, non-conflicting ports (suggest gateway `:33080`, services `:331xx`; check that ports are free and outside the Linux ephemeral range 32768–60999 if bind errors occur — adjust and document).
5. Pragmatic scope: every listed technology must be genuinely used somewhere meaningful (not decorative), but keep each service focused. Quality and a verified working system beat breadth of dead code.

## 3. Business modules (must all be implemented end to end)

Product Catalog · Categories and Brands · Product Inventory · Shopping Cart · Wishlist · Order Management · Payment Processing · Shipping and Delivery · Discounts and Coupons · Reviews and Ratings · Returns and Refunds · Admin Dashboard

## 4. Microservices

| # | Service | Responsibility (owns modules) | DB |
|---|---------|-------------------------------|----|
| 1 | **Identity Service** | Registration, login, roles, JWT issue/refresh, OAuth 2.0 / OpenID Connect provider, ASP.NET Core Identity | `ecom_identity` |
| 2 | **Customer Service** | Customer profile, addresses, **Wishlist** | `ecom_customer` |
| 3 | **Product Catalog Service** | Products, **Categories and Brands**, search/filter/paging, **Discounts and Coupons** | `ecom_catalog` |
| 4 | **Inventory Service** | Stock levels, reservations, release/commit, low-stock | `ecom_inventory` |
| 5 | **Cart Service** | Shopping cart (Redis-backed with MySQL persistence fallback/snapshot), coupon application | `ecom_cart` |
| 6 | **Order Service** | Order lifecycle, **Saga orchestrator**, **Returns and Refunds** requests, order history | `ecom_order` |
| 7 | **Payment Service** | Payment processing (simulated gateway providers), refunds | `ecom_payment` |
| 8 | **Shipping Service** | Shipments, carriers/rates, tracking, delivery status | `ecom_shipping` |
| 9 | **Notification Service** | Consumes events, sends (simulated) email/SMS, stores notification log | `ecom_notification` |
| 10 | **Review Service** | Reviews and ratings, verified-purchase check, rating aggregates | `ecom_review` |

Plus:
- **API Gateway** (`Gateway.Api`) — YARP (preferred) or Ocelot; single public entry point.
- **Admin Dashboard** — implemented as admin-only aggregation endpoints (e.g. `/api/admin/dashboard/*` in the gateway or a dedicated aggregator within Order/Catalog services): sales totals, orders by status, top products, low stock, pending returns, new users. Role `Admin` required. (A UI is not required; Swagger is the interface.)

## 5. Technology stack — each must be used and documented

**ASP.NET Core (use broadly):** minimal hosting model, middleware pipeline (custom exception-handling, correlation-id, request-logging middleware), DI with all lifetimes, options pattern (`IOptions`, validation on start), configuration providers, filters (action/exception/authorization/resource), model binding & validation (FluentValidation + DataAnnotations), routing, API versioning, health checks (`/health` — a plain endpoint, not monitoring tooling), rate limiting, response compression, response caching, CORS, hosted/background services (`BackgroundService`), `IHttpClientFactory`, ProblemDetails (RFC 7807), `IExceptionHandler`.

**Web API (all major features):** controllers with `[ApiController]`, content negotiation, DTOs + AutoMapper/Mapster, pagination/sorting/filtering, PATCH (JSON Patch), file/stream handling where sensible (product image upload to local folder), ETag/conditional requests on at least one endpoint, API versioning (`/api/v1/...`), consistent response envelope or ProblemDetails, minimal API endpoints in at least one service to show both styles.

**Entity Framework Core (all major features):** Code-First with migrations, Fluent API configuration (`IEntityTypeConfiguration`), relationships (1:1, 1:N, N:M), owned types, value converters, shadow properties, global query filters (soft delete, multi-tenant-style), concurrency tokens (`RowVersion`/xmin equivalent for MySQL), interceptors (`SaveChangesInterceptor` for audit fields), `AsNoTracking`, compiled queries, split queries, eager/lazy/explicit loading, raw SQL (`FromSqlInterpolated`), transactions, bulk `ExecuteUpdate/ExecuteDelete`, seeding via `HasData`, TPH inheritance, split/`DbContext` pooling. Provider: **Pomelo.EntityFrameworkCore.MySql** (or the official MySql.EntityFrameworkCore if Pomelo is incompatible with the chosen EF version — verify compatibility first).

**Dapper:** used for **read side of CQRS** and heavy reporting/dashboard queries (multi-mapping, `QueryMultiple`, stored procedures, parameterized queries, transactions). EF = write side, Dapper = read side.

**LINQ (all features):** deferred vs immediate execution, projection (`Select`/`SelectMany`), `GroupBy`, `Join`/`GroupJoin` (left join), `Aggregate`, `Zip`, set operations, `Any/All`, paging (`Skip/Take`), `OrderBy/ThenBy`, query syntax and method syntax, custom `IQueryable` extension methods, `Expression<Func<>>` specifications, dynamic predicate building. Showcase them in a shared `Common.Linq` helpers library and in reporting.

**C# language features (show deliberately and document where):**
- **Generics:** generic repository `IRepository<T>`, generic `Result<T>`, generic specification, generic `PagedList<T>`, constraints (`where T : class, IEntity, new()`), covariance/contravariance in a handler interface.
- **Collections:** `List`, `Dictionary`, `HashSet`, `Queue`, `Stack`, `SortedDictionary`, `ConcurrentDictionary`, `ImmutableList`, `IReadOnlyCollection`, `IEnumerable` with `yield return`, custom collection implementing `IEnumerable<T>`.
- **Delegates:** `Func`/`Action`/`Predicate`, multicast delegates, custom delegate types, lambdas, closures — e.g. pricing-rule pipeline, validation rule chain, retry callbacks.
- **Events:** C# events (`EventHandler<T>`) for in-process domain notifications (e.g. `StockLevelChanged`, `CartItemAdded`) alongside the broker-based integration events; show correct subscribe/unsubscribe.
- **async/await:** end-to-end async, `CancellationToken` propagation, `Task.WhenAll/WhenAny`, `IAsyncEnumerable`, `ValueTask`, `ConfigureAwait`, async streams, `Channel<T>` producer/consumer in a background service, no `.Result`/`.Wait()`.

**Swagger / OpenAPI:** Swashbuckle (or built-in OpenAPI + Scalar/Swagger UI) on every service and aggregated at the gateway, with JWT "Authorize" button, XML comments, examples, versioned docs.

**Testing:** **xUnit** (primary) for unit + integration tests, plus **NUnit** used in at least one dedicated test project (e.g. `Shared.Tests.NUnit` covering the shared library) so both are demonstrated. Use Moq/NSubstitute, FluentAssertions, `WebApplicationFactory` integration tests (use an isolated test database such as `ecom_test_*`, never the dev DBs), and Testcontainers is NOT allowed (no Docker). Aim for meaningful coverage of domain logic, handlers, saga, validators, and auth.

**RabbitMQ:** command/queue-style messaging and the Saga choreography/commands between Order ↔ Inventory ↔ Payment ↔ Shipping (exchanges, queues, routing keys, DLQ + retry queues, publisher confirms, manual acks, durable messages). Use `RabbitMQ.Client` (v7 async API) directly or MassTransit — choose one and document why.

**Kafka:** event streaming for domain/integration events that many consumers care about (e.g. `order-events`, `product-events`, `review-events`, `audit-events` topics) consumed by Notification, Catalog (rating aggregates), Dashboard projections. Use `Confluent.Kafka`; consumer groups, manual offset commit, idempotent consumers, keyed partitions. Run Kafka in **KRaft mode (no ZooKeeper), native, no Docker** from the Apache Kafka binary distribution (requires a JDK — check `java -version`; document it).

**Redis:** cart storage, distributed cache (`IDistributedCache`), rate-limit/idempotency keys, token/refresh blacklist, distributed lock for inventory reservation, pub/sub for cache invalidation. Use `StackExchange.Redis`. Run native `redis-server` (on Windows document Memurai/Redis zip alternative).

**IMemoryCache:** per-process caching of hot, rarely changing data (categories, brands, coupon rules, JWT signing keys/JWKS) with sliding/absolute expiration, size limits, eviction callbacks, and the **two-level cache** (L1 IMemoryCache → L2 Redis → DB) in the catalog service. Document cache-aside implementation.

**Authentication & Authorization:**
- **ASP.NET Core Identity** (`IdentityUser/IdentityRole` with custom fields, password policy, lockout, email-confirmation token flow simulated, refresh tokens table) in Identity Service.
- **JWT** bearer tokens (short-lived access + rotating refresh tokens); asymmetric signing (RS256) with JWKS endpoint so other services validate without sharing a secret.
- **OAuth 2.0 & OpenID Connect:** Identity Service acts as the authorization server/OIDC provider (use **OpenIddict** — self-contained, no Docker, MySQL-capable — or Duende only if licensing is acceptable). Support: authorization code + PKCE, client credentials (service-to-service calls, e.g. Review → Order for verified-purchase), refresh token, password (ROPC) only for the demo login endpoint if you document the trade-off, `.well-known/openid-configuration`, `userinfo`, scopes/claims. Provide an additional optional external-login (Google/GitHub) **configuration stub** that is disabled by default and documented, since real external IdPs need secrets.
- Role- and policy-based authorization (`[Authorize(Roles=...)]`, custom `IAuthorizationHandler`, resource-based authorization e.g. "a customer can only see own orders").
- Gateway validates JWT and forwards identity; services re-validate (defence in depth).

**MySQL:** one database per service (section 4). Provide indexes, FKs, constraints, a few stored procedures/views for Dapper reporting, and UTF8MB4.

## 6. Architecture patterns (implement all, document where)

| Pattern | Where / how |
|---------|-------------|
| **API Gateway** | YARP gateway: routing, JWT validation, rate limiting, request aggregation (admin dashboard, order-details composition), header/correlation propagation, Swagger aggregation |
| **CQRS** | Per service with meaningful logic (Catalog, Order, Inventory at minimum): commands (EF write model) vs queries (Dapper read model) via MediatR (or hand-rolled mediator), pipeline behaviors (validation, logging, transaction, caching) |
| **Event-Driven Architecture** | Integration events over Kafka/RabbitMQ; versioned event contracts in `Shared.Contracts`; idempotent consumers |
| **Outbox Pattern** | Each publishing service writes domain events to an `outbox_messages` table in the same transaction as state change; a background dispatcher publishes to the broker, marks processed, retries; plus **Inbox/idempotency** table on consumers |
| **Saga Pattern** | **Order placement saga** (orchestration in Order Service): create order → reserve inventory → process payment → create shipment → confirm order; compensations: release stock, refund payment, cancel order. Persisted saga state machine with timeouts. **Return/refund saga**: request return → approve → receive → refund payment → restock. Show failure paths in tests (payment declined, out of stock) |
| **Circuit Breaker** | Polly (`Microsoft.Extensions.Http.Resilience`/Polly v8) on all HTTP service-to-service calls and on gateway downstreams; also around broker publish |
| **Retry Pattern** | Polly retry with exponential backoff + jitter for HTTP, DB transient errors (`EnableRetryOnFailure`), broker consumers (retry queue → DLQ) |
| **Factory Pattern** | e.g. `PaymentProviderFactory`, `ShippingCarrierFactory`, `NotificationChannelFactory`, `DbConnectionFactory` for Dapper |
| **Strategy Pattern** | Pricing/discount strategies (percentage, fixed, BOGO, tiered), payment providers (Card/UPI/Wallet/COD simulated), shipping-rate calculators, notification channels |
| Also apply where natural | Repository + Unit of Work, Specification, Decorator (caching repo), Mediator, Builder, Observer (events), Options, Result pattern, Idempotency-Key |

**SOLID:** apply and call out explicitly in docs with concrete examples per principle (SRP: handlers; OCP: strategies/factories; LSP: provider substitution; ISP: small interfaces; DIP: everything via abstractions + DI). Prefer Clean Architecture layout per service: `Domain` / `Application` / `Infrastructure` / `Api`.

## 7. Authentication seed data & API requirements

- **Login and Registration APIs** (`POST /api/v1/auth/register`, `/login`, `/refresh`, `/logout`, `/me`, change password, forgot/reset password simulated).
- Roles: `Admin`, `Customer`, `Seller`/`Manager` (at least Admin, Manager, Customer, with role-based endpoints).
- **Seed users on first startup (idempotent):**
  - **Admin: username `abhig`, password `Pass@123`** (role `Admin`) — make sure the Identity password policy permits this password (≥6 chars, upper, lower, digit, non-alphanumeric).
  - A second admin, a manager and a couple of customers (document all seeded credentials in the README, marked as dev-only).
- Registration creates the Customer profile in Customer Service via an integration event (`UserRegistered`), not a synchronous coupling.
- Seed realistic catalog data (categories, brands, ~30+ products, stock, coupons) via an idempotent seeder.

## 8. Databases and SQL backups (portability requirement)

Maintain a top-level folder **`database-backups/`** (separate from code) containing, per database, plain `.sql` files that let the user recreate everything on another machine **without** running the .NET migrations:
- `schema/` — `CREATE DATABASE` + all tables, indexes, FKs, views, stored procedures, per service.
- `data/` — seed/reference data and (if requested) a dump of current dev data.
- `full-dump/` — complete `mysqldump` per database (`--routines --triggers --events --single-transaction`).
- `00_create_databases_and_user.sql`, `99_restore_all.sh` / `restore-all.ps1` that restore everything in order, plus README explaining usage.
- Regenerate these at the end of the build from the real, verified databases (use `mysqldump`; if unavailable, generate from EF migration scripts `dotnet ef migrations script --idempotent`). Verify the restore actually works by restoring into a scratch database set and running a smoke check.

Do not commit real credentials in these files.

## 9. Run-from-scratch tooling (no Docker)

Create a `scripts/` folder with cross-platform (bash + PowerShell where feasible) scripts:
- `setup-prereqs` — checks `dotnet`, MySQL, Java (for Kafka), Redis, RabbitMQ (Erlang) and prints actionable install instructions; optionally downloads portable Kafka/Redis into `tools/`.
- `start-infra` / `stop-infra` — start/stop Redis, RabbitMQ, Kafka (KRaft) natively, and create Kafka topics and RabbitMQ exchanges/queues.
- `init-databases` — create the databases and apply migrations/SQL backups (reads credentials from env/`.env.local`).
- `start-all` / `stop-all` — build once, then start the gateway and all 10 services on their ports with logs in `logs/`, PID files for clean stop, health-wait loop.
- `run-tests`, `e2e-smoke` — see section 10.

## 10. Verification (required before you say "done")

1. `dotnet build` of the whole solution with **0 errors** and no new warnings you can reasonably fix.
2. All unit + integration tests pass (xUnit and NUnit); report counts.
3. Start infra + all services for real and run an **end-to-end smoke script** (curl/PowerShell or a dedicated test project) through the **gateway** that covers: register → login (`abhig` / `Pass@123`, verify `Admin` role in token) → browse catalog → add to cart (Redis) → apply coupon → place order → watch saga proceed (inventory reserved, payment succeeded, shipment created, notification logged) → review (verified purchase) → return/refund → admin dashboard numbers → negative paths (payment failure triggers compensation, out-of-stock, unauthorized/forbidden, expired token, circuit-breaker open). Report check counts and any bugs the live run caught and fixed.
4. Confirm each broker is really exercised: messages observed on RabbitMQ queues, Kafka topics consumed, Redis keys present, outbox rows processed, inbox dedupe working.
5. Use an **isolated test environment** (separate ports/DB names) so verification never corrupts dev data; if you reuse any already-running dev servers, check which backend/DB they point at first.
6. Regenerate `database-backups/` and verify restore.

## 11. Documentation (mandatory, in `docs/`)

All Markdown docs must use the filename standard **`YYYYMMDDHHmm_<name>.md`** (datetime prefix) — e.g. `202612091030_README.md`; the repo-root `README.md` may additionally exist as a short pointer. Also produce PDF versions only if asked later.

Required documents (explain **what file changed/was added, where, and how/why** — with relative file paths and short code excerpts):
1. **Run-from-scratch guide** — prerequisites on a fresh laptop (Windows/Linux/macOS), installing MySQL/Redis/RabbitMQ/Kafka natively (no Docker), configuring credentials, init DBs (or restoring from `database-backups/`), starting everything, ports table, URLs for Swagger/gateway, seeded logins (incl. `abhig`/`Pass@123`), running tests, stopping, troubleshooting.
2. **Architecture overview** — diagram (Mermaid/ASCII), service map, data ownership, sync vs async communication, request flows.
3. **Technology usage map** — for every technology in section 5 (ASP.NET Core features, EF features, Dapper, LINQ, generics, collections, delegates, events, async/await, Swagger, xUnit/NUnit, RabbitMQ, Kafka, Redis, IMemoryCache, Identity, JWT, OAuth2, OIDC, MySQL): *where* (file paths) and *how* it is used.
4. **Design patterns & SOLID map** — each pattern in section 6 and each SOLID principle with file/class references.
5. **Authentication & authorization guide** — Identity, JWT, OAuth2/OIDC flows (sequence diagrams), roles/policies, how to obtain a token, how gateway/services validate.
6. **Messaging guide** — RabbitMQ exchanges/queues/routing keys, Kafka topics/partitions/consumer groups, event catalogue with payload schemas, outbox/inbox flow, saga state diagrams.
7. **Database guide** — per-service schema/ERD, table prefix convention, migrations, backup/restore procedure.
8. **API reference** — endpoints per service and via the gateway, auth requirements, sample requests.
9. **Testing guide** — test projects, how to run, what is covered.
10. **Change log / file manifest** — running log of which files were created or changed and why (kept current as you build).
11. **Gotchas** — anything non-obvious you hit (port ranges, package version conflicts, broker quirks).

Documentation depth matters more than page count: cover every named subtopic genuinely, with real file paths and snippets; do not pad with filler tables.

## 12. Suggested solution layout (adapt if you have good reason)

```
ECommerce_WebAPI_Dotnet/
├─ ECommerce_WebAPI_Dotnet.sln
├─ src/
│  ├─ ApiGateway/Gateway.Api
│  ├─ Services/{Identity,Customer,Catalog,Inventory,Cart,Order,Payment,Shipping,Notification,Review}/
│  │     └─ *.Domain, *.Application, *.Infrastructure, *.Api
│  └─ BuildingBlocks/{Common, Common.Linq, Contracts, EventBus.RabbitMQ, EventBus.Kafka, Outbox, Caching, Resilience, Security}
├─ tests/ (xUnit per service, NUnit for shared libs, integration + e2e)
├─ scripts/
├─ database-backups/
├─ docs/
├─ tools/            (git-ignored, portable Redis/Kafka downloads)
└─ logs/             (git-ignored)
```

## 13. Working rules

- Execute autonomously; ask the user **only** for MySQL credentials (and anything truly blocking). Do not delegate content generation to parallel background agents — build each service directly and sequentially, verifying as you go (build after each service, then integrate).
- Never kill processes with `pkill -f`; use PID files / specific PIDs. Leave pre-existing servers and databases belonging to other projects untouched.
- Keep secrets out of source control; add `.gitignore`.
- When finished, give a concise summary: what was built, ports, how to start, verification results (real numbers), and anything not verified or deliberately simplified (e.g. simulated payment/email providers, external OAuth stub).
