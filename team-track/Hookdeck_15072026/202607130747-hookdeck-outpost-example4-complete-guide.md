# Hookdeck Outpost — Complete Guide & Example 4 Demo Script (Activity CRUD Hook)

**Prepared:** 2026-07-13
**Purpose:** A single, self-contained reference that answers — in plain language — what Hookdeck Outpost is, why RCX would want it, what it replaces, how to stand it up with Docker, and then walks through **Example 4** (the CRUD-style hook already built and verified against `rcx-activity-history-rest`) with every command used in the live demo.

---

# PART 0 — At a Glance: What Outpost Delivers, Uses, and Supports

Before the narrative "why" in Part 1, here is the concrete feature/capability catalog — straight from Outpost's own project README (`rcx-outpost/README.md`) and its actual provider source code (`rcx-outpost/internal/destregistry/providers/`), not paraphrased.

## 0.1 What it is, in one line

> "Production-ready infrastructure for sending webhooks and delivering events from your platform to your customers' systems." — Outpost's own README. Self-hosted (Docker/binary/Helm) or as Hookdeck's managed cloud service, same codebase either way.

## 0.2 What it delivers events *to* (destination types)

Confirmed against the actual provider implementations in the codebase (`internal/destregistry/providers/`) — nine destination types ship out of the box:

| Destination type | Provider folder | What it is |
|---|---|---|
| **Webhook** | `destwebhook`, `destwebhookstandard` | Plain HTTP POST to a URL, HMAC-signed — the type used in every RCX example so far |
| **AWS SQS** | `destawssqs` | Amazon Simple Queue Service |
| **AWS S3** | `destawss3` | Amazon S3 bucket (event data written as objects) |
| **AWS Kinesis** | `destawskinesis` | Amazon Kinesis data streams |
| **Azure Service Bus** | `destazureservicebus` | Microsoft Azure's message broker |
| **GCP Pub/Sub** | `destgcppubsub` | Google Cloud's publish/subscribe service |
| **RabbitMQ** | `destrabbitmq` | Direct delivery into a customer's own RabbitMQ, distinct from Outpost's *internal* use of RabbitMQ (see below) |
| **Kafka** | `destkafka` | Delivery into a customer's own Kafka topic — this is the *only* relationship Outpost has with Kafka; RCX's internal Kafka cluster is never touched |
| **Hookdeck Event Gateway** | `desthookdeck` | Delivery into Hookdeck's own event gateway product |

One event, published once, can fan out to any combination of these simultaneously per tenant — a partner could receive the same event as both a webhook and into their own SQS queue, with zero extra code from RCX.

## 0.3 What Outpost uses internally (its own backing infrastructure)

This is separate from the destination types above — these are what Outpost itself depends on to run, regardless of who it's delivering to:

| Role | Options | What RCX's local Docker Compose evaluation uses |
|---|---|---|
| Internal queue (API → Delivery → Log glue) | RabbitMQ, AWS SQS, GCP Pub/Sub, Azure Service Bus | RabbitMQ |
| Log store (delivery/attempt history) | PostgreSQL or ClickHouse | PostgreSQL |
| State store (tenants, destinations, dedup) | Redis 6.0+ | Redis |

**Kafka is never one of these** — it is only a destination type (0.2), never Outpost's own internal queue.

## 0.4 Feature list (verbatim from Outpost's README, cross-checked against what's actually been demonstrated in the RCX examples)

