# 02 - Architecture, design patterns and SOLID

## 1. Shape of the system

A **modular monolith**: one deployable Node.js process (optionally clustered) whose code is split into business modules with strict boundaries, each module owning **its own MySQL database**. Modules talk through service interfaces (in-process calls resolved by the DI container) and through domain events; nothing reads another module's database.

```
                     HTTP / WebSocket
                          |
 +------------------------v--------------------------------------------------------+
 | app.js   requestId > helmet > cors > compression > morgan > cookies > json(+raw) |
 |          static > responseFormatter > /health /docs > rate limit > audit          |
 |          /api/v1/*  /api/v2/*  /api/v1/ops (sub-application)  > 404 > errorHandler |
 +------------------------+--------------------------------------------------------+
                          | routes (defineRoutes DSL: auth, zod validation, OpenAPI)
 +------------------------v--------------------------------------------------------+
 | controllers (thin)  ->  services (business rules)  ->  repositories (Sequelize)   |
 |                              |        ^                                           |
 |                 DI Container |        | domain events (EventEmitter "Observer")   |
 +------------------------------+--------+-------------------------------------------+
        |            |           |        |                    |
   13 MySQL DBs    Redis     RabbitMQ    Kafka            Socket.IO (Redis adapter)
 (one pool each) cache/lock/ email/sms/  event stream     JWT handshake, rooms
                 idempotency push/report analytics
```

Why this shape: it is deployable and debuggable as one process (the task asks for a monolith), but the seams are already where microservices would be cut: separate databases, service-to-service calls only through named interfaces, events for side effects. Extracting a module later means replacing a DI binding with an HTTP/gRPC client.

## 2. Layering rules

| Layer | Folder | May depend on | Must not |
|---|---|---|---|
| Routes | `modules/*/*.routes.js` | validators, controllers/services (via the container), middleware | contain logic |
| Controllers | `modules/auth`, `modules/users` use `BaseController` classes; other modules use handler lambdas in the route file | services | touch models |
| Services | `modules/*/*.service.js` | repositories, other services (by constructor injection), events | import Express |
| Repositories | `repositories/BaseRepository.js` + module repositories | Sequelize models | know HTTP or business rules |
| DTOs | `*.dto.js`, `*Dto` functions | plain objects | leak columns such as `passwordHash` |
| Validators | `*.validator.js`, `validators/common.js` (zod 4) | zod | hit the DB |
| Infrastructure | `config/`, `integrations/`, `producers/`, `consumers/`, `jobs/` | libraries | contain domain rules |

Folder map (matches the requested structure; extra folders are `core/`, `workers/`, `public/`, `scripts/`, `deploy/`, `infra/`):

```
src/config        environment (zod-validated, frozen), logger, database registry, redis, rabbitmq, kafka, models, migrator
src/core          Container (DI), routing DSL + OpenAPI, CrudService, crudRoutes, BaseController, pricingMath
src/middleware    requestId, responseFormatter, auth/RBAC, validate(+xss), csrf, rateLimit, upload, idempotency, errorHandler
src/modules/*     26 modules: models + repository + service + validator + routes (+ dto)
src/events        eventBus (EventEmitter), listeners (event -> reaction wiring)
src/producers     queueProducer (RabbitMQ), kafkaBridge (events -> Kafka)
src/consumers     queueWorkers (RabbitMQ), analyticsProjector (Kafka group or in-process)
src/jobs          node-cron scheduler + the 6 jobs
src/integrations  storage (local/Cloudinary), notify (email/SMS/push), delivery partners, payment gateways, socket gateway
src/utils         crypto, cache, lock, resilience (retry + circuit breaker), money, slug, pagination, requestContext, sanitize, mask
src/workers       worker_threads script
src/routes        /api/v1 and /api/v2 composition
src/container.js  composition root (the only file that names concrete classes)
```

## 3. Database-per-module (13 databases)

`ecommerce_gpt_{user,catalog,inventory,cart,wishlist,order,payment,shipping,marketing,review,return,admin,analytics}_db`, each with its own Sequelize instance and connection pool (Singleton registry `config/database.js`, `getDb('order')`). Consequences, all handled in code:

