# Design patterns and SOLID — where each one lives

Paths are relative to `src/`. "Proof" names the automated check that exercises it.

## Patterns

| Pattern | Where | What it does here | Proof |
|---|---|---|---|
| **Saga (orchestration)** | `Services/Order/.../Domain/Machines.cs` (`OrderSagaMachine`, `ReturnSagaMachine`), `Application/SagaOrchestrator.cs`, `Background/SagaTimeoutService.cs` | Order service is the orchestrator: a pure function `(state, event) → (next state, actions)` decides; the orchestrator executes the actions (send RabbitMQ commands, update order). Compensation runs in reverse order. | `SagaMachineTests` (unit, every transition incl. failure/late/duplicate), e2e happy path, payment-decline, cancel/return |
| **CQRS** | Catalog `Application/Products.cs`, Order `Application/Queries.cs` + `OrderCommands.cs`, Inventory list | MediatR commands go through EF Core + transactions; queries use **Dapper** with hand-written SQL and return flat DTOs. | e2e (search, detail, stats), integration tests |
| **Event-driven architecture** | `BuildingBlocks/ECom.Messaging`, `ECom.Contracts/Messages.cs` | Services publish facts (`OrderPlaced`, `ProductUpdated`, `UserRegistered` …) to Kafka and consume the ones they care about. | e2e "Customer profile created from Kafka", "rating aggregate via Kafka", `verify-infra.sh` |
| **Transactional Outbox** | `ECom.Messaging/Outbox.cs`, `Dispatcher.cs` | Business rows and `outbox_messages` rows are saved in the same DB transaction; a background dispatcher publishes with retry (publisher confirms for RabbitMQ). No dual-write. | `MessageRouterTests.Outbox_Enqueue…`, `verify-infra.sh` (pending = 0) |
| **Inbox / idempotent consumer** | `ECom.Messaging/Handlers.cs` (`MessageRouter`) | The inbox row `(MessageId, Consumer)` is inserted in the same transaction as the handler's changes, so a redelivered message is a no-op. | `Inbox_makes_consumers_idempotent…` |
| **API Gateway** | `ApiGateway/ECom.Gateway.Api` | YARP reverse proxy; one public entry, rate limiting, token-revocation check, aggregated Swagger, aggregation endpoints; internal endpoints not exposed. | e2e (everything goes through :26080) |
| **Circuit Breaker** | `Common/Http/ServiceClients.cs` (`AddEComResilience`), Payment `ResilientGateway` (Polly v8) | After repeated failures the circuit opens and calls fail fast with 503 for 15 s. | `scripts/chaos-circuit-breaker.sh` (502, then 503 in ~8 ms), unit test for the Polly pipeline |
| **Retry** | same; RabbitMQ `.retry` queues (TTL 3 s, max 3) + `.dlq`; outbox dispatcher attempts | Exponential backoff with jitter for HTTP; broker-level delayed retry for consumers; poison messages end in the DLQ. | `Flaky_gateway_is_retried…`, `verify-infra.sh` (DLQs empty) |
| **Strategy** | Catalog `Coupons` (`IDiscountStrategy` × 4), Payment providers, Shipping methods, Notification channels | Behaviour chosen at runtime by key; adding one means adding a class + DI registration. | `StrategyAndFactoryTests` |
| **Factory** | `DiscountStrategyFactory`, `PaymentProviderFactory`, `ShippingMethodFactory`, `NotificationChannelFactory`, `MessageTypeRegistry`, `AddServiceClient` | Resolve the right implementation from DI by key / type name. | same tests |
| **Repository + Unit of Work** | `Common/Persistence/Repository.cs` | Generic `IRepository<T>`/`IUnitOfWork` over EF Core (used by the simpler services; complex ones use the DbContext directly through handlers). | integration tests |
| **Specification** | `Common/Linq/LinqExtensions.cs` | Composable criteria + shaping, `PredicateBuilder.And/Or` (expression trees that EF translates). | `LinqTests` (NUnit) |
| **Result pattern** | `Common/Results/Result.cs` | `Result<T>` with `Map/Bind/Match` for expected failures; exceptions for the exceptional. | `ResultTests` (NUnit) |
| **Pipeline / decorator** | `Common/Cqrs/Behaviors.cs` | MediatR behaviours: Validation → Logging → Caching. | validator tests, cache tests |
| **Cache-aside, two-level** | `Common/Caching/Caching.cs`, Catalog `Infrastructure.cs` | L1 IMemoryCache → L2 Redis → source; invalidation on write + Redis pub/sub to other instances. | `TwoLevelCacheTests`, integration delete test |
| **Distributed lock** | `Common/Caching/Caching.cs` (`RedisLock`) | `SET NX PX` + token-guarded release around inventory reserve. | `Concurrent_reservations_never_oversell` |
| **State machine** | Shipping (`ShipmentRules`), Order/Return machines, Payment status | Illegal transitions are rejected. | `Shipment_state_transitions`, `Illegal_transitions_do_nothing` |
| **Observer (C# events)** | Inventory `StockLevelChanged`, Cart `ItemAdded` | Plain .NET events decouple the core operation from side effects (low-stock alert, metrics). | `StockLevelChanged_event_fires…`, `ItemAdded_event_is_raised` |
| **Optimistic concurrency** | `Entity.ConcurrencyStamp` token | Lost updates become 409. | e2e |
| **Soft delete** | global query filter + `AuditSaveChangesInterceptor` | `Remove()` becomes `IsDeleted = true`; owned types are left alone. | e2e "raw-SQL lookup sees soft-deleted row", integration delete test |

## SOLID

* **S — Single responsibility.** Controllers only translate HTTP; handlers do one use case each (`CreateProductCommand`, `AdjustStockCommand`); `OrderSagaMachine` only decides, `SagaOrchestrator` only executes; `OutboxDispatcher` only ships messages.
* **O — Open/closed.** New coupon type, payment method, carrier or notification channel = new class implementing the interface + one DI line; no `switch` to edit (factories resolve by key).
* **L — Liskov.** All `IPaymentProvider`s honour the same contract (`ChargeAsync` returns a `ChargeResult`, never throws for a business decline); the TPH `Coupon` subclasses are interchangeable through `IDiscountStrategy.Calculate`. The unit tests run the same assertions over every implementation (`Theory`).
* **I — Interface segregation.** Small interfaces: `ICartStore`, `ICatalogClient` (one per consuming service, exposing only what that service needs — Cart's and Order's differ), `IRedisLock`, `ITwoLevelCache`, `IMessageHandler<T>`, `ICurrentUser`.
* **D — Dependency inversion.** Handlers depend on abstractions registered in DI; tests substitute them (`Mock<ICatalogClient>`, in-memory stores, a fake auth scheme in the integration tests); the Order saga does not know RabbitMQ — it enqueues messages in the outbox.

## State diagram — order saga

```
AwaitingInventory ──InventoryReserved──▶ AwaitingPayment ──PaymentSucceeded──▶ AwaitingShipment ──ShipmentCreated──▶ Completed
      │                                      │                                      │
      │InventoryReservationFailed            │PaymentFailed                         │ShipmentFailed
      ▼                                      ▼                                      ▼
  Cancelled ◀──InventoryReleased── CompensatingInventory ◀──PaymentRefunded── CompensatingRefund
   (Timeout from any Awaiting* state enters compensation; a PaymentSucceeded that arrives late is refunded)
```

Return saga: `Requested → Approved → (item received) RefundPending → Restocking → Completed`, with `Rejected` and `Failed` terminals.
