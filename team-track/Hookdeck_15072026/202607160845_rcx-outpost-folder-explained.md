# What is `rcx-outpost`? — A Guide to the Folder

`/home/agadili/rcx/rcx-outpost` is a checkout of **Outpost** (upstream project: `hookdeck/outpost`) — an open-source, self-hostable "outbound webhooks and event destinations" infrastructure service. It's not something built in-house for RCX; it's the third-party dependency this whole session's demo work (Activity CRUD → Outpost → bp-middleware) has been running against, at `http://localhost:3333`.

Written in Go, Apache-2.0 licensed, distributed as a binary or Docker image.

## What it does, in one paragraph

Outpost is a piece of infrastructure you drop between "my backend has something to tell other systems about" and "those other systems." Instead of every service hand-rolling its own webhook sender (with its own retry logic, signing, logging, and admin UI), you register **tenants** and their **destinations** with Outpost, **publish** events to it, and Outpost handles routing, signing, delivery, automatic retries, and gives each tenant a self-service **portal** to manage their own destinations — without writing more code per destination. This is exactly the role it played in this session: AHR publishes `activity.created`/`updated`/`removed`, and Outpost delivered those to bp-middleware's hook endpoints, handled the retry when one was temporarily broken, and signed every payload.

## Why it's a good fit (from the project's own README)

> "Outpost is a good fit if: You're adding outbound webhooks to your platform for the first time / You're replacing a homegrown webhook system that's become a maintenance burden / You want to offer your customers more than just HTTP callbacks (queues, brokers, buses) / You need multi-tenant isolation with a customer-facing portal out of the box / You want full control over your infrastructure and data."

It's also worth knowing: Hookdeck's own managed/hosted version of Outpost runs "the exact same codebase — no proprietary fork, no reduced feature set." This repo *is* the real thing, not a stripped-down demo version.

---

## Folder structure

