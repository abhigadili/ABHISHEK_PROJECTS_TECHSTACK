# RCX Core Event Pipeline — CRUD, Handlers, Transforms, Merge (Part 1 of 5)

**Scope of this part:** `crud`, `memberdata`, `handler`, `mahandler`, `l1xform`, `l2xform`, `l2handler`, `membermerge` — every service in `/home/agadili/rcx/rcx-devops/docker/docker-compose-multi.yml` that is built from the **`rle-api`** repo (image `rcx-api`), plus the shared framework that makes them all work: RCX's internal **"Event Processor"** system (`lib/event-system` in `rle-api`).

This is grounded directly in:
- `/home/agadili/rcx/rcx-devops/docker/docker-compose-multi.yml`
- `/home/agadili/rcx/rcx-devops/docker/build/api/{Dockerfile,entry.sh}`
- `/home/agadili/rcx/rle-api/{Procfile,bin/procfile.js,process-runner.sh,package.json}`
- `/home/agadili/rcx/rle-api/bin/procfiles/*.procfile`
- `/home/agadili/rcx/rle-api/lib/event-system/README.md` and `lib/event-system/event-processors/README.md`
- `/home/agadili/rcx/rcx-devops/docs/devops-overview.md`

---

## 1. The big picture

RCX is a loyalty/rewards engine. Its data model (members, activities, rewards, offers, tiers, purses, etc.) lives in **MongoDB**, and the actual "engine" behavior — reacting to changes, running rules, computing tiers, expiring points — is implemented as a chain of **Kafka-connected Node.js processes**, all built from **one repo and one Docker image** (`rle-api` → image `rcx-api`), just started with different environment variables.

```
                    ┌────────────┐   HTTP    ┌──────────┐
   client apps ───▶ │    ui      │──────────▶│   crud   │◀── memberdata (legacy REST-shape API)
   (browser/API)    └────────────┘           │ (rle-api)│
                                              └────┬─────┘
                                                    │ writes to Mongo, with
                                                    │ Event objects stuffed into
                                                    │ Member.events[] (see §3)
                                                    ▼
                                         MongoDB oplog (test.members, ...)
                                                    │
                                    tailed by "Member Publish Stream"
                              (Node: member-event-publisher.procfile,
                               OR its Java successors jmep/mepcs — see Part 2)
                                                    │
                                                    ▼
                                     Kafka topic: member-handler-queue
                          ┌───────────────┬─────────┴─────────┬───────────────┐
                          ▼               ▼                   ▼               ▼
                     handler          mahandler            l1xform          l2xform
                (Activity Handler) (Achievements Handler) (Level 1 Transform)(Level 2 Transform)
                          │               │                   │               │
                output: member-   (no Kafka output;    output: level-one  output: level-two
                activity-handler   updates Mongo          (CRUD events)   (business events:
                (→ AHS/AHR, Part 2)  directly)                             TierChange, Enrollment…)
                                                                                 │
                                                                    ┌────────────┼───────────────┐
                                                                    ▼            ▼               ▼
                                                               l2handler     membermerge      (nothing else
                                                            (Level 2 Handler)(Member Merge)   consumes level-two
                                                                                              in this compose file)
```

**Key point up front, since it's a common source of confusion:** there is **no service literally named "L1 Handler"** in this system. The naming is:

| What you might call it | What it's actually called | Compose service |
|---|---|---|
| "L1 Handler" | **Level 1 Transform** (produces `level-one` topic; nothing in this compose file consumes it — see §8) | `l1xform` |
| "L2 Handler" | **Level 2 Handler** (consumes `level-two` topic) | `l2handler` |
| The thing that actually "handles" activity | **Activity Handler** | `handler` |

So "handler" (no number) = Activity Handler, and "l2handler" = Level 2 Handler. They are two different, unrelated pipeline stages that both happen to be called "handler."

---

## 2. What is RCX's "Event Processor"? (`lib/event-system`)

This directly answers "what is Event Processor in RCX." It's a real, named internal module: **`rle-api/lib/event-system`**, documented in its own README as:

> "The event-system module defines components which are used to capture events from RCX (using mongo oplog) and publish them to Kafka. In addition, the published streams are used by some components to do internal asynchronous processing for ReactorCX."

