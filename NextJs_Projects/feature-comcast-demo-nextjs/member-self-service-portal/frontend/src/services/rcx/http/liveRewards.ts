import type { EarnedReward, Interest, Member, Presentment, Tier, OfferScope } from '../types';
import { TIER_ORDER } from '@/lib/utils';

/**
 * RCX's `rewardpolicies` collection is the single member-facing list now:
 * catalog rewards, included/exclusive benefits and the odd coupon all live
 * there, each carrying its own presentment config (category, featured, sort
 * order, claimability, tier eligibility) and fulfilment config (partner,
 * delivery method, redemption type, post-issue validity). This maps a policy
 * onto one flat RewardItem and answers "can this member see it today?" - the
 * Presentment step of the catalog-centred model, evaluated client-side until
 * the tenant's personalisation rule exists to do it server-side.
 */

export type RewardKind = 'included' | 'exclusive' | 'reward' | 'coupon';
export type RewardRedemption = 'voucher' | 'auto' | null;
export type RewardDelivery = 'event' | 'batch' | null;

export interface RewardItem {
  /** policy _id - stable key, never shown */
  id: string;
  /** member-facing UPC/code, or null when the tenant has none ("NA") */
  code: string | null;
  name: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string;
  partner: string | null;
  category: string;
  featured: boolean;
  sortOrder: number;
  /** false = only ever issued by a promotion/challenge, never claimed from the list */
  claimable: boolean;
  kind: RewardKind;
  /** the policy's own subtype from ext._meta.subType (e.g. "Coupon"), the word the tab is named after */
  subType: string | null;
  /** tier level names that can see it; empty = every tier */
  tiers: string[];
  /** lowest app-styled tier that unlocks it, for "Unlocks at Platinum" */
  minTier: Tier | null;
  redemption: RewardRedemption;
  delivery: RewardDelivery;
  /** how long the member has to use it once issued */
  validDays: number | null;
  /** the offer's own end date, when it isn't open-ended */
  expiresOn: string | null;
  /**
   * The checkout rule, straight from the policy's pricing config - only
   * when the policy carries a value (price > 0). Today that is the coupon;
   * wallet rewards get one as soon as the program prices them.
   */
  offer: CouponOffer | null;
}

export interface CouponOffer {
  /** "Package Amount Off" = dollars, "Package Percent Off" = percent */
  kind: 'amount' | 'percent';
  value: number;
  /** order minimum, in dollars, before the offer applies */
  minPurchase: number;
  /** cap for percent offers, when set */
  maxDiscount: number | null;
  validFrom: string | null;
  validTo: string | null;
  /** which lines count toward the minimum and get the discount */
  scope: OfferScope;
}

export interface CrudRewardPolicy {
  _id?: string;
  name: string;
  desc: string;
  upc: string;
  url?: string;
  expiryUnit?: string;
  expiryValue?: number;
  expirationDate?: string;
  tierPolicyLevels?: { level: string }[];
  effectiveDate?: string;
  intendedUse?: string;
  /** coupon pricing: "Package Amount Off" with `price` = dollars off */
  pricingType?: string;
  price?: number;
  minPurchaseAmount?: number;
  maxDiscountValue?: number | null;
  /** the product filter the discount applies to - a mongo query over products, `{sku: {$in: [...]}}` when set through a named list */
  primaryProducts?: { isDisabled?: boolean; query?: string };
  ext?: {
    /** the catalog code (RWD_..., CPN_...), the claim key since v180; replaces UPC */
    code?: string;
    category?: string;
    featured?: boolean;
    sortOrder?: number;
    claimable?: boolean;
    benefitTier?: string;
    _meta?: {
      imageUrl?: string;
      imageAlt?: string;
      partner?: string;
      subType?: string;
      /** the catalog code (RWD_...), the claim key once UPC is retired */
      code?: string;
      /** the reward's personalization tab (v150+): pinned = always first for eligible members */
      pz?: { category?: string | null; subCategory?: string | null; pinned?: boolean | null; partnerCode?: string | null; limitGroup?: string | null };
      minTier?: string;
      kind?: string;
      redemptionType?: string;
      ffmntType?: string;
      ffmntPartner?: string;
      ffmntDeliveryMethod?: string;
      ffmntExpiryUnit?: string;
      ffmntExpiryValue?: number;
    };
  };
}