- **Multi-tenant support** — many tenants (programs, in RCX's case) on one Outpost deployment. *(Used throughout: every example scopes to a `tenant_id`.)*
- **User portal** — a pre-authenticated, self-service link for a tenant to view metrics, manage their own destinations, and debug delivery issues. *(Demonstrated: Example 4, Step 14 — `GET /tenants/{id}/portal`.)*
- **Delivery failure alerts** — get notified when a destination starts failing, before a customer has to complain. *(Not yet exercised in an RCX example — config surface only: `ALERT_CONSECUTIVE_FAILURE_COUNT`, `ALERT_AUTO_DISABLE_DESTINATION`.)*
- **Event topics and topic-based subscriptions** — a destination subscribes to one or more named topics; an event declares exactly one. *(Used throughout — `activity.created`/`activity.updated`/`activity.removed`, etc.)*
- **At-least-once delivery guarantee** — messages are never silently dropped.
- **Automatic and manual retries** — configurable exponential backoff, plus an on-demand forced retry via API or portal. *(Demonstrated: Example 4, Steps 9–10 — 6 automatic retries observed with real widening backoff, then a manual retry that succeeded immediately.)*
- **Event fanout** — one published event replicated to every matching destination, in parallel. *(Demonstrated: Example 4, Step 12's multi-destination gotcha — two destinations subscribed to the same topic both received the same event.)*
- **Publish events via the API or a queue** — `POST /api/v1/publish`, or configure Outpost to consume events from a queue directly. *(RCX examples only use the API form so far.)*
- **OpenTelemetry** — standardized traces/metrics/logs (not exercised in these examples).
- **Webhook best practices, opt-out-able** — idempotency headers, timestamp + HMAC signature, signature rotation. *(Demonstrated: Example 4, Step 13 — independently recomputed and matched the HMAC signature.)*
- **SDKs and an MCP server** — official Go, Python, and TypeScript SDKs, plus a bundled MCP server (not used by the RCX examples, which talk to the plain HTTP API directly via `curl`/`OutpostPublisherService`).

## 0.5 What's actually been used so far, across all 4 RCX examples

Out of everything above, RCX's examples to date have only exercised a narrow, deliberately conservative slice: **one destination type (webhook)**, **the plain publish API** (not the queue-consumption mode), **automatic + manual retry**, **idempotent publish**, **disable/enable a destination**, **signature verification**, and **the self-service portal link**. Multi-transport fanout (SQS/S3/Kafka/etc. as destinations), alerts, and OpenTelemetry are real, shipped Outpost capabilities that simply haven't been demonstrated yet — not gaps in Outpost itself.

---

# PART 1 — What Is Hookdeck Outpost?

## 1.1 The one-paragraph definition

**Outpost** is Hookdeck's **open-source, self-hostable outbound-webhooks infrastructure** (Apache-2.0, written in Go — a single binary, Docker image, or Helm chart). It sits between *RCX's internal events* ("a member redeemed points," "an activity was created") and *external systems that want to know about them* (a partner's server, their SQS queue, their Kafka topic). Its one job: **take an event RCX hands it, and reliably get it to every subscriber who asked for it** — with retries, delivery logs, cryptographic signatures, and a self-service management portal, none of which RCX has to build or maintain.

## 1.2 What problem it solves — why not just call the partner's URL directly?

Today, if RCX wanted to notify a partner that something happened, the natural first instinct is: `axios.post(partnerUrl, payload)` from inside application code. That looks fine until it meets reality:

| Problem with hand-rolled webhooks | What happens without Outpost |
|---|---|
| Partner's server is briefly down | The event is lost — no retry, no backoff, unless RCX writes its own retry loop |
| No visibility into failures | RCX finds out a delivery failed only when the partner complains |
| A partner wants events routed to more than one place, or wants to filter which events they get | Requires bespoke code per partner |
| No way to prove a payload really came from RCX | Partner has no signature to verify against |
| A partner wants delivery via their own SQS/Kafka/Pub-Sub instead of a URL | A brand-new bespoke adapter has to be written for every new destination type |
| A partner wants to self-manage their own webhook URLs | RCX engineering has to build a custom admin UI |

Outpost centralizes **all** of the above behind one call: `POST /api/v1/publish`.

## 1.3 How is this different from what RCX has today?

RCX already has a rich **internal** event backbone — Kafka topics, Spring Cloud Stream, an Oplog tailer, Spring Integration message channels. Those systems are excellent at moving events **between RCX's own services**. What none of them do is manage the **"last mile" to a system outside RCX's trust boundary** — a partner's server, on the public internet, that RCX doesn't operate and can't assume is always reachable.

| | RCX's existing internal messaging (Kafka, Spring Integration, oplog) | Hookdeck Outpost |
|---|---|---|
| Scope | Internal, RCX-to-RCX | External, RCX-to-partner/customer |
| Delivery target | Another RCX service, always trusted, always known | Any URL/queue a *customer* configures, unknown in advance |
| Retry on failure | Whatever each consumer implements itself (often none) | Built in — automatic exponential backoff, plus on-demand manual retry |
| Multi-destination fanout per event | Not a native concept | Native — one event can fan out to many destinations across many transport types |
| Proof of authenticity for the receiver | N/A (internal, trusted network) | HMAC-signed webhook, verifiable by the receiver |
| Self-service management | None — RCX engineering has to build any admin surface | Built-in tenant portal (`GET /tenants/{id}/portal`) |
| Delivery history / audit trail | Whatever each service logs itself | Built-in, queryable via API (`/destinations/{id}/attempts`) |

**Important:** Outpost is **not a replacement** for RCX's Kafka backbone. Kafka is *not* one of Outpost's supported internal queue backends (Outpost uses RabbitMQ, AWS SQS, GCP Pub/Sub, or Azure Service Bus internally) — though Kafka **is** a supported *destination type* Outpost can deliver *to*. The right mental model: **RCX's Kafka stays the internal nervous system; Outpost becomes the dedicated "last mile" to the outside world**, fed by RCX services that already consume Kafka/oplog/REST traffic today.

## 1.4 Do we really need it?

The honest answer is a tradeoff, not a mandate:

- **You need it as soon as more than one external partner needs to be notified of RCX events reliably.** The moment retries, multi-destination fanout, signature verification, or self-service management become requirements, building and maintaining that yourself is a genuine, ongoing engineering cost — Outpost is a mature, already-built, open-source answer to exactly that problem.
- **You may not need it yet if:** there is exactly one internal, fully-trusted consumer of these events (in which case Kafka/internal messaging is already sufficient), or if webhook delivery is not yet a real product requirement.
- **The cost of adopting it is low and reversible:** every RCX-side integration built so far (Examples 1–4) is a single, small, disabled-by-default hook added at one point in existing code. If Outpost is never turned on (`OUTPOST_ENABLED=false`, the default everywhere), RCX behaves exactly as it does today — nothing is lost by having the hook in place ahead of need.

## 1.5 What can we achieve with Outpost that we can't (easily) achieve otherwise?

1. **Reliable delivery without writing retry logic** — automatic exponential-backoff retry on failure, configurable (`RETRY_INTERVAL_SECONDS`, `MAX_RETRY_LIMIT`), proven live in Example 4 (§4 below): a broken destination auto-retried 6 times over several minutes with a widening interval (32s → 62s → ~2m → ~4m → ~8m), entirely on its own.
2. **On-demand manual retry** — `POST /api/v1/retry` lets an ops engineer force one specific failed event/destination pair to redeliver immediately, the moment a partner confirms their endpoint is back — without waiting out the automatic backoff schedule.
3. **Idempotent publishing** — supplying your own event `id` means a duplicate publish (e.g. from an upstream retry) is recognized and not redelivered — `duplicate:true` in the response, verified live in Example 4.
4. **Pause a destination without losing its config or history** — `disabled_at` on a destination stops delivery to it instantly (publish still succeeds — `202` — but with zero matched destinations), then flipping it back re-enables delivery, with no RCX code involved.
5. **Cryptographically verifiable delivery** — every webhook is HMAC-SHA256 signed with a per-destination secret; the receiver (or anyone) can independently recompute the signature and confirm it matches — proven byte-for-byte in every example.
6. **Multi-destination, multi-transport fanout per event** — one `/publish` call can simultaneously reach a webhook URL, a customer's own SQS queue, Kafka topic, S3 bucket, Azure Service Bus, or GCP Pub/Sub — without RCX writing a single adapter for any of them.
7. **A self-service tenant portal, out of the box** — `GET /tenants/{id}/portal` returns a pre-authenticated URL a partner can be handed directly to add/edit/disable their own destinations — no custom RCX admin screen required.
8. **A queryable delivery audit trail** — every attempt (success or failure, automatic or manual) is logged and retrievable via `/tenants/{id}/destinations/{id}/attempts` — turning "did the partner actually get this?" from a support mystery into a one-line API call.

None of the above are things RCX's existing Kafka/Spring Integration stack was built to do — they solve a genuinely different problem (external, semi-trusted delivery vs. internal, trusted messaging).

---

# Key Terms Used in This Outpost Integration (Quick Glossary)

Before Setup and the Example 4 walkthrough, here's a plain-language definition of every core term this document uses repeatedly, with the real Example 4 value each was demonstrated with (full detail: `202607130841-...-terms-glossary.md`).

| Term | Definition | Example 4 value/example |
|---|---|---|
| **Tenant** | The entity in *your* product that owns destinations and subscribes to events — for RCX, a loyalty **program**. Created via idempotent `PUT /api/v1/tenants/{id}`; Outpost never invents or validates this ID, you supply one that already exists in your domain. | `PROGRAM_ID = "6fb2a1c39d4f2b0018e4a208"` |
| **Destination** | A concrete subscription owned by a tenant: a **type** (webhook, SQS, Kafka, S3, etc.) + the **topics** it wants + type-specific config (e.g. a URL). One tenant can have several destinations. | `4b643211-59bb-4f10-a482-dfe600021547` → `http://rcx-webhook-receiver:8000/from-activity-crud` |
| **Receiver** ("the fake customer server") | Not part of Outpost — a stand-in for a real external partner's server, used only so a local demo has something to actually receive and log the delivered webhook. | The `rcx-webhook-receiver` Docker container, a tiny Python `http.server` on port `8000` |
| **Topic** | A category label for an event (e.g. `activity.created`), configured platform-wide via Outpost's `TOPICS` env var (a closed allow-list). A destination subscribes to one or more topics; an event declares exactly one. | `activity.created`, `activity.updated`, `activity.removed` |
| **Event** | One JSON payload representing something that happened, published with an explicit `tenant_id` and `topic` via `POST /api/v1/publish`. | `{"tenant_id":"...","topic":"activity.created","data":{...}}` |
| **Publish / Publishing an Event** | The single API call — `POST /api/v1/publish` — that hands an event to Outpost. This is the entire integration surface RCX's code touches; everything after is Outpost's job. | `OutpostPublisherService.publish(tenantId, topic, data, eligibleForRetry)` |
| **Delivery Attempt** | One try at delivering one event to one destination, including the response code. Every attempt (success/failure, automatic/manual) is logged, retrievable via `/destinations/{id}/attempts`. | `{"status":"failed","code":"network_error","attempt_number":1,"manual":false}` |
| **Webhook** | The delivery mechanism itself — Outpost *pushing* the event to a destination's URL via HTTP `POST`, instead of the destination polling for updates. | Every event in this example is delivered as `type:"webhook"` |
| **Signature** | An HMAC-SHA256 stamp (`X-Acme-Signature: v0=...`) Outpost computes over the raw delivered body, using a secret unique to that destination (`whsec_...`) — lets the receiver verify the webhook genuinely came from this Outpost instance. | Recomputed and matched in Step 13 of the demo (§4.3) |
| **Automatic Retry** | If a destination is unreachable or errors, Outpost's `delivery` service retries on its own, with exponential backoff, up to `MAX_RETRY_LIMIT` — no RCX code or human involved. | 6 automatic attempts observed, 32s→62s→~2m→~4m→~8m apart |
| **Manual Retry** | `POST /api/v1/retry` with a specific `event_id` + `destination_id` — forces one exact failed delivery to redeliver immediately, instead of waiting on the automatic schedule. | Step 10 of the demo — `{"success":true}`, followed by `manual:true` |
| **Idempotent Publish** | Supplying your own event `id` on `/api/v1/publish` — publishing twice with the same `id` is recognized as one event (`"duplicate":true`), not redelivered. | `"id":"activity-crud-idempotency-demo"` |
| **`eligible_for_retry`** | A per-event flag (default `true`) — `false` means "don't bother retrying this if it fails," appropriate for a notice with nothing left to reconcile. | `activity.removed` (Delete) is published with `false`; Create/Update use `true` |
| **Disabling a Destination (`disabled_at`)** | `PATCH` a destination's `disabled_at` to pause delivery to it without deleting its config/history; publishing still succeeds (`202`), the destination is just skipped. | Step 12 of the demo |
| **Tenant Self-Service Portal** | `GET /api/v1/tenants/{id}/portal` returns a pre-authenticated `redirect_url` a partner can be handed to manage their own destinations — no custom RCX admin UI needed. | Step 14 of the demo |

---

# PART 2 — Setup: What You Need Before Using Outpost, and How to Set Up Docker

## 2.1 Prerequisites (local/dev evaluation)

You need on the machine that will run it:

```sh
docker --version
docker compose version
curl --version | head -1
openssl version        # only needed for the optional signature-verification step
```

For the RCX-side code integration (Example 4 specifically): a working Maven build of the target project (`rcx-activity-history-rest`), Java, and the project's existing dependencies.

## 2.2 Getting the Outpost source

```sh
cd /home/agadili/rcx
git clone --depth 1 https://github.com/hookdeck/outpost.git rcx-outpost
cd rcx-outpost/examples/docker-compose
```

## 2.3 Configuring the environment

```sh
cp .env.example .env
```

`.env.example` ships a **literal placeholder string** for `API_KEY` that Docker Compose does **not** shell-expand — it must be overwritten with a real value or every API call later returns `401`.

Minimum required values in `.env`:

```env
# Auth — required
API_KEY="rcx-local-dev-api-key-2026"
API_JWT_SECRET="rcx-local-dev-jwt-secret"
AES_ENCRYPTION_SECRET="4d317b37c7842fb0c9067b24947877bb"   # must be exactly 16, 24, or 32 bytes

# Redis
REDIS_HOST="redis"
REDIS_PORT="6379"
REDIS_PASSWORD="password"
REDIS_DATABASE="0"

# Topics — a closed allow-list; anything not listed here is rejected with 422
TOPICS="member.created,member.updated,activity.recorded,redemption.recorded,member.merged,activity.created,activity.updated,activity.removed"
```

Generate a valid `AES_ENCRYPTION_SECRET` if needed:

```sh
openssl rand -hex 16    # 32 hex characters = 32 bytes
```

## 2.4 Checking for port conflicts before starting

Default compose files bind host ports `5432` (Postgres), `5672`/`15672` (RabbitMQ), `3333` (API), and `6379` (Redis) — commonly already taken on a dev machine.

```sh
ss -ltn | grep -E "5432|5672|15672|3333|6379"
```

If a port is already bound, remap only the **host-side** number in the relevant compose file (the internal container-to-container hostnames like `postgres:5432` stay untouched):

```diff
# compose-postgres.yml
    ports:
-     - 5432:5432
+     - 5433:5432
```

## 2.5 Starting the Outpost stack with Docker

```sh
docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d
```

This starts **6 containers**: Outpost's `api`, `delivery`, and `log` services, plus its backing infrastructure — `redis`, `rabbitmq`, `postgres`. Verify:

```sh
docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml ps
```

Expected — all `Up` (Postgres/RabbitMQ additionally `Up (healthy)`):

```
NAME                         STATUS
outpost-example-api-1        Up
outpost-example-delivery-1   Up
outpost-example-log-1        Up
outpost-example-postgres-1   Up (healthy)
outpost-example-rabbitmq-1   Up (healthy)
outpost-example-redis-1      Up
```

## 2.6 Health check

```sh
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" http://localhost:3333/api/v1/healthz
```
```json
{"status":"healthy","workers":{"http-server":{"status":"healthy"},"retrymq-consumer":{"status":"healthy"}}}
HTTP_STATUS:200
```

## 2.7 Backing infrastructure choices (what's swappable)

| Piece | Options | What was used for RCX's local evaluation |
|---|---|---|
| Internal queue (API → Delivery → Log glue) | RabbitMQ, AWS SQS, GCP Pub/Sub, Azure Service Bus | RabbitMQ (local Docker), AWS SQS recommended for production ECS deployment |
| Log store | PostgreSQL or ClickHouse | PostgreSQL |
| State store | Redis 6.0+ | Redis (Docker) |

**Note:** Kafka is *not* a valid internal queue backend for Outpost — it is only a supported *destination type*. RCX's existing Kafka cluster is not touched by standing Outpost up.

## 2.8 Production deployment options (beyond local Docker Compose)

| Option | Best for |
|---|---|
| Hookdeck managed cloud | Fastest path, zero infra to operate, same API as self-hosted |
| Railway one-click | Quick evaluation/demo |
| Docker Compose | Local dev, POCs, small self-hosted deployments |
| Kubernetes / Helm | Production self-hosting at scale |
| **AWS ECS (Docker image)** | **Recommended for RCX** — RCX's existing infra (per `rcx-devops`) is AWS ECS via CloudFormation, no Kubernetes anywhere in the stack; deploying Outpost as another small ECS service, backed by SQS + RDS Postgres + ElastiCache Redis, fits the existing pattern exactly |

---

# PART 3 — Advantages of Outpost Over Alternatives

| Alternative approach | Why Outpost is better for this use case |
|---|---|
| **Hand-rolled `axios.post()` per partner** | No retries, no logs, no signatures, no multi-destination fanout — every one of those has to be written and maintained by RCX for every partner, forever. Outpost gives all of it for free, day one. |
| **A generic message broker alone (e.g. just SQS/RabbitMQ) exposed to partners** | Forces every partner to build their own queue consumer, manage credentials into RCX's infrastructure, and trust RCX's internal network boundary — a much heavier integration burden on the partner than "give me a URL and I'll receive JSON." |
| **A SaaS webhook provider (e.g. Svix, generic PaaS webhook add-ons)** | Comparable feature set, but **not self-hostable** the same way, and introduces a third-party data path for every event. Outpost gives the identical managed-cloud option **or** full self-hosting under RCX's own AWS account, with the same API either way — no lock-in. |
| **Building a custom "webhooks service" in-house** | This is a well-trodden, non-differentiating problem — retry/backoff, HMAC signing, multi-destination routing, and a tenant portal all already exist, tested, in an Apache-2.0 open-source project. Building it in-house duplicates real engineering effort for a solved problem. |
| **No webhook layer at all — partners poll RCX's API** | Polling wastes both sides' resources, adds latency, and still requires RCX to expose and secure a query API for partners. Outpost's push model (event happens → delivered within seconds) is strictly better UX for a partner integration. |

**Bottom line:** for RCX specifically, Outpost's advantage isn't "better than what we have" (RCX's internal Kafka messaging is fine at what it does) — it's that RCX has **no existing solution at all** for the external, semi-trusted, multi-partner delivery problem, and Outpost is a mature, low-risk, disabled-by-default way to add one.

---

# PART 4 — Example 4: The Activity CRUD Hook (`rcx-activity-history-rest`)

## 4.1 What Example 4 is, and why it's different from Examples 1–3

Examples 1–3 each hooked **one specific business action** (any DB write, a redemption, a member merge) — one new outbound call to Outpost per example. **Example 4 instead hooks an entire resource's lifecycle** — the real `Activity` domain object, backed by Spring Data's own literal `CrudRepository` (`ActivityHistoryRepository`) in `rcx-activity-history-rest`. It adds genuine `POST`/`PATCH`/`DELETE` REST endpoints for `Activity` records and funnels **Create, Update, and Delete** through **one shared, guarded hook method**.

> **Note on project selection:** an earlier draft of Example 4 targeted `rcx-sei-proxy`'s generic `RcxJsonCrudEndpoint`/`RcxJsonCrudService` — the most literally-named "CRUD API" in the codebase. That draft (`202607092200-...-example4-crud-api-member-offers.md`) could be **written but never compiled or tested**, because its Maven build depends on internal Nexus artifacts (`sei-nec-dao`, `sei-digital-dao`) with no credentials available in this environment. It was superseded by the version below, built against `rcx-activity-history-rest`, which **does** build and test cleanly and was verified end-to-end with real commands.

**What changed in RCX's code (small, on purpose):**

| Endpoint | Verb | What it does | Outpost event |
|---|---|---|---|
| `POST /api/v1/activities` | Create | Saves a new `Activity` via `ActivityHistoryRepository.save(...)`, replies `201` | `activity.created`, `eligible_for_retry: true` |
| `PATCH /api/v1/activities/{activityId}` | Update | Updates `status`/`value` on an existing `Activity` (`404` if missing), replies `200` | `activity.updated`, `eligible_for_retry: true` |
| `DELETE /api/v1/activities/{activityId}` | Delete | Deletes via `deleteById(...)` (`404` if missing), replies `200` | `activity.removed`, `eligible_for_retry: false` (deliberately non-retryable — nothing left to reconcile once the record is gone) |
| `GET` (existing GraphQL reads) | Read | Unaffected | Not hooked — a read is not an event |

Tenant resolution uses `activity.getProgram()` — the real loyalty **program** ID already on the `Activity` object — the correct, non-simplified tenant model (unlike Example 3, which had to fall back to a member ID because no program field was reachable at that layer).

Everything is **disabled by default** (`OUTPOST_ENABLED=false`) — proven by dedicated tests asserting `0 * outpostPublisherService.publish(*_)` when disabled.

**Verification already performed:** 33/33 automated tests pass (24 pre-existing + 9 new, 3 of which make real HTTP calls to a live Outpost instance), plus a full live demo (below) covering delivery, automatic + manual retry, idempotency, disable/re-enable, signature verification, the self-service portal, and negative-path behavior.

## 4.2 Demo environment reference

| Variable | Value |
|---|---|
| Project | `/home/agadili/rcx/rcx-activity-history-rest` |
| Outpost stack | `/home/agadili/rcx/rcx-outpost/examples/docker-compose` |
| `PROGRAM_ID` (tenant) | `6fb2a1c39d4f2b0018e4a208` |
| Main destination ID | `4b643211-59bb-4f10-a482-dfe600021547` → `http://rcx-webhook-receiver:8000/from-activity-crud` |
| API key | `rcx-local-dev-api-key-2026` |

---

## 4.3 The 16-Step Demo Walkthrough — Commands & What Each One Proves

### Step 1 — Compile the project
**Proves:** the new code (endpoints, DTOs, Outpost hook) compiles cleanly.
```sh
cd /home/agadili/rcx/rcx-activity-history-rest
mvn -o -q compile
```
**Expected:** no output, exit code `0`.

---

### Step 2 — Bring up the local Outpost stack
**Proves:** Outpost (API/Delivery/Log + Postgres/RabbitMQ/Redis) plus the fake "customer server" receiver are available for real HTTP calls.
```sh
cd /home/agadili/rcx/rcx-outpost/examples/docker-compose
docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d
docker start rcx-webhook-receiver
```

---

### Step 3 — Verify Outpost is healthy and the new topics are loaded
**Proves:** the web server and retry worker are alive, and `activity.created`/`activity.updated`/`activity.removed` are registered in the closed `TOPICS` allow-list.
```sh
curl -sS http://localhost:3333/api/v1/healthz

curl -sS http://localhost:3333/api/v1/topics \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
**Expected:** `{"status":"healthy",...}` and a topics array containing `activity.created`, `activity.updated`, `activity.removed`.

---

### Step 4 — One-time setup: register the tenant (program) and destination
**Proves:** Outpost now knows *who* to notify (the program) and *where* (a webhook URL) for the three activity topics.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"

curl -sS --request PUT "http://localhost:3333/api/v1/tenants/$PROGRAM_ID" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"

curl -sS "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"type":"webhook","topics":["activity.created","activity.updated","activity.removed"],"config":{"url":"http://rcx-webhook-receiver:8000/from-activity-crud"}}'
```
**Expected:** `201 Created` on both. Save the destination `id` and `credentials.secret` (`whsec_...`) — needed later.

---

### Step 5 — Run the full automated test suite against a real, running Outpost
**Proves:** all 33 tests pass — 24 pre-existing (untouched) + 9 in the new endpoint spec, 3 of which are `"LIVE -"` tests making real HTTP calls to the Outpost stack from Step 2.
```sh
cd /home/agadili/rcx/rcx-activity-history-rest
mvn -o test
```
**Expected:** `Tests run: 33, Failures: 0, Errors: 0, Skipped: 0` / `BUILD SUCCESS`.

---

### Step 6 — Confirm real delivery: the receiver's side
**Proves:** the three `LIVE` tests produced real webhooks with real signatures for Create/Update/Delete.
```sh
docker logs rcx-webhook-receiver --tail 40
```
**Expected:** three `=== Webhook received ===` blocks with `X-Acme-Topic` = `activity.created`, `activity.updated`, `activity.removed`. If the tail window is too short and a topic scrolled out, confirm all three another way:
```sh
docker logs rcx-webhook-receiver 2>&1 | grep "X-Acme-Topic:" | sort | uniq -c
```
> **Terminology check:** these are **Outpost topics** (`activity.created`, etc.) — a routing label on `/api/v1/publish`, unrelated to RCX's own internal **Kafka topics** (e.g. `member-handler-queue`). Outpost never sees RCX's Kafka topics; the two systems share the word "topic" but are otherwise unconnected.

---

### Step 7 — Confirm delivery via Outpost's own records (second, independent source of truth)
**Proves:** Outpost's own event/attempt logs agree independently of the receiver's logs.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"
DEST_ID="<destination id from Step 4>"

curl -sS "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$DEST_ID/attempts" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
**Expected:** entries with `"status":"success","code":"200","attempt_number":1,"manual":false`.

---

### Step 8 — Prove the off-by-default safety switch
**Proves:** with Outpost disabled (the default everywhere), `outpostPublisherService.publish(...)` is never even called — a real test assertion, not a comment.
```sh
grep -A3 "when Outpost is disabled" src/test/groovy/com/rcx/activity/rest/endpoint/RcxActivityRestEndpointSpec.groovy
```
**Expected:** four matches (merge, createActivity, updateActivity, deleteActivity), each asserting `0 * outpostPublisherService.publish(*_)`.

---

### Step 9 — Demonstrate automatic retry: cause a real delivery failure
**Proves:** if a destination is unreachable, Outpost's own Delivery service retries it — no RCX code involved.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"

# 1. Create a destination pointing at a host that doesn't exist
curl -sS "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"type":"webhook","topics":["activity.updated"],"config":{"url":"http://host-does-not-exist.invalid:9999/nope"}}'
# save the returned id as FAIL_DEST_ID

# 2. Publish an activity.updated event
curl -sS "http://localhost:3333/api/v1/publish" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.updated","data":{"activityId":"retry-demo","status":"REDEEMED"}}'
# save the returned id as EVENT_ID

# 3. Wait ~10s, then check the failing destination's attempts
curl -sS "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID/attempts" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
**Expected:** `"status":"failed","code":"network_error","attempt_number":1,"manual":false`.
**Gotcha to watch for:** substitute the *real* UUID for `$FAIL_DEST_ID` — pasting the literal text `FAIL_DEST_ID` without `$` in front silently returns `{"models":[]}`.

---

### Step 10 — Demonstrate manual retry (the headline feature for this example)
**Proves:** after fixing a broken destination, Outpost can be forced to retry *that specific* failed event immediately, instead of waiting for the automatic backoff schedule.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"
FAIL_DEST_ID="<real destination id from Step 9>"
EVENT_ID="<real event id from Step 9>"

# 1. Fix the destination's URL
curl -sS --request PATCH "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"config":{"url":"http://rcx-webhook-receiver:8000/from-activity-crud-recovered"}}'

# 2. Force an immediate manual retry
curl -sS "http://localhost:3333/api/v1/retry" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"event_id":"'"$EVENT_ID"'","destination_id":"'"$FAIL_DEST_ID"'"}'

# 3. Check the attempts log again
curl -sS "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$FAIL_DEST_ID/attempts" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
**Expected:** retry call returns `{"success":true}`; attempts log gains a `status:success, manual:true` entry alongside the earlier `status:failed, manual:false` ones.
**What was actually observed in this demo — a bonus finding:** the destination stayed broken through 6 automatic retries (widening backoff: 32s → 62s → ~2m → ~4m → ~8m) while the Q&A for these steps was happening, then attempt 7 was the manual retry, fired right after the fix, and it succeeded immediately — showing automatic **and** manual retry back to back on the same event.

---

### Step 11 — Demonstrate idempotent publish
**Proves:** publishing the same event `id` twice is recognized as one event, not delivered twice.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"

curl -sS "http://localhost:3333/api/v1/publish" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"id":"activity-crud-idempotency-demo","tenant_id":"'"$PROGRAM_ID"'","topic":"activity.created","data":{"activityId":"dup-test"}}'
# run the exact same command again
```
**Expected:** first call `"duplicate":false`; every identical repeat `"duplicate":true`.
**Note:** deduplication is keyed on the `id` value, not time — it does not expire on its own. `duplicate:false` only reappears with a different (or omitted) `id`. RCX's real integration never sets a custom `id`, so every real create/update/delete gets a fresh Outpost-generated ID and is never deduplicated — idempotency here is opt-in, for callers who specifically need it.

---

### Step 12 — Demonstrate disabling and re-enabling a destination
**Proves:** delivery to one destination can be paused without deleting its configuration — publishing still succeeds, it just reaches zero destinations while paused.
```sh
PROGRAM_ID="6fb2a1c39d4f2b0018e4a208"
GOOD_DEST_ID="<destination id from Step 4>"

# 1. Disable it (current/past timestamp — a FUTURE timestamp is rejected with 422)
curl -sS --request PATCH "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$GOOD_DEST_ID" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"disabled_at":"'"$(date -u +%Y-%m-%dT%H:%M:%SZ)"'"}'

# 2. Publish while disabled
curl -sS "http://localhost:3333/api/v1/publish" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"tenant_id":"'"$PROGRAM_ID"'","topic":"activity.created","data":{"activityId":"while-disabled-test"}}'

