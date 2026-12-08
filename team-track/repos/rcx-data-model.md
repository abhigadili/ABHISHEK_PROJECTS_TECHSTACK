# rcx-data-model - Shared Data Model Library

> **Repo:** https://github.com/reactorcx/rcx-data-model | **Version:** 2.3.1 | **Java:** 21

## What It Does

The **single source of truth** for data structures across all RCX middleware services. Provides POJOs for member entities, loyalty operations, and API request/response DTOs. Used by every middleware repo as a dependency.

## Two Packages

### 1. Core Domain Models (`com.rcx.common.models`) - 40 classes
Entities directly persisted to MongoDB or used internally.

**Member & Identity:**
- `Member` - Root member entity (personal info, enrollment, references)
- `LoyaltyId` - Alternative loyalty identifiers (cards, accounts)
- `MemberSegment` - Segment membership for targeting

**Financial/Points:**
- `Purse` - Points balance container (multiple per member)
- `Accrual` - Points earned from activities
- `Redemption` - Points burned/redeemed
- `Escrow` - Temporarily locked points
- `LockedPoint` - Points locked with expiry dates

**Behavioral:**
- `Activity` - Transactions/events triggering point changes
- `Offer` / `Reward` - Member offers and earned rewards
- `Tier` / `TierLevel` / `TierHistory` - Membership tiers
- `Badge` / `Streaks` - Achievements and engagement

**Events & Audit:**
- `Event` - Generic event (header + payload)
- `MergeHistory` / `MemberMergeTrail` - Merge operation tracking

### 2. API/Middleware Models (`com.rcx.common.middleware.model`) - 33 classes
DTOs for REST API request/response payloads.

- `ActivityRequest` / `ActivityResponse` - Transaction processing
- `Policy` - Comprehensive policy definitions
- `RcxError` / `RcxServiceError` - Error responses
- `LineItem` / `TenderItem` - Transaction line items and payment methods

## Key Architecture Insights

**Multi-Purse System:** Members have multiple purses for different programs/divisions, each with independent balance, accruals, and redemptions.

**Points Accounting:**
```
balance = total earned - total redeemed
availBalance = balance available for redemption
escrowsIn = points locked in escrow
```

**Accrual Lifecycle:** Earned → (Burned / Escrowed / Expired)

**Merge/Unmerge:** Full audit trail support via `MergeHistory`, `MemberMergeTrail`, `AccrualItemsMergeTrail`

## Dependencies

- **MongoDB BSON 5.1.0** + **Spring Data MongoDB 4.3.0** - persistence
- **Lombok 1.18.32** - `@Data`, `@SuperBuilder(toBuilder=true)`
- **Jackson 2.17.1** - JSON serialization
- No Spring Boot dependency - pure model library

## Common Lombok Patterns

```java
@Data                              // getters, setters, toString, equals, hashCode
@SuperBuilder(toBuilder = true)    // builder with inheritance + cloning
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(NON_NULL)
```