// RCX's convention for "never ends".
const NO_END_YEAR = 3000;

const knownTier = (name?: string): Tier | null =>
  TIER_ORDER.find((t) => t.toLowerCase() === (name ?? '').toLowerCase()) ?? null;

function lowestTier(names: string[]): Tier | null {
  const ranked = names
    .map(knownTier)
    .filter((t): t is Tier => t !== null)
    .sort((a, b) => TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b));
  return ranked[0] ?? null;
}

/** What the scope label needs to know about a product. */
export interface ScopeProduct {
  name: string;
  category?: string;
}

/**
 * The SKUs a policy's primary product filter names. The filter is stored as
 * a mongo query string; the named-list form is `{"sku":{"$in":[...]}}` and a
 * single product is `{"sku":"..."}`. Anything else (or a disabled filter)
 * means the offer applies to the whole order.
 */
function scopeSkus(policy: CrudRewardPolicy): string[] | null {
  const pp = policy.primaryProducts;
  if (!pp || pp.isDisabled || !pp.query) return null;
  try {
    const q = JSON.parse(pp.query) as { sku?: string | { $in?: string[] } };
    if (typeof q.sku === 'string') return [q.sku];
    if (Array.isArray(q.sku?.$in)) return q.sku.$in.filter((x): x is string => typeof x === 'string');
  } catch { /* not a product query we can read */ }
  return null;
}