### 2.1 How it works

It's built from Node.js **Streams** (Readable/Writable/Duplex/Transform), combined into 3 kinds of top-level long-running processes:

| Stream Process Type | Direction | Entry script |
|---|---|---|
| **Publisher** | MongoDB oplog → Kafka | `node event-publish.js [params]` |
| **Transformer** | Kafka topic → Kafka topic | `node event-transform.js [params]` |
| **Handler** | Kafka topic → side effects (Mongo writes, further Kafka publish) | `node event-handler.js [params]` |

Each of these is assembled at startup from a **`--chain`** of named components (e.g. `--chain filter/member-job-filter handler/member-activities handler/member-redemption ...` — see the exact chains in §5–§9 below). Components fall into 3 types:

- **Event Sources** — `oplog-source` (tails Mongo oplog) or `kafka-source` (reads a Kafka topic). Both are **Duplex** streams: reading gives you the message, but you must *write back* to the same stream once you're done processing it — that write is what commits the Kafka consumer offset. This guarantees **at-least-once delivery**: a message is never marked "processed" until every downstream component in the chain has finished with it.
- **Event Processors** — the actual business logic components (filters and handlers, see tables below).
- **Event Destinations** — currently just `kafka-publisher`, which writes a message to an output Kafka topic.

### 2.2 How a change becomes an event: the `events[]` array trick

RCX doesn't infer events by diffing the oplog. Instead, the front-end/API code **explicitly appends "event model" objects** into a `.events[]` array on the Mongo document being changed (e.g. `Member.events[]`) as part of the *same* write. The oplog tailer then just extracts whatever is sitting in `events[]` at the moment of that write.

Why: this guarantees atomicity between "the data changed" and "the event describing that change exists" — you can't get a dangling event with no matching data change, or a data change with no event, because they're written in the same Mongo operation.

### 2.3 Concurrency safety: the `nonce` field

Documented in `lib/event-system/event-processors/README.md`. Every `Member` document has a `nonce` field that changes on every update. A handler that's about to write back an updated member includes the nonce it read in its update query's filter — if another process already changed the member (nonce mismatch), the update matches zero documents, and instead of silently overwriting stale data, the handler emits a `MemberUpdateRetryEvent` (which re-triggers the whole handler chain via the oplog) and gives up gracefully. This is optimistic locking implemented entirely through the same oplog-event mechanism the rest of the pipeline uses.

### 2.4 How to run/test the Event Processor framework locally

Per `lib/event-system/README.md`:
```bash
# Kafka needs ZooKeeper
bin/zookeeper-server-start.sh config/zookeeper.properties
bin/kafka-server-start.sh config/server.properties

# create the topics this pipeline actually needs
bin/kafka-topics.sh --create --zookeeper localhost:2181 --replication-factor 1 --partitions 5 --topic member-handler-queue
bin/kafka-topics.sh --create --zookeeper localhost:2181 --replication-factor 1 --partitions 5 --topic level-one
bin/kafka-topics.sh --create --zookeeper localhost:2181 --replication-factor 1 --partitions 5 --topic level-two
bin/kafka-topics.sh --create --zookeeper localhost:2181 --replication-factor 1 --partitions 5 --topic raw-oplog
```
In practice, `rcx-devops` gives you Kafka/Zookeeper/Mongo already via `docker-compose-multi.yml` — you don't hand-roll this unless you're running the pipeline scripts outside Docker.

Unit tests live in `lib/event-system/test/` — one file per handler/transform/filter (e.g. `test-level-one-generator.js`, `test-oplog-accruals.js`, `test-member-aggregates.js`, `test-accrual-expiry-escrow.js`). Run the whole repo's test suite with:
```bash
npm test   # => RCX_AUTO_INDEX=true ACTIVITY_HISTORY_MODE=Current nyc mocha ./bin/test.js && eslint . && jshint .
```

---

## 3. The shared plumbing: one image, many roles (`PROCFILE` + `START_FROM`)

Every service below (`crud`, `handler`, `mahandler`, `l1xform`, `l2xform`, `l2handler`, `membermerge`, and the commented-out `es`/`esa`) is **the exact same Docker image** (`image: rcx-api`, built once from `rcx-devops/docker/build/api/Dockerfile`, which `git clone`s `rle-api`). What makes each container behave differently is purely two environment variables:

