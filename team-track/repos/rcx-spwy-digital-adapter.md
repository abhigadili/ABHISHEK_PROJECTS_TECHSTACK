# rcx-spwy-digital-adapter - Speedway Digital Adapter

> **Repo:** https://github.com/reactorcx/rcx-spwy-digital-adapter | **Version:** 2.2.0 | **Java:** 21 | **Spring Boot:** 3.4.1

## What It Does

A SOAP-based adapter service that bridges Speedway's digital systems with the RCX loyalty platform. It's a replica of 7-Eleven's `sei-digital-adapter` with Speedway-specific customizations. It also acts as a **Spring Cloud Config Server**, serving configuration to other Speedway services.

## Key Responsibilities

- **SOAP protocol translation**: Brierley LoyaltyWare SOAP → RCX REST API
- **14 loyalty operations**: Member CRUD, rewards, transactions, promotions, currency
- **Configuration server**: Serves config to other SPWY services via Git-backed config
- **Cloud event bus**: Kafka-based Spring Cloud Bus for config refresh

## Multi-Module Structure

```
rcx-spwy-digital-adapter/
├── spwy-digital-api/     # Main REST/SOAP API service
└── spwy-digital-dao/     # JAXB/XSD generated data access objects
```

## SOAP Endpoint

- **Path:** `/nec/ws/*`
- **Namespace:** `urn:Brierley.LoyaltyWare.LWIntegrationSvc`
- **Operation:** `Execute`
- **No REST endpoints** - SOAP-only service

## 14 Request Handlers

| Handler | Operation |
|---------|-----------|
| AddMemberRequestHandler | Create new member |
| UpdateMemberRequestHandler | Update member profile |
| GetMemberRequestHandler | Retrieve member profile |
| MergeMemberRequestHandler | Merge member accounts |
| GetRewardCatalogRequestHandler | Get available rewards |
| GetRewardCatalogItemRequestHandler | Get specific reward details |
| GetMemberRewardsRequestHandler | Get member's rewards |
| SRPAddMemberRewardsRequestHandler | Award rewards |
| SRPGetMemberCouponsRequestHandler | Get member coupons |
| CancelMemberRewardHandler | Cancel a reward |
| SRPPostMarketBasketRequestHandler | Process market basket transaction |
| SRPArbitrationRequestHandler | Handle reward arbitration |
| GetLoyaltyCurrencyBalanceRequestHandler | Get point balance |
| GetLoyaltyCurrenyNamesRequestHandler | Get currency names |

## Key Patterns

- **Handler-Dispatcher**: Central `Apiconfig` maps request types to handlers
- **Retry Handlers**: 10+ retry handler decorators for resilience
- **31 MapStruct Mappers**: Type-safe SOAP ↔ REST model transformation
- **SOAP Interceptor**: Pre/post processing for correlation IDs, metrics
- **Dynamic Config**: Spring Cloud Config + Kafka Bus for runtime updates
- **VOC Framework**: Alternative handler structure for specific operations

## RCX API Endpoints Called (via Feign)

`/login`, `/activity`, `/members/{id}/profile`, `/members/{id}/offers`, `/rewardpolicies`, `/members/enroll`, `/members/{id}/rules`, `/members/{id}/setpreferences`, `/members/{survivor}/merge/{victim}`, `/loyaltyids`, `/accounts`, `/crmprofiles/{id}`

## Dependencies

- **Spring Boot 3.4.1**, **Spring Cloud 2024.0.0**
- **OpenFeign 13.3** with Apache HttpClient 5
- **JAXB 4.0.5** + JAXB2 Maven Plugin for XSD code generation
- **Spring Cloud Config Server** + **Bus Kafka**
- **New Relic 8.6.0** for monitoring
- **MapStruct 1.5.5**, **Lombok**

## Configuration

- **Config repo:** `rcx-spwy-digital-config`
- **Cloud Bus topic:** `speedwayDigitalCloudBus`
- **Dynamic log level updates** via Spring Cloud Refresh events