# 3. Re-enable it
curl -sS --request PATCH "http://localhost:3333/api/v1/tenants/$PROGRAM_ID/destinations/$GOOD_DEST_ID" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"disabled_at":null}'
```
**Expected:** step 2 returns `202` with `"destination_ids":[]`; after re-enabling, a new publish shows the destination populated again.
**Gotcha to watch for:** if a tenant has **more than one** destination subscribed to the same topic, disabling only one still leaves `destination_ids` non-empty — list all destinations (`GET /tenants/{id}/destinations`) and disable every one subscribed to that topic to see the fully-empty result.

---

### Step 13 — Verify the webhook signature independently
**Proves:** the delivered webhook genuinely came from this Outpost instance and wasn't forged.
```sh
# 1. Get the destination's current secret
curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a208/destinations/4b643211-59bb-4f10-a482-dfe600021547" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
# copy credentials.secret as SECRET

# 2. From docker logs rcx-webhook-receiver --tail 20, copy the exact raw body as BODY
#    and the v0=... value from X-Acme-Signature as SIG, then:
printf '%s' "$BODY" | openssl dgst -sha256 -hmac "$SECRET" | awk '{print $2}'
```
**Expected:** the computed HMAC-SHA256 hex digest matches `SIG` exactly.

---

### Step 14 — Generate a tenant self-service portal link
**Proves:** a partner/program owner can be handed a pre-authenticated link to manage their own destinations — no custom RCX admin UI needed.
```sh
curl -sS "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a208/portal" \
  -H "Authorization: Bearer rcx-local-dev-api-key-2026"