- **`PROCFILE`** — selects which file under `rle-api/bin/procfiles/` to use, e.g. `PROCFILE=ACTIVITY-HANDLER` → `activity-handler.procfile`. This is done by `bin/procfile.js`, which lower-cases the value, resolves `bin/procfiles/<value>.procfile`, and copies its content over the repo's root `./Procfile` (this runs from the `postinstall` npm hook, i.e. whenever `npm install` runs).
- **`START_FROM`** — passed to `npm start` (which is just `./process-runner.sh`), telling it which named process line inside the (now-copied) `./Procfile` to actually `eval` and run.

Each `.procfile` for these backend workers contains exactly **one** process line, defining the exact `node event-handler.js`/`event-transform.js`/`event-publish.js` invocation with its Kafka input/output topics and `--chain` of components — this is the authoritative source of truth for what each container actually does, quoted service-by-service below.

The container entrypoint (`build/api/entry.sh`) also: starts SSH (for debugging), waits for Mongo to be reachable (and, for Kafka-dependent `PROCFILE`s, waits for Kafka + the `crud` service too), optionally does `git pull`/`git checkout $GIT_BRANCH`/`npm install` if `GIT_PULL`/`GIT_BRANCH`/`NPM_INSTALL` are set (this is how RCX supports live-editing code against a running container, per `rcx-devops/docs/devops-overview.md` §"Using Nodemon to Live-edit Code"), then finally runs `npm start $START_FROM`.

---

## 4. `crud` — the CRUD API (the actual RCX brain)

- **What it is:** The main HTTP REST API server for RCX — the thing the UI, MCP server, and other backend services all talk to for reading/writing loyalty program data (members, rewards, offers, tiers, activities, rules, programs...).
- **Procfile used:** `PROCFILE: CRUD-API`, `START_FROM: web` → `crud-api.procfile`: `web: node ./index.js` (in dev images this line is rewritten to `nodemon ./index.js` by the Dockerfile so the container auto-restarts on code changes).
- **Entry point:** `rle-api/index.js` → loads `rle/config`, then `rle/app` (the actual Express app), listens on `cfg.PORT`.
- **Databases used:** two logical Mongo connections — `DB_URL` (main `bp-main` DB: programs, rules, rewards, offers, members, tiers…) and `ACTIVITY_DB_URL` (separate `activity` DB — accrual/redemption items, activity history).
- **Kafka awareness:** `KAFKA_LEVEL_ONE_QUEUE`/`KAFKA_MEMBER_HANDLER_QUEUE` are configured on it too (it can act as a producer for certain admin actions), but its primary role is synchronous REST, not streaming.
- **Port:** `3000` (mapped to host `3000` in this compose file).
- **How to set it up:** `docker compose -f docker-compose-multi.yml up -d crud` (auto-pulls in its `depends_on: rcx-mongo`). Requires `GIT_USERNAME`/`GIT_PASSWORD` build args (private repo clone) and mounted TLS certs (`./build/ssl_create/ssl:/certs`) for Mongo/Kafka TLS.
- **How to test:** the same `npm test` suite as the rest of `rle-api` (`nyc mocha ./bin/test.js`) covers the API routes; there's also a `ci-test` variant using `tape`. Functionally, once running you'd hit its REST endpoints directly (e.g. via the UI, or curl with a JWT from `JWT_SECRET`/`JWT_PL_SECRET`).
- **Functional terms:** `PROCESSOR_API_URL` — other services (memberdata, handler, l2handler, membermerge...) call *back into* `crud` at this URL for reads/writes, meaning `crud` is a hub even for the backend workers, not just the UI.

---

## 5. `memberdata` — REST Compatibility layer

