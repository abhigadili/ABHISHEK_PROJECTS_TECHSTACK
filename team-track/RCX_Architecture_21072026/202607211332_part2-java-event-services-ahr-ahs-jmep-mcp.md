# RCX Java Event Services — AHR, AHS, the Event Publisher family, Audience Builder, MCP (Part 2 of 5)

**Scope of this part:** `jmep`, the commented-out `mepcs`/`aepcs`/`ahepcs`, `ahr`, `ahs`, the commented-out `jl1t` and `ab`, and the `mcp` service — plus a direct answer to "what is Event Processor in RCX," extended into Java-land.

Grounded in direct reads of `/home/agadili/rcx/rcx-event-publisher`, `/home/agadili/rcx/rcx-activity-history-rest`, `/home/agadili/rcx/rcx-activity-history-stream`, `/home/agadili/rcx/rcx-sei-membercare-portal`, `/home/agadili/rcx/rcx-ai-mcp-server`, their Dockerfiles under `rcx-devops/docker/build/`, and (where no local checkout exists) the compose env blocks alone — every such case is flagged explicitly rather than guessed.

---

## 0. The most important correction in this whole document series: **"mcp" means two unrelated things**

Before anything else, because it's an easy trap: the `mcp` service in `docker-compose-multi.yml` (port `8080:4200`) is **not** a Model Context Protocol server of any kind — Outpost's, AI-agent-facing, or otherwise. Its Dockerfile clones `rcx-sei-membercare-portal`, whose own README states plainly: *"This service is named as `mcp` in RCX-Devops repo... Member Care Portal... this service is dependent on both rle-api and rcx-sei-proxy."*

| | compose's `mcp` service | `rcx-ai-mcp-server` (separate repo, standalone) |
|---|---|---|
| Repo cloned | `rcx-sei-membercare-portal` | not referenced in `docker-compose-multi.yml` at all |
| What "MCP" means | **M**ember **C**are **P**ortal | Model **C**ontext **P**rotocol |
| What it is | Angular 16 SPA + Express static server — a browser UI for customer-service agents to look up/manage members | Node/TypeScript server implementing the real `@modelcontextprotocol/sdk`, exposing ~27 AI-callable tools over the RCX REST API |
| Audience | Human support staff (needs an `RCX-MCP` read permission, grantable from Rle-UI) | AI assistants (Claude Desktop, Claude Code, etc.) |
| Talks to | `crud` (`REST_URL`) + `memberdata` (`AH_REST_COMPATIBILITY_URL`) | `crud` only, via `RCX_API_URL` |