```
**Expected:** JSON with a `redirect_url` containing a JWT `token`, directly openable in a browser.

---

### Step 15 — Negative-case checks
**Proves:** Outpost's error behavior for common misconfigurations is predictable.
```sh
# 1. Wrong API key
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "http://localhost:3333/api/v1/tenants/6fb2a1c39d4f2b0018e4a208" \
  -H "Authorization: Bearer wrong-key"

# 2. Publish to a tenant that was never created
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "http://localhost:3333/api/v1/publish" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"tenant_id":"does-not-exist","topic":"activity.created","data":{"x":1}}'

# 3. Publish an unregistered topic
curl -sS -w "\nHTTP_STATUS:%{http_code}\n" "http://localhost:3333/api/v1/publish" \
  -H "Content-Type: application/json" -H "Authorization: Bearer rcx-local-dev-api-key-2026" \
  -d '{"tenant_id":"6fb2a1c39d4f2b0018e4a208","topic":"not.a.real.topic","data":{"x":1}}'
```
**Expected:**
1. `401`, empty body
2. `202`, `"destination_ids":[]` — accepted, delivered nowhere (Outpost never validates tenant existence)
3. `422 {"message":"validation error","data":["topic is invalid"]}`

---

### Step 16 — Teardown (optional)
**Proves nothing — cleanup only.**
```sh
cd /home/agadili/rcx/rcx-outpost/examples/docker-compose
docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml down
docker stop rcx-webhook-receiver
```
To fully reset all persisted data (Postgres/Redis/RabbitMQ files) for a true from-scratch re-run next time:
```sh
docker run --rm -v "$(pwd)/data:/data" alpine sh -c "rm -rf /data/*"
```

---

## 4.4 All Code Changes Made For Example 4

This section lists every file created or modified to build Example 4 in `rcx-activity-history-rest`, with the actual code/diffs — not just a description of behavior.

### 4.4.1 Summary table

| File | Status | Purpose |
|---|---|---|
| `src/main/java/com/rcx/activity/rest/model/ActivityCreateRequest.java` | **New** | Request body DTO for `POST /api/v1/activities` — `memberId`, `programId`, `type`, `value`, `currencyCode`, `status` |
| `src/main/java/com/rcx/activity/rest/model/ActivityUpdateRequest.java` | **New** | Request body DTO for `PATCH /api/v1/activities/{id}` — deliberately small, just `status` and `value` |
| `src/main/java/com/rcx/activity/rest/endpoint/RcxActivityRestEndpoint.java` | Modified | +3 new endpoints (`createActivity`, `updateActivity`, `deleteActivity`); +1 new private hook method `forwardActivityMutationToOutpostIfConfigured(...)`; +1 new constructor field `activityHistoryRepository` |
| `src/main/java/com/rcx/activity/rest/properties/OutpostProperties.java` | Modified | +3 new topic fields: `activityCreatedTopic`, `activityUpdatedTopic`, `activityRemovedTopic` |
| `src/main/java/com/rcx/activity/rest/outpost/OutpostPublisherService.java` | Modified | +overloaded `publish(tenantId, topic, data, eligibleForRetry)` — the old 3-arg version now delegates to it with `true`, so the existing merge integration's behavior is unchanged |
| `src/main/resources/application.yml` | Modified | +3 new `OUTPOST_ACTIVITY_*_TOPIC` env-driven config lines |
| `src/test/groovy/.../RcxActivityRestEndpointSpec.groovy` | Modified | +7 new test methods (2 pre-existing constructor calls fixed up for the new field) |

**Behavior added, in one line each:**
- **Create** (`POST /api/v1/activities`) → saves via `ActivityHistoryRepository.save(...)` → publishes `activity.created` (`eligible_for_retry: true`)
- **Update** (`PATCH /api/v1/activities/{id}`) → `404` if not found, else saves → publishes `activity.updated` (`true`)
- **Delete** (`DELETE /api/v1/activities/{id}`) → `404` if not found, else deletes → publishes `activity.removed` (**`false`** — deliberately non-retryable)
- Everything **disabled by default** (`OUTPOST_ENABLED=false`) — zero behavior change until explicitly turned on.

Nothing below has been committed to git — all are local working-tree changes, verified but not yet pushed.

### 4.4.1a What each file's *whole-file* job is (not just this diff)

Every code snippet below shows only the lines that changed. Before reading them, here's what each file is actually *for* in the running application — some are brand-new and exist solely for this feature; others are pre-existing files that already had an unrelated job, and this change just adds to them.

- **`ActivityCreateRequest.java` / `ActivityUpdateRequest.java`** — both brand-new files. They exist for exactly one reason each: to be the `@RequestBody` shape Spring binds an incoming JSON payload into for `POST /activities` and `PATCH /activities/{id}` respectively. Neither has any other role in the codebase.

- **`RcxActivityRestEndpoint.java` — this is the one you're asking about.** It's a pre-existing `@RestController` (i.e. an HTTP endpoint class, one of possibly several in this Spring Boot service) that lives at `endpoint/RcxActivityRestEndpoint.java`. **Before this change**, its only job was Example 3's merge feature — it exposed:
  - `POST /activities/{survivor}/merge/{victim}` — merge two member accounts
  - `POST /activities/{survivor}/unmerge/{victim}` — reverse a merge
  - `GET /memberstatus/{memberId}` — a member diagnostics lookup (unrelated to Outpost at all)

  **Example 4 added three more endpoints to this same class** — it did not create a new controller: `POST /activities` (create), `PATCH /activities/{activityId}` (update), `DELETE /activities/{activityId}` (delete). So today this one file is genuinely doing double duty: it's still the merge/unmerge/status controller from Example 3, *and* it's now the full Activity CRUD + Outpost-hook controller from Example 4. One detail worth knowing: the pre-existing `mergeRequest` method calls `outpostPublisherService.publish(...)` **directly** (the old 3-arg form, always `eligible_for_retry: true`) — it does **not** go through the new `forwardActivityMutationToOutpostIfConfigured` hook method. Only the three new Create/Update/Delete endpoints route through that shared hook. So there are two separate call sites into the publisher in this one file, by design — the merge one was left untouched on purpose.

- **`OutpostProperties.java`** — a pre-existing Spring config-properties class already holding `memberMergedTopic` (used by the merge feature above) and other Outpost-related settings (`enabled`, `base-url`, `api-key`, etc., not shown in this diff since they didn't change). This change just adds three more topic fields to a class that already existed for exactly this purpose.

- **`OutpostPublisherService.java`** — the pre-existing, single class in the whole project that actually makes the HTTP call to Outpost's `POST /api/v1/publish`. Every integration (merge in Example 3, Create/Update/Delete here in Example 4) ultimately funnels through this one class — it's the actual network boundary between RCX and Outpost. This change adds a second, more flexible `publish(...)` overload to it, without touching its core responsibility.

- **`application.yml`** — the service's single Spring Boot configuration file (already large, only the new lines are shown). It's not specific to Outpost or to this feature; this change just adds one more `rcx.activity.outpost.*` block to it.

- **`RcxActivityRestEndpointSpec.groovy`** — the pre-existing Groovy/Spock test spec for `RcxActivityRestEndpoint.java` above. It already had tests for merge/unmerge/status; this change adds 7 more feature methods for the 3 new endpoints, in the same file, following the same test-writing conventions already in use.

### 4.4.2 New file — `ActivityCreateRequest.java`

```java
package com.rcx.activity.rest.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ActivityCreateRequest {

  private String memberId;
  private String programId;
  private String type;
  private Number value;
  private String currencyCode;
  private String status;

}
```

**What this code is for:**
This is the JSON request-body shape accepted by `POST /api/v1/activities` — nothing more. It's kept deliberately flat (no nested objects) with only the fields actually needed to build one `Activity` record.

- `@Data` (Lombok) — generates getters/setters/`equals()`/`hashCode()`/`toString()` at compile time, so none of that boilerplate has to be hand-written.
- `@Builder` — generates a fluent builder (`ActivityCreateRequest.builder().memberId(...).build()`), used in the test spec to construct request payloads readably.
- `@AllArgsConstructor` + `@NoArgsConstructor` — both are required *together with* `@Builder` here: Jackson (Spring's JSON deserializer) needs the no-args constructor to instantiate the object from an incoming request body, while the all-args constructor is what `@Builder` itself compiles down to internally.
- `memberId` / `programId` — Mongo `ObjectId` hex strings identifying *who* did the activity and *which loyalty program* owns it. `programId` is the value that later becomes the Outpost **tenant ID** once the `Activity` is loaded back off the repository (see `activity.getProgram()` in §4.4.7).
- `type` — a free-form string describing what kind of activity this is (e.g. `"EARN"`, `"REDEEM"`) — not validated against an enum here, left to the caller.
- `value` — the numeric amount tied to the activity (e.g. points earned). Typed as `Number` rather than `int`/`double` so both whole and fractional amounts can be accepted without a second field.
- `currencyCode` — optional currency context for `value`, when the activity involves a monetary/point currency distinction.
- `status` — optional; if omitted, the `createActivity` endpoint below defaults it to `"RECORDED"` rather than leaving it null.

### 4.4.3 New file — `ActivityUpdateRequest.java`

```java
package com.rcx.activity.rest.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ActivityUpdateRequest {

  private String status;
  private Number value;

}
```

**What this code is for:**
The `PATCH /api/v1/activities/{activityId}` request body — and it's deliberately narrower than the create DTO. Only `status` and `value` exist here on purpose: this is a **partial update**, not a full replace. The `updateActivity` endpoint (§4.4.7) checks each field independently for `null` and only overwrites the ones actually present in the request, leaving everything else on the existing `Activity` (member, program, type, currency, etc.) untouched. There's no `memberId`/`programId` here at all — those are identity fields, not something a `PATCH` is meant to change.

### 4.4.4 Modified — `OutpostProperties.java`

```diff
   private String memberMergedTopic = "member.merged";