- **What it is:** A **separate repo** (`/home/agadili/rcx/rcx-rest-compatibility`, image `rcx-rest-compatability`), not `rle-api`. It's a compatibility shim exposing an older/alternate REST shape over member/activity data, for consumers that expect the legacy API contract instead of `crud`'s current one (hence `PROCESSOR_API_URL: http://crud:3000/api/v1` — it proxies through to `crud` under the hood).
- **Procfile-like mechanism:** `PROCFILE: API`, `START_FROM: api`, `RCX_FOREVER: "true"` (uses the Node `forever` process manager to keep the process alive/auto-restart, distinct from `rle-api`'s Procfile convention).
- **Port:** internal `3000`, mapped to host `3001`.
- **Why RCX needs it:** other services reference it as `AH_REST_COMPATIBILITY_URL` (e.g. `ui`, `mcp`) — it's the "activity history, old-shape" read path for the UI and MCP server.
- **How to set it up:** `docker compose ... up -d memberdata` — depends on `rcx-mongo`, same certs volume pattern as `crud`.

---

## 6. `handler` — Activity Handler

- **What it is:** The stream that reacts to **every** member change and does the core "back-end activity tasks": activity history, redemption/accrual item processing, clearing processed balance items.
- **Procfile:** `PROCFILE: ACTIVITY-HANDLER`, `START_FROM: handler` → `activity-handler.procfile`:
  ```
  node event-handler.js --id ahandler \
    --output-topic ${KAFKA_MEMBER_ACTIVITY_HANDLER} \
    --input-subscriptions ${KAFKA_MEMBER_HANDLER_QUEUE} \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-member-handler-consumer-group} \
    --chain filter/member-job-filter \
            handler/member-activities \
            handler/member-redemption \
            handler/member-accruals \
            handler/activity-stream-publisher \
            handler/member-clear-balance-items
  ```
- **Input:** Kafka topic `member-handler-queue`. **Output:** Kafka topic `member-activity-handler` (consumed downstream by AHS/AHR — see Part 2).
- **Chain steps, per `lib/event-system/event-processors/README.md` and the module README's handler table:**
  | Step | What it does |
  |---|---|
  | `member-job-filter` | Turns the raw Kafka message (topic/partition/offset) into a `KafkaMessageMember` by loading the actual member document from the DB. |
  | `member-activities` | Clears all member activities off the member document and creates member **activity history** records from them. |
  | `member-redemption` | Unpackages a "packaged" redemption, creating one redemption record per accrual that points were taken from. |
  | `member-accruals` | On a cancel-activity event, creates new accrual items restoring the original values. |
  | `activity-stream-publisher` | Publishes the resulting activity onto the output topic (`member-activity-handler`) for AHS/AHR to pick up. |
  | `member-clear-balance-items` | Clears all balance items from member purses that aren't in a packaged state. |
- **How to test:** unit tests per-component in `lib/event-system/test/` — `test-oplog-activities.js`, `test-oplog-accruals.js`, `test-oplog-balance-items.js`, `test-handler-event-activity.js`, `test-filter-member-job-filter.js`.

---

## 7. `mahandler` — Member Achievements Handler

- **What it is:** A **second, independent consumer** of the *same* `member-handler-queue` topic (different consumer group, so it doesn't compete with `handler` — both get every message). Handles the "achievements" side of a member update: referrals, offers, rewards, aggregates, segments, preferences, enrollment.
- **Procfile:** `PROCFILE: MEMBER-ACHIEVEMENTS-HANDLER`, `START_FROM: mahandler` → `member-achievements-handler.procfile`:
  ```
  node event-handler.js --id mahandler \
    --input-subscriptions ${KAFKA_MEMBER_HANDLER_QUEUE} \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-member-achievements-handler-consumer-group} \
    --chain filter/member-job-filter \
            handler/member-referral \
            handler/member-offers \
            handler/member-rewards \
            handler/member-aggregates \
            handler/member-segments \
            handler/member-preferences \
            handler/member-enrollment
  ```
  Note: **no `--output-topic`** — this stream doesn't publish further downstream; its handlers write results directly back to Mongo.
- **Chain steps (per module README + naming):**
  | Step | What it does |
  |---|---|
  | `member-referral` | Updates the state of a Referral. |
  | `member-offers` | Clears offers off the member document, updates offer details in the `offers` collection. |
  | `member-rewards` | Clears rewards off the member document, updates reward details in the `rewards` collection. |
  | `member-aggregates` | Recomputes member-level aggregate stats. |
  | `member-segments` | Updates member segment membership. |
  | `member-preferences` | Updates member preference records. |
  | `member-enrollment` | Triggers enrollment-bonus activity per program settings. |
- **How to test:** `test-member-aggregates.js`, `test-member-auto-enroll.js`, `test-oplog-enrollment.js`, `test-oplog-offers.js`, `test-oplog-rewards.js`, `test-oplog-referrals.js`, `test-oplog-segments.js` in `lib/event-system/test/`.

---

## 8. `l1xform` — Level One Transform

- **What it is:** Turns raw member-handler-queue messages into **Level 1 events** — plain **CRUD events** (`ObjectInsertEvent`, `ObjectUpdateEvent`, `ObjectDeleteEvent`) — and republishes them onto the `level-one` Kafka topic.
- **Procfile:** `PROCFILE: LEVEL-ONE-TRANSFORM`, `START_FROM: l1transform` → `level-one-transform.procfile`:
  ```
  node event-transform.js --id l1transform \
    --output-topic ${KAFKA_LEVEL_ONE_QUEUE} \
    --input-subscriptions ${KAFKA_MEMBER_HANDLER_QUEUE} \
    --chain transform/oplog-data-transformer transform/level-one-generator \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-l1transform-consumer-group}
  ```
- **Chain:** `oplog-data-transformer` (normalizes the raw oplog-derived message into a common shape) → `level-one-generator` (emits the CRUD-event representation).
- **Important:** In `docker-compose-multi.yml`, **nothing consumes the `level-one` topic** — no active service subscribes to it. Per the Kafka topic bootstrap list in the module README (`member-handler-queue`, `level-one`, `level-two`, `raw-oplog`), and given the commented-out `jl1t` (Java Level One Transformer, see Part 2) and NiFi services (Part 3), the most likely real-world consumers of `level-one`/`raw-oplog` are downstream **CDC/audit/ETL** pipelines (e.g. NiFi feeding a data warehouse), not another rle-api process. Treat this as the CDC/audit-log emission stage of the pipeline rather than something with a paired "L1 handler."
- **How to test:** `test-level-one-generator.js`, `test-oplog-data-transformer.js`, `test-transform-extract-events.js`, `test-transform-clear-events-array.js`.

---

## 9. `l2xform` — Level Two Transform

- **What it is:** The counterpart to `l1xform` for **business events** (non-CRUD), e.g. `TierChangeEvent`, `EnrollmentEvent`. Republishes onto the `level-two` topic.
- **Procfile:** `PROCFILE: LEVEL-TWO-TRANSFORM`, `START_FROM: l2transform` → `level-two-transform.procfile`:
  ```
  node event-transform.js --id l2transform \
    --output-topic ${KAFKA_LEVEL_TWO_QUEUE} \
    --input-subscriptions ${KAFKA_MEMBER_HANDLER_QUEUE} \
    --chain transform/oplog-data-transformer transform/level-two-generator \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-l2transform-consumer-group}
  ```
- **Consumers of `level-two`:** `l2handler` and `membermerge` (§10, §11) — both.
- **How to test:** `test-level-two-generator.js`.

---

## 10. `l2handler` — Level Two Handler

- **What it is:** The consumer of `level-two` business events; per the module README, "currently deals with things like tier history," but the actual compose Procfile chain is broader (tier history, reward/offer usage history, purse/accrual expiry escrow bookkeeping, activity logging, auto-enroll, cleanup).
- **Procfile:** `PROCFILE: LEVEL-TWO-HANDLER`, `START_FROM: l2handler` → `level-two-handler.procfile`:
  ```
  node event-handler.js --id l2handler \
    --input-subscriptions ${KAFKA_LEVEL_TWO_QUEUE} \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-l2handler-consumer-group} \
    --chain handler/tier-history \
            handler/reward-usage-history \
            handler/offer-usage-history \
            handler/purse-expiry-escrow-update \
            handler/accrual-expiry-escrow \
            handler/activity-log-publisher \
            handler/member-auto-enroll \
            handler/member-cleanup
  ```
- **Extra integrations only this worker has:** `ACTIVITY_HISTORY_REST_URL: http://ahr:9032` (calls into the Java **AHR** service — see Part 2), `ES_URL: http://elasticsearch:9200` with `AX_RESULT_ES_INDEX: ax-result-track` (writes accrual-expiry ("AX") result tracking data into Elasticsearch, gated by `AX_TRACK_FLAGS: ENABLE_TRACK`).
- **Chain steps, explained:**
  | Step | What it does |
  |---|---|
  | `tier-history` | Records a member's tier change into tier history. |
  | `reward-usage-history` | Logs when/how a reward was used. |
  | `offer-usage-history` | Logs when/how an offer was used. |
  | `purse-expiry-escrow-update` | Updates escrow bookkeeping for points nearing purse expiry. |
  | `accrual-expiry-escrow` | Escrow handling for accrual-item expiry (feeds the ES `ax-result-track` index when tracking is enabled). |
  | `activity-log-publisher` | Publishes the final, authoritative activity log entry — this is likely what actually reaches AHR for durable activity-history storage. |
  | `member-auto-enroll` | Auto-enrolls a member into a program/tier if conditions are met. |
  | `member-cleanup` | Housekeeping cleanup of transient member fields. |
- **How to test:** `test-accrual-expiry-escrow.js`, `test-purse-expiry-escrow-update.js`, `test-reward-usage-history.js`, `test-offer-usage-history.js`, `test-oplog-tier-history.js`, `test-member-auto-enroll.js`.

---

## 11. `membermerge` — Member Merge

- **What it is:** Also consumes `level-two`, but only runs one job: merging duplicate/linked member records (e.g. when a loyalty member's accounts get consolidated).
- **Procfile:** `PROCFILE: MEMBER-MERGE`, `START_FROM: membermerge` → `member-merge.procfile`:
  ```
  node event-handler.js --id membermerge \
    --input-subscriptions ${KAFKA_LEVEL_TWO_QUEUE} \
    --input-group-id ${KAFKA_CONSUMER_GROUP_ID:-membermerge-consumer-group} \
    --chain handler/member-merge-handler \
    --error-handler kafka --error-topic ${KAFKA_ERROR_MESSAGE_QUEUE}
  ```
- **Notable:** this is the only worker in this group with an explicit `--error-handler kafka` — failures are routed to a dedicated `error-message-queue` topic instead of just logged, presumably because a failed member-merge is a higher-stakes/needs-investigation failure than, say, a missed tier-history write.
- **Also calls AHR:** `ACTIVITY_HISTORY_REST_URL: http://ahr:9032` — merging members likely needs to reconcile/merge their activity history too.

---

## 12. Quick reference: Kafka topics in this part

| Topic | Producer(s) | Consumer(s) |
|---|---|---|
| `member-handler-queue` | Member Publish Stream (Node or Java — Part 2) | `handler`, `mahandler`, `l1xform`, `l2xform` |
| `member-activity-handler` | `handler` | AHS / AHR (Part 2) |
| `level-one` | `l1xform` | *(none in this compose file — likely external CDC/NiFi, see Part 3)* |
| `level-two` | `l2xform` | `l2handler`, `membermerge` |
| `error-message-queue` | `membermerge` (on failure) | *(not defined in this compose file — external ops tooling likely)* |
| `raw-oplog` | *(legacy/alt path, see `RAW-OPLOG-OPT` in `entry.sh`)* | — |

## 13. Testing the pipeline end-to-end

1. Bring up infra: `docker compose -f docker-compose-multi.yml up -d rcx-mongo kafka zk rabbitmq`.
2. Bring up `crud` first (everything calls back into it via `PROCESSOR_API_URL`).
3. Bring up the workers you care about (`handler`, `mahandler`, `l1xform`, `l2xform`, `l2handler`, `membermerge`) — each is independently restartable/scalable since they're just different env-var launches of the same image.
4. Make a change through `crud`'s REST API (or the `ui`) that appends an event to a member document — watch it propagate: `docker compose logs -f handler mahandler l1xform l2xform l2handler membermerge`.
5. For unit-level testing without the full stack, run `npm test` inside `rle-api` — it exercises the individual chain components (filters/handlers/transforms) directly against a test Mongo/Kafka fixture, per `lib/event-system/test/*`.

---

*Continued in Part 2: the Java-based services (AHR, AHS, the Java Event Publisher family, Audience Builder, MCP server) and how "Event Processor" extends into Java-land.*
