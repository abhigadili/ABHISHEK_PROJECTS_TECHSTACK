# Design Patterns and Principles

Each pattern is listed with the exact place it lives, so it can be read in context rather than described in the abstract.

## Patterns
| Pattern | Problem it solves here | Location |
|---|---|---|
| **Strategy** | Discount calculation differs per coupon type (`percentage`, `fixed`, `tiered`, `bogo`); shipping rate/carrier/ETA differs per method; payment providers differ per payment method. A lookup table of interchangeable functions replaces `if/else` ladders and new types are added without touching callers. | `services/catalog/src/coupons.ts`, `packages/contracts` (`ShippingStrategies`, `shippingFor`), `services/payment/src/index.ts` (provider adapters) |
| **Chain of Responsibility** | Coupon validation: not found, inactive, expired, usage limit, minimum amount. Each rule passes or throws a 422; the first failure wins and its message is exact. | `evaluateCoupon` rule list in `coupons.ts` |
| **Repository / Unit of Work** | Data access sits behind knex query objects per service; every multi-table change runs in `db.transaction` (`unitOfWork`) so state + outbox rows commit together. | `packages/common/src/db.ts`, `services/*/src` |
| **Transactional Outbox** | Atomically change state and publish a message without distributed transactions. | `outbox.ts` (`toKafka`, `toRabbit`, `startOutbox`) |
| **Idempotent Receiver (Inbox)** | Brokers deliver at least once; `handleOnce` records `(messageId, consumer)` in the same transaction as the effect. | `outbox.ts` |
| **Saga (orchestration) with compensation** | Order spans inventory, payment, shipping, each with its own database. Order owns the state machine and compensates (release stock, refund). | `services/order/src/saga.ts`, `model.ts` |
| **State machine** | Return workflow and shipment lifecycle reject illegal transitions with 409 and the .NET message text. | `RETURN_EVENTS` in `order/routes.ts`; shipping `index.ts` |
| **Circuit Breaker + Retry + Timeout** | A slow or failing downstream must not hang callers. | `ServiceClient` in `resilience.ts` (opossum), payment retries (`tok_flaky`) |
| **API Gateway / Edge authentication** | One entry point, early token rejection, throttling, CORS, aggregation. | `gateway/src/index.ts` |
| **Aggregator (Backend for Frontend style)** | One call returns order + payment + shipment, or the whole admin dashboard, tolerating partial failure. | gateway `/aggregate/orders/{id}`, `/admin/dashboard` |
| **Cache-aside with namespace versioning** | Product listing cache invalidated by bumping a version instead of deleting many keys. | `redis.ts` (`cacheAside`, `bumpNs`), catalog |
| **Decorator / Middleware pipeline** | Cross-cutting concerns as composable middleware (correlation id, logging, auth, validation, rate limit). | `api.ts` |
| **Template Method** | `runService` fixes the lifecycle; each service supplies migrations, seed, routers, setup. | `service.ts` |
| **Observer / Publish-Subscribe** | Notification, Catalog, Cart, Review react to events without the publisher knowing them. | Kafka consumers in each service |
| **Dead Letter Queue** | Poison messages are parked, not retried forever. | `<topic>.dlq`, `*.dlq` queues |
| **Optimistic concurrency / ETag** | `GET /products/{id}` returns ETag, `If-None-Match` returns 304. | catalog routes |
| **Mock / Adapter for external IdPs and payment gateway** | External systems are replaced by deterministic adapters (`tok_*`, `/auth/external/providers`). | payment, identity |

## Principles applied
* **Single responsibility / bounded contexts**: each service owns its tables; no service reads another's database. Cross-service data goes through REST, gRPC or events.
* **Database per service**: separate databases `ecomjs_<service>` and `ecomjs_` table prefixes also protect the other projects' databases that share the MySQL server.
* **Open/closed**: new coupon type, shipping method or payment method = one new entry in a table.
* **Dependency inversion**: handlers depend on small helpers (`ServiceClient`, `toKafka`) rather than on libraries directly; tests can replace the DB with a test database.
* **Fail fast, degrade gracefully**: validation at the edge of each route (zod), partial dashboards, ES logging that never blocks.
* **Secure by default**: every route declares a policy; the default is not anonymous. Secrets are masked in logs. Money is `DECIMAL(12,2)` in storage and rounded to 2 decimals in code.
* **Idempotency everywhere it matters**: Idempotency-Key, inbox, `claimOnce`, refunds keyed by return id.
* **Twelve-factor config**: everything from environment (`.env.example` is the contract); logs as an event stream on stdout.
