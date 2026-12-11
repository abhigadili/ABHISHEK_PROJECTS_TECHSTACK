# 08 - Integrations: Redis, RabbitMQ, Kafka, Socket.IO, mail, storage, payments, delivery

All infrastructure runs in Docker (`infra/docker-compose.yml`, container names `ecgpt-*`); the app is native Node. Each integration has an enable flag and a graceful fallback.

## Redis (`ecgpt-redis`, :24379)

| Use | Keys | Notes |
|---|---|---|
| Cache-aside | `cache:<ns>:v<ver>:<key>` | `utils/cache.js` `remember(ns, key, ttl, loader)`; `bump(ns)` increments the namespace version so all keys in it become unreachable at once (no SCAN/DEL) |
| Distributed lock | `lock:<name>` | `SET NX PX` + Lua compare-and-delete release; `withLock`, `acquireLock`, `runExclusive`; used for stock per variant, order confirmation, cron jobs |
| Idempotency | `idempotency:*` (see `middleware/idempotency.js`) | response replay |
| Rate limit | `rl:api:*`, `rl:auth:*` | counters shared by all workers |
| JWT revocation | `revoked:jti:<jti>` | TTL = remaining token life |
| Projector dedupe | `proj:<eventId>` | `SET NX`, makes the Kafka consumer idempotent |
| Socket.IO adapter | pub/sub channels | rooms work across cluster workers |

## RabbitMQ (`ecgpt-rabbitmq`, AMQP :24672, UI :24673 guest/guest)

Queues `gpt.email`, `gpt.sms`, `gpt.push`, `gpt.invoice`, `gpt.report`; each declared durable with `x-dead-letter-exchange: gpt.dlx` and a paired `<queue>.dlq`. `QueueProducer.send(queue, payload)` publishes persistent messages (falls back to in-process handling when the broker is down). Workers (`consumers/queueWorkers.js`): prefetch 5, process, `ack`; on failure retry up to 3 times with delay, then `nack(requeue=false)` which routes the message to the DLQ for inspection. Verified: all queues drain to 0 and DLQs stay empty during the e2e run.

## Kafka (`ecgpt-kafka`, :24092, KRaft single node)

`KafkaBridge` subscribes to the domain event bus and produces every event to a topic by aggregate (`gpt.orders`, `gpt.payments`, `gpt.inventory`, `gpt.shipping`, `gpt.reviews`, `gpt.users`), key = aggregate id (ordering per aggregate), headers carry event name and request id. `AnalyticsProjector` is a consumer group `gpt-analytics` that updates `daily_sales`, `product_metrics`, `customer_metrics`; it is idempotent (Redis `SET NX` per event id) and, if Kafka is disabled/unavailable, subscribes to the in-process bus with the same handler.

## Socket.IO (`integrations/socket.js`)

Attached to the same HTTP server. Handshake `auth: { token }` is verified with `verifyAccessToken`. Rooms: `user:<id>`, `role:<name>`, `order:<id>` (client emits `track:order {orderId}`; the server checks ownership/staff before joining). Server events: `ready`, `order:status`, `shipment:status`, `notification`, `inventory:low` (staff). Redis adapter for multi-worker. Demo: `/static/tracking.html`.

## Mail (Nodemailer)

`integrations/notify.js`. With `SMTP_HOST` set it sends real mail through SMTP; with it empty it writes RFC-822 `.eml` files to `uploads/emails/` (open them in any mail client) so flows are inspectable offline. Templates live in `modules/notifications/templates.js` and render HTML + text. SMS and push channels are simulated adapters that log a masked recipient (`[sms -> ******0270] ...`); replace the `send()` body with a provider SDK.

## File storage

`StorageProvider.create()` returns `LocalStorage` (writes under `uploads/`, served at `/static/uploads`) or `CloudinaryStorage` (`STORAGE_DRIVER=cloudinary`, uses the three `CLOUDINARY_*` variables; **not verified live**). Used for product images, review images, invoices.

## Payments (`integrations/payment/gateways.js`)

`PaymentGatewayFactory.forMethod(method)` -> `SimulatedGateway` (default, deterministic tokens), `RazorpayGateway` (when `RAZORPAY_*` set), `StripeGateway` (when `STRIPE_SECRET_KEY` set), `CodGateway`. Contract: `charge({amount, currency, token, idempotencyKey})`, `refund`, `verifyWebhook(rawBody, signature)`. Wrapped with `retry()` (transient errors only, exponential backoff) and a `CircuitBreaker`. Simulation tokens: `tok_ok`, `tok_decline`, `tok_insufficient`, `tok_flaky`, `tok_3ds`.

Webhook test:
```bash
BODY='{"eventId":"evt_1","type":"payment.captured","gatewayRef":"<ref>"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" -hex | sed 's/^.* //')
curl -X POST localhost:24080/api/v1/payments/webhooks/razorpay -H 'content-type: application/json' -H "X-Signature: $SIG" -d "$BODY"
```

## Delivery partners (`integrations/delivery.js`)

`DeliveryProviderFactory.for(code)` returns an adapter (`delhivery`, `bluedart`, `dtdc`) with `quote`, `book`, `track`, `cancel`, all simulated deterministic calculators (zone by pincode prefix, weight slabs, ETA). Partner callbacks arrive at `POST /shipping/webhooks/delivery`, authenticated with `X-API-Key` (one of `INTERNAL_API_KEYS`).

## Cron jobs (`jobs/index.js`, node-cron)

Six jobs: `release-expired-reservations`, `cancel-unpaid-orders`, `purge-sessions` (expired sessions/action tokens), `expire-carts`, `wishlist-price-alerts`, `analytics-reconcile` (recomputes today's `daily_sales` from the order DB). Each is wrapped in a Redis lock so only one process runs it; errors are logged and never crash the scheduler.