* **No cross-database foreign keys or joins.** Cross-module references are plain integer columns (`orders.user_id`, `order_items.product_id`, ...). Display data that lives elsewhere is fetched through the owning service (e.g. wishlist asks `ProductService.summaryMap(ids)`), and order items **snapshot** name, SKU, price, tax so history never depends on the catalogue.
* **No distributed transaction.** Single-database units of work use real MySQL transactions. Anything spanning modules uses the orchestration/compensation pattern (section 6).
* **Per-module pools** (`DB_POOL_MAX`, default 10 each) so a slow module cannot exhaust a shared pool.

## 4. Dependency injection

`core/Container.js`: `register(name, factory)` (singleton by default), `resolve(name)` with **circular-dependency detection** (the error prints the cycle path), `lazy(name)` (a Proxy resolving at call time). `container.js` is the composition root: it builds repositories from the models of *their* database and passes collaborators by name through constructor injection (`new OrderService({ orderRepo, cartService, inventoryService, ... })`).

Real cycles exist (order <-> shipping, order <-> user, order <-> seller, coupon -> order, inventory <-> product) and are broken with `container.lazy('orderService')`, which keeps constructors free of service-locator calls while avoiding construction-time cycles.

## 5. Design patterns - where each one lives

| Pattern | Where | What it buys |
|---|---|---|
| Repository | `BaseRepository` + `UserRepository`, `OrderRepository`... | services never build Sequelize queries inline; pagination, `getById`, `exists`, `transaction` shared |
| Service layer | every `*.service.js` | all business rules testable without HTTP |
| DTO | `userDto`, `categoryDto`, `orderDto`, `itemDto`, `groupDto`, payment/refund DTOs | stable API shape; secrets and internal columns never serialised |
| Factory | `PaymentGatewayFactory.forMethod`, `DeliveryProviderFactory.for(code)`, `StorageProvider.create()`, route factories (`crudRoutes`) | callers do not know concrete classes |
| Strategy | coupon discount calculators (`percentage`/`fixed`), notification channels (`EmailChannel`, `SmsChannel`, `PushChannel`), payment gateways (same `charge/refund/verifyWebhook` contract), storage drivers | behaviour chosen at run time without `if` ladders |
| Adapter | each delivery partner (Delhivery, Blue Dart, DTDC adapters), Razorpay / Stripe gateway classes, Cloudinary storage | one internal contract over differing external APIs |
| Observer | `events/eventBus.js` (Node `EventEmitter`) + `events/listeners.js` | order/payment/shipping publish facts; notifications, analytics, sockets, cache invalidation, wishlist alerts subscribe |
| Singleton | DB registry, `eventBus`, Redis client, DI singletons, circuit breakers | one pool/connection per process |
| Chain of Responsibility | coupon validation rules array in `coupons.service.js` | each rule passes or throws; first failure wins; order is explicit |
| State machine | `ORDER_TRANSITIONS`, shipment `FORWARD`/`RETURN` maps, return `FLOW` | illegal transitions rejected with 409 and the list of allowed moves |
| Unit of Work / Saga (orchestrated) | `OrderService.placeOrder` | multi-module checkout with compensation |
| Circuit Breaker / Retry | `utils/resilience.js`, used by payment gateways and delivery adapters | fail fast when a provider is down; exponential backoff for transient errors |
| Template Method | `CrudService` (`beforeSave`, `afterSave` hooks) | warehouses, partners, coupons, tax, banners, pages share one CRUD implementation |
| Proxy | `container.lazy()` | cycle breaking |
| Middleware pipeline | Express stack | cross-cutting concerns |
| Outbox-lite / event bridge | `KafkaBridge` | every domain event also reaches Kafka with the aggregate id as key |

## 6. Checkout: orchestration with compensation

`POST /checkout` (idempotent) in `modules/orders/orders.service.js`:

```
 cart snapshot (strict: every line available, price re-read from catalogue)
   -> split lines by seller; compute discount shares, GST per line (CGST+SGST or IGST by seller/ship-to state), shipping per seller order
   -> InventoryService.reserve(groupNumber)         [Redis lock per variant + optimistic-lock retry, all-or-nothing, TTL]
   -> CouponService.reserveUsage                    [row lock; counts immediately so two parallel checkouts cannot both take the last use]
   -> DB transaction: order_group + one order per seller + items + status history
   -> PaymentService.charge                         [idempotent, retry + circuit breaker, gateway or COD]
        success -> confirmGroup: commit stock, mark coupon used, create shipment, order PENDING->CONFIRMED->PROCESSING, publish order.placed
        failure -> failGroup : release stock, revert coupon, orders PAYMENT_FAILED, cart untouched, HTTP 402
   any other exception -> compensate the steps already done (release stock, revert coupon, mark failed)
```

