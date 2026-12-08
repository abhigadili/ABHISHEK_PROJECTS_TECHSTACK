# rcx-sei-proxy - 7-Eleven (SEI) Proxy Service

> **Repo:** https://github.com/reactorcx/rcx-sei-proxy | **Version:** 3.7.1 | **Java:** 21 | **Spring Boot:** 3.3.0

## What It Does

The SEI Proxy is the **entry point** for all 7-Eleven system requests into the RCX loyalty platform. It receives requests via SOAP (from POS and digital channels) and REST (for CRUD operations), routes them to the appropriate downstream services (SEI Digital Adapter, NEC/POS Adapter, RCX CRUD API), and publishes audit events to Kafka.

## Key Responsibilities

- **Multi-protocol support**: SOAP/XML (POS + Digital) and REST/JSON (CRUD + VOC)
- **Request routing**: Routes to Digital Adapter, POS Adapter, or CRUD API based on request type
- **Header enrichment**: Adds correlation IDs, member IDs, store IDs, timestamps
- **Async processing**: Separate thread pools for read/write operations per channel
- **CompQ publishing**: Publishes request/response pairs to Kafka for audit
- **PMB publishing**: Publishes Post Market Basket notifications to Kafka
- **Mobile batch integration**: Handles 7-Eleven mobile batch notifications
- **Resource monitoring**: Thread pool and connection pool monitoring

## Endpoints

| Endpoint | Protocol | Purpose |
|----------|----------|---------|
| `POST/GET/PUT/PATCH/DELETE /*` | REST | CRUD pass-through to RCX API |
| `/service/digital/` | SOAP | Digital channel requests |
| `/service/pos/` | SOAP | POS/NEC channel requests |
| `POST /rcx/voc` | REST | Voice of Customer adjust points |
| `GET /rcx/voc/health` | REST | VOC health check |
| `GET /resource/monitor/*` | REST | Thread pool monitoring |

## Architecture

```
SEI Systems ──→ [rcx-sei-proxy]
                    ├──→ SOAP Digital ──→ rcx-sei-adapters (Digital)
                    ├──→ SOAP POS     ──→ rcx-sei-adapters (NEC)
                    ├──→ REST CRUD    ──→ RCX CRUD API
                    ├──→ REST VOC     ──→ Digital Adapter VOC endpoint
                    └──→ Kafka (CompQ, PMB topics)
```

## Key Classes

| Class | Package | Purpose |
|-------|---------|---------|
| `RcxProxyApplication` | root | Spring Boot entry point |
| `RcxJsonCrudEndpoint` | endpoints | REST CRUD controller |
| `RcxProxyDigitalEndpoint` | endpoints | SOAP Digital endpoint |
| `RcxProxyPosEndpoint` | endpoints | SOAP POS endpoint |
| `RcxProxyVocEndpoint` | endpoints | VOC REST endpoint |
| `DigitalRequestRouter` | digital.routers | Routes Digital requests to read/write channels |
| `PosRequestRouter` | pos.routers | Routes POS requests to read/write channels |
| `RcxCrudClient` | crud | HTTP client for RCX CRUD API |
| `ProxyDigitalService` | services | Digital request processing |
| `ProxyPosService` | services | POS request processing |
| `KafkaCompQueueProducerAdapter` | compqueue | Kafka event publisher |

## Dependencies

- **Spring Boot 3.3.0**, Spring Integration, Spring Cloud (Config, Bus, OpenFeign)
- **sei-digital-dao 2.0.2**, **sei-nec-dao 2.0.0** - SOAP domain models
- **Kafka** for event publishing, **RabbitMQ** available but disabled
- **New Relic** for APM monitoring
- **AWS SDK** for S3 integration
- **Log4j2** with LMAX Disruptor for async logging

## Configuration

- **Config repo:** `rcx-sei-proxy-config`
- **Cloud Bus topic:** `proxyCloudBus`
- **Key properties prefix:** `rcx.sei.proxy.*`
- Separate thread pools for: digital-read, digital-write, pos-read, pos-write, crud