### The real MCP server: `rcx-ai-mcp-server`
- **What it is:** per its own README — *"A TypeScript-based Model Context Protocol (MCP) server that provides AI-powered tools for integrating with the ReactorCX API... enables AI assistants to interact with ReactorCX loyalty platform services through standardized, type-safe tools."*
- **Tech:** Node/TypeScript, Express, the official `@modelcontextprotocol/sdk` package, a `/mcp` endpoint (Streamable HTTP transport) for MCP clients to connect to.
- **Tools:** dynamically loads **27 tools** from `tools/*`, one per RCX domain object — `members`, `rules`, `activities`, `activityhistories`, `accrualitems`, `redemptionitems`, `pursepolicies`, `rewardpolicies`, `tierpolicies`, `streakpolicies`, `preferences`, `segments`, `loyaltyids`, `tierhistories`, `products`, `locations`, `dmas`, `programs`, `partners`, `offers`, `rewards`, `flows`, `rulefolders`, `customexpressions`, `referrals`, `enums`, `auth` — each registering CRUD-style capabilities against the RCX REST API.
- **Also has:** `/chat` and `/embeddings` routes with OpenAI-compatible LLM config, plus a `/web` test UI.
- **How to run:** `npm install`, `cp .env.example .env` (set `RCX_API_URL` + auth mode + `OPENAI_COMPATIBLE_API_KEY_DEFAULT`), `npm run dev` (tsx watch) or `npm run build && npm start`.
- **How to test:** Vitest — `npm test`, `npm run coverage` (there's a `TESTING.md` with documented per-module coverage numbers).
- **Version/ownership:** `0.5.0`, proprietary, contact listed as Nick Steele (Head of R&D, Loyalty Methods).

---

## 1. What is "Event Processor" in RCX, extended into Java-land

Part 1 introduced RCX's Node.js `lib/event-system` framework as the literal, named "Event Processor" system. That Node system has a **direct Java counterpart**, built for the same job — watching MongoDB, publishing to Kafka — because the original Node implementation (called "MEP"/"AEP" — Member/All Event Publisher) hit scaling limits. This has gone through (at least) three generations:

| Generation | Tech | Mechanism | Compose service(s) |
|---|---|---|---|
| **1 — Node "MEP/AEP"** | Node.js, `rle-api` | oplog tailing, hard-coded shard assignment | `member-event-publisher.procfile`/`all-event-publisher.procfile` (see Part 1) |
| **2 — Java oplog-tailing** | Java 21, Spring Boot, Apache Helix | oplog tailing, **dynamic** partition assignment via Helix | `jmep` (active), `jaep`/`ahep` (commented, same jar/repo) |
| **3 — Java Change Streams** | Java, Spring Boot, Apache Helix | MongoDB Change Streams (not raw oplog) | `mepcs`/`aepcs`/`ahepcs` (all commented out) |

`jmep`'s own README states the motivation for generation 2 directly:

> "The rcx-event-publisher service aims to replace the existing NodeJS MEP/AEP services... The MEP/AEP present a significant infrastructure risk because the shards they process are hard-coded. The MEP/AEP is currently not scaling beyond 100-200tps... The NodeJS Kafka interface is not well supported..."

---

## 2. `jmep` — `rcx-event-publisher`, the Java oplog-tailing Event Publisher

- **What it is:** image `rcx-event-pub`, built from `https://github.com/reactorcx/rcx-event-publisher` (local checkout: `/home/agadili/rcx/rcx-event-publisher`). In this compose file it's configured as `APPLICATION_NAME: rcx-member-event-publisher`, `SUB_SERVICE: member`, `NS_FILTER: test.members`, `TOPIC_NAME: member-handler-queue` — i.e., this instance watches the `members` collection and feeds `member-handler-queue`, the same topic Part 1's `handler`/`mahandler`/`l1xform`/`l2xform` all consume.
- **The commented-out `jaep` (`SUB_SERVICE: all`) and `ahep` (`SUB_SERVICE: ah`)** in the same compose file are other instances of this *same jar*, watching different namespaces and feeding `all-handler-queue` — one codebase, multiple roles selected by `SUB_SERVICE`.

### How it actually works
- **Java 21, Spring Boot 3.3.0.** Uses **reactive MongoDB** (`ReactiveMongoTemplate`, mutual-TLS) with two separate connections: one for tailing the oplog (`OPLOG_DB_URL`), one for checkpointing (`CHECK_POINT_DB_URL`).
- **Oplog tailing, not Change Streams:** `OplogReader.java` opens a tailable cursor against `local.oplog.rs` (the classic pre-Change-Streams CDC mechanism), filtering by `ns` (from `NS_FILTER`) and `op` (insert/update/delete, plus exploding multi-document `applyOps` transactions into individual synthetic oplog docs).
- **Apache Helix for dynamic partition assignment** — this is the actual fix for generation 1's "hard-coded shards" problem:
  - `SetupCluster.java` registers a Helix cluster (`HELIX_CLUSTER_NAME`) with a resource `oplog.rs` divided into `PARTITIONS_COUNT` partitions.
  - `RcxEventsClusterManager.java` connects as a Helix **controller**.
  - `RcxEventsHelixConsumer.java` connects as a Helix **participant**, and Helix dynamically assigns oplog partitions (shards, by `CRC32(_id) % PARTITIONS_COUNT`) to whichever `jmep` instances are currently alive — so scaling out is just adding more instances and letting Helix rebalance, instead of hand-editing shard config.
- **Checkpointing:** every Kafka send updates an in-memory map; every `CHECKPOINT_FREQ` sends, a `CheckPointDocument{ts, topic, host}` is persisted to a capped Mongo collection (`oplog_checkpoint_<topic>_<instanceId>`) so a restarted reader resumes from the right point per partition — Java's version of the same "at-least-once, resumable" guarantee Part 1 described for the Node pipeline.
- **It's also a Spring Cloud Config server itself** (`@EnableConfigServer`), pulling property overrides from the `rcx-event-publisher-config` repo (Part 4), wired to Spring Cloud Bus over Kafka so `/actuator/bus-refresh` can push new config to all running instances live without a restart.
- **A direct-to-Outpost bypass path exists in the code** (`KafkaPublisher.forwardToOutpostIfConfigured()` → `OutpostPublisherService.publish()`, POSTing to `<OUTPOST_BASE_URL>/api/v1/publish`) — best-effort, fire-and-forget by design (a code comment states a failed/slow Outpost call must never block the Kafka publish path). **This is disabled by default and not turned on in `docker-compose-multi.yml`'s `jmep` block** (no `OUTPOST_*` env vars set there), but it demonstrates the architectural option of pushing oplog-derived member events straight to Outpost for external webhook fan-out, bypassing the Kafka→handler→AHS/AHR pipeline entirely.

### Setup / prerequisites
Needs a **replica-set** MongoDB (oplog tailing requires it), a running ZooKeeper + Kafka, `.env` with `GIT_USERNAME`/`GIT_PASSWORD`/`NEXUS_REPO`/`NEXUS_USERNAME`/`NEXUS_PASSWORD` (private Nexus artifacts, e.g. `rcx-data-model`). The Dockerfile clones but doesn't build; `entry.sh` runs `mvn -s settings.xml clean package -DskipTests` at container start if `target/` is missing, then runs the jar.

### How to test
Unit tests under `src/test/java/com/rcx/events/{helix/factory/ConsumerStateModelTest, kafka/KafkaPublisherTest, kafka/KafkaProducerPartitionerTest, kafka/serializer/OplogDocumentSerializerTest, mongo/OplogReaderTest}.java`. Run with plain `mvn test`; CI wraps this via `SBI/test-bed.yml` + `SBI/runtests.sh`, converting jacoco coverage to cobertura format.

### Functional terms
- **Oplog tailing** — reading MongoDB's internal replication log via a tailable cursor for near-real-time CDC, the pre-Change-Streams approach.
- **Checkpoint** — the last-processed oplog timestamp per (topic, partition), persisted for crash-safe resume.
- **Helix resource / partition / state model** — a "resource" (`oplog.rs`) is divided into partitions (oplog shards by hashed `_id`); a state model (`OnlineOffline`) is how Helix ensures exactly one live consumer owns each partition at a time, rebalancing automatically as instances join/leave.

---

## 3. `mepcs` / `aepcs` / `ahepcs` — `rcx-ep-change-stream`, the Change-Streams successor (all commented out)

- **What it is:** image `rcx-ep-change-stream`, cloned from `https://github.com/reactorcx/rcx-ep-change-stream` — **a genuinely different repo from `rcx-event-publisher`**, not a mode flag on the same codebase. **No local checkout exists**, so everything here beyond the compose env blocks is inference, flagged as such.
- **Purpose:** generation 3 — swap raw oplog tailing for MongoDB's modern **Change Streams** API (built on the oplog internally, but exposed as a resumable, resume-token-based `$changeStream` aggregation pipeline rather than a manual tailable cursor + BSON-timestamp checkpoint).
- **What carries over from `jmep` (per matching env vars):** Helix (`HELIX_CLUSTER_NAME`), Kafka SSL, Spring profiles, Spring Cloud Bus consumer group, `PARTITIONS_COUNT`/`CHECKPOINT_FREQ` — suggesting the partition/checkpoint model was kept, just with the Mongo read mechanism swapped.
- **Open question, honestly flagged:** the compose env still includes `OPLOG_DB_URL` alongside `CHECK_POINT_DB_URL` for these services — unclear whether that's leftover copy-paste from the `jmep` env template or a genuine remaining dependency (e.g. for resume-token bootstrapping). Can't resolve without the source.
- **The three variants, same `member`/`all`/`ah` split as generation 2:**
  | Service | `SUB_SERVICE` | `NS_FILTER` | `TOPIC_NAME` | Ports |
  |---|---|---|---|---|
  | `mepcs` | `member` | `test.members` | `member-handler-queue` | `6016:9091`, `6026:9067` |
  | `aepcs` | `all` | the long non-member/non-activity collection list (referrals, rules, programs, rewards, offers, segments, products, locations...) | `all-handler-queue` | `6017:9091`, `6027:9067` |
  | `ahepcs` | `ah` | `activity.accrualitems,activity.redemptionitems,activity.activityhistories` | `all-handler-queue` (shared with `aepcs`, distinguished by consumer group) | `6018:9091`, `6028:9068` |
- **Why it's commented out:** the local dev-compose topology currently runs the oplog-tailing generation (`jmep`) live and keeps the Change-Streams generation available-but-off — likely a staged migration, not an abandoned effort.

---

## 4. `ahr` — `rcx-activity-history-rest`

- **What it is:** image `rcx-activity-history-rest`, local checkout `/home/agadili/rcx/rcx-activity-history-rest`. Per its own `docs/design-brief.md`, this service exists to split Activity History into 3 dedicated Mongo collections (`activityhistories`, `accruals`, `redemptionitems`) in a **separate MongoDB cluster** from the main member DB, and to "replicate what the l2-handler does for activity history today," exposing both **REST and GraphQL**.
- **It's the Java rewrite target of the entire Node `activity-handler`/`l2handler` business logic** — per its `docs/pipeline-rewrite.md`, the same chain documented in Part 1 (`member-job-filter` → `member-activities` → `member-redemption` → `member-accruals` → `member-clear-balance-items`), explicitly noting: "The initial entry fed to `member-job-filter` comes from the `rcx-event-publisher` (jmep)."
- **Tech:** Java 21, Spring Boot 3.3.0; private artifacts `rcx-data-model`, `rcx-graphql-common`, `rcx-api-security-common`, `rcx-metrics-common`; a real GraphQL layer (`GraphQLConfig`, `Query.java`, `Mutation.java`) with a documented query DSL (`activitiesByQuery`, `QueryExpression`/`QueryFields`, AND/OR logic, IN/NIN/EXISTS/REGEX/EQ/NE/GT/GTE/LT/LTE operators, cursor-style `PageInfo` pagination) — see `docs/graphql-schema.md`.
- **REST endpoints:** `POST /api/v1/activities/{survivor}/merge/{victim}`, `POST /api/v1/activities/{survivor}/unmerge/{victim}`, `GET /api/v1/memberstatus/{memberId}`, `POST /api/v1/activities`, `PATCH /api/v1/activities/{activityId}`, `DELETE /api/v1/activities/{activityId}`.
- **Known consumers, per its own README table (worth quoting verbatim since it names real cross-team dependents):**
  | Consumer | Uses |
  |---|---|
  | MGM | Void Rating event, via `activitiesByQuery` |
  | WU | Transfer confirm, Transfer cancel, Transaction history, Redemption Update, via `activitiesByQuery` |
  | CRUD | `activityDpc` mutation |
  | L2H (Level Two Handler) | `accrualByPatch` mutation |
  | MM (Member Merge) | the merge/unmerge REST endpoints directly |
- **Outpost integration is more developed here than in `jmep`:** `OutpostPublisherService` + `OutpostTenantProvisioningService`, plus a self-service `POST /api/v1/programs/{programId}/outpost-onboarding` endpoint that provisions an Outpost tenant+destination automatically. Code comments literally label these "Example 4/5/6" — i.e., this is the exact demo work referenced in this conversation's earlier Outpost discussion, built directly into `ahr`.
- **⚠️ Discrepancy worth flagging:** the compose file wires `RABBITMQ_HOST`/`PORT`/`VHOST` for `ahr`, but the actual source (`RcxCompQPublisher.java`) has its RabbitMQ send call **commented out** — the RabbitMQ "CompQ" publish path is currently a disabled stub in this checkout, not an active integration, despite the environment being configured for it.
- **Port:** `9032`. **Setup:** Dockerfile clones but doesn't build (build happens in `entry.sh` via `mvn -s settings.xml clean package -DskipTests` if `target/` is missing), waits on Mongo before starting (does not explicitly wait on Kafka in `entry.sh`, despite `depends_on` listing it).
- **How to test:** Groovy/Spock specs — `RcxActivityRestEndpointSpec`, `RcxProgramOutpostOnboardingEndpointSpec`, `MutationSpec`, `QuerySpec` under `src/test/groovy/...`. `mvn test` locally; CI via `SBI/test.sh`.
- **Functional terms:** **"packaged" redemption/accrual** — a placeholder record created synchronously (no time to determine exact underlying line items), later "unpacked"/split by the redemption/accrual handler logic. **Burn order** — the program-configured order in which a member's accrual items get drawn down to satisfy a redemption.

---

## 5. `ahs` — `rcx-activity-history-stream`

- **What it is:** image `rcx-activity-history-stream`, local checkout `/home/agadili/rcx/rcx-activity-history-stream`. Its README cross-references the *same* design docs as `ahr` — confirming `ahs` and `ahr` are two halves of one rewrite effort: **`ahs` is the streaming/processing half** (the Java re-implementation of the Node `activity-handler` chain), **`ahr` is the REST/GraphQL access half** plus merge/unmerge orchestration.
- **Important correction:** despite depending on `spring-cloud-stream-binder-kafka-streams`, **this is not a Kafka Streams DSL topology.** Verified in code: `ActivityHistoryStreamApplication.java` uses `@EnableIntegration` — this is **Spring Integration**, with `MemberConsumer.java` wiring a plain `KafkaMessageDrivenChannelAdapter` over a `ConcurrentMessageListenerContainer`. So `NUM_STREAM_THREADS` maps to **consumer-group concurrency** (parallel partition-consuming threads), not a Kafka Streams `num.stream.threads` setting — the "Stream" in the name refers to the Spring Integration message-flow architecture, not the Kafka Streams library.
- **Pipeline stages, direct class-for-module mapping onto the same business logic `ahr` documents:** `MemberConsumerFlow` → `ActivityHistoryFlow` → `AccrualFlow` → `AccrualEscrowFlow` → `AccrualExpiryFlow` → `RedemptionFlow` → `ClearBalanceItemsFlow` → `ErrorFlow`, each with a matching `*Handler` class.
- **How it hands off to `ahr`:** `ahs` consumes `member-handler-queue` (`INPUT_TOPIC_NAME`) and forwards processed results onto `member-activity-handler` (`SLAVE_TOPIC_NAME`) — the same topic `ahr` consumes via `KAFKA_MEMBER_ACTIVITY_HANDLER`.
- **The master/slave design (`RUN_PARALLEL`/`SLAVE_TOPIC_NAME`):** per `ahr`'s `docs/data-archival-plan.md`, a **Master AH** posts intermediate output onto a slave topic so a **Slave AH** instance (pointed at a different/new DB) can skip redoing the member-job-filter/nonce-clearing step — enabling a hot cutover for DB migration/archival without full reprocessing. **Honestly flagged:** the `RUN_PARALLEL` flag itself was not found wired into any Java source file examined in `ahs` — only `NUM_STREAM_THREADS`→concurrency was confirmed. Treat the master/slave mechanism as documented-in-concept but not fully traced to a specific code path in this checkout.
- **RabbitMQ usage:** compose wires `RABBITMQ_HOST:5671` for `ahs`, but no RabbitMQ client code was found under its `src/main/java` in this research pass — flagged as unverified, possibly unused in the current checkout.
- **Also actively gaining Outpost support:** `OutpostPublisherService`/`OutpostProperties` exist as **untracked, in-progress files** in this checkout's `git status` — i.e., Outpost integration is being added to `ahs` right now, mirroring what already exists in `ahr`.
- **Setup:** same Dockerfile/entry.sh pattern as `ahr`/`jmep` — clone, build via `entry.sh` if needed, wait on both Mongo and Kafka. This repo additionally has `SBI/build-local.yml`/`build-local-macos.yml` files suggesting more developed local-dev tooling than `ahr` (not explored further here).
- **How to test:** Groovy/Spock specs — `AccrualHandlerSpec`, `RedemptionHandlerSpec`, `ActivityHistoryHandlerSpec`, `ClearBalanceItemsHandlerSpec`.

---

## 6. `jl1t` — `rcx-level-one-transformer` (commented out)

- **What it is:** image `rcx-level-one-transformer`, cloned from `https://github.com/reactorcx/rcx-level-one-transformer`. **No local checkout exists** — everything here is inferred from the Dockerfile and the commented compose env block only.
- **Purpose (inferred):** a Java drop-in replacement for the Node `l1xform` (Level One Transform) service from Part 1 — confirmed by matching topic names: `INPUT_TOPIC_NAME: member-handler-queue,all-handler-queue` → `OUTPUT_TOPIC_NAME: level-one` (identical to the Node service's `KAFKA_LEVEL_ONE_QUEUE: level-one`).
- **Other details from compose env:** port `9019` (`LEVEL_ONE_TRANSFORMER_PORT`), calls back to `crud` (`RCX_BASEURL`), Spring Cloud Bus group `l1tCloudBus`, remote-debug agent on port `9156`.
- **Not verifiable:** whether it does true Level-1 rule matching or just message-shape transformation — no source available to confirm.

## 7. `ab` — `rcx-audience-builder-api` (commented out)

- **What it is:** image `rcx-audience-builder-api`, cloned from `https://github.com/reactorcx/rcx-audience-builder-api`. **No local checkout exists** — everything here is inferred purely from environment-variable names in the compose file, not from source or docs.
- **Purpose (inferred):** customer segmentation / marketing "audience building" — taking RCX loyalty data, ETL-ing it toward **Redshift** via **Airflow** DAGs (`AIRFLOW_BASEURL`, `AIRFLOW_REDSHIFT_CONNECTION_ID`, `LOCATION_OF_YAMLS: airflow/dags/`, `PYTHON_CALLABLE_FILE: /opt/airflow/dags/segment_functions.py`), with **S3** as an intermediate/export store (`UPLOAD_TO_S3`, `S3_PATH`), and exposing **CubeJS**-backed analytical queries (`CUBE_BASEURL`) through a REST API (port `9033`) for building marketing segments.
- **Companions:** `abui` (Angular UI, `AB_API_URL: http://ab:9033`, Part 3 §8) and `cubejs` (Part 3 §7) — both also commented out, all three form one disabled feature cluster.
- **Not verifiable:** no source/README/pom.xml exists locally; treat all functional claims as inferred from wiring, not confirmed implementation.

---

## 8. Summary: what's genuinely uncertain in this part

Being upfront about the edges of this research, since the user asked for accuracy over polish:

- `rcx-ep-change-stream` (mepcs/aepcs/ahepcs), `rcx-level-one-transformer` (jl1t), and `rcx-audience-builder-api` (ab) have **no local checkouts** — everything about them here comes from Dockerfiles and compose env vars, not source code.
- `ahs`'s `RUN_PARALLEL` flag and its RabbitMQ usage could not be located in the source actually examined.
- `ahr`'s RabbitMQ "CompQ" publish path exists in source but is currently commented out/disabled, despite the environment being wired for it — a live discrepancy between config and code as of this checkout.
- Outpost integration is unevenly rolled out across the three Java activity-history-adjacent services: fully built (with a self-service onboarding endpoint) in `ahr`; a disabled best-effort bypass path in `jmep`; and actively in-progress (uncommitted files) in `ahs`.

---

*This concludes the 5-part series: Part 1 (core Node event pipeline + the Event Processor framework), Part 2 (this part — Java event services + MCP naming), Part 3 (FeedX, UI, NiFi, Cube.js, Audience Builder UI, legacy event-sourcing), Part 4 (other top-level `rcx-*` projects), Part 5 (the `middleware/` POS-adapter ecosystem).*
