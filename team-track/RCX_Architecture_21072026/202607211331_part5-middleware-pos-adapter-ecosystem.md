# RCX `middleware/` — the POS/Client Integration Ecosystem (Part 5 of 5)

**Scope:** `/home/agadili/rcx/middleware/` — 50+ project directories, a distinct sub-ecosystem from the core loyalty engine (`rle-api`, Parts 1–2) and from the FeedX/analytics services (Part 3).

**A note on how this part was built:** `middleware/CLAUDE.md` is empty (0 bytes) — there's no single authoritative root doc. This part is instead assembled from `middleware/claude-prompts/` (a set of prior AI-assisted analysis docs, dated April–May 2026, some of which are genuinely researched and grounded — particularly for **BP** and the general **CompQ/buffer** mechanics — and some of which are **unfilled prompt templates** for WU/TA that must not be cited as verified fact), combined with direct inspection of individual repos' READMEs/pom.xml/source. Where a repo's documentation is thin or a claim is inferred rather than confirmed, that's stated explicitly.

---

## 1. What this ecosystem is, in one paragraph

RCX is a loyalty platform for fuel/convenience retailers (per `middleware/claude-prompts/claude_prompts_RCX_analysis/rcx-full-analysis-and-bp-setup.md`). The `middleware/` folder is the **integration layer** sitting between each client's point-of-sale systems (forecourt controllers, fuel dispensers, mobile apps, VOC/voice-of-customer systems) and the core loyalty engine (`rle-api`, a Node.js app whose own `package.json` name is literally `"RCX"`). Each client (BP, TravelCenters of America, 7-Eleven, SEI, MGM, Western Union, Speedway) gets its own set of adapter/middleware/proxy services, because each POS vendor speaks a different wire protocol (TCP/XML Conexxus, SOAP/WSDL NEC, vendor-specific formats), and each client's cutover from their legacy system to RCX needs its own buffering/replay strategy.

**How it connects to the core engine (Part 1):** middleware services reach `rle-api` mainly over plain **REST** — calling what they call the "CRUD API" (`RCX_BASEURL`, typically `http://localhost:3000`, i.e. exactly the `crud` service from Part 1). The middleware layer's *own* Kafka pipelines (CompQ, buffering, event assembly) are a **separate concern** from `rle-api`'s oplog→Kafka event pipeline — they mostly terminate in observability/replication systems (Elasticsearch, Postgres), not back into `rle-api`'s own Kafka topics. Treat "middleware Kafka" and "rle-api event-processor Kafka" as two different Kafka usages that happen to share infrastructure, not one integrated pipeline.

**Tech stack:** overwhelmingly **Java 17/21 + Spring Boot 3.x (Maven)**. The one outlier is `rcx-micros-adapters`, which is **C#/.NET** (a WPF/WinForms "Extension App" for Oracle MICROS POS) — everything else in this folder is JVM-based.

---

## 2. Vendor/client groups