/** "Mobile Accessory purchases" / "A, B or C" - the scope in words, from the products it names. */
function scopeLabel(skus: string[] | null, products: Map<string, ScopeProduct>): string {
  if (!skus) return 'your order';
  const found = skus.map((sku) => products.get(sku)).filter((p): p is ScopeProduct => !!p);
  const categories = new Set(found.map((p) => p.category).filter(Boolean));
  if (found.length > 0 && categories.size === 1) return `${[...categories][0]} purchases`;
  if (found.length > 0 && found.length <= 3) {
    const names = found.map((p) => p.name);
    return names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} or ${names[names.length - 1]}`;
  }
  return `${skus.length} eligible products`;
}

export function mapRewardItems(raw: CrudRewardPolicy[], products: Map<string, ScopeProduct> = new Map()): RewardItem[] {
  return raw
    .filter((r) => r.name && r.name !== 'Missing Product')
    .map((r) => {
      const ext = r.ext ?? {};
      const meta = ext._meta ?? {};
      const isCoupon = meta.subType === 'Coupon';
      const tiers = (r.tierPolicyLevels ?? []).map((t) => t.level);
      const kind: RewardKind = isCoupon
        ? 'coupon'
        : meta.kind === 'included' ? 'included'
        : meta.kind === 'exclusive' ? 'exclusive'
        : 'reward';
      const redemption: RewardRedemption =
        meta.redemptionType === 'issue-voucher' ? 'voucher'
        : meta.redemptionType === 'auto-redeem' ? 'auto'
        : null;
      const dm = (meta.ffmntDeliveryMethod ?? '').toLowerCase();
      const delivery: RewardDelivery = dm.startsWith('event') ? 'event' : dm.startsWith('batch') ? 'batch' : null;
      const validDays =
        r.expiryUnit === 'Days' && (r.expiryValue ?? 0) > 0 ? r.expiryValue!
        : meta.ffmntExpiryUnit === 'Days' && (meta.ffmntExpiryValue ?? 0) > 0 ? meta.ffmntExpiryValue!
        : null;
      const endYear = r.expirationDate ? new Date(r.expirationDate).getUTCFullYear() : NO_END_YEAR;
      const expiresOn = endYear >= NO_END_YEAR ? null : r.expirationDate!;
      // The checkout rule lives on the policy itself: pricing type and
      // value, order minimum, validity, and the product filter that says
      // which lines it applies to.
      const value = typeof r.price === 'number' ? r.price : 0;
      const skus = scopeSkus(r);
      const offer: CouponOffer | null = value > 0
        ? {
            kind: /percent/i.test(r.pricingType ?? '') ? 'percent' : 'amount',
            value,
            minPurchase: typeof r.minPurchaseAmount === 'number' ? r.minPurchaseAmount : 0,
            maxDiscount: typeof r.maxDiscountValue === 'number' && r.maxDiscountValue > 0 ? r.maxDiscountValue : null,
            validFrom: r.effectiveDate ?? null,
            validTo: expiresOn,
            scope: { skus, label: scopeLabel(skus, products) },
          }
        : null;
      return {
        id: r._id ?? r.upc,
        // The catalog code. Since v180 (2026-09-08) it is ext.code, which is
        // what the Benefit Claim rules match on; UPC is retired. A coupon's
        // code is the one the member types at checkout, which the program
        // still keeps in UPC (XFMOBILE25), so coupons read UPC first.
        code: isCoupon
          ? (r.upc && r.upc !== 'NA' ? r.upc : ext.code ?? null)
          : (ext.code ?? (r.upc && r.upc !== 'NA' ? r.upc : meta.code ?? null)),
        name: r.name,
        description: r.desc ?? '',
        imageUrl: meta.imageUrl ?? r.url ?? null,
        imageAlt: meta.imageAlt ?? r.name,
        partner: meta.partner || meta.ffmntPartner || null,
        category: ext.category ?? (isCoupon ? (meta.subType ?? 'Coupon') + 's' : 'Rewards'),
        featured: ext.featured === true || meta.pz?.pinned === true,
        sortOrder: typeof ext.sortOrder === 'number' ? ext.sortOrder : 999,
        claimable: ext.claimable !== false,
        kind,
        subType: meta.subType ?? null,
        tiers,
        minTier: lowestTier(tiers) ?? knownTier(meta.minTier) ?? knownTier(ext.benefitTier),
        redemption,
        delivery,
        validDays,
        expiresOn,
        offer,
      };
    });
}

/** Presentment: can this member see and claim the item today? */
export function isEligible(item: RewardItem, tier: Tier, now = new Date()): boolean {
  if (!item.claimable) return false;
  // A policy past its own end date is retired (the program ends a reward by
  // dating it, e.g. Peacock Premium On Us on 2026-09-04), not held back.
  if (item.expiresOn && new Date(item.expiresOn) < now) return false;
  if (item.tiers.length === 0) return true;
  return item.tiers.some((n) => n.toLowerCase() === tier.toLowerCase());
}

/** The tenant's own display order, then name - the baseline every list uses. */
export const bySortOrder = (a: RewardItem, b: RewardItem) =>
  a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

export interface Presented {
  /** claim now */
  eligible: RewardItem[];
  /** already in the wallet, unused - show, don't re-claim */
  held: (RewardItem & { heldCode: string | null; heldExpiresOn: string | null })[];
  /** a higher tier unlocks it */
  locked: RewardItem[];
}

/**
 * Split the catalog for one member. With the program's ranked answer (live
 * mode) the eligible list is exactly what the ranker returned, in its order:
 * the server already applied tier, segments, market, schedule and inventory.
 * Two things the ranker does not do are done here: promotion-only rewards it
 * still lists (Movie On Us, the welcome credit) are dropped, and coupons it
 * does not rank (intendedUse Offer) fall back to the tier check. Claimable
 * items the ranker left out because of tier go to "unlock more"; anything
 * else it left out is simply not shown, like the hub. Without a ranked
 * answer the whole thing is the tier check.
 */
export function presentFor(items: RewardItem[], tier: Tier, presentment?: Presentment, wallet: EarnedReward[] = []): Presented {
  const eligible: RewardItem[] = [];
  const held: Presented['held'] = [];
  const locked: RewardItem[] = [];
  // The program's own claim rule (Benefit Claim - Evaluate): a policy the
  // member already holds an unused, unexpired instance of is "held", not
  // eligible, and a second claim is refused with "You already have ...".
  // Applying the same test here keeps those off Available to you, so the
  // member never runs into that refusal. Nothing about which rewards are
  // single-claim is assumed: it is purely what the wallet holds right now.
  const now = new Date();
  const heldBy = new Map<string, EarnedReward>();
  for (const r of wallet) {
    if (r.usesLeft <= 0 || (r.expiresOn && new Date(r.expiresOn) < now)) continue;
    for (const key of [r.policyId, r.upc]) if (key && !heldBy.has(key)) heldBy.set(key, r);
  }
  const heldInstance = (i: RewardItem) => heldBy.get(i.id) ?? (i.code ? heldBy.get(i.code) : undefined);
  const hold = (i: RewardItem, r: EarnedReward) => held.push({ ...i, heldCode: r.code ?? null, heldExpiresOn: r.expiresOn ?? null });
  if (presentment) {
    const rankOf = (i: RewardItem) => presentment.byId[i.id]?.rank ?? Number.POSITIVE_INFINITY;
    for (const i of items) {
      const have = heldInstance(i);
      if (have) { hold(i, have); continue; }
      const ranked = presentment.byId[i.id];
      if (ranked) {
        // trust the ranker on tier/segment/market; only drop what it should not have listed
        if (i.claimable && !(i.expiresOn && new Date(i.expiresOn) < new Date())) eligible.push(i);
      } else if (i.kind === 'coupon') {
        if (isEligible(i, tier)) eligible.push(i);
      } else if (i.claimable && i.minTier && !isEligible(i, tier)) {
        locked.push(i);
      }
    }
    eligible.sort((a, b) => rankOf(a) - rankOf(b) || bySortOrder(a, b));
    return { eligible, held, locked: locked.sort(bySortOrder) };
  }
  for (const i of items) {
    const have = heldInstance(i);
    if (have) hold(i, have);
    else if (isEligible(i, tier)) eligible.push(i);
    else if (i.claimable && i.minTier) locked.push(i);
  }
  return { eligible: eligible.sort(bySortOrder), held, locked: locked.sort(bySortOrder) };
}

// How an interest shows up in a reward: strong when the copy/partner names
// it, weak when only the category fits.
const INTEREST_WORDS: Record<Interest, RegExp> = {
  movies:    /movie|film|cinema|fandango|peacock|premium channel/i,
  streaming: /stream|peacock|on demand|premium channel/i,
  gaming:    /gam(e|ing)|xbox|playstation|nintendo/i,
  sports:    /sport|game[- ]day|ticket|stadium|nfl|nba|mlb|nhl|soccer/i,
  music:     /music|concert|audio|spotify/i,
};
const INTEREST_CATEGORY: Record<Interest, string[]> = {
  movies: ['Entertainment', 'Movies'],
  streaming: ['Entertainment', 'Streaming'],
  gaming: ['Entertainment', 'Gaming'],
  sports: ['Sports'],
  music: ['Entertainment'],
};

/** 2 = the reward names the interest, 1 = same category only, 0 = no fit. */
export function interestFit(item: RewardItem, interest: Interest): number {
  const text = `${item.name} ${item.description} ${item.partner ?? ''}`;
  if (INTEREST_WORDS[interest].test(text)) return 2;
  if (INTEREST_CATEGORY[interest].includes(item.category)) return 1;
  return 0;
}

/**
 * Rank eligible items for one member. With the program's ranked answer the
 * order is the ranker's (pinned first, then the profile's weighted signals)
 * and nothing is re-sorted here. Without one: featured first, then how well
 * each item fits the member's declared interests (full weight) and inferred
 * affinity (half weight, only when not already declared), then tenant order.
 */
export function rankForMember(
  items: RewardItem[],
  member: Pick<Member, 'tier' | 'interests' | 'affinity'>,
  presentment?: Presentment,
  wallet: EarnedReward[] = [],
): RewardItem[] {
  if (presentment) return presentFor(items, member.tier, presentment, wallet).eligible;
  const declared = member.interests ?? [];
  const inferred = member.affinity && !declared.includes(member.affinity) ? member.affinity : null;
  const score = (i: RewardItem) =>
    (i.featured ? 4 : 0)
    + declared.reduce((s, d) => s + interestFit(i, d), 0)
    + (inferred ? interestFit(i, inferred) / 2 : 0);
  return presentFor(items, member.tier, undefined, wallet).eligible
    .map((i) => ({ i, s: score(i) }))
    .sort((a, b) => b.s - a.s || bySortOrder(a.i, b.i))
    .map(({ i }) => i);
}

/** Plain-language fulfilment line for a card or the claim sheet. */
export function fulfilmentLine(item: RewardItem): string {
  if (item.kind === 'coupon') return 'Use the code at checkout';
  if (item.redemption === 'voucher') {
    return item.partner ? `Voucher code from ${item.partner}` : 'Voucher code, sent to you';
  }
  if (item.redemption === 'auto') {
    return item.partner ? `Activated by ${item.partner} on your account` : 'Applied to your account automatically';
  }
  return item.partner ? `Fulfilled by ${item.partner}` : 'Added to your account';
}

/** One checkout line as the offer rule sees it: what it is and what it costs after membership pricing. */
export interface OfferLine {
  sku: string;
  name: string;
  category: string;
  amount: number;
}

/** Whether a line is inside an offer's product scope - the policy's own product filter. */
export function lineInScope(l: { sku: string }, scope: OfferScope): boolean {
  return scope.skus === null || scope.skus.includes(l.sku);
}

/** "$25 off $50+ of Xfinity Mobile accessories" - the rule in one line, for the checkout list. */
export function offerSummary(o: CouponOffer): string {
  const off = o.kind === 'amount' ? `$${o.value.toFixed(o.value % 1 ? 2 : 0)} off` : `${o.value}% off`;
  const min = o.minPurchase > 0 ? ` $${o.minPurchase.toFixed(o.minPurchase % 1 ? 2 : 0)}+ of` : '';
  const cap = o.kind === 'percent' && o.maxDiscount ? ` (up to $${o.maxDiscount})` : '';
  return `${off}${min} ${o.scope.label}${cap}`;
}

/**
 * Apply an offer to a cart. Returns the dollars off, or the reason it
 * doesn't apply in words the member can act on. The program records the
 * code on the purchase but has no rule enforcing it, so this is the rule.
 */
export function evaluateOffer(
  item: RewardItem,
  lines: OfferLine[],
  now = new Date(),
): { ok: true; amount: number } | { ok: false; reason: string } {
  const o = item.offer;
  if (!o) return { ok: false, reason: 'No checkout value is configured for this reward yet.' };
  if (o.validFrom && now < new Date(o.validFrom)) return { ok: false, reason: 'Not active yet.' };
  if (o.validTo && now > new Date(o.validTo)) return { ok: false, reason: 'Expired.' };
  const eligible = lines.filter((l) => lineInScope(l, o.scope));
  const eligibleSubtotal = Math.round(eligible.reduce((n, l) => n + l.amount, 0) * 100) / 100;
  const what = o.scope.label;
  if (eligible.length === 0) return { ok: false, reason: `Works on ${what} - none in your cart.` };
  if (eligibleSubtotal < o.minPurchase) {
    return { ok: false, reason: `Needs $${o.minPurchase.toFixed(2)} of ${what} - you have $${eligibleSubtotal.toFixed(2)}.` };
  }
  const raw = o.kind === 'amount' ? o.value : (eligibleSubtotal * o.value) / 100;
  const capped = o.maxDiscount != null ? Math.min(raw, o.maxDiscount) : raw;
  return { ok: true, amount: Math.round(Math.min(capped, eligibleSubtotal) * 100) / 100 };
}