`confirmGroup` runs under a Redis lock and is idempotent, because it is reached two ways (synchronously after the charge, and from the `payment.succeeded` event for webhooks / COD collection / 3-D-Secure completion). A cron job (`cancel-unpaid-orders`) cancels orders still pending after the reservation window and the `release-expired-reservations` job returns held stock.

## 7. Concurrency control (three layers)

1. **Distributed lock** (`utils/lock.js`: Redis `SET key token NX PX ttl`, release via a Lua compare-and-delete): serialises stock reservations per variant across processes. Locks are taken in ascending variant-id order, so two checkouts with overlapping carts cannot deadlock.
2. **Optimistic locking**: Sequelize `version: true` on `Stock`, `Product`, `Order`, `Payment`, `Coupon`; a stale write throws `SequelizeOptimisticLockError`, the unit of work retries (`retry()` with backoff, 4 attempts) and the global error handler maps any that escape to `409 CONCURRENT_UPDATE`.
3. **Database guard**: trigger `trg_stocks_guard` rejects negative stock or `reserved > on_hand` even if application code is bypassed.

Verified by a live race: 6 customers checking out the last 2 units in parallel -> exactly 2 succeed, 4 receive `422 Insufficient stock`, final stock `0`, no negative or leaked reservations.

## 8. Events (what is published and who reacts)

| Event | Published by | Reactions |
|---|---|---|
| `user.registered` | auth | welcome + verify-email notification; analytics `new_customers` |
| `order.placed` | order (at confirmation) | notification (in-app/email/SMS), analytics (daily sales, product + customer metrics), Kafka |
| `order.status_changed` | order | notification, Socket.IO `order:status`, analytics (delivered count) |
| `order.cancelled` | order | notification, analytics reversal (only if it had been counted) |
| `payment.succeeded` | payment | `OrderService.confirmGroup` |
| `payment.failed` | payment | notification |
| `refund.completed` | payment | notification, analytics refunds |
| `shipment.status_changed` | shipping | order status progression, return receipt/refund (return shipments), Socket.IO, notification |
| `return.status_changed` | returns | notification |
| `inventory.low_stock` | inventory | notify managers/admins, Socket.IO `inventory:low` |
| `inventory.replenished` | inventory | wishlist back-in-stock notifications, cache invalidation |
| `product.price_changed`, `review.changed` | catalogue, reviews | cache invalidation |
| `notification.requested` | any module | `NotificationService.notify` |
| `product.viewed`, `cart.item_added` | catalogue, cart | analytics product metrics |

`eventBus.publish` emits via `setImmediate`, so a slow or throwing listener can never delay or break the publisher; listeners are wrapped (`onEvent`) so failures are logged, not thrown.

## 9. SOLID, concretely

* **S**ingle responsibility: `PricingService` only prices, `TaxService` only computes GST, `InvoiceService` only renders invoices; controllers only translate HTTP.
* **O**pen/closed: add a payment method by adding a gateway class and one line in `PaymentGatewayFactory`; add a notification channel by implementing `send()`; add a coupon type by adding a strategy entry.
* **L**iskov: every gateway/adapter/storage driver honours the same method contract and result shape, so they are interchangeable (the simulated and live Razorpay classes share a base).
* **I**nterface segregation: services expose small internal interfaces for peers (`ProductService.pricingInfo`, `InventoryService.availabilityByVariant`, `OrderService.hasPurchased`) instead of letting modules reach into each other's repositories.
* **D**ependency inversion: services receive collaborators in the constructor; only `container.js` knows concrete classes.

## 10. Resilience and degradation

| Failure | Behaviour |
|---|---|
| Redis down | cache loaders run directly; locks/idempotency/rate-limit counters fail open or use the in-memory limiter store; JWT revocation list is skipped (logged) |
| RabbitMQ down | `QueueProducer` falls back to in-process delivery; workers resume when the broker returns |
| Kafka down | analytics projector subscribes to the in-process bus instead of Kafka; the bridge is skipped |
| Payment gateway failing | retries on transient errors (3 retries, backoff 150 ms x2); circuit opens after repeated failures and fails fast (`CIRCUIT_OPEN`), half-opens after a cool-down |
| Delivery partner failing | same retry + breaker per partner adapter |
| One DB down | `/health/ready` returns 503 with the failing database named; other modules keep serving |
| SIGTERM | graceful shutdown, 10 s hard cap |
