# rcx-sei-adapters - 7-Eleven Adapter Services

> **Repo:** https://github.com/reactorcx/rcx-sei-adapters | **Digital v2.0.2, NEC v2.0.0** | **Java:** 21 | **Spring Boot:** 3.3.0

## What It Does

Contains **two adapter services** that act as protocol translators between 7-Eleven's SOAP-based systems and the RCX loyalty platform's REST APIs. Adapters validate requests, transform data formats, call RCX APIs, and transform responses back.

## Two Services

### 1. sei-digital-adapter (Digital Channel)
Handles SOAP requests from 7-Eleven's digital channels (mobile app, website).

**14 Request Handlers:**
- Member: AddMember, UpdateMember, GetMember, MergeMember
- Rewards: GetRewardCatalog, GetRewardCatalogItem, GetMemberRewards, CancelMemberReward
- SRP: AddMemberRewards, GetMemberCoupons, Arbitration, PostMarketBasket
- Other: GetLoyaltyCurrencyBalance, GetMemberPromotions, AddMemberAttributeSet

### 2. sei-nec-adapter (POS/NEC Channel)
Handles SOAP requests from 7-Eleven's POS terminals.

**6 Request Handlers:**
- AddMember, GetMember, GetLoyaltyCurrencyNames
- SRPArbitration, SRPPostMarketBasket, GetMessageDefinitions

## Architecture

Both adapters follow the same pattern:
```
SOAP Request → Endpoint → Service → Validator → Handler → Mapper → Feign Client → RCX API
                                                                          ↓
SOAP Response ← Endpoint ← Service ← Response Builder ← Mapper ← RCX Response
```

## SOAP Endpoint

Both expose a single unified endpoint:
- **Path:** `/nec/ws/*`
- **SOAP Namespace:** `urn:Brierley.LoyaltyWare.LWIntegrationSvc`
- **Operation:** `Execute`

## Key Patterns

1. **Handler-Dispatcher**: Requests dispatched to type-specific handlers via HashMap lookup on parameter class name
2. **Validator Chain**: Pre-handler validation with custom validators per operation
3. **MapStruct Mappers**: Type-safe bean mapping from SOAP params to RCX API models
4. **Feign Clients**: Declarative HTTP clients for RCX API calls
5. **Endpoint Interceptors**: Pre/post processing for correlation IDs, metrics, logging
6. **Retry Handlers**: Decorators for retry logic on specific operations

## Project Structure

```
rcx-sei-adapters/
├── sei-digital-adapter/
│   ├── sei-digital-dao/       # JAXB-generated classes from XSD
│   └── sei-digital-api/       # REST/SOAP API + business logic
└── sei-nec-adapter/
    ├── sei-nec-dao/           # JAXB-generated classes from XSD
    └── sei-nec-api/           # REST/SOAP API + business logic
```

## Dependencies

- **Spring Boot 3.3.0**, Spring Cloud 2023.0.2
- **OpenFeign 13.3** with Apache HttpClient 5
- **JAXB** for SOAP/XML processing (code generated from XSD)
- **MapStruct 1.5.5** for bean mapping
- **Spring Cloud Config** (Git-backed) + **Cloud Bus** (Kafka)
- **New Relic 8.12.0** for APM

## Configuration

- **Digital config repo:** `digital-adapter-config`
- **NEC config repo:** `nec-adapter-config`
- **Cloud Bus topics:** `digitalAdapterCloudBus`, `posAdapterCloudBus`
- Token refresh scheduled via `RCX_REFRESH_TOKEN_SCHEDULER_MILLIS`
