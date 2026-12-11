import { mockClient } from './mock/mockClient';
import { HttpRcxClient } from './http/httpClient';
import { LiveRcxClient } from './http/liveClient';
import { mapCrudProducts } from './http/liveProducts';
import { mapRewardItems } from './http/liveRewards';
import { cachedGet } from './http/refCache';
import { SHOP_CATALOG } from './mock/shopCatalog';
import { CITIES_BY_REGION } from './mock/seed';
import type { MemberFacingClient } from './memberClient';
import type { ShopProduct } from './mock/shopCatalog';
import type { RewardItem, CrudRewardPolicy } from './http/liveRewards';
import type { Tier } from './types';

export type { RewardItem };

/**
 * ---------------------------------------------------------------------------
 * THE SWAP POINT
 * ---------------------------------------------------------------------------
 * Today the app runs against the in-memory ReactorCX mock. To point the
 * member-facing app (getMemberView, claim, redeem, ...) at the real RCX crud
 * API via our Express backend proxy, set:
 *
 *   NEXT_PUBLIC_RCX_MODE=http
 *   NEXT_PUBLIC_RCX_BASE_URL=http://localhost:3001        (the backend proxy, not RCX itself)
 *   NEXT_PUBLIC_RCX_LOYALTY_ID=Test                        (crud loyaltyId to fetch)
 *
 * `memberClient` is what App.tsx should consume - see ./memberClient.ts.
 * Crud-only phase: benefits/claims/challenges come back empty and the
 * mutating methods throw. See LiveRcxClient for the full scope note.
 *
 * `rcx`/`HttpRcxClient` below are a separate, still-unimplemented surface
 * (admin/rule-authoring - benefits CRUD, audience evaluation) that nothing
 * in the running app currently calls.
 */
const MODE = process.env.NEXT_PUBLIC_RCX_MODE ?? 'mock';

// Empty string = same-origin relative fetches ('' + '/api/...' = '/api/...'),
// which is exactly right for how this app is actually deployed: app.js
// serves both the API and the built frontend from one origin. Only local dev
// (separate frontend/backend dev servers) needs this set explicitly. Without
// this fallback, an unset env var is `undefined`, and `${undefined}/api/...`
// silently fetches the literal string "undefined/api/..." instead of failing
// loudly or falling back sensibly.
const BASE_URL = (process.env.NEXT_PUBLIC_RCX_BASE_URL as string | undefined) ?? '';

export const rcx =
  MODE === 'http'
    ? new HttpRcxClient(
        BASE_URL,
        process.env.NEXT_PUBLIC_RCX_TOKEN as string,
      )
    : mockClient;

export const memberClient: MemberFacingClient =
  MODE === 'http'
    ? new LiveRcxClient(BASE_URL)
    : mockClient;

/** Mock-only surface used by the demo control drawer. Absent in http mode. */
export const demoBackend = MODE === 'http' ? null : mockClient;

export const RCX_MODE = MODE;

// ---------------------------------------------------------------------------
// Reference-data lookups (Shop's product catalog, the location picker) - not
// member-specific, so they sit outside MemberFacingClient. Mock mode returns
// the existing static catalogs unchanged; http mode fetches RCX's real
// reference collections through the backend proxy.
// ---------------------------------------------------------------------------

/** A page refresh asks for the collection again even inside the short dedupe window. */
const bust = (fresh: boolean) => (fresh ? `&_r=${Date.now()}` : '');

export async function listShopProducts(fresh = false): Promise<ShopProduct[]> {
  if (MODE !== 'http') return SHOP_CATALOG;
  return mapCrudProducts(await cachedGet(`${BASE_URL}/api/utils/products?query=${encodeURIComponent('{}')}${bust(fresh)}`));
}

/**
 * RCX's real `rewardpolicies` collection is the member's single rewards
 * list now - catalog rewards, included/exclusive benefits and coupons alike,
 * each with its own presentment (category, featured, sort, tier eligibility)
 * and fulfilment config. See http/liveRewards.ts for the mapping and the
 * eligibility check the Rewards page applies per member.
 *
 * Mock mode has no equivalent (the mock's benefits aren't image-backed) -
 * it returns an empty list rather than fabricating photos.
 */
export async function listRewards(fresh = false): Promise<RewardItem[]> {
  if (MODE !== 'http') return [];
  // The backend route always appends ?query=... verbatim - an empty object
  // is required or it forwards the literal text "undefined" to RCX.
  // Products ride along for the offer scope labels: a policy's product
  // filter names SKUs, the checkout copy needs their names and category.
  const [raw, products] = await Promise.all([
    cachedGet<CrudRewardPolicy[]>(`${BASE_URL}/api/utils/rewardpolicies?query=${encodeURIComponent('{}')}${bust(fresh)}`),
    cachedGet<{ sku?: string; name?: string; category?: string }[]>(`${BASE_URL}/api/utils/products?query=${encodeURIComponent('{}')}${bust(fresh)}`),
  ]);
  const bySku = new Map(products.filter((p) => p.sku && p.name).map((p) => [p.sku!, { name: p.name!, category: p.category }]));
  return mapRewardItems(raw, bySku);
}

export interface LocationOption {
  city: string;
  region: string;
}

export async function listLocations(): Promise<LocationOption[]> {
  if (MODE !== 'http') {
    return Object.entries(CITIES_BY_REGION).flatMap(([region, cities]) =>
      cities.map((city) => ({ city, region })),
    );
  }
  const raw = await cachedGet<{ city?: string; status?: string; ext?: { region?: string } }[]>(`${BASE_URL}/api/utils/locations`);
  return raw
    .filter((l): l is { city: string; status?: string; ext?: { region?: string } } => !!l.city && l.status === 'Active')
    .map((l) => ({ city: l.city, region: l.ext?.region ?? 'Other' }));
}

/** A member as the account switcher lists them: loyalty ID, name and current tier. */
export interface RosterMember {
  loyaltyId: string;
  firstName: string;
  lastName: string;
  tier: Tier | null;
}

const TIER_NAMES: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];

/**
 * The account switcher's roster, from the program itself: the first
 * `limit` members by loyalty ID, or those whose loyalty ID starts with
 * `q`. One request to the portal backend, which reads the loyaltyids and
 * members collections on its side. Nothing about the roster is hard-coded.
 */
export async function fetchRoster(q = '', limit = 10, loyaltyId?: string): Promise<RosterMember[]> {
  if (MODE !== 'http') return [];
  const params = new URLSearchParams({ limit: String(limit) });
  if (q.trim()) params.set('q', q.trim());
  // The member on screen scopes the list to their program (the backend
  // reads the program off their own record, never an env default).
  const init: RequestInit | undefined = loyaltyId ? { headers: { loyaltyid: loyaltyId } } : undefined;
  // Kept for the tab's lifetime: the list changes when a member is added in
  // Nexus, and a page reload (which empties this cache) is how the operator
  // picks that up. Warmed right after the dashboard paints (see App).
  const raw = await cachedGet<{ loyaltyId: string; firstName: string; lastName: string; tier: string | null }[]>(
    `${BASE_URL}/api/member/roster?${params}`, init, 60 * 60_000,
  );
  return (Array.isArray(raw) ? raw : []).map((m) => ({
    loyaltyId: m.loyaltyId,
    firstName: m.firstName,
    lastName: m.lastName,
    tier: TIER_NAMES.find((t) => t.toLowerCase() === String(m.tier ?? '').toLowerCase()) ?? null,
  }));
}


export * from './types';