-  private int requestTimeoutMillis = 5000;
+
+  private String activityCreatedTopic = "activity.created";
+  private String activityUpdatedTopic = "activity.updated";
+  private String activityRemovedTopic = "activity.removed";
+
+  private int requestTimeoutMillis = 5000;
```

**What this code is for:**
`OutpostProperties` is the Java-side, type-safe mirror of the `rcx.activity.outpost.*` config keys shown in `application.yml` (§4.4.6) — a Spring `@ConfigurationProperties`-style holder. Each field here corresponds one-to-one to an env-driven YAML key. Adding these three fields (`activityCreatedTopic`, `activityUpdatedTopic`, `activityRemovedTopic`, each defaulting to the literal topic string) is what lets the endpoint code call `outpostProperties.getActivityCreatedTopic()` instead of hardcoding `"activity.created"` inline in three different places — a single place to override the topic name per-environment if it were ever needed, without touching endpoint code. (`requestTimeoutMillis` just moved further down in the diff — that's a cosmetic reordering, not a behavior change.)

### 4.4.5 Modified — `OutpostPublisherService.java`

Adds an `eligibleForRetry` parameter, needed because this pass deliberately publishes `activity.removed` as non-retryable:

```diff
   public void publish(String tenantId, String topic, Object data) {
+    publish(tenantId, topic, data, true);
+  }
+
+  public void publish(String tenantId, String topic, Object data, boolean eligibleForRetry) {
     if (!properties.isEnabled()) {
       return;
     }

     Map<String, Object> body = new LinkedHashMap<>();
     body.put("tenant_id", tenantId);
     body.put("topic", topic);
-    body.put("eligible_for_retry", true);
+    body.put("eligible_for_retry", eligibleForRetry);
     body.put("data", data);
```

The old 3-arg `publish(...)` (still used unchanged by the existing merge endpoint) now just delegates with `true` — zero behavior change for that earlier integration.

**What this code is for, line by line:**
- `if (!properties.isEnabled()) { return; }` — the top of the (unchanged, not shown again in the diff) method body. This single line is the actual enforcement of the "off by default" safety property — if `OUTPOST_ENABLED` isn't `true`, the method returns immediately and **no HTTP call to Outpost is ever made**. This runs *in addition to* the similar check inside the endpoint's own hook method (§4.4.7), so the safety property holds even if a future caller skips that hook and calls `publish(...)` directly.
- `public void publish(String tenantId, String topic, Object data) { publish(tenantId, topic, data, true); }` — the pre-existing 3-argument method is kept, but rewritten as a one-line wrapper around the new 4-arg version, always passing `true`. This is why Example 3's merge integration (which still calls the 3-arg form) needed zero code changes — its behavior (`eligible_for_retry: true`, always) is unchanged.
- `public void publish(String tenantId, String topic, Object data, boolean eligibleForRetry)` — the new overload, added because this example needed one specific case (`activity.removed`) to publish as **non-retryable**, which the old signature had no way to express.
- `body.put("eligible_for_retry", eligibleForRetry);` — previously this line hardcoded the literal `true`; now it's driven by the new parameter, so the value in the JSON body sent to `POST /api/v1/publish` reflects whatever the caller passed in (`true` for Create/Update, `false` for Delete).

### 4.4.6 Modified — `application.yml`

```diff
 spring.cloud.stream.kafka.binder.replicationFactor: 1
 spring.main.banner-mode: log
+
+rcx:
+  activity:
+    outpost:
+      enabled: ${OUTPOST_ENABLED:false}
+      base-url: ${OUTPOST_BASE_URL:http://localhost:3333}
+      api-key: ${OUTPOST_API_KEY:}
+      member-merged-topic: ${OUTPOST_MEMBER_MERGED_TOPIC:member.merged}
+      activity-created-topic: ${OUTPOST_ACTIVITY_CREATED_TOPIC:activity.created}
+      activity-updated-topic: ${OUTPOST_ACTIVITY_UPDATED_TOPIC:activity.updated}
+      activity-removed-topic: ${OUTPOST_ACTIVITY_REMOVED_TOPIC:activity.removed}
+      request-timeout-millis: ${OUTPOST_REQUEST_TIMEOUT_MILLIS:5000}
```

**What this code is for:**
Spring Boot's `${ENV_VAR:default}` syntax binds each YAML key to an environment variable, falling back to the literal default if that variable isn't set. This is the config that `OutpostProperties.java` (§4.4.4) actually gets its values from at startup:
- `enabled: ${OUTPOST_ENABLED:false}` — defaults to `false` everywhere unless a deployment explicitly sets `OUTPOST_ENABLED=true`. This is the single switch behind the whole "disabled by default" guarantee.
- `base-url: ${OUTPOST_BASE_URL:http://localhost:3333}` — where `OutpostPublisherService` sends its HTTP calls; defaults to the local Docker Compose stack's port for dev.
- `api-key: ${OUTPOST_API_KEY:}` — no default (empty string) — must be supplied explicitly whenever Outpost is actually turned on, since Outpost rejects requests without a valid `Authorization: Bearer` key.
- `activity-created-topic` / `activity-updated-topic` / `activity-removed-topic` — mirror the three new `OutpostProperties` fields from §4.4.4, letting the topic string itself be overridden per environment without a code change (though the demo never needed to).

### 4.4.7 Modified — `RcxActivityRestEndpoint.java`

**Imports and constructor fields added:**

```diff
 import java.time.Instant;
 import java.util.Date;
 import java.util.HashMap;
 import java.util.Map;
+import java.util.Optional;
 import org.apache.logging.log4j.ThreadContext;
 import org.bson.types.ObjectId;
+import org.springframework.http.HttpStatus;
 import org.springframework.http.ResponseEntity;
 import org.springframework.util.StopWatch;
+import org.springframework.web.bind.annotation.DeleteMapping;
 import org.springframework.web.bind.annotation.GetMapping;
+import org.springframework.web.bind.annotation.PatchMapping;
 import org.springframework.web.bind.annotation.PathVariable;
 import org.springframework.web.bind.annotation.PostMapping;
 import org.springframework.web.bind.annotation.RequestBody;
@@ -20,12 +24,18 @@ import com.rcx.activity.rest.handler.MergeMember;
 import com.rcx.activity.rest.handler.RcxCompQPublisher;
 import com.rcx.activity.rest.handler.UnMergeMember;
 import com.rcx.activity.rest.metrics.ActivityHistoryMetrics;
+import com.rcx.activity.rest.model.ActivityCreateRequest;
+import com.rcx.activity.rest.model.ActivityUpdateRequest;
 import com.rcx.activity.rest.model.MergeMemberInput;
 import com.rcx.activity.rest.model.MergeRequest;
 import com.rcx.activity.rest.model.UnMergeMemberInput;
+import com.rcx.activity.rest.outpost.OutpostPublisherService;
 import com.rcx.activity.rest.properties.ActivityHistoryProperties;
+import com.rcx.activity.rest.properties.OutpostProperties;
+import com.rcx.activity.rest.repository.ActivityHistoryRepository;
 import com.rcx.activity.rest.utils.MemberMergeUtil;
 import com.rcx.common.graphql.springboot.RCXGraphqlCommonEnum;
+import com.rcx.common.models.Activity;
 import com.rcx.common.rcxmetriccommon.util.RCXThreadContext;
 import lombok.NonNull;
 import lombok.RequiredArgsConstructor;
@@ -45,6 +55,9 @@ public class RcxActivityRestEndpoint {
   private static final String MERGE_MEMBER = "mergeMember";
   private static final String UNMERGE_MEMBER = "unMergeMember";
   private static final String MEMBER_STATUS = "memberStatus";
+  private static final String CREATE_ACTIVITY = "createActivity";
+  private static final String UPDATE_ACTIVITY = "updateActivity";
+  private static final String DELETE_ACTIVITY = "deleteActivity";

   private final @NonNull RcxCompQPublisher rcxCompQPublisher;
   private final @NonNull ActivityHistoryProperties activityHistoryProperties;
@@ -52,6 +65,9 @@ public class RcxActivityRestEndpoint {
   private final @NonNull UnMergeMember unMergeMember;
   private final @NonNull MemberDiagnostics memberStatus;
   private final @NonNull MemberMergeUtil memberMergeUtil;
+  private final @NonNull OutpostProperties outpostProperties;
+  private final @NonNull OutpostPublisherService outpostPublisherService;
+  private final @NonNull ActivityHistoryRepository activityHistoryRepository;
```

**What this code is for:**
- New imports break down into three groups: (1) `Optional`, `HttpStatus`, `DeleteMapping`, `PatchMapping` — plain Spring/Java plumbing needed because the old endpoint only had `GET`/`POST` merge-related mappings and never needed `Optional` return types or an explicit `201`; (2) `ActivityCreateRequest`, `ActivityUpdateRequest`, `OutpostPublisherService`, `OutpostProperties`, `ActivityHistoryRepository`, `Activity` — the actual new classes this endpoint now depends on.
- `ActivityHistoryRepository` is the important one: it's Spring Data's `CrudRepository` for the real `Activity` Mongo collection, giving `.save(...)`, `.findById(...)`, `.deleteById(...)` directly — this is what makes Example 4 a genuine CRUD hook rather than a simulated one.
- The three new constructor fields (`outpostProperties`, `outpostPublisherService`, `activityHistoryRepository`) are all `final` + `@NonNull`. Because the class uses Lombok's `@RequiredArgsConstructor` (generates a constructor with one parameter per `final` field, in declaration order), adding these three fields **automatically changes the constructor's parameter list** — which is exactly why the two pre-existing test constructor calls in the Groovy spec needed a new `Mock(ActivityHistoryRepository)` argument added (§4.4.8) — Lombok regenerated the constructor, so any code calling `new RcxActivityRestEndpoint(...)` positionally had to catch up.

**The three new endpoints — Create, Update, Delete — each calling the one new hook method:**

```java
  @PostMapping(value = REQ_URI + "activities", consumes = CONTENT_TYPE, produces = CONTENT_TYPE)
  public ResponseEntity<String> createActivity(
      @RequestBody ActivityCreateRequest activityCreateRequest) {

    log.info("Received create-activity request for member {}",
        activityCreateRequest.getMemberId());
    try {
      memberMergeUtil.validatePathVariables(activityCreateRequest.getMemberId(),
          activityCreateRequest.getProgramId());

      Activity activity = Activity.builder()
          .memberID(new ObjectId(activityCreateRequest.getMemberId()))
          .program(new ObjectId(activityCreateRequest.getProgramId()))
          .type(activityCreateRequest.getType())
          .value(activityCreateRequest.getValue())
          .currencyCode(activityCreateRequest.getCurrencyCode())
          .status(activityCreateRequest.getStatus() != null ? activityCreateRequest.getStatus()
              : "RECORDED")
          .date(Date.from(Instant.now()))
          .build();

      Activity savedActivity = activityHistoryRepository.save(activity);

      forwardActivityMutationToOutpostIfConfigured(outpostProperties.getActivityCreatedTopic(),
          savedActivity, true);

      String response =
          "{\"status\": \"success\", \"activityId\": \"" + savedActivity.get_id().toHexString()
              + "\"}";
      return ResponseEntity.status(HttpStatus.CREATED).body(response);
    } catch (Exception e) {
      log.error("Error while process {} ", CREATE_ACTIVITY, e);
      throw e;
    }
  }

  @PatchMapping(value = REQ_URI + "activities/{activityId}", consumes = CONTENT_TYPE,
      produces = CONTENT_TYPE)
  public ResponseEntity<String> updateActivity(@PathVariable("activityId") String activityId,
      @RequestBody ActivityUpdateRequest activityUpdateRequest) {

    log.info("Received update-activity request for activity {}", activityId);
    try {
      memberMergeUtil.validatePathVariables(activityId, new ObjectId().toHexString());
      Optional<Activity> existingActivity =
          activityHistoryRepository.findById(new ObjectId(activityId));
      if (existingActivity.isEmpty()) {
        return ResponseEntity.notFound().build();
      }

      Activity activity = existingActivity.get();
      if (null != activityUpdateRequest.getStatus()) {
        activity.setStatus(activityUpdateRequest.getStatus());
      }
      if (null != activityUpdateRequest.getValue()) {
        activity.setValue(activityUpdateRequest.getValue());
      }

      Activity savedActivity = activityHistoryRepository.save(activity);

      forwardActivityMutationToOutpostIfConfigured(outpostProperties.getActivityUpdatedTopic(),
          savedActivity, true);

      String response = "{\"status\": \"success\"}";
      return ResponseEntity.ok().body(response);
    } catch (Exception e) {
      log.error("Error while process {} ", UPDATE_ACTIVITY, e);
      throw e;
    }
  }

  @DeleteMapping(value = REQ_URI + "activities/{activityId}", produces = CONTENT_TYPE)
  public ResponseEntity<String> deleteActivity(@PathVariable("activityId") String activityId) {

    log.info("Received delete-activity request for activity {}", activityId);
    try {
      memberMergeUtil.validatePathVariables(activityId, new ObjectId().toHexString());
      ObjectId id = new ObjectId(activityId);
      Optional<Activity> existingActivity = activityHistoryRepository.findById(id);
      if (existingActivity.isEmpty()) {
        return ResponseEntity.notFound().build();
      }

      activityHistoryRepository.deleteById(id);

      // fire-and-forget, not retried: nothing downstream needs to eventually receive
      // a removal notice for an activity that's already gone from RCX
      forwardActivityMutationToOutpostIfConfigured(outpostProperties.getActivityRemovedTopic(),
          existingActivity.get(), false);

      String response = "{\"status\": \"success\"}";
      return ResponseEntity.ok().body(response);
    } catch (Exception e) {
      log.error("Error while process {} ", DELETE_ACTIVITY, e);
      throw e;
    }
  }
```

**What each endpoint actually does:**

- **`createActivity`** — validates the incoming `memberId`/`programId`, builds a brand-new `Activity` via its builder (defaulting `status` to `"RECORDED"` if the request didn't specify one, and stamping `date` with `Instant.now()`), then persists it with `activityHistoryRepository.save(...)`. Only **after** the save succeeds does it call the Outpost hook — so Outpost is never told about a create that didn't actually persist. Returns `201` with the newly generated Mongo `ObjectId` as `activityId` in the response body.
- **`updateActivity`** — looks the record up first via `findById(...)` (returns `Optional<Activity>`). If it's empty, the method returns `404` **immediately** — no save, and critically, **no Outpost call at all**, since there's nothing to notify about. If found, it applies only the fields actually present on the request (`status`/`value` each null-checked independently — a genuine partial update), saves, then fires the hook with `activity.updated` and `eligible_for_retry: true`.
- **`deleteActivity`** — same not-found guard as update, then `deleteById(id)`. The hook is then called with `existingActivity.get()` — the in-memory Java object captured *before* the delete, since the row is now gone from the database but the object reference is still valid — and `false` for `eligibleForRetry`. The inline code comment spells out why: there's nothing left to reconcile by retrying a "this was removed" notice once the underlying record is already gone.

**The one new hook method — this is the entire integration point, called from all three handlers above:**

```java
  private void forwardActivityMutationToOutpostIfConfigured(String topic, Activity activity,
      boolean eligibleForRetry) {
    if (!outpostProperties.isEnabled()) {
      return;
    }
    String tenantId = activity.getProgram() != null ? activity.getProgram().toHexString() : "default";

    Map<String, Object> data = new HashMap<>();
    data.put("activityId", activity.get_id() == null ? null : activity.get_id().toHexString());
    data.put("memberId", activity.getMemberID() == null ? null : activity.getMemberID().toHexString());
    data.put("type", activity.getType());
    data.put("status", activity.getStatus());
    data.put("value", activity.getValue());
    data.put("currencyCode", activity.getCurrencyCode());

    outpostPublisherService.publish(tenantId, topic, data, eligibleForRetry);
  }
```

**What this code is for, line by line:**
- `if (!outpostProperties.isEnabled()) { return; }` — the first check, and it's the reason Step 8's test can assert `0 * outpostPublisherService.publish(*_)` when Outpost is disabled: this method returns before `outpostPublisherService` is ever touched. (Note `OutpostPublisherService.publish` itself *also* checks `isEnabled()` per §4.4.5 — a deliberate double guard, so the safety property holds even if this hook method were ever bypassed.)
- `String tenantId = activity.getProgram() != null ? activity.getProgram().toHexString() : "default";` — resolves the Outpost **tenant** directly from the real `Activity.program` field already in hand, falling back to the literal string `"default"` only in the (expected-never-in-practice) case a record has no program set. This is the "proper tenant model" the comparison table in §5.2 contrasts against Example 3, which had to fall back to a member ID because no program field was reachable at that layer.
- The `Map<String, Object> data` block builds exactly the JSON payload that ends up as the `"data"` field in the `POST /api/v1/publish` body — `activityId`, `memberId`, `type`, `status`, `value`, `currencyCode` — each individually null-safe (`== null ? null : ...`) so a partially-populated `Activity` never throws a `NullPointerException` here. This is the literal content you see printed in the webhook receiver's logs.
- `outpostPublisherService.publish(tenantId, topic, data, eligibleForRetry);` — the one line that actually talks to Outpost. Everything above it in this method is just gathering and shaping the arguments for this single call.

**Notice what's simple here:** no snapshotting a value someone else is about to change, no nested object graph — the tenant is resolved directly off the `Activity` object already in hand (`activity.getProgram()`), and the only deliberate design choice is publishing `activity.removed` with `eligible_for_retry: false`.

### 4.4.8 Test changes — `RcxActivityRestEndpointSpec.groovy`

The Lombok `@RequiredArgsConstructor` grew by one parameter (`activityHistoryRepository`), so the two pre-existing `new RcxActivityRestEndpoint(...)` calls in the spec each needed one more argument (a `Mock(ActivityHistoryRepository)`). Seven new feature methods were added, following the same two-shapes-per-endpoint convention already used for the merge endpoint's tests:

| Test | What it proves |
|---|---|
| `createActivity: when Outpost is disabled (the default), nothing is sent to it` | Off-by-default safety — `0 * outpostPublisherService.publish(*_)`, response still `201` |
| `createActivity: LIVE - forwards activity.created to a running Outpost instance` | Real delivery, against real Outpost |
| `updateActivity: when Outpost is disabled (the default), nothing is sent to it` | Same safety property for `PATCH` |
| `updateActivity: an activity ID that doesn't exist returns 404 and nothing is sent to Outpost` | A not-found update never reaches `save(...)` or Outpost |
| `updateActivity: LIVE - forwards activity.updated to a running Outpost instance` | Real delivery |
| `deleteActivity: when Outpost is disabled (the default), nothing is sent to it` | Same safety property for `DELETE` |
| `deleteActivity: LIVE - forwards activity.removed (eligible_for_retry=false) to a running Outpost instance` | Real delivery, real deletion via `deleteById(...)` |

**Real test results:** `mvn -o test -Dtest=RcxActivityRestEndpointSpec` → `Tests run: 9, Failures: 0` (2 pre-existing merge tests + 7 new). Full module: `mvn -o test` → `Tests run: 33, Failures: 0` (24 pre-existing untouched + these 9), confirming nothing outside this change regressed.

---

## 4.5 Demo Recap

Compiled the code → brought up a real Outpost stack → registered a tenant/destination → ran the full 33-test suite (including 3 live tests) → confirmed delivery two independent ways (receiver logs + Outpost's own attempts log) → verified the off-by-default safety switch → triggered a real failure and watched Outpost's automatic backoff retry it 6 times on its own → forced a manual retry that succeeded → confirmed idempotency semantics → disabled/re-enabled destinations → independently verified an HMAC signature → generated a self-service portal link → confirmed all three negative cases. **Every result above is something that was actually observed happening, not merely described.**

---

# PART 5 — Quick Reference

## 5.1 Outpost API endpoints used across this document

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/healthz` | Health check |
| `GET` | `/api/v1/topics` | List configured topics |
| `PUT` | `/api/v1/tenants/{id}` | Create/upsert a tenant (idempotent) |
| `GET` | `/api/v1/tenants/{id}/destinations` | List a tenant's destinations |
| `POST` | `/api/v1/tenants/{id}/destinations` | Register a destination |
| `PATCH` | `/api/v1/tenants/{id}/destinations/{destId}` | Update a destination (URL, `disabled_at`, etc.) |
| `GET` | `/api/v1/tenants/{id}/destinations/{destId}/attempts` | Delivery attempt log for a destination |
| `POST` | `/api/v1/publish` | Publish an event |
| `GET` | `/api/v1/events/{id}` | Look up a published event |
| `POST` | `/api/v1/retry` | Force an immediate manual retry of one event/destination pair |
| `GET` | `/api/v1/tenants/{id}/portal` | Get a pre-authenticated tenant self-service portal link |

## 5.2 All Four RCX Integration Examples, Side by Side

| | Example 1 | Example 2 | Example 3 | Example 4 (this doc) |
|---|---|---|---|---|
| Project | `rcx-event-publisher` | `rcx-activity-history-stream` | `rcx-activity-history-rest` (merge) | `rcx-activity-history-rest` (Activity CRUD) |
| Trigger | Any database write | A member redeeming points | Two accounts merging | Create/Update/Delete on an `Activity` record |
| Trigger style | Background oplog tailer | Background Kafka listener | Direct REST call | Direct REST call via `CrudRepository` |
| Hook points | 1 | 1 | 1 | 1 method, called from 3 handlers |
| Tenant used | `programId` field, or `"default"` | Loyalty program ID | Survivor member ID (simplification) | `activity.getProgram()` — proper program tenant |
| Outpost features showcased | Topic map by DB op type | Basic publish/deliver | Basic publish/deliver, first step-by-step verification | Automatic + manual retry, idempotency, disable/re-enable, signature verification, portal, negative tests |

## 5.3 Full configuration reference (key env vars)

| Category | Variable | Notes |
|---|---|---|
| Auth (required) | `API_KEY`, `API_JWT_SECRET`, `AES_ENCRYPTION_SECRET` | Encryption secret must be 16/24/32 bytes |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_DATABASE` | |
| Log store | `POSTGRES_URL` or `CLICKHOUSE_ADDR` | Pick one |
| Internal queue | `RABBITMQ_SERVER_URL` / `AWS_SQS_*` / `GCP_PUBSUB_*` / `AZURE_SERVICEBUS_*` | Pick one; **not** Kafka |
| Delivery | `DELIVERY_MAX_CONCURRENCY`, `DELIVERY_TIMEOUT_SECONDS`, `MAX_RETRY_LIMIT`, `RETRY_INTERVAL_SECONDS` | Controls automatic retry behavior |
| Topics | `TOPICS`, `TOPICS_ALLOW_WILDCARDS` | Closed allow-list unless wildcards enabled |
| Portal | `PORTAL_REFERER_URL` (required), `PORTAL_ORGANIZATION_NAME`, branding vars | |
| Alerts | `ALERT_CONSECUTIVE_FAILURE_COUNT`, `ALERT_AUTO_DISABLE_DESTINATION` | Avoid hammering a dead endpoint forever |

## 5.4 What's still open (not yet done)

- Off by default everywhere — nothing runs unless `OUTPOST_ENABLED=true` with a real base URL/API key.
- Only `Activity` records are hooked in `rcx-activity-history-rest`; other resources would follow the same one-method recipe.
- Nothing from any of the four examples has been committed to git or deployed to a shared environment — all verification so far is local.
- The `rcx-sei-proxy` generic CRUD proxy draft remains unimplemented/unverified pending Nexus credentials for that project's internal dependencies.