| Path | What's in it |
|---|---|
| `cmd/` | Go entrypoints/binaries — `outpost/` (main CLI, includes the `migrate` command we ran), `outpost-server/`, `destinations/` (one worker binary per destination type: webhooks, awssqs, awss3, awskinesis, azureservicebus, gcppubsub, rabbitmq, mock), `publish/` (consumers for publish-via-queue), `seed/`, `e2e/` (end-to-end tests: delivery, retry, signatures — the same things we manually proved in this session, Outpost has its own automated test suite for), `bench/`. |
| `internal/` | The actual application, ~43 Go packages. The important ones: `models` (domain entities — see below), `services` (builds/runs the API/Delivery/Log service roles), `destregistry` (pluggable destination-type adapters), `apirouter`/`app` (the HTTP API), `deliverymq`/`logmq`/`publishmq`/`mqinfra` (queue abstractions), `logstore` (Postgres/ClickHouse/in-memory event storage backends), `portal` (the tenant self-service portal backend), `redislock`/`idempotence` (the mechanics behind idempotent publish and locking). |
| `docs/` | `docs/content/` — the source for hookdeck.com/docs/outpost (concepts, destinations, self-hosting, quickstarts); `docs/apis/openapi.yaml` — the full REST API spec. |
| `examples/docker-compose/` | **This is the folder we've actually been running** — `compose.yml` (core: api, delivery, log, redis, migrate) plus overlay files `compose-postgres.yml`, `compose-rabbitmq.yml`, `compose-awssqs.yml`, `compose-awss3.yml`, `compose-publish-queues.yml`. |
| `examples/` (other) | `kubernetes/`, `azure/`, `sdk-go`/`sdk-python`/`sdk-typescript` (minimal example apps), `demos/`. |
| `sdks/` | `outpost-go/`, `outpost-python/`, `outpost-typescript/` — official generated client SDKs. |
| `deployments/kubernetes/`, `loadtest/`, `build/` | Production K8s manifests; k6 load-test harness; Docker build assets + a dev sandbox. |
| Root files | `README.md`, `LICENSE` (Apache-2.0), `Makefile`, `.outpost.yaml.example` (config file format), `.env.example` (the full list of every environment variable Outpost understands — this is the file to check whenever you need to know a config knob's real name/default). |

---

## The 3 services that make up Outpost

Per Outpost's own architecture doc, it's designed as three services that can run together as one process (what we've been doing) or scaled independently:

| Service | Job | Requires |
|---|---|---|
| **API** | Captures published events, exposes the admin API (tenants, destinations, publish, retry, portal) | Redis |
| **Delivery** | Actually delivers events to each destination; contains the per-destination-type adapter logic; runs retries | Redis + a message queue (RabbitMQ / SQS / GCP Pub/Sub / Azure Service Bus) |
| **Log** | Stores and serves event/attempt history (what `/attempts` and the portal read from) | Postgres or ClickHouse |

In our setup (`examples/docker-compose/compose.yml` + `compose-rabbitmq.yml` + `compose-postgres.yml`), all three run as separate containers (`outpost-example-api-1`, `-delivery-1`, `-log-1`), backed by `redis`, `rabbitmq` (the internal delivery/log queue — see below), and `postgres` (event/attempt storage) — plus a one-shot `migrate` container that runs schema migrations before the others start.

---

## Core domain model (`internal/models/entities.go`)

| Concept | What it is |
|---|---|
| **Tenant** | A customer/organization scope in *your* product (an org, project, team, or user). Outpost never generates the ID — you supply a stable one from your own system. This is what `6fb2a1c39d4f2b0018e4a6a0` (our `programId`) has been acting as all session. |
| **Destination** | A concrete, configured delivery target belonging to a tenant: a `type` (`webhook`, `aws_sqs`, etc.), a list of subscribed `Topics`, an optional `Filter`, connection `Config`, and generated `Credentials` (the `whsec_...` signing secret). Can be individually enabled/disabled. This is what our `create-activity-hook`/`update-activity-hook`/`delete-activity-hook` destinations are. |
| **Event** | One published occurrence — a `topic`, a `data` payload, an `eligible_for_retry` flag, and which destinations it matched. This is what `OutpostPublisherService.publish()` creates every time. |
| **Attempt** | One delivery try of an event to a destination — status (success/failed), HTTP code, response body, attempt number, and whether it was automatic or `manual` (this is exactly the data we read via `/attempts` to prove retry and delivery logs). |
| **Topics** | A value type supporting glob-style matching (`*` wildcards) — this is the Pub/Sub categorization mechanism (`activity.created`, `activity.updated`, etc.) that decides which destinations receive which events. |

---

## REST API surface (`docs/apis/openapi.yaml`)

Grouped by concern (this is every group we've directly used this session, plus a few we haven't needed):

- **Health/system**: `/healthz`, `/config`
- **Tenants**: `/tenants`, `/tenants/{id}`
- **Portal & auth**: `/tenants/{id}/portal`, `/tenants/{id}/token`
- **Destinations**: `/tenants/{id}/destinations`, `/tenants/{id}/destinations/{id}`, `.../enable`, `.../disable`
- **Attempts**: `/tenants/{id}/destinations/{id}/attempts`, `/attempts`, `/attempts/{id}`
- **Events**: `/events`, `/events/{id}`
- **Publish**: `/publish` — the ingestion endpoint (used all session)
- **Retry**: `/retry` — manual redelivery (used in the retry demo)
- **Destination types / Topics** (metadata): `/destination-types`, `/topics`
- **Metrics**: `/metrics/events`, `/metrics/attempts`

---

## Destination types it supports

Beyond plain `webhook` (what we used), Outpost ships adapters (`internal/destregistry/providers/`) for: **Hookdeck Event Gateway**, **AWS SQS**, **AWS S3**, **AWS Kinesis**, **Azure Service Bus**, **GCP Pub/Sub**, **Kafka**, and **RabbitMQ**. A destination's `type` field is what selects the adapter — so in principle, without any AHR/bp-middleware code changes, one could register a 4th destination on `activity.created` with `type: "aws_sqs"` instead of `webhook`, and the *same* published event would additionally land in an SQS queue. That's the literal implementation of "Multiple Destinations / fan-out" from the original OutpostPrompt checklist, if that's ever wanted.

---

## The other `examples/docker-compose/*.yml` files, explained

These sometimes cause confusion since they all look infra-related but serve different purposes:

- **`compose-postgres.yml`** — real infra, required. Backs the Log Service.
- **`compose-rabbitmq.yml`** — real infra, required (this session's choice for the Delivery Service's internal queue — could have been SQS/Pub/Sub/Service Bus instead).
- **`compose-awssqs.yml`** — **not required infra.** Spins up `localstack` (a fake AWS) purely so you can test registering an actual `aws_sqs`-*type destination* locally, without a real AWS account.
- **`compose-awss3.yml`** — same idea, but for testing the `aws_s3` destination type.
- **`compose-publish-queues.yml`** — a completely separate concern: an optional second RabbitMQ instance that demonstrates *publishing events into Outpost via a queue* (as an alternative to calling `POST /publish` over HTTP, which is what AHR does). Not used in anything we've built.

---

## SDKs

Official, generated (Speakeasy) clients in `sdks/`: **Go**, **Python**, **TypeScript** (`@hookdeck/outpost-sdk` on npm). All wrap the same REST API described above. Outpost also ships an MCP server per its README. We didn't use any of these — everything in this session's demo talks to Outpost via plain `curl` and AHR's own hand-rolled `java.net.http.HttpClient` calls (`OutpostPublisherService.java`, `OutpostTenantProvisioningService.java`), not these SDKs.

---

## How this maps to what we actually did this session

| Outpost concept | What it was, in our demo |
|---|---|
| Tenant | The `programId`, `6fb2a1c39d4f2b0018e4a6a0` |
| Destinations | 3 of them — one per Activity CRUD operation, each `type: "webhook"`, each pointing at a different bp-middleware endpoint |
| Publish | `AHR`'s `OutpostPublisherService.publish()` → `POST /api/v1/publish` |
| Attempts / delivery logs | `GET /tenants/{id}/destinations/{id}/attempts` — how we proved retry and delivery |
| Portal | `GET /tenants/{id}/portal` — the browser dashboard we opened |
| Signing secret | `Destination.Credentials.secret` (`whsec_...`) — generated by Outpost at registration, verified independently in bp-middleware's `OutpostHooksController` |
