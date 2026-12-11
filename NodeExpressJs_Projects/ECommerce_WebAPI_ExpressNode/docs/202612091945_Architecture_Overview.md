# Architecture Overview

## 1. Shape of the system
```
 Browser / UI ──► API Gateway :23080 ──► identity :23101   customer :23102   catalog :23103   inventory :23104 (+gRPC :23204)
                  (JWT check, rate limit,  cart :23105      order :23106      payment :23107   shipping :23108
                   CORS, aggregation)      notification :23109               review :23110
 each service ─► its own MySQL database ecomjs_<service> (tables prefixed ecomjs_)
 services ◄──► Redis (cache, locks, idempotency, carts, rate limits, token revocation)
 services ◄──► Kafka (domain EVENTS)   RabbitMQ (COMMANDS + dead-letter queues)
 every service ─► pino JSON ─► stdout + Elasticsearch (best effort) ─► Kibana + Grafana (logs only)
```
It is a faithful Express 5 / TypeScript port of the .NET backend: same 111 operations, same JSON shapes, same status codes and problem-details titles. `scripts/e2e-smoke.py` (copied read-only from the .NET project) is the proof: 131/131.

## 2. Monorepo layout
| Path | Content |
|---|---|
| `packages/contracts` | topics, queues, event/command names, envelope, roles, shipping strategies, payment methods, `inventory.proto` |
| `packages/common` | the framework: config, logger, masking, Redis helpers, knex/db + migrations, auth, outbox/inbox, messaging, resilience (`ServiceClient`), `ApiRouter`, gRPC, `runService` |
| `services/<name>` | one deployable per bounded context (`migrations.ts`, `routes`, domain code, `index.ts`) |
| `gateway` | the edge: proxies, auth at the edge, aggregation endpoints, client log intake |
| `infra` | Docker compose for brokers (`infra/`) and the log stack (`infra/elk/`) |
| `scripts`, `reference`, `database-backups`, `docs` | operations, the .NET OpenAPI snapshots + seed, SQL dumps, documentation |

## 3. The route DSL (`ApiRouter`)
One call declares handler, authorization policy, zod validation and OpenAPI metadata:
```ts
orders.post('/orders', { auth: 'user', body: schema, headers: ['Idempotency-Key'], summary: '...' }, async (req, res) => { ... return dto; });
```
Return value becomes the JSON body; thrown `AppError` becomes RFC 7807 problem details with the .NET titles (404 *Resource not found*, 409 *Conflict*, 422 *Business rule violated*, 401, 403, 400 *One or more validation errors occurred.* with an `errors` map and a `correlationId`). The same declarations generate each service's OpenAPI document, which the parity script diffs against the .NET ones.

## 4. Service lifecycle (`runService`)
`node dist/index.js [start|migrate|seed]`: connect DB, run migrations, seed, build the express app (helmet, CORS, correlation id, request logging, rate limit, routers, 404/error handlers), start background workers (outbox dispatcher, consumers, cron), expose `/health/live` and `/health/ready` (checks its dependencies), and shut down gracefully on SIGTERM (stop accepting, drain, close brokers, flush logs).

## 5. Communication
| Style | Use | Where |
|---|---|---|
| REST via the gateway | all client calls | gateway proxies by path prefix |
| REST service to service | Cart prices through Catalog, Order reads the cart, Review verifies a purchase | `ServiceClient`: timeout, circuit breaker (opossum), retry with backoff for idempotent calls, correlation id, client-credentials token |
| gRPC | Cart asks Inventory for availability (`InventoryGrpc.CheckAvailability`, :23204) | `packages/common/src/grpc.ts` |
| Kafka events | facts that happened (`OrderPlaced`, `StockReserved`, `PaymentSucceeded`, `ShipmentCreated`, `ProductRatingChanged` ...), topics `ecomjs.*-events` | outbox publisher, inbox-guarded consumers |
| RabbitMQ commands | instructions to one owner (`ReserveStock`, `ProcessPayment`, `CreateShipment`, `RefundPayment`, `SendEmail` ...), queues `ecomjs.*.commands` with `.dlq` | outbox publisher, consumers with retry headers |

Envelope for both: `{ id, type, occurredAt, correlationId, source, payload }`.

## 6. Order saga (orchestrated by the Order service)
```
POST /orders (202) ─► AwaitingInventory ──StockReserved──► AwaitingPayment ──PaymentSucceeded──► AwaitingShipment ──ShipmentCreated──► Completed (order Confirmed)
                         │ StockReservationFailed             │ PaymentFailed                         │ timeout after payment
                         ▼                                    ▼                                       ▼
                     Cancelled ("Insufficient ...")      Cancelled + ReleaseStock ("... declined")   Cancelled + ReleaseStock + refund
```
* Saga state lives in `ecomjs_saga`; `history` is `State[Event] > State[Event] > ... > Cancelled`, visible in `GET /orders/{id}` under `saga`.
* Each step runs in one DB transaction: `handleOnce` (inbox row, so redelivery is a no-op) + `SELECT ... FOR UPDATE` on the order + state change + new command/event in the **outbox** table.
* A 15-second cron compensates sagas past their deadline (`SAGA_TIMEOUT_SECONDS`, default 90).
* A late `PaymentSucceeded` for an already cancelled order triggers an automatic refund.
* After confirmation: `CommitStock`; later `ShipmentStatusChanged` moves the order to Shipped/Delivered.
* Cancel of a Confirmed order creates a cancellation "return", sends `RefundPayment`, and on `RefundCompleted` restocks and sets Cancelled.
* Returns: `Requested -> Approved -> RefundPending -> Completed` (or Rejected / RefundFailed), partial quantities tracked in `returned_quantity`, refund = line sum minus the proportional share of the order discount.

## 7. Reliability building blocks
* **Transactional outbox** (`ecomjs_outbox`, dispatcher polls with `FOR UPDATE SKIP LOCKED`): no event is lost if the broker is down; at-least-once delivery.
* **Idempotent inbox** (`ecomjs_inbox`, unique `(message_id, consumer)`): exactly-once effect.
* **Kafka consumers**: 3 in-process retries, then the message goes to `<topic>.dlq`. **RabbitMQ**: retry counter header, then `.dlq`.
* **Idempotency-Key** on `POST /orders` (Redis `SET NX` plus a unique DB key) answers 409 *Duplicate request* on a replay.
* **Distributed locks** (Redis) around stock reservation per product, on top of row locks.
* **Graceful degradation**: dashboard sections fail independently (`degraded` list); logging to Elasticsearch never blocks a request.

## 8. Cross-cutting
Correlation id: accepted or generated at the gateway, kept in AsyncLocalStorage, forwarded on every HTTP call and in every message envelope, present in every log line. Cart is Redis-primary with a MySQL snapshot and a cron job that emits `CartAbandoned`. Catalog list is cache-aside in Redis with a namespace version bump on writes; product detail supports ETag / `304`.
