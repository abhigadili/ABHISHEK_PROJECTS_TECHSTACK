# rcx-wu-middleware - Western Union Middleware

> **Repo:** https://github.com/reactorcx/rcx-wu-middleware | **Version:** 3.x | **Java:** 21 | **Spring Boot:** 3.3.0

## What It Does

The Western Union (WU) middleware is a **combined proxy+adapter** service that translates WU REST API calls into RCX loyalty platform calls. It handles the full request lifecycle including orchestration of multi-step operations, transaction staging, member merge/purge, and Kafka event streaming.

**This is one of the most complex middleware services** with 217 Java files, 18 REST controllers, 30+ transformers, 30+ MapStruct mappers, and 25 Spring Integration flows.

## Key Responsibilities

- **API translation**: WU OpenAPI → RCX CRUD API format
- **Request orchestration**: Single WU requests often require multiple RCX calls
- **Transaction staging**: MongoDB for preview transactions pending confirmation
- **Member merge/SCV**: Single Customer View across multiple UMNs (Unique Member Numbers)
- **Member purge**: Handles GDPR/data retention member removal
- **Token management**: Auto-refresh for both RCX (6-hour) and WU (on-demand) tokens
- **Flight recording**: All transactions logged to Kafka CompQ topic

## Endpoints (18 Controllers)

| Controller | Endpoints | Purpose |
|-----------|-----------|---------|
| CrudController | `POST/GET/PATCH/DELETE/PUT /api/v1/**` | Generic CRUD proxy |
| CustomerController | `POST /api/v1/customer/*` | Profile, next rewards, rewards |
| PointsController | `POST /api/v1/points/**` | Points lookups & modifications |
| RedemptionsController | `POST/GET /api/v1/redemptions/**` | Redeem, validate, cancel, fulfill |
| TransactionsController | `POST/GET /api/v1/transactions/**` | Transaction lookups |
| RewardsController | `POST /api/v1/rewards/**` | Reward operations |
| CommentsController | `POST /api/v1/comments/**` | Comment management |
| CampaignController | `POST /api/v1/campaign/**` | Campaign operations |
| ReferralController | `POST /api/v1/referral/**` | Referral management |
| + 9 more | Various | History, discounts, UCD, etc. |

## Architecture

```
WU Systems ──→ [rcx-wu-middleware]
                    ├──→ RCX CRUD API (member, activity, reward, profile)
                    ├──→ RCX AHR (Activity History Rest)
                    ├──→ WU API (comments, authentication via Okta)
                    ├──→ MongoDB (staged txns, merge crossref, calculated txns)
                    └──→ Kafka (comp-topic, merge-crossref-topic, member-purge-topic)
```

## Key Components

| Component | Purpose |
|-----------|---------|
| **WuRequestGateway** | Messaging gateway routing to Spring Integration channels |
| **WuRequestRouter** | Routes to specific request channels based on type |
| **RcxCrudClient** | HTTP client for RCX API calls |
| **WuClient** | HTTP client for Western Union API |
| **MergeHandler** | Member merge/SCV operations |
| **SingleCustomerViewHandler** | SCV logic for UMN consolidation |
| **MemberPurgeHandler** | Member removal processing |
| **StagedTxnsDBService** | MongoDB: preview transactions |
| **MergeCrossRefConsumer** | Kafka: async merge processing |
| **MemberPurgeRequestConsumer** | Kafka: async purge processing |

## Kafka Topics

| Topic | Purpose |
|-------|---------|
| `comp-topic` | Request/response audit (CompQ) |
| `merge-crossref-topic` | Async member merge events |
| `member-purge-topic` | Async member purge events |
| Dead letter topics | Failed message storage |

## MongoDB Collections

| Collection | Purpose |
|-----------|---------|
| `stagedtxns` | Preview transactions pending confirmation |
| `mergecrossref` | Merge cross-reference records |
| `calculatetxns` | Computed transaction states |

## Dependencies

- **Spring Boot 3.3.0**, Spring Integration (Kafka, AMQP, HTTP, MongoDB)
- **Spring Data MongoDB** with audit support
- **MapStruct 1.5.5** (30+ mappers)
- **rcx-wu-model 2.6.0** - WU domain models
- **rcx-metrics-common 2.3.0** - Monitoring
- **SpringDoc OpenAPI 2.6.0** - Swagger docs
- **Apache HttpClient5 5.4.1**
- **LMAX Disruptor 4.0.0** for async logging

## Configuration

- **Config repo:** `rcx-wu-middleware-config`
- **73 environment variables** documented in README
- Token refresh: RCX every 6 hours, WU on-demand
- MongoDB SSL/TLS support with keystore/truststore
