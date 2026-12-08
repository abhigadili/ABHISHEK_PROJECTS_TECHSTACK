# RCX Architecture Overview

> Source: [RCX Architecture - Confluence](https://loyaltymethods.atlassian.net/wiki/spaces/rcxdev/pages/2615607387/RCX+Architecture)

## Ecosystem of RCX

### Core Components

| Component | Abbreviation | Description |
|-----------|-------------|-------------|
| **CRUD** | crud-api, crud-pmb, crud-ah, crud-ui | Core REST API for all member/activity/reward operations |
| **RCX Event System** | - | Event-driven processing backbone |
| **Level One Transform** | L1T | First-stage data transformation |
| **Level Two Transform** | L2T | Second-stage data transformation |
| **Level Two Handler** | L2H | Handles Level 2 transformed data |
| **Activity History Stream** | AHS | Real-time activity history via streaming |
| **Activity History Rest** | AHR | Activity history via REST API |
| **Member Achievements Handler** | MAH | Processes member achievements |
| **Event Source Activity** | ESA | Event-sourced activity processing |
| **Member Merge** | MM | Member identity consolidation |
| **User Interface** | UI | Frontend application |
| **Member Care Portal** | MCP | Customer service portal |
| **Feed Exchange** | FeedX | Data ingestion/export |
| **Rest Compatibility** | RC | REST API compatibility layer |

### Event Publishers

Single repository, multi-purpose based on the `NS_FILTER` config value:

**Change Stream-based:**
| Publisher | Abbreviation | Description |
|-----------|-------------|-------------|
| Member Event Publisher Change Streams | MEPCS | Publishes member change events |
| All Event Publisher Change Streams | AEPCS | Publishes all collection change events |
| Activity History Event Publishers | AHEPCS | Publishes activity history changes |

**Oplog-based (legacy):**
| Publisher | Abbreviation | Description |
|-----------|-------------|-------------|
| Member Event Publisher | JMEP | Reads member oplog entries |
| All Event Publisher | JAEP | Reads all oplog entries |
| Activity History Event Publishers | JAHEP | Reads activity history oplog entries |

### Storage

| Technology | Purpose | Details |
|-----------|---------|---------|
| MongoDB | Primary database | MainDB and ActDB |
| Kafka | Event streaming | Topics: member-handler-queue, level-one, level-two |
| Aurora DB | Relational database | TempDB in MGM environment |
| DynamoDB | Key-value store | Buffer consumption status tracking |
| Elasticsearch | Search engine | Activity/member search |

### Jobs

| Job | Abbreviation | Description |
|-----|-------------|-------------|
| Product Ingestor | PI | Imports product catalog data |
| Location Ingestor | LI | Imports store/location data |
| Activity Ingestor | AI | Imports batch activity data |
| Partner Activity Ingestor | PAI | Imports partner activity data |
| Expiry Job | - | Processes point expirations |
| Escrow Job | - | Processes escrow releases |

---

## Integration Layer (What the Middleware Team Builds)

### Proxy/Middleware

The integration layer supports different operational modes for migration:

| Mode | Behavior |
|------|----------|
| **NONE** | No proxy processing |
| **BUFFERING** | Write requests buffered to RabbitMQ, reads rejected |
| **PARALLEL** | Requests go to RCX, responses returned after buffer queues drain |
| **FINAL** | All requests routed directly to RCX |

**Capabilities:**
- CRUD pass-through requests
- Batch/Mobile notifications
- **CompQ** (Compliance Queue) - sends requests and responses to a Kafka topic for audit
- **Adapters** - transform client-specific request formats to RCX format and vice versa

### Supporting Services

| Service | Description |
|---------|-------------|
| **Comp Queue Processor** | Processes CompQ Kafka topic messages |
| **Buffering** | Stores requests during migration cutover |
| **Buffer Consumption** | Replays buffered requests after migration |
| **NIFI** | Data flow automation |

---

## Client-Specific Architectures

### 7-Eleven (SEI)
- Proxy + Adapter pattern (separate services)
- SOAP/XML protocol from POS and digital channels
- Conexxus v1.1 and v1.3 protocol support

### Speedway (SPWY)
- Proxy + Digital Adapter pattern
- Phase-based migration (OFF → BUFFERBRIDGE → PARALLEL → FINAL)
- SOAP digital channel + REST JSON + Mobile Batch

### Western Union (WU)
- Combined middleware (proxy + adapter in one service)
- REST/JSON protocol
- Complex merge/SCV operations
- MongoDB for staged transactions

### BP (British Petroleum)
- Combined middleware
- TCP/IP from POS machines (Conexxus XML)
- REST API for loyalty orchestration
- Kroger loyalty host integration for CPG offers

### MGM Resorts
- Combined middleware
- Kafka-based eventing system (Event Hub, Event Assembler)
- Golden Gate Replicator to Aurora DB
- KCBC (Kafka Consumer Buffer Consumer) pattern

### Client Repository Map

| Client | Proxy | Adapter | Middleware | Config |
|--------|-------|---------|------------|--------|
| SEI (7-Eleven) | rcx-sei-proxy | rcx-sei-adapters | - | rcx-sei-proxy-config, digital-adapter-config, nec-adapter-config |
| SPWY (Speedway) | rcx-spwy-proxy | rcx-spwy-digital-adapter | - | rcx-spwy-proxy-config, rcx-spwy-digital-config |
| WU (Western Union) | - | - | rcx-wu-middleware | rcx-wu-middleware-config |
| BP | - | - | rcx-bp-middleware | rcx-bp-middleware-config |
| MGM | - | - | rcx-mgmplat-middleware | - |

### Shared Libraries

| Library | Purpose |
|---------|---------|
| rcx-data-model | Shared domain models (Member, Purse, Activity, etc.) |
| rcx-metrics-common | Metrics/monitoring framework (New Relic integration) |
| rcx-crud-common-api | Shared CRUD API client and models |
| rcx-buffer-producer-common | Shared buffering/migration logic |
| rcx-client-java-sdk | Java SDK for RCX APIs |
| rcx-api-security-common | Security utilities |
