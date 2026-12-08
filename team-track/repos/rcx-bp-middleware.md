# rcx-bp-middleware - BP (British Petroleum) Middleware

> **Repo:** https://github.com/reactorcx/rcx-bp-middleware | **Version:** 4.0.0 | **Java:** 21 | **Spring Boot:** 3.4.1

## What It Does

The BP middleware is a combined proxy+adapter for British Petroleum's BPme loyalty program. Its most unique feature is the **TCP server** that receives connections from BP's Point-of-Sale machines, plus REST endpoints for loyalty orchestration. It translates between the **Conexxus XML protocol** (v1.1 and v1.3) used by POS systems and the RCX REST APIs.

## Key Responsibilities

- **TCP server**: Receives TCP calls from POS machines on port 9998
- **REST API gateway**: HTTP endpoints for loyalty operations (enrollment, rewards, FastLink)
- **Protocol translation**: Conexxus XML ↔ RCX REST API
- **Kroger loyalty host integration**: Fetches CPG (consumer packaged goods) offers
- **FastLink**: Associates credit cards with loyalty IDs
- **Event streaming**: Kafka topics for CompQ, non-members, POS transactions
- **Buffering**: RabbitMQ/AMQP for request reliability

## Endpoints

| Endpoint | Protocol | Purpose |
|----------|----------|---------|
| Port 9998 | TCP/XML | POS machine connections (Conexxus protocol) |
| `POST /pos` | HTTP/XML | POS HTTP requests |
| `POST /api/v1/members/enroll` | REST | Member enrollment |
| `POST /api/v1/loyaltyids` | REST | Add loyalty ID |
| `POST /api/v1/extapi/loyaltyids/*` | REST | FastLink operations |
| `POST /api/v1/extapi/offer` | REST | Submit activity (Add Offer) |
| `GET /api/v1/extapi/member/{id}/rewardscatalog` | REST | Rewards catalog |

## Architecture

```
BP POS Machines ──TCP──→ [rcx-bp-middleware]
BP Digital      ──HTTP──→      ├──→ RCX Loyalty APIs
                               ├──→ Kroger Loyalty Host (CPG offers)
                               ├──→ MongoDB (FastLink, Discounts, Rewards)
                               ├──→ Kafka (comp, non-members, POS txns)
                               └──→ RabbitMQ (buffering)
```

## Key Design: Conexxus Protocol Handling

```
TCP/HTTP XML Request → JAXB Unmarshal → Conexxus Handler (v1 or v3)
    → Request Delegator → RCX API Call → Response Aggregation
    → JAXB Marshal → XML Response → TCP/HTTP
```

Two protocol versions supported:
- **Conexxus v1.1** (`ConexxusV1Handler`) - Legacy POS
- **Conexxus v1.3** (`ConexxusV3Handler`) - Newer POS

## Key Components

| Component | Purpose |
|-----------|---------|
| **TcpGateway** | TCP NIO server with SSL/TLS |
| **ConexxusV1Handler / V3Handler** | Conexxus protocol processing |
| **ConexxusRequestDelegator** | Routes to correct handler based on version |
| **KrogerLoyaltyHostServiceHandler** | External Kroger integration for CPG offers |
| **FastLinkCardRepository** | MongoDB: credit card ↔ loyalty ID associations |
| **CrudPassThroughClientHandler** | REST client for RCX CRUD API |

## Unique Features

- **JAXB code generation from XSD schemas** - Java classes auto-generated from Conexxus XML schemas
- **TCP + HTTP dual protocol** - Only middleware with TCP server
- **External loyalty host aggregation** - Combines responses from RCX and Kroger
- **MDC context propagation** across async channels

## Dependencies

- **Spring Boot 3.4.1**, Spring Integration (IP, Kafka, HTTP, Events)
- **Jakarta XML Bind (JAXB)** - Conexxus XML processing
- **RCX Client Java SDK 1.1.1** - RCX API client
- **RCX Kroger Adapter 2.0.0** - Kroger loyalty integration
- **rcx-buffer-producer-common 2.2.0** - Buffering support
- **Spring Data MongoDB**, Kafka, RabbitMQ

## Configuration

- **Config repo:** `rcx-bp-middleware-config`
- **Ports:** 9042 (HTTP), 9998 (TCP)
- **Kroger:** Feature toggle (`KROGER_ENABLED`), 7-second timeout
- **Conexxus:** Vendor name, reward limits, prompting config
