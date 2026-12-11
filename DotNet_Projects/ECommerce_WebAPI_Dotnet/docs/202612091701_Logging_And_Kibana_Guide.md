# Logging and Kibana Guide

Structured logging for all 10 services and the gateway, shipped to Elasticsearch and visualised in Kibana. Browser logs from the UI go through the same pipeline.

## 1. Architecture

```
 services + gateway --Serilog--+-- console / logs/<Service>.log   (always)
                               +-- Elasticsearch :29200  index ecom-logs-yyyy.MM.dd   (optional, failure-tolerant)
 browser units --POST /api/v1/client-logs (gateway, anonymous, rate-limited)--> same pipeline, Service="web-ui"
 Kibana :25601  -- data view ecom-logs-* -- dashboard "E-Commerce Operations"
```

* Code: `src/BuildingBlocks/ECom.Common/Logging/EComLogging.cs` (configuration, enrichers, masking, `EventOk`/`EventFail` helpers), wired in `ServiceDefaults.AddEComDefaults`.
* Client intake: `src/ApiGateway/ECom.Gateway.Api/ClientLogs.cs`.

## 2. Configuration (`appsettings.json` or env vars, e.g. `Logging__Elasticsearch__Url`)

| Key | Default | Meaning |
|---|---|---|
| `Logging:Elasticsearch:Enabled` | `true` | `false` turns the Elasticsearch sink off completely |
| `Logging:Elasticsearch:Url` | `http://localhost:29200` | Elasticsearch endpoint |
| `Logging:Elasticsearch:IndexPrefix` | `ecom-logs` | daily index `<prefix>-yyyy.MM.dd` |
| `Cors:Origins`, `AllowCredentials`, `ExposedHeaders`, `MaxAgeSeconds` | UI origin list | gateway CORS (the same-origin UI proxy needs none) |
| `RateLimit:ClientLogsPermitLimit` | `120` per minute per IP | client-logs intake limit |

## 3. What is logged

Every structured event carries `EventCategory`, `EventAction`, `EventOutcome` (`success` or `failure`) plus context properties. Failures are Warning, or Error when an exception is attached or the situation is terminal (dead-letter, breaker open, 5xx).

| EventCategory | Actions (examples) | Source |
|---|---|---|
| `http` | `request` (Method, Path, Status, Elapsed; 5xx = failure) | `RequestLoggingMiddleware` |
| `exception` | `handled` (4xx mapping), `unhandled` (5xx, with stack) | `GlobalExceptionHandler` |
| `kafka` | `publish`, `consume`, `subscribe`, `topics-ensured`, `handler-retry`, `dead-letter`, `consume-loop` | `Kafka.cs` |
| `rabbitmq` | `connect`, `publish` (confirmed), `consume`, `retry`, `dead-letter`, `consumer-loop` | `Rabbit.cs` |
| `outbox` | `publish` (with failed-attempt count), `dispatch-loop` | `Dispatcher.cs` |
| `inbox` | `handled`, `duplicate` | `MessageRouter` |
| `saga` | `transition` (compensating steps are failures), `timeout`, `return-transition`, `unknown-order` | `SagaOrchestrator`, `SagaTimeoutService` |
| `payment` | `charge` (amount, method, ref or reason), `refund` | Payment / Order handlers |
| `inventory` | `reserve`, `redis-lock`, `low-stock` | `StockService` |
| `shipping` | `create` | `CreateShipmentHandler` |
| `http-client` | `retry`, `breaker-open`, `breaker-half-open`, `breaker-closed` | `AddEComResilience` |
| `auth` | `login`, `refresh`, `logout`, `register`, `forgot-password` (failures include the reason) | `AuthController` |
| `client` | `log` (browser events) | `ClientLogs` |

**Enrichers**: `Service`, `Environment`, `MachineName`, `ThreadId`, `CorrelationId` (also propagated as `X-Correlation-Id` across HTTP and broker messages), `UserId` and `UserRoles` (after authentication), `SourceContext`.

**Secret masking** (`MaskingEnricher`): properties whose names match password/token/secret/authorization/card/cvv/otp are replaced with `***`. Inside any string value, `Bearer <token>`, JSON `"password":"..."` and `password=...` forms are masked too. The simulated e-mail log lines no longer print confirmation or reset tokens. Verified: a browser event containing `password=hunter2` was stored with the value masked and a search for `hunter2` finds nothing.

## 4. Start and stop

```bash
scripts/start-elk.sh      # docker compose (infra/elk/docker-compose.yml), waits for health, installs the index template, imports the dashboard
scripts/kibana-import.sh  # re-import the dashboard only (idempotent)
scripts/stop-elk.sh       # stop (add -v to delete stored logs)
```

Open `http://localhost:25601/app/dashboards` and choose **E-Commerce Operations**. Start the ELK stack before the services if you want startup events indexed; otherwise events appear from the moment Elasticsearch becomes reachable (the sink retries).

Security is off in this local stack. Never expose these ports.

## 5. Dashboard panels

KPIs (total events, failures, HTTP 5xx, browser errors); volume by level; events per service; success vs failure by category; HTTP status codes; failures over time; latency per service (avg and p95); slowest endpoints; order saga transitions; messaging activity; payments, inventory, shipping and auth; browser events by unit; top failure reasons; saved search "Recent failures and errors". To trace one request across services and the browser, filter on its `fields.CorrelationId`.

Source: `infra/elk/kibana/build-dashboard.py` generates the committed `infra/elk/kibana/ecom-dashboard.ndjson`. Screenshot with real data: `docs/images/kibana-dashboard.png` (full length: `docs/images/kibana-dashboard-full.png`).

Useful KQL: `fields.EventOutcome : "failure"`, `fields.CorrelationId : "<id>"`, `fields.EventCategory : "saga"`, `fields.Service : "web-ui" and level : "Error"`.

## 6. Resilience: Elasticsearch down

The sink buffers (queue 10 000), retries with back-off and drops oldest events when full. Delivery problems go to stderr at most once a minute. Verified: after `scripts/stop-elk.sh`, `scripts/e2e-smoke.py` still passed 131/131 and all services stayed `Healthy`. Console and `logs/*.log` output is unaffected. Events produced while Elasticsearch is down may be lost; they are not replayed.

## 7. Operating notes

* Index template `ecom-logs` (`infra/elk/ecom-logs-template.json`) maps `fields.*` strings as `keyword`, one shard, zero replicas (a single node stays green). Without it data still indexes, with dynamic text+keyword mappings.
* `http` events are `success` for 1xx-4xx and `failure` only for 5xx; client errors (4xx) appear as `exception/handled` failures when they pass through the exception handler.
* Retention is not automated. Delete old daily indices or add an ILM policy for anything beyond local use.
* Add a log event: `log.EventOk("category", "action", "Message with {Props}", values...)` or `log.EventFail("category", "action", "...", ex, LogLevel.Warning, values...)` (`using ECom.Common.Logging;`).
* To change the dashboard, edit `build-dashboard.py` and re-run `scripts/kibana-import.sh`.

## Where to see the logs in Kibana

* Full log stream (Discover, every service and the browser): http://localhost:25601/app/discover#/view/ecom-all-logs
* Operations dashboard: http://localhost:25601/app/dashboards#/view/ecom-operations (also what http://localhost:25601/ opens)
* Filter by `fields.Service`, `fields.EventCategory`, `fields.CorrelationId`; open a row to see every field. Browser logs use `fields.Service: web-ui`.
* Re-import after changes: `scripts/kibana-import.sh`.
