# Messaging guide (RabbitMQ, Kafka, Outbox/Inbox)

## 1. Which broker for what

| | RabbitMQ (:26672) | Kafka (:26092) |
|---|---|---|
| Used for | **Commands and replies** of the order/return sagas (point-to-point, need an answer, need retry/DLQ) | **Events** (facts that happened; many independent consumers; replayable) and audit |
| Delivery | publisher confirms, manual ack, `.retry` queue (TTL 3 s) → back to work queue, max 3 attempts, then `.dlq` | idempotent producer (`acks=all`), consumer group per service, **manual commit** after the handler succeeded, failures → `ecom.dead-letter-events` |
| Names | exchanges `ecom.commands`, `ecom.replies` (direct); queues `inventory.commands`, `payment.commands`, `shipping.commands`, `order.saga.replies`, each with `<name>.retry` and `<name>.dlq` | topics `ecom.user-events`, `ecom.product-events`, `ecom.order-events`, `ecom.shipping-events`, `ecom.review-events`, `ecom.audit-events`, `ecom.dead-letter-events` |

All message types are plain records in `ECom.Contracts/Messages.cs`; every message has `MessageId` (GUID, used for idempotency), `CorrelationId` and `OccurredAt`.

## 2. Transactional outbox

`DbContext.Enqueue(message, route)` adds a row to `outbox_messages` (`Id, Transport(rabbit|kafka), Destination, RoutingKey, Type, Payload(json), CorrelationId, CreatedAt, ProcessedAt, Attempts, NextAttemptAt, Error`) **in the same `SaveChanges` as the business change**. `OutboxDispatcher<TContext>` (a `BackgroundService`) polls unprocessed rows in batches, publishes them (RabbitMQ with confirms, Kafka with delivery report), sets `ProcessedAt`, and on error increments `Attempts` and stores the error. Result: a message is published **if and only if** the business transaction committed (at-least-once).

## 3. Inbox (idempotent consumers)

`MessageRouter.DispatchAsync(envelope, consumerName)`: resolve the CLR type by name (`MessageTypeRegistry`), open a scope, insert `inbox_messages(MessageId, Consumer)` (unique key), run every `IMessageHandler<T>`, then `SaveChanges` once — the inbox row and the handler's changes commit together. A duplicate delivery hits the unique key and is skipped. Handlers must **not** call `SaveChanges` themselves (exception: Inventory reserve, which commits inside its distributed lock).

## 4. Message catalogue

| Message | Transport / destination | Producer → consumers |
|---|---|---|
| `UserRegistered` | Kafka `ecom.user-events` | Identity → Customer (creates profile), Notification (welcome) |
| `ProductCreated`, `ProductUpdated`, `ProductDeleted` | Kafka `ecom.product-events` | Catalog → Inventory (creates/updates stock row), others |
| `ReviewCreated`, `ProductRatingChanged` | Kafka `ecom.review-events` | Review → Notification, Catalog (average rating) |
| `OrderPlaced`, `OrderConfirmed`, `OrderCancelled`, `ReturnRequested`, `ReturnDecided`, `ReturnCompleted` | Kafka `ecom.order-events` | Order → Cart (clear), Notification |
| `ShipmentStatusChanged` | Kafka `ecom.shipping-events` | Shipping → Order (delivered ⇒ reviews/returns allowed), Notification |
| `AuditEvent` | Kafka `ecom.audit-events` | everyone → Notification (audit log) |
| `ReserveInventoryCommand`, `ReleaseInventoryCommand`, `RestockInventoryCommand` | RabbitMQ `ecom.commands` → `inventory.commands` | Order → Inventory |
| `ProcessPaymentCommand`, `RefundPaymentCommand` | RabbitMQ → `payment.commands` | Order → Payment |
| `CreateShipmentCommand` | RabbitMQ → `shipping.commands` | Order → Shipping |
| `InventoryReserved/ReservationFailed/Released/Restocked`, `PaymentSucceeded/Failed/Refunded/RefundFailed`, `ShipmentCreated/Failed` | RabbitMQ `ecom.replies` → `order.saga.replies` | Inventory/Payment/Shipping → Order saga |

## 5. Observing it

* RabbitMQ UI <http://localhost:26673> (guest/guest) → Queues: DLQs must be at 0 after a normal run. CLI: `docker exec ecom-rabbitmq rabbitmqctl list_queues name messages`.
* Kafka: `docker exec ecom-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic ecom.order-events --from-beginning --max-messages 5`; groups: `kafka-consumer-groups.sh --bootstrap-server localhost:9092 --all-groups --describe` (LAG column ≈ 0). The Kafka CLI starts a JVM per call (10-40 s) — be patient.
* MySQL: `select Type, Transport, ProcessedAt, Attempts, Error from ecom_order.outbox_messages order by CreatedAt desc limit 20;`
* `scripts/verify-infra.sh` does all of the above automatically.

## 6. Tuning and failure drills

| Drill | How | Expected |
|---|---|---|
| Kill a consumer mid-saga | `scripts/stop-all.sh`-style kill of Payment, place an order, restart | the command waits in `payment.commands`; saga resumes; or `SagaTimeoutService` compensates after the timeout |
| Poison message | publish garbage to `inventory.commands` | 3 retries (3 s apart) then `inventory.commands.dlq` |
| Duplicate event | replay a Kafka offset | inbox ignores it (no double stock/refund) |
| Broker down at publish time | stop `ecom-rabbitmq` | outbox rows stay unprocessed (`Attempts` grows); published when the broker returns |
| Tests without brokers | set `Messaging:Enabled=false` | brokers/dispatcher/consumers are not registered (used by the integration tests) |