| Prefix/group | Represents | Repos |
|---|---|---|
| **7gt** | 7-Eleven | `rcx-7gt-digital-adapter(-config)`, `rcx-7gt-proxy(-config)` |
| **sei** | SEI (the vendor umbrella behind 7-Eleven's digital/NEC/Conexxus integrations) | `rcx-sei-adapters`, `rcx-sei-buffer-consumer`, `rcx-sei-compq-processor`, `rcx-sei-conexxus-adapter-config`, `rcx-sei-digital-adapter`, `rcx-sei-digital-middleware(-config)`, `rcx-sei-nec-adapter`, `rcx-sei-nec-middleware(-config)`, `rcx-sei-proxy(-config)` |
| **mgm** | MGM (casino/resort loyalty — "Patron"/"NGL" systems) | `rcx-mgm-middleware(-config)` (legacy, **frozen since Feb 2024**), `rcx-mgmplat-middleware` (its active successor), `rcx-mgm-buffer-consumer`, `rcx-mgm-event-assembler` |
| **wu** | Western Union | `rcx-wu-middleware(-config)`, `rcx-wu-buffer-consumer`, `rcx-wu-compq-processor` |
| **spwy** | Speedway | `rcx-spwy-digital-adapter`, `rcx-spwy-proxy(-config)` |
| **ta** | TravelCenters of America | `rcx-ta-middleware(-config)` — described in the analysis docs as the ecosystem's **"reference implementation"** |
| **bp** | BP / BPme | `rcx-bp-middleware(-config)` — TCP/XML Conexxus based, and the **most thoroughly documented** service in this whole folder |
| **gg** | "GoldenGate" (Oracle CDC) | `rcx-gg-replicator(-config)` — see the naming gotcha in §4 |
| **nec** | NEC POS protocol (cross-cutting, mainly under SEI) | `nec-adapter-config` (a top-level repo, not vendor-prefixed — predates the `rcx-*` naming convention) |
| **kroger / micros / conexxus** | External loyalty partner + POS-vendor protocol adapters | `rcx-kroger-adapter`, `rcx-micros-adapters` (the lone C#/.NET repo), `rcx-pos-conexxus-loyalty-adapter(-tests)` |
| **shared/common** | Cross-vendor libraries and reference processors | `rcx-middleware`, `rcx-buffer-producer-common`, `rcx-buffer-consumer-common(-config)`, `rcx-kafka-buffer-consumer(-config)`, `rcx-kafka-consumer`, `rcx-compq-publisher-common`, `rcx-compqueue-processor(-config)`, `rcx-go-compq`, `rcx-buffer-queue-sorter`, `rcx-microbatch-sorter` |

---

## 3. The recurring architectural roles

Not every client uses every role — see the layering note in §5 — but where the pattern is fully expressed (SEI, 7-Eleven, Speedway), it looks like:

```
  POS / Digital / VOC systems
          │  (vendor-specific protocol: TCP/XML Conexxus, SOAP/WSDL NEC, ...)
          ▼
      Adapter          — protocol translation only
          │  (now a common internal format)
          ▼
     Middleware         — business logic, loyalty-ID resolution
          │
          ▼
       Proxy            — routes to POS/Digital/VOC/CRUD/CompQ as needed,
          │                and applies the migration-phase gate (see §5)
          ├──────────────► RCX core "CRUD API" (= `crud`, Part 1) — REST
          └──────────────► Kafka (CompQ audit topic, buffer topic)
                                 │
                     ┌───────────┴────────────┐
                     ▼                        ▼
              buffer-consumer            compq-processor
           (replays buffered            (indexes every request/
            traffic once stable)         response pair into Elasticsearch
                                          for monitoring/troubleshooting)
```

### Adapter — protocol translation
**Example:** `rcx-7gt-digital-adapter` — a multi-module Maven project (`7gt-digital-dao` + `7gt-digital-api`), with JAXB classes generated from WSDL/XSD (`DigitalAdapterApp`, `SeiDigitalAdapterEndpoint`). It translates a legacy SOAP/VOC vendor protocol into the digital-facing endpoints the rest of the pipeline expects. (README is a one-liner; setup is just `mvn` — no further documented run steps found.)

### Middleware — the business-logic layer
**Example:** `rcx-bp-middleware` — Spring Boot 3.4.1, Java 21. Runs a **TCP server on port 9998** speaking Conexxus XML, plus a **REST/actuator interface on port 9043**. Documented setup (from the BP analysis doc):
```bash
cd /home/agadili/rcx/middleware/rcx-bp-middleware
./rcx-bp-middleware.sh          # starts with 27+ required env vars
curl http://localhost:9043/actuator/health   # → {"status":"UP"}
```
Talks to: the core CRUD API (port 3000), MongoDB, Kafka (over SSL), and optionally `rcx-kroger-adapter` for Kroger loyalty integration.

For BP/TA/WU/MGM, "middleware" tends to be **one monolithic service** doing protocol handling + business logic + Kafka/CRUD calls directly, with no separate proxy tier (unlike SEI/7gt/Speedway, see §5).

### Proxy — routing/gateway + migration-phase gate
**Example:** `rcx-spwy-proxy` (Spring Boot 3.4.1) implements the **"Phases" migration mechanism** via `rcx-buffer-producer-common`: `off` / `bufferbridge` / `parallel` / `final`, deciding per-request whether traffic is rejected, buffered to RabbitMQ, run in parallel against old+new systems, or passed straight through to RCX only. `rcx-sei-proxy` similarly fans traffic out across POS/Digital/VOC/CRUD/CompQ destinations.

### Buffer-consumer — replays buffered traffic once the backend stabilizes
**Example:** `rcx-mgm-buffer-consumer` (Spring Boot 3.4.1, RabbitMQ + Apache Helix + DynamoDB checkpointing). Its own README states, verbatim:

> "Buffer Consumer is used to play back the requests to Middleware that were buffered during the transition... in MGM it has taken importance as the 'KC-BC Pipeline' — a continuous buffering solution for MGM's Patron/NGL traffic due to their ordering problems."

It replays traffic to `rcx-mgmplat-middleware`, tagging requests with an `x-replay-from-bc: true` header so downstream systems can distinguish a live request from a replayed one. **Independently confirmed by `rcx-buffer-producer-common`'s own README**: "While migrating each client to our RCX platform, we've had to buffer messages temporarily and replay them until the data stabilizes." So: **buffering here solves migration-cutover instability and ordering problems, not (primarily) raw volume-spike smoothing** — worth correcting if you'd assumed the latter, as I initially did before verifying.

### Compq-processor — the audit/observability sink ("CompQ" = Completion/Compensation Queue)
**Example:** `rcx-compqueue-processor` — per its README, "a Java service designed to consume messages from a configurable Kafka topic and publish them to Elastic Search... incoming requests from clients and the corresponding responses we send them, for monitoring and troubleshooting purposes." Full mechanics are documented in `middleware/claude-prompts/COMPQ_DOCUMENTATION.md`:
- Every request/response pair is wrapped into a `CompMessage`.
- Published to a Kafka topic (`${COMPQ_TOPIC_NAME}`), **partitioned by `loyaltyId`** (so all of one member's traffic lands on the same partition, preserving order for that member).
- Consumed and indexed into Elasticsearch indices named `rcx-bp-compq-{read,write,disposable}`.
- `rcx-go-compq` is a **literal Go rewrite** of this same pipeline (confirmed via its own README) — uses `kafka-go`, Prometheus metrics, and bulk ES indexing, presumably for lower resource overhead than the Java version at high volume.

**So: "CompQ" is the audit trail, not a failure-compensation mechanism** — despite the name suggesting otherwise, it logs every transaction pair for later replay/debugging, it does not itself recover from failures.

### Config repo — Spring Cloud Config, no code
**Example:** `rcx-7gt-proxy-config` — `config-server-properties/proxy/application.yml` plus per-environment folders (`7indev`, `7gtprodhi`, `7instaging`, `7inperf`), selected at deploy time by `GIT_BRANCH` (develop→DEV, qa→QA/PERF, master→PROD) and `PROFILE`/search-path env vars. Roughly **20 of the ~59 entries** in `middleware/` are repos of exactly this shape.

---

## 4. Other verified concepts / naming gotchas

- **`rcx-gg-replicator`** — the name says "GoldenGate Replicator," but its `pom.xml` has **no Oracle GoldenGate library dependency at all**. It actually consumes CDC events off **Azure Event Hub** (`azure-messaging-eventhubs`) and writes them into Postgres. Oracle GoldenGate is the *upstream* CDC-capture tool (outside this repo, presumably on the client's Oracle side); this service is just the downstream Azure-Event-Hub-to-Postgres replicator, used for monitoring/troubleshooting Patron CDC changes. Don't assume it talks to Oracle directly.
- **`rcx-microbatch-sorter` vs. `rcx-buffer-queue-sorter`** — both re-sequence buffered messages before replay, but differently: `microbatch-sorter` **time-windows** Kafka CDC events (topic `mgm-buffer-unsorted`, tunable via `WINDOW_SIZE_MILLIS`) through a temporary Postgres table before batch-publishing sorted output to RabbitMQ; `buffer-queue-sorter` does a simpler DB-backed, partition-ordered read-and-republish (`BufferQRepository.findAllSorted`).
- **The Adapter → Middleware → Proxy layering is real but not universal.** It's fully expressed for SEI/7gt/Speedway. For BP/TA/WU/MGM, it collapses into a single "middleware" service that does protocol handling, business logic, and Kafka/CRUD calls all in one — there's no separate proxy tier for those clients.
- **"Common" library repos may not actually be shared in practice.** `rcx-buffer-consumer-common` and `rcx-compq-publisher-common` are positioned as shared reference implementations, but a dependency search across every `pom.xml` in the folder found **no other repo actually declares them as a Maven dependency**. The vendor-specific buffer-consumers/compq-processors appear to be **independent reimplementations** of the same pattern rather than literal consumers of these "common" jars — treat "common" here as "reference pattern," not "shared code actually pulled in."

---

## 5. Honest gaps (things this research could not verify)

- Most repos in this folder have **stub or title-only READMEs** — no prose at all (`rcx-sei-buffer-consumer`, `rcx-sei-compq-processor`, `rcx-mgm-middleware-config`, `rcx-7gt-digital-adapter`, `rcx-compq-publisher-common`, among others). Their purpose above was inferred from package/class names and pom `<description>` tags, not documented prose — flagged inline where relevant.
- `rcx-sei-digital-adapter` (the standalone top-level repo of that name) is **effectively empty** — no `src/`, no `pom.xml`, a 25-byte README. The real SEI digital-adapter code actually lives inside `rcx-sei-adapters/sei-digital-adapter` — don't confuse the two.
- The **WU** architecture/setup docs under `middleware/claude-prompts/claude_prompts_WU_middleware/`, and one **TA** doc (`step-by-step-of-rcx-ta-middleware-api-request-flow.md`), are **unfilled AI prompt templates** — placeholders, not executed research. Do not treat their contents as verified fact if you open them; they need to actually be run first.
- There is **no single ARCHITECTURE.md** tying all ~50 repos together into one authoritative diagram — the ecosystem-wide picture in this document had to be assembled from the `claude-prompts/` analysis docs plus direct repo inspection, and should be treated as a best-effort synthesis, not an official architecture record.

---

*This concludes the base 5-part series covering `docker-compose-multi.yml` (Parts 1–3), the other top-level `rcx-*` projects (Part 4), and the `middleware/` ecosystem (Part 5). Part 2 — the Java services (AHR, AHS, the Java event-publisher family jmep/mepcs, Audience Builder API, MCP server) and a direct answer on "what is Event Processor in RCX" extended into Java-land — is still being finalized and will be added to this same folder when ready.*
