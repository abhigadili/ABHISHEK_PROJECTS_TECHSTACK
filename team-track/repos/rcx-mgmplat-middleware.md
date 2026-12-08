# rcx-mgmplat-middleware - MGM Resorts Middleware

> **Repo:** https://github.com/reactorcx/rcx-mgmplat-middleware | **Version:** 2.7.0 | **Java:** 21 | **Spring Boot:** 3.4.1

## What It Does

A combined middleware service for MGM Resorts' loyalty program integration with the RCX platform. Accepts incoming events from multiple MGM systems (CDC, ADIPOS, NGL, CRM), transforms them to RCX format, and routes them through Kafka and RCX CRUD API. Supports multi-phase migration with buffering.

## Key Responsibilities

- **Event ingestion**: Accepts CDC (Change Data Capture) patron/LME events, ADIPOS POS comp messages, NGL events, CRM ACRES adjustments
- **Format transformation**: Converts MGM event formats to RCX Activity format
- **Multi-phase migration**: OFF → BUFFER → BUFFERBRIDGE → PARALLEL modes
- **Kafka event streaming**: Publishes to CompQ and buffer topics
- **RCX CRUD integration**: Activity creation via RCX CRUD API
- **External API**: Profile and streaks lookups for external consumers

## Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/cdc/patron` | CDC patron events (card add, enrollment, profile updates) |
| POST | `/cdc/lme` | CDC LME tier/credit events |
| POST | `/cdc/temp` | Temporary CDC events |
| POST | `/mgmapi/adi/v1/inq` | ADIPOS express comps inquiry (XML) |
| POST | `/mgmapi/adi/v1/stl` | ADIPOS express comps settlement (XML) |
| GET | `/extapi/v1/members/{loyaltyId}/profile` | Member profile lookup |
| GET | `/extapi/v1/members/{loyaltyId}/streaks` | Member streaks lookup |
| POST | `/comppost` | Comp post events |
| POST | `/crm/acres` | CRM ACRES adjustments |
| POST | `/ngl` | NGL (Next Gen Loyalty) events |

## Architecture

```
MGM CDC System ──→ /cdc/patron, /cdc/lme ──→ [rcx-mgmplat-middleware]
MGM ADIPOS POS ──→ /mgmapi/adi/v1/*      ──→      ├──→ RCX CRUD API (activities)
MGM CRM        ──→ /crm/acres             ──→      ├──→ Kafka (mgmplat-comp-topic)
MGM NGL        ──→ /ngl                   ──→      └──→ Kafka (mgmplat-buffer-topic)
External Apps  ──→ /extapi/v1/*           ──→ RCX CRUD API (profile/streaks)

    Event Hub ──→ Event Assembler ──→ Kafka ──→ Kafka Consumer
                  Golden Gate Replicator ──→ Aurora DB
```

## Key Components

| Component | Purpose |
|-----------|---------|
| **CDCEventController** | Handles CDC patron/LME/temp events |
| **AdiPosController** | Handles ADIPOS POS XML messages (inquiry/settlement) |
| **ExtensionAPIController** | External profile/streaks queries |
| **CdcPatronEventGateway** | Spring Integration messaging gateway for patron events |
| **CDCPatronEventRequestRouter** | Routes patron events to processing or buffering |
| **CardAddPayloadEventTransformer** | Transforms card-add events to RCX Activity |
| **EnrollmentPayloadEventTransformer** | Transforms enrollment events to RCX Activity |
| **RcxCrudClient** | HTTP client for RCX CRUD API |
| **CrudPassthroughClient** | Passthrough client for buffering scenarios |

## Event Types Handled

- **Card Add** - New loyalty card registrations
- **Enrollment** - New member enrollments
- **Profile Updates** - Member profile changes
- **LME Tier/Credit** - Tier changes and credit adjustments
- **ADIPOS Inquiry** - POS comp balance inquiries (XML)
- **ADIPOS Settlement** - POS comp settlements (XML)
- **Comp Post** - Complimentary posting events
- **CRM ACRES** - CRM adjustment events
- **NGL Events** - Next Gen Loyalty system events

## Migration Phases

| Phase | Behavior |
|-------|----------|
| **OFF** | All processing disabled |
| **BUFFER** | Messages buffered to Kafka buffer topic |
| **BUFFERBRIDGE** | Buffering with bridge to RCX |
| **PARALLEL** | Messages sent to both buffer and RCX |

## Related Repositories

| Repo | Purpose |
|------|---------|
| rcx-mgmplat-middleware | Main middleware service (this repo) |
| rcx-mgm-middleware | Original MGM middleware |
| rcx-mgm-middleware-config | Configuration |
| rcx-mgm-model (v2.4.0) | MGM domain models |
| rcx-mgm-event-assembler | Event assembler for Kafka |
| rcx-mgm-buffer-consumer | Buffer consumer for migration |
| rcx-microbatch-sorter | Micro-batch sorting |
| rcx-kafka-consumer | Kafka consumer service |
| rcx-gg-replicator | Golden Gate Replicator to Aurora DB |

## Dependencies

- **Spring Boot 3.4.1**, Spring Cloud 2024.0.0
- **Spring Integration** (Kafka, HTTP)
- **Spring Cloud Config Server** + **Bus Kafka**
- **rcx-mgm-model 2.4.0** - MGM domain models
- **rcx-metrics-common 2.4.0** - New Relic monitoring
- **rcx-crud-common-api 1.5.0** - CRUD API client
- **rcx-buffer-producer-common 2.2.0** - Buffering support
- **MapStruct 1.4.2**, **Lombok 1.18.32**
- **Apache HttpClient5 5.4.1** with retry strategy (3 retries, 2s backoff)
- **SpringDoc OpenAPI 1.8.0** - Swagger UI
- **Spock Framework** for BDD testing
- **273 Java classes** total

## Configuration

- **Config repo:** `rcx-mgm-middleware-config`
- **Cloud Bus topic:** `mgmplatMiddlewareCloudBus`
- **Kafka topics:** `mgmplat-comp-topic`, `mgmplat-buffer-topic`
- **Token refresh:** RCX token refreshed every 6 hours
- **Server port:** 9042 (default)
- **Thread pools:** Core 4-10, Max 100-200 (configurable)
