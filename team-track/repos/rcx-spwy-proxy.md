# rcx-spwy-proxy - Speedway (SPWY) Proxy Service

> **Repo:** https://github.com/reactorcx/rcx-spwy-proxy | **Version:** 1.4.1 | **Java:** 21 | **Spring Boot:** 3.4.1

## What It Does

The Speedway Proxy is a middleware service that bridges between Speedway client systems and the RCX loyalty platform. Its most distinctive feature is **phase-based migration support** with 4 progressive phases for zero-downtime data migration.

## Key Responsibilities

- **Phase-based migration**: OFF → BUFFERBRIDGE → PARALLEL → FINAL
- **Multi-channel support**: SOAP Digital, JSON REST, Mobile Batch, VOC
- **Request buffering**: Stores write requests in RabbitMQ during BUFFERBRIDGE phase
- **Buffer replay validation**: Validates replayed requests to prevent duplicates
- **Kafka publishing**: CompQ and PMB event publishing
- **Mobile batch integration**: Batch notifications from NIFI flows

## Migration Phases

| Phase | Read Behavior | Write Behavior |
|-------|--------------|----------------|
| **OFF** | Rejected | Rejected |
| **BUFFERBRIDGE** | Rejected | Buffered to RabbitMQ |
| **PARALLEL** | To RCX (response after buffer drains) | To RCX + buffer |
| **FINAL** | Direct to RCX | Direct to RCX |

## Endpoints

| Endpoint | Protocol | Purpose |
|----------|----------|---------|
| `/LWIntgrService.svc/Execute` | SOAP | Digital channel requests |
| `POST /api/v1/managelids` | REST | Loyalty ID management (GET/ADD/REMOVE/REPLACE) |
| `POST /mobile/notify-batch` | REST | Mobile batch notifications from NIFI |
| `POST /rcx/voc` | REST | Voice of Customer activity requests |
| `GET /env/phase` | REST | Current migration phase |
| `GET /env/{loyaltyId}/partition` | REST | Kafka partition for a loyalty ID |

## Architecture

```
Speedway Systems ──→ [rcx-spwy-proxy]
                        ├──→ SOAP Digital ──→ rcx-spwy-digital-adapter
                        ├──→ REST JSON    ──→ RCX CRUD API
                        ├──→ Mobile Batch ──→ External Mobile Batch Service
                        ├──→ RabbitMQ (buffering in BUFFERBRIDGE phase)
                        └──→ Kafka (CompQ, PMB, Cloud Bus)
```

## Key Classes

| Class | Purpose |
|-------|---------|
| `RcxSpwyProxyApplication` | Spring Boot entry point |
| `ProxyDigitalService` | SOAP request processing with phase-aware logic |
| `JsonRequestRestClientHelper` | Loyalty ID management (add, remove, replace) |
| `MobileBatchService` | Batch notification processing with token management |
| `RequestHandlerIntegrationFlow` | Core routing logic with phase filtering |
| `DigitalRequestRouter` | Routes SOAP requests to read/write channels |

## Dependencies

- **Spring Boot 3.4.1**, Spring Cloud 2024.0.0
- **Spring Integration** (Kafka, AMQP, HTTP, WS)
- **spwy-digital-dao 2.2.0** - Speedway SOAP domain models
- **rcx-buffer-producer-common 2.2.0** - Shared buffering logic
- **rcx-crud-common-api 1.5.0** - CRUD API client
- **rcx-metrics-common 2.4.0** - New Relic monitoring
- **Kafka** + **RabbitMQ** for messaging

## Configuration

- **Config repo:** `rcx-spwy-proxy-config`
- **Cloud Bus topic:** `speedwayProxyCloudBus`
- Key feature flags: `enablePublishingOfPMBsToKafka`, `enableNewRelicPublishing`, `stopCompqPublish`
