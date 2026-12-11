# Comcast Loyalty Demo - member experience

The member-facing half of the ReactorCX Comcast/Xfinity RFP demo, wired to
**live RCX data** against the Sales7 tenant's "Xfinity Membership Program" -
this app is the output surface, what a Comcast member actually sees once the
program is configured in ReactorCX. Runs against `../backend`, which proxies
crud/RC and holds the RCX session.

> **2026-09-01 model pivot in progress.** Emil (running AT&T loyalty) is
> driving a redesign of the underlying model: away from wallet-issuing bonus
> promotions on activity (what the Challenges/streaks below currently do)
> toward a catalog-centered Presentment → Claim → Fulfillment flow, plus
> several config-hygiene fixes (redemption codes, tier config validation,
> preferences). Direction lands after a same-day call; until then, treat
> Challenges/streaks as likely to be replaced rather than a base to extend.

## Run

```bash
npm install
npm run dev        # http://localhost:5273 (or next free port)
```

Requires Node 20+ (Node 22 recommended, see `.nvmrc`). If your default
`node` is an older/x64 build, `npm install` can pull the wrong native
`rollup` binary - reinstall with the intended Node version if `npm run dev`
fails with a `rollup` module-not-found error.

By default the app runs against an in-memory mock (no env vars needed). To
point it at live RCX data via the backend proxy, create `.env.local`:

```
NEXT_PUBLIC_RCX_MODE=http
NEXT_PUBLIC_RCX_BASE_URL=http://localhost:3001
NEXT_PUBLIC_RCX_LOYALTY_ID=1234
```

`NEXT_PUBLIC_RCX_LOYALTY_ID` only sets which member loads first - the account
switcher (top right) can switch to any of the seeded Sales7 test loyalty IDs
(`1234`, `1001`-`1015`; see `LIVE_TEST_MEMBERS` in `src/services/rcx/index.ts`).
Loyalty ID `1234` is Michael Snyder, the real Comcast RFP contact's name,
used deliberately for demo realism.

## Pages

| Page | What it is | Data |
|---|---|---|
| **Overview** | Profile, real Tier Credits with progress to the next tier, real active services and billing dates, Challenges (the two Sales7 streaks - see pivot note above), Earned Rewards wallet, claimable Benefits | Live |
| **Shop** | Browse real RCX products (real photos and pricing), add to cart once per product, adjust quantity at checkout | Live |
| **Rewards** | Reward Catalog and Coupons tabs (RCX's real `rewardpolicies`, split by `ext._meta.subType`), plus a Survey tab (mock, points-based) | Live (catalog/coupons) + mock (survey) |
| **Activity** | RCX's real per-member activity history feed - every activity event submitted, including ones RCX rejected, with the real rejection reason | Live |

A **location picker** sits in the top nav (mock mode only - live mode reads
the member's real location from RCX).

## Architecture

```
pages/components  →  MemberFacingClient (interface)  →  MockRcxClient  (mock mode)
                                                      →  LiveRcxClient  (live mode, real RCX data)
```

`src/services/rcx/index.ts` picks the implementation from `NEXT_PUBLIC_RCX_MODE`.
Every page depends on the `MemberFacingClient` interface
(`src/services/rcx/memberClient.ts`), never a concrete class.

`src/services/rcx/http/liveClient.ts` is the live-mode adapter - it fetches
from the backend proxy (`/api/member/*`, `/api/utils/*`) and maps RCX's raw
crud/RC shapes onto the app's own types. Each request carries its own
`loyaltyId` explicitly rather than reading shared mutable state, so
switching accounts mid-fetch can't cross-contaminate two members' data.

`src/services/rcx/mock/` is the original standalone mock backend (a real
in-memory rule engine over seeded members) - still fully functional, used
when `NEXT_PUBLIC_RCX_MODE` is unset.

## Brand

Real **Xfinity** design system, extracted from xfinity.com - see
`../reference/brand/xfinity-brand.md` for the full token set.

**The typefaces are the real ones.** XSans and DMSans load directly from
Xfinity's own public CDN (`static.cimcontent.net`).

- Ground `#f6f6f9`, cards white, ink `#141417`
- Ten-step ramps for grey / purple / blue / green / red / orange / yellow / pink
- `purple-50 #5a23b9` is the primary accent; the expressive gradient is
  `linear-gradient(90deg,#28156b,#7b30ff)`
- Shadow `0 4px 18px -4px rgba(95,95,95,.18)`, border `#dde2e6`, pill radius 50px

### Tiers are the real Xfinity Rewards ladder

Taken from Xfinity's own `--prologue-*` variables ("Prologue" is Rewards'
internal name). **Silver → Gold → Platinum → Diamond** - there is no Bronze
tier.

| Tier | Colour |
|---|---|
| Silver | `#cfcfcf` |
| Gold | `#ffaa01` |
| Platinum | `#1f6aff` |
| Diamond | `#5a23b9` |

### Logos

`src/member/components/brands.tsx` holds inline SVG marks for Xbox Game
Pass, Fandango, Peacock, and each Xfinity service. Drawn rather than
imported so they stay crisp and dependency-free.
