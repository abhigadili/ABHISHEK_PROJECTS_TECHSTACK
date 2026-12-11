import type { MemberFacingClient } from '../memberClient';
import { lineInScope } from './liveRewards';
import { cachedGet } from './refCache';
import type { Challenge, ChallengeStep, Claim, EarnedReward, Interest, LedgerEntry, Member, MemberView, OrderCoupon, OrderLine, Presentment, ProductCode, RankedBenefit, StepAction, Tier } from '../types';

/**
 * Live RCX adapter - crud-first phase.
 *
 * Talks to our own Express backend (backend/app.js in
 * rcx-member-self-service-portal), which holds the real RCX crud session
 * and proxies /api/member/*, /api/utils/* etc. It does NOT talk to RCX
 * directly - the browser never sees RCX credentials.
 *
 * Scope right now: real member identity, tier, points balance, and streaks
 * (rendered as "Challenges" - see mapStreak below) via GET /api/member/info,
 * /api/member/streaks and /api/utils/streakpolicies. Completing a challenge
 * step (advanceChallenge) is also live - it POSTs a real activity event to
 * /api/utils/activity, which the same rules engine that scores real member
 * behaviour evaluates. Benefits, claims, and notifications are still RC
 * (rules-engine) driven in other ways and are a later phase - this client
 * returns empty arrays for those rather than inventing content, and the
 * remaining mutating methods (claim/redeem/setInterests/ingest) throw rather
 * than silently no-op, so a call to them fails loudly instead of pretending
 * to succeed.
 *
 * Activate with:  NEXT_PUBLIC_RCX_MODE=http  NEXT_PUBLIC_RCX_BASE_URL=http://localhost:3001
 */

const TIER_NAMES: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];

interface CrudPurse {
  name: string;
  availBalance: number;
}
interface CrudTier {
  level?: { displayName?: string; name?: string; number?: number };
  policyId?: string;
}
interface CrudMemberInfo {
  firstName: string;
  lastName: string;
  loyaltyId: string;
  memberSince: string;
  email: string;
  memberId: string;
  tiers: CrudTier[];
  purses: CrudPurse[];
  daysSinceLastTransaction?: number;
  ext?: {
    householdId?: string;
    lastRedemptionDate?: string;
    productCount?: number;
  };
}

function mapTier(raw: CrudTier[]): Tier {
  const name = raw[0]?.level?.displayName ?? raw[0]?.level?.name;
  const match = TIER_NAMES.find((t) => t.toLowerCase() === name?.toLowerCase());
  return match ?? 'Silver';
}

function purseBalance(purses: CrudPurse[], name: string): number {
  return purses.find((p) => p.name === name)?.availBalance ?? 0;
}

function tenureYearsSince(iso: string): number {
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, ms / (365.25 * 86400000));
}

// ---------- Streaks -> Challenge ----------
// RCX has no "challenge" concept of its own - streak policies (a named goal
// sequence, e.g. "visit the hub, redeem a benefit, activate Peacock") are
// the real-data equivalent of the mock's Challenge, and line up with it
// closely: goal names match the mock's StepAction values almost 1:1.

interface CrudStreakGoal {
  name: string;
  status: 'Not Started' | 'Active' | 'Complete';
  value: number;
}
interface CrudStreakInstance {
  _id: string;
  policyId: string;
  startedAt: string;
  goals: CrudStreakGoal[];
}
interface CrudStreakPolicyGoal {
  _id: string;
  name: string;
  description?: string;
  target: number;
  /** the accrual rule that completes this goal - what it listens for decides where the step is done */
  accRule?: string;
  ext?: { _meta?: { displayName?: string } };
}
interface CrudStreakPolicy {
  _id: string;
  name: string;
  description: string;
  timeLimitValue?: number;
  goalPolicies: CrudStreakPolicyGoal[];
  ext?: { _meta?: { displayName?: string; bonusAward?: { reward?: { reward?: string } } } };
}

// Maps a streak policy's goal name to the mock's step-action vocabulary, so
// the existing ChallengeAction modal copy ("Activate Peacock Premium", ...)
// applies unchanged. Unrecognised goal names fall back to 'visit_hub' - a
// safe, non-mutating default action.
const GOAL_ACTION: Record<string, StepAction> = {
  GOAL_HUB_VISIT: 'visit_hub',
  GOAL_WEEKLY_HUB: 'visit_hub',
  GOAL_REDEEM: 'redeem_benefit',
  GOAL_PEACOCK: 'activate_peacock',
};

// Peacock Premium's catalog SKU - activating Peacock is an ADD_PRODUCT of it.
const PEACOCK_SKU = 'PROD_PEACOCK_PREM';

// Brand mark shown on a step's node (see MARKS in components/brands.tsx).
// Only where the goal is unambiguously about one partner - the hub-visit and
// "redeem any benefit" steps get a neutral action icon instead.
const GOAL_BRAND: Record<string, string> = {
  GOAL_PEACOCK: 'PEACOCK',
};

// ---------------- Goal context, read off the goal's own rule ----------------
// A streak goal's accRule is a rules-engine document whose conditions say
// which activity type it listens for (and, for product-scoped goals, which
// SKUs). That is what decides where a step is done in the portal, so the
// card never has to guess from the goal's name:
//   BENEFIT_CLAIM / BENEFIT_REDEEM -> Rewards, Available to you
//   HUB_VISIT      -> Rewards (the hub itself)
//   ADD_PRODUCT    -> Rewards when the SKU is one an included benefit
//                     activates from there (Peacock), the Shop otherwise
//   Purchase       -> the Shop
// Read via GET /api/utils/rules (read-only proxy over crud `rules`).
interface CrudRule {
  _id: string;
  name?: string;
  conditions?: { logicJSON?: string }[];
}
interface GoalListen {
  activityType: string | null;
  skus: string[];
}

function parseGoalRule(rule: CrudRule | undefined): GoalListen {
  const out: GoalListen = { activityType: null, skus: [] };
  if (!rule) return out;
  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const n = node as { function?: string; params?: { expr?: string }[]; group?: unknown; rules?: unknown[] };
    if (n.function === 'eq' && Array.isArray(n.params) && n.params.length >= 2) {
      const lhs = n.params[0]?.expr ?? '';
      const rhs = n.params[1]?.expr ?? '';
      if (/activity\.type/.test(lhs) && !out.activityType) {
        const m = /^\s*'([^']+)'\s*$/.exec(rhs);
        if (m) out.activityType = m[1];
      }
    }
    for (const p of n.params ?? []) {
      for (const sku of (p.expr ?? '').match(/PROD_[A-Z0-9_]+/g) ?? []) if (!out.skus.includes(sku)) out.skus.push(sku);
    }
    if (n.group) visit(n.group);
    if (Array.isArray(n.rules)) n.rules.forEach(visit);
  };
  for (const c of rule.conditions ?? []) {
    try { visit(JSON.parse(c.logicJSON ?? '')); } catch { /* not a logic tree we can read */ }
  }
  return out;
}

// SKUs the Rewards page itself switches on (included benefits claimed
// there rather than bought in the Shop).
const REWARDS_ACTIVATED_SKUS = new Set([PEACOCK_SKU]);

function stepContext(listen: GoalListen | undefined, goalName: string): Pick<ChallengeStep, 'action' | 'cta' | 'goTo'> {
  const fallback = GOAL_ACTION[goalName] ?? 'visit_hub';
  switch (listen?.activityType) {
    case 'HUB_VISIT':
      return { action: 'visit_hub', cta: 'Visit Rewards', goTo: { page: 'rewards', tab: 'available' } };
    case 'BENEFIT_CLAIM':
    case 'BENEFIT_REDEEM':
      return { action: 'redeem_benefit', cta: 'Go to Rewards', goTo: { page: 'rewards', tab: 'available' } };
    case 'ADD_PRODUCT': {
      const onRewards = listen!.skus.length > 0 && listen!.skus.every((s) => REWARDS_ACTIVATED_SKUS.has(s));
      return onRewards
        ? { action: 'activate_peacock', cta: 'Activate on Rewards', goTo: { page: 'rewards', tab: 'available' } }
        : { action: 'add_line', cta: 'Add it in the Shop', goTo: { page: 'shop' } };
    }
    case 'Purchase':
      return { action: 'add_line', cta: 'Shop now', goTo: { page: 'shop' } };
    default:
      return { action: fallback };
  }
}

// The real-world RCX activity each goal's accrual rule is listening for
// (found by reading the streak policies' goalPolicies[].accRule documents).
// Completing a step submits exactly this activity via POST /api/utils/activity
// - the same rules engine that evaluates real member behaviour evaluates
// this, so a goal already Complete, or blocked by its cool-off window, is
// rejected by RCX itself rather than by anything client-side.
//
// Since 2026-09-03 every ADD_PRODUCT / BENEFIT_REDEEM (and ENROLL, CLAIM,
// REMOVE, ANNIVERSARY) must carry a `reasonCode` from its activity
// template's list or the "<Activity> - Reject Missing Reason Code" gate
// refuses it with error 8013. The goal rules read the product off
// `lineItems[0].itemSKU`, the same shape billing uses; HUB_VISIT needs
// neither. PEACOCK_ACTIVATE was retired the same day - activating Peacock is
// now an ADD_PRODUCT of the Peacock Premium SKU, like any other service.
interface ActivityPayload {
  type: string;
  reasonCode?: string;
  lineItems?: { itemSKU: string; quantity: number }[];
}

const GOAL_ACTIVITY: Record<string, ActivityPayload> = {
  GOAL_HUB_VISIT: { type: 'HUB_VISIT' },
  GOAL_WEEKLY_HUB: { type: 'HUB_VISIT' },
  // The rule accepts any of PROD_MOVIE_RENTAL / PROD_GAMEPASS_1MO /
  // PROD_STREAM_UPGRADE - the UI's generic "redeem any entertainment
  // benefit" step just needs one qualifying SKU. Redeemed by the member in
  // the app, so MEMBER_REDEEMED (vs. PARTNER_FULFILLED / CARE_REDEEMED).
  GOAL_REDEEM: {
    type: 'BENEFIT_REDEEM',
    reasonCode: 'MEMBER_REDEEMED',
    lineItems: [{ itemSKU: 'PROD_MOVIE_RENTAL', quantity: 1 }],
  },
  // A member switching Peacock on for the first time is a new service.
  GOAL_PEACOCK: {
    type: 'ADD_PRODUCT',
    reasonCode: 'NEW_SERVICE',
    lineItems: [{ itemSKU: PEACOCK_SKU, quantity: 1 }],
  },
};

// Purple first: it's the brand accent (nav underline, Earned chips, accent
// buttons) and keeps the challenge distinct from the Gold tier's amber and
// the red/orange of alerts. Later challenges cycle through the rest.
const CHALLENGE_ACCENTS: Challenge['accent'][] = ['purple', 'blue', 'green', 'yellow', 'orange'];

function addDaysIso(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * 86400000).toISOString();
}

function mapStreak(instance: CrudStreakInstance, policy: CrudStreakPolicy, index: number, listens: Map<string, GoalListen> = new Map()): Challenge {
  const meta = policy.ext?._meta;
  const rewardLabel = meta?.bonusAward?.reward?.reward ?? meta?.displayName ?? policy.name;
  const goalByName = new Map(instance.goals.map((g) => [g.name, g]));

  const steps: ChallengeStep[] = policy.goalPolicies.map((gp) => {
    const g = goalByName.get(gp.name);
    // A goal is only "measurable" (progress bar) when it repeats - a
    // single-pass goal (target 1) just shows its hint text, like the mock.
    const measurable = gp.target > 1;
    return {
      // Encodes the streak instance + goal name so advanceChallenge can
      // resolve the right GOAL_ACTIVITY without any extra lookup/state.
      id: `${instance._id}:${gp.name}`,
      label: gp.ext?._meta?.displayName ?? gp.name,
      hint: gp.description ?? gp.ext?._meta?.displayName ?? gp.name,
      complete: g?.status === 'Complete',
      ...stepContext(gp.accRule ? listens.get(gp.accRule) : undefined, gp.name),
      brand: GOAL_BRAND[gp.name],
      progress: measurable ? g?.value ?? 0 : undefined,
      target: measurable ? gp.target : undefined,
    };
  });

  const windowDays = policy.timeLimitValue ?? 30;

  return {
    id: instance._id,
    name: meta?.displayName ?? policy.name,
    description: policy.description,
    rewardBenefitId: policy._id,
    rewardLabel,
    rewardValue: '',
    accent: CHALLENGE_ACCENTS[index % CHALLENGE_ACCENTS.length],
    windowDays,
    startedAt: instance.startedAt,
    endsAt: addDaysIso(instance.startedAt, windowDays),
    levels: policy.goalPolicies.map((gp, i) => ({
      level: i + 1,
      label: gp.ext?._meta?.displayName ?? gp.name,
      atSteps: i + 1,
      reward: i === policy.goalPolicies.length - 1 ? rewardLabel : 'In progress',
    })),
    steps,
  };
}

function mapMember(info: CrudMemberInfo): Member {
  const tier = mapTier(info.tiers);
  return {
    id: info.loyaltyId,
    firstName: info.firstName,
    lastName: info.lastName,
    email: info.email,
    tier,
    hiddenTier: null,
    // Not tracked by crud's member profile - narrative-only concepts in the
    // mock. Neutral defaults until/unless RC-side data covers these.
    region: 'Northeast',
    city: '',
    products: [],
    tenureYears: tenureYearsSince(info.memberSince),
    lastRedemptionAt: info.ext?.lastRedemptionDate ?? null,
    householdId: info.ext?.householdId ?? null,
    market: null,
    engagementScore: 0,
    affinity: 'movies',
    interests: [],
    signals: [],
    enrolledAt: info.memberSince,
    pointsBalance: purseBalance(info.purses, 'Points'),
    tierCreditsBalance: purseBalance(info.purses, 'Tier Credits'),
  };
}

// ---------------- Tier progress (real Tier Credits thresholds) ----------------
// The member's own tier record only says their current level - the
// thresholds for every level (Silver 0, Gold 24, Platinum 84, ...) live on
// the tier policy itself, fetched separately by policyId.

interface CrudTierPolicyLevel {
  name: string;
  number: number;
  threshold: number;
}
interface CrudTierPolicy {
  levels: CrudTierPolicyLevel[];
  ext?: {
    /** current Sales7 shape: a single level name, e.g. "Diamond Legacy" */
    hiddenLevel?: string | string[];
    hiddenLevels?: string[];
    /** earlier shape, kept so an older tenant config still hides correctly */
    msspHiddenLevels?: string[];
  };
}

/** Level names the policy marks as hidden, whichever key/shape the tenant used. */
function hiddenLevelNames(policy: CrudTierPolicy): Set<string> {
  const ext = policy.ext ?? {};
  // The key has been renamed on the tenant before (msspHiddenLevels ->
  // hiddenLevel); the TIER_STATUS panel is the real source now, this is
  // only the fallback when the panel is unavailable.
  const raw = [ext.hiddenLevel, ext.hiddenLevels, ext.msspHiddenLevels].flat();
  return new Set(raw.filter((n): n is string => typeof n === 'string' && n.length > 0).map((n) => n.toLowerCase()));
}

function computeTierProgress(policy: CrudTierPolicy, currentLevelNumber: number, credits: number): MemberView['tierProgress'] {
  const hidden = hiddenLevelNames(policy);
  const known = new Set(TIER_NAMES.map((t) => t.toLowerCase()));
  // Hidden levels never surface as a target, and neither does anything the
  // member UI has no tier styling for - an unstyled "next tier" (as happened
  // when the hidden-level key was renamed on the tenant) is worse than none.
  const levels = policy.levels
    .filter((l) => !hidden.has(l.name.toLowerCase()) && known.has(l.name.toLowerCase()))
    .sort((a, b) => a.number - b.number);
  const currentIndex = levels.findIndex((l) => l.number === currentLevelNumber);
  const current = (levels[currentIndex]?.name ?? 'Silver') as Tier;
  const nextLevel = levels[currentIndex + 1];

  if (!nextLevel) {
    return { current, next: null, pct: 1, label: 'Top tier reached, enjoy every perk' };
  }
  const pct = nextLevel.threshold > 0 ? Math.min(1, credits / nextLevel.threshold) : 1;
  const remaining = Math.max(0, nextLevel.threshold - credits);
  return {
    current,
    next: nextLevel.name as Tier,
    pct,
    label: remaining > 0
      ? `${remaining.toLocaleString()} more Tier Credit${remaining === 1 ? '' : 's'} to reach ${nextLevel.name}`
      : `Ready for ${nextLevel.name}`,
    target: nextLevel.threshold,
  };
}

// ---------------- Tier status (TIER_STATUS panel) ----------------
/** data.household on the TIER_STATUS panel (grouped keys since 2026-09-04). */
interface TierStatusHousehold {
  market?: string | null;
  tier?: string;
  tierCredits?: number;
  location?: string | null;
  resolvedLocation?: { number?: string; name?: string } | null;
  segments?: string[];
  services?: { hasInternet?: boolean; hasMobile?: boolean; hasTv?: boolean; hasHome?: boolean; hasPeacockPremium?: boolean; productCount?: number };
  tenureMonths?: number;
  assets?: { code?: string; type?: string; name?: string; status?: string; nextRenewalDate?: string }[];
}
interface TierStatusPanel {
  totalSpends?: number;
  currentTier?: string;
  nextTier?: string | null;
  nextMilestone?: number | null;
  creditsToNext?: number | null;
  hiddenLevels?: string[];
  ladder?: { name: string; threshold: number; color?: string }[];
}

const knownTierName = (name?: string | null): Tier | null =>
  TIER_NAMES.find((t) => t.toLowerCase() === (name ?? '').toLowerCase()) ?? null;

function tierProgressFromPanel(tp: TierStatusPanel, fallbackTier: Tier): MemberView['tierProgress'] {
  const current = knownTierName(tp.currentTier) ?? fallbackTier;
  const next = knownTierName(tp.nextTier);
  const credits = tp.totalSpends ?? 0;
  if (!next || tp.nextMilestone == null) {
    return { current, next: null, pct: 1, label: 'Top tier reached, enjoy every perk' };
  }
  const remaining = tp.creditsToNext ?? Math.max(0, tp.nextMilestone - credits);
  return {
    current,
    next,
    pct: tp.nextMilestone > 0 ? Math.min(1, credits / tp.nextMilestone) : 1,
    label: remaining > 0
      ? `${remaining.toLocaleString()} more Tier Credit${remaining === 1 ? '' : 's'} to reach ${next}`
      : `Ready for ${next}`,
    target: tp.nextMilestone,
  };
}

// ---------------- Services & billing (real Assets) ----------------
// RCX's `memberassets` collection is what Michael's Nexus changes
// introduced: real services (Internet/Mobile/TV/Peacock/Home Security) each
// carrying real billing dates (last payment, next renewal). No asset
// carries a dollar amount, so this drives "Your services" and a real
// (dates-only) billing summary, not a fabricated bill total.

interface CrudMemberAsset {
  type: string;
  name: string;
  description?: string;
  status: string;
  /** the catalog SKU the asset was created from */
  subType?: string;
  autoRenew?: boolean;
  isCancelled: boolean;
  nextRenewalDate?: string;
  ext?: { lastPaymentDate?: string };
}

// Asset types as the program records them. Peacock and Home were renamed to
// OTT / HOME on 2026-09-04 (asset codes <loyaltyID>-OTT, <loyaltyID>-HOME);
// the old names stay so an unmigrated record still maps.
const ASSET_TYPE_CODE: Record<string, ProductCode> = {
  INTERNET: 'INTERNET',
  MOBILE: 'MOBILE',
  TV: 'TV',
  OTT: 'PEACOCK',
  PEACOCK_PREMIUM: 'PEACOCK',
  HOME: 'SHIELD',
  HOME_SECURITY: 'SHIELD',
};

function activeAssets(assets: CrudMemberAsset[]): CrudMemberAsset[] {
  return assets.filter((a) => a.status === 'Active' && !a.isCancelled);
}

// The service lines the member holds, one entry per line however many
// plans sit on it (the program keeps one asset per plan since 2026-09-09).
function productsFromAssets(assets: CrudMemberAsset[]): ProductCode[] {
  return [...new Set(activeAssets(assets)
    .map((a) => ASSET_TYPE_CODE[a.type])
    .filter((c): c is ProductCode => !!c))];
}

// "Your services", one row per service line the member holds. The line's
// name comes from the program, not a label map: the Add Product rule
// writes each asset's description as "<category> / <subcategory>" of the
// product ("Entertainment Svc / TV"), and the subcategory is the line
// ("Internet", "Mobile", "TV", "Streaming", "Security"). Fallbacks, in
// order: the common prefix of the catalog's plan names on that line, then
// the asset type. Under the line, the asset's description as before; the
// plans themselves are not listed here (the Shop and billing show them).
function commonWordPrefix(names: string[]): string {
  if (names.length === 0) return '';
  const words = names.map((n) => n.trim().split(/\s+/));
  const out: string[] = [];
  for (let i = 0; i < words[0].length; i++) {
    const w = words[0][i];
    if (words.every((ws) => ws[i] === w)) out.push(w); else break;
  }
  return out.join(' ');
}

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function servicesFromAssets(assets: CrudMemberAsset[], lineNames: Map<string, string> = new Map()): NonNullable<Member['services']> {
  const byType = new Map<string, CrudMemberAsset[]>();
  for (const a of activeAssets(assets)) {
    if (!ASSET_TYPE_CODE[a.type]) continue;
    const seen = byType.get(a.type) ?? [];
    if (!seen.some((x) => (x.subType ?? x.name) === (a.subType ?? a.name))) seen.push(a);
    byType.set(a.type, seen);
  }
  return [...byType.entries()].map(([type, held]) => {
    const fromDescription = held
      .map((a) => (a.description ?? '').split('/').pop()?.trim() ?? '')
      .find(Boolean);
    const catalogPrefix = lineNames.get(type.toLowerCase()) ?? '';
    const line = fromDescription || (catalogPrefix.split(' ').length > 1 ? catalogPrefix : '') || titleCase(type);
    // The row's detail is the plan itself, from the asset's own name
    // ("Peacock Premium", "Xfinity Internet 800 Mbps"), every plan on the
    // line listed; the line's category text stays as the fallback.
    const plans = held.map((a) => a.name).filter(Boolean).join(' · ');
    return {
      code: ASSET_TYPE_CODE[type],
      name: line,
      detail: plans || held[0].description || null,
      sku: held[0].subType ?? null,
    };
  });
}

// The asset's own description (e.g. "Connectivity / Internet") straight
// from crud, per service line - kept for the mock-shaped fallback.
function serviceDetailsFromAssets(assets: CrudMemberAsset[]): Partial<Record<ProductCode, string>> {
  const details: Partial<Record<ProductCode, string>> = {};
  for (const a of activeAssets(assets)) {
    const code = ASSET_TYPE_CODE[a.type];
    if (code && a.description) details[code] = a.description;
  }
  return details;
}

// ---------------- Ranked slate (Get Benefits) ----------------
interface CrudRankedItem {
  policyId?: string;
  rank?: number;
  score?: number;
  category?: string | null;
  title?: string;
  cost?: number;
  expiresOn?: string;
  startsOn?: string;
  usesLeft?: number | null;
  inventoryLeft?: number | null;
  signals?: Record<string, { value: number; weight: number; term: number }>;
}
interface CrudRankedSlate {
  channel?: string;
  profiles?: string[];
  candidates?: number;
  items?: CrudRankedItem[];
}

// ---------------- Claim result ----------------
interface CrudClaim {
  _id?: string;
  id?: string;
  rewardId?: string;
  code?: string;
  voucherCode?: string;
  couponCode?: string;
  redemptionCode?: string;
  issuedOn?: string;
  claimedAt?: string;
  expiresOn?: string;
  expiresAt?: string;
  fulfilmentRef?: string | null;
}
// ---------------- loyaltyId -> crud _id memory ----------------
const MEMBER_ID_KEY = 'rcx.memberIds';
function rememberedMemberId(loyaltyId: string): string | null {
  try { return (JSON.parse(localStorage.getItem(MEMBER_ID_KEY) ?? '{}') as Record<string, string>)[loyaltyId] ?? null; } catch { return null; }
}
function rememberMemberId(loyaltyId: string, memberId: string): void {
  try {
    const all = JSON.parse(localStorage.getItem(MEMBER_ID_KEY) ?? '{}') as Record<string, string>;
    if (all[loyaltyId] !== memberId) { all[loyaltyId] = memberId; localStorage.setItem(MEMBER_ID_KEY, JSON.stringify(all)); }
  } catch { /* no storage: next load waits for /info as before */ }
}

// ---------------- Preferences (declared vs inferred) ----------------
// One entry per preference on the member's Preferences entity. Declared
// (zero-party) entries carry category "Preference"; model-derived ones carry
// category "Inferred" and/or inferred=true. Values are free-ish strings
// ("Yes"/"No", "Email"/"Push"/"SMS") so everything below is case-tolerant.
interface CrudPreference {
  name: string;
  value?: string | boolean | number | null;
  type?: string;
  inferred?: boolean;
  category?: string;
}

// Preference names have been through two schemes on the tenant: the
// spelled-out ones from enrolment ("Interest in Movies & TV", "Movie
// Affinity") and, since 2026-09-03, dotted keys ("interest.movies",
// "propensity.movies"). Both are accepted; the dotted form is canonical.
const INTEREST_PREF: Record<string, Interest> = {
  'interest.movies': 'movies',
  'interest.streaming': 'streaming',
  'interest.gaming': 'gaming',
  'interest.sports': 'sports',
  'interest.music': 'music',
  'interest in movies & tv': 'movies',
  'interest in movies': 'movies',
  'interest in streaming': 'streaming',
  'interest in gaming': 'gaming',
  'interest in sports': 'sports',
  'interest in music': 'music',
};

const AFFINITY_PREF: Record<string, Interest> = {
  'propensity.movies': 'movies',
  'propensity.streaming': 'streaming',
  'propensity.gaming': 'gaming',
  'propensity.sports': 'sports',
  'propensity.music': 'music',
  'movie affinity': 'movies',
  'movies affinity': 'movies',
  'streaming affinity': 'streaming',
  'gaming affinity': 'gaming',
  'sports affinity': 'sports',
  'music affinity': 'music',
};

function prefBool(v: CrudPreference['value']): boolean | null {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (['yes', 'y', 'true', 'on', 'enabled', 'opted in', 'optin'].includes(s)) return true;
    if (['no', 'n', 'false', 'off', 'disabled', 'opted out', 'optout'].includes(s)) return false;
  }
  return null;
}

function applyPreferences(member: Member, prefs: CrudPreference[]): void {
  const isInferred = (p: CrudPreference) => p.inferred === true || /^inferred$/i.test(p.category ?? '');
  const declared = prefs.filter((p) => !isInferred(p));
  const inferred = prefs.filter(isInferred);
  const key = (p: CrudPreference) => p.name.trim().toLowerCase();
  const find = (name: string) => declared.find((p) => key(p) === name);

  const interests: Interest[] = [];
  for (const p of declared) {
    const i = INTEREST_PREF[key(p)];
    if (i && prefBool(p.value) === true && !interests.includes(i)) interests.push(i);
  }

  const inferredOn = inferred.filter((p) => prefBool(p.value) !== false);
  const inferredAffinity = inferredOn.map((p) => AFFINITY_PREF[key(p)]).find((i): i is Interest => !!i);

  const channel = find('preferred communication channel')?.value;
  member.interests = interests;
  member.affinity = inferredAffinity ?? interests[0] ?? member.affinity;
  member.preferences = {
    channel: typeof channel === 'string' && channel.trim() ? channel.trim() : null,
    newsletter: prefBool(find('newsletter optin')?.value),
    specialOffers: prefBool(find('special offers optin')?.value),
    autopay: prefBool(find('autopay enrolled')?.value),
    paperless: prefBool(find('paperless billing')?.value),
    inferred: inferredOn.map((p) => p.name.trim()),
  };
}

// Everything the program holds that looks like billing: per active asset a
// renewal date, an auto-renew flag and the last payment date the monthly
// tick stamps; plus, from the catalog, the list price of each plan. There
// is no invoice, due amount or payment method anywhere in the API, so the
// widget never shows one.
function billingFromAssets(assets: CrudMemberAsset[], prices: Map<string, number> = new Map()): MemberView['billing'] {
  const active = activeAssets(assets);
  const services = active
    .map((a) => ({
      name: a.name,
      sku: a.subType ?? null,
      renewsOn: a.nextRenewalDate ?? null,
      autoRenew: a.autoRenew !== false,
      price: a.subType != null && typeof prices.get(a.subType) === 'number' ? prices.get(a.subType)! : null,
    }))
    .sort((a, b) => (a.renewsOn ? +new Date(a.renewsOn) : Infinity) - (b.renewsOn ? +new Date(b.renewsOn) : Infinity));
  const withRenewal = services.filter((s) => s.renewsOn);
  const lastPayments = active
    .map((a) => a.ext?.lastPaymentDate)
    .filter((d): d is string => !!d)
    .sort((a, b) => +new Date(b) - +new Date(a));
  const priced = services.map((s) => s.price).filter((c): c is number => typeof c === 'number');
  return {
    activeServiceCount: active.length,
    nextRenewal: withRenewal[0] ? { serviceName: withRenewal[0].name, date: withRenewal[0].renewsOn! } : null,
    lastPaymentDate: lastPayments[0] ?? null,
    services,
    planTotal: priced.length > 0 ? Math.round(priced.reduce((n, c) => n + c, 0) * 100) / 100 : null,
  };
}

// ---------------- Activity ledger (real activityhistories feed) ----------------
// Every real activity event RCX ever recorded for this member, submitted or
// rejected alike - the RC service (not crud) tracks it, see backend's
// /api/member/activityhistories route.

interface CrudActivityHistory {
  _id: string;
  type: string;
  date: string;
  status: string;
  reasonCode?: string | null;
  couponCode?: string | null;
  srcChannelType?: string | null;
  location?: { name?: string; number?: string } | null;
  lineItems?: { itemSKU?: string; quantity?: number; itemAmount?: number; product?: { name?: string } }[];
  result?: {
    errors?: { message: string }[];
    data?: {
      bonusPoints?: number;
      /** Tier Credits taken back by Remove Product - Claw Back Accelerator */
      acceleratorClawedBack?: number;
      product_flag_set?: string;
      product?: { name?: string; sku?: string };
      claim?: { name?: string; code?: string };
      notification?: { event?: string; streak?: string; reward?: string };
      /** tierCredits since 2026-09-04; records written before that day still carry tier_credits */
      household?: { tierCredits?: number; tier_credits?: number; tier?: string };
    };
  };
}

// Reference-data labels for the activity templates' reason codes (enum
// ActivityReasonCode), so the feed can say "Claimed in Member Portal"
// rather than PORTAL_CLAIM - fetched once per session.
const CHANNEL_LABEL: Record<string, string> = {
  Web: 'Xfinity web',
  Mobile: 'Xfinity app',
  XFINITY_APP: 'Xfinity app',
  XFINITY_WEB: 'Xfinity web',
  CARE_CENTER: 'Care Center',
  BILLING: 'Billing',
  STORE: 'Xfinity Store',
  Backend: 'System',
  MCP: 'Care portal',
};

const ACTIVITY_TYPE_LABEL: Record<string, string> = {
  ADD_PRODUCT: 'Service added',
  HUB_VISIT: 'Visited Rewards Hub',
  BENEFIT_REDEEM: 'Redeemed a benefit',
  BENEFIT_CLAIM: 'Claimed a reward',
  Purchase: 'Shop purchase',
  /** purchases recorded before the Purchase template (2026-09-08) went in as plain Accruals */
  Accrual: 'Shop purchase',
  ENROLL: 'Joined the program',
  REMOVE_PRODUCT: 'Service removed',
  ANNIVERSARY: 'Tenure credit',
  // Retired 2026-09-03 (now an ADD_PRODUCT of the Peacock SKU) - kept so
  // older history entries still read right.
  PEACOCK_ACTIVATE: 'Activated Peacock',
};

const isPeacockAdd = (h: CrudActivityHistory) =>
  h.type === 'ADD_PRODUCT' && (h.lineItems ?? []).some((l) => l.itemSKU === PEACOCK_SKU);

function mapLedger(
  history: CrudActivityHistory[],
  productNames: Map<string, string> = new Map(),
  reasonLabels: Map<string, string> = new Map(),
): LedgerEntry[] {
  const itemNames = (h: CrudActivityHistory) =>
    (h.lineItems ?? [])
      .map((l) => `${l.product?.name ?? productNames.get(l.itemSKU ?? '') ?? l.itemSKU ?? 'Item'}${(l.quantity ?? 1) > 1 ? ` ×${l.quantity}` : ''}`)
      .join(', ');
  // crud returns oldest-first; the ledger reads newest activity first.
  // PERSONALIZATION rows are the app's own read-only screen requests
  // (tier card, eligibility list) - not member activity, so not shown.
  return history.filter((h) => h.type !== 'PERSONALIZATION').slice().reverse().map((h) => {
    const label = isPeacockAdd(h) ? 'Activated Peacock' : ACTIVITY_TYPE_LABEL[h.type] ?? h.type;
    const d = h.result?.data ?? {};
    const common = {
      id: h._id,
      at: h.date,
      reasonCode: h.reasonCode ?? null,
      reasonLabel: h.reasonCode ? reasonLabels.get(h.reasonCode) ?? h.reasonCode : null,
      channel: h.srcChannelType ? CHANNEL_LABEL[h.srcChannelType] ?? h.srcChannelType : null,
      market: h.location?.name ?? null,
      balanceAfter: typeof d.household?.tierCredits === 'number' ? d.household.tierCredits
        : typeof d.household?.tier_credits === 'number' ? d.household.tier_credits : null,
    };
    if (h.status !== 'Processed') {
      // A rule's own message ("requires a reason code", "not available
      // today") is worth showing; an engine fault ("Unable to process:
      // Cannot read properties of undefined") is not the member's business.
      const raw = h.result?.errors?.[0]?.message ?? '';
      const message = raw.replace(/ while executing the '.*?' rule\.?$/, '').trim();
      const internal = !message || /^Unable to process|Cannot read propert|TypeError|is not a function|undefined/i.test(message);
      return {
        ...common,
        kind: 'activity_failed',
        status: 'failed',
        title: label,
        detail: internal ? 'The program could not process this event.' : message,
        points: 0,
        accent: 'red',
      };
    }
    const bonusPoints = d.bonusPoints ?? 0;
    const streakDone = d.notification?.event === 'STREAK_COMPLETED' ? ` · completed ${d.notification.streak ?? 'your challenge'}` : '';
    if (h.type === 'ADD_PRODUCT') {
      const product = d.product?.name ?? (itemNames(h) || 'Service');
      return {
        ...common,
        kind: bonusPoints > 0 ? 'points_earn' : 'activity',
        status: 'ok',
        title: label,
        detail: `${product}${bonusPoints > 0 ? ' · Tier Credits awarded' : ''}${streakDone}`,
        points: bonusPoints,
        tierCredits: bonusPoints,
        accent: 'green',
      };
    }
    if (h.type === 'BENEFIT_REDEEM') {
      const what = itemNames(h);
      return { ...common, kind: 'benefit_redeem', status: 'ok', title: label, detail: `${what || 'Benefit'}${streakDone}`, points: 0, accent: 'blue' };
    }
    if (h.type === 'Purchase' || h.type === 'Accrual') {
      const total = (h.lineItems ?? []).reduce((n, l) => n + (l.itemAmount ?? 0), 0);
      return {
        ...common,
        kind: 'activity',
        status: 'ok',
        title: label,
        detail: `${itemNames(h) || 'Order'}${h.couponCode ? ` · code ${h.couponCode}` : ''}`,
        points: 0,
        amount: total,
        accent: 'green',
      };
    }
    if (h.type === 'BENEFIT_CLAIM') {
      return { ...common, kind: 'benefit_claim', status: 'ok', title: label, detail: `${d.claim?.name ?? 'Reward'} · in your wallet at no cost`, points: 0, code: d.claim?.code ?? null, accent: 'purple' };
    }
    if (h.type === 'HUB_VISIT') {
      return { ...common, kind: 'activity', status: 'ok', title: label, detail: `Rewards Hub${streakDone}`, points: 0, accent: 'purple' };
    }
    if (h.type === 'ANNIVERSARY') {
      return { ...common, kind: bonusPoints > 0 ? 'points_earn' : 'activity', status: 'ok', title: 'Tenure credit', detail: 'Monthly membership anniversary', points: bonusPoints, tierCredits: bonusPoints, accent: 'yellow' };
    }
    if (h.type === 'REMOVE_PRODUCT') {
      // Cancelling an accelerated service takes its 12 Tier Credits back;
      // shown as a negative so the column and the tile add up.
      const clawed = d.acceleratorClawedBack ?? 0;
      return {
        ...common,
        kind: clawed > 0 ? 'points_burn' : 'activity',
        status: 'ok',
        title: label,
        detail: `${itemNames(h) || 'Service'}${clawed > 0 ? ' · Tier Credits taken back' : ''}`,
        points: -clawed,
        tierCredits: -clawed,
        accent: 'orange',
      };
    }
    return { ...common, kind: 'activity', status: 'ok', title: label, detail: itemNames(h) || '', points: bonusPoints, tierCredits: bonusPoints, accent: 'purple' };
  });
}

// ---------------- Earned rewards (member's real wallet) ----------------
// RCX's `rewards` collection holds actually-issued voucher instances (from
// tier bonuses, streak completions, promos, ...) - distinct from
// `rewardpolicies`, the browsable catalog everyone sees (see RewardItem in
// services/rcx/index.ts). An instance's own name/desc are often just the
// internal rule slug (e.g. "RWD_Mobile_Welcome"), so this cross-references
// the policy catalog by `upc` for the real display name/description/image.

interface CrudRewardInstance {
  _id: string;
  upc: string;
  /** the reward policy this instance was issued from - the stable link */
  policyId?: string;
  code: string;
  usesLeft: number;
  expiresOn: string;
  isCancelled: boolean;
  url?: string;
}
interface CrudRewardPolicySummary {
  _id: string;
  upc: string;
  name: string;
  desc: string;
  url?: string;
  ext?: { _meta?: { imageUrl?: string } };
}

// RCX's convention for "never expires".
const NO_EXPIRY_YEAR = 3000;

function mapEarnedReward(inst: CrudRewardInstance, policy: CrudRewardPolicySummary | undefined): EarnedReward {
  const expiresYear = new Date(inst.expiresOn).getUTCFullYear();
  return {
    id: inst._id,
    code: inst.code,
    name: policy?.name ?? inst.upc,
    description: policy?.desc ?? '',
    imageUrl: policy?.ext?._meta?.imageUrl ?? policy?.url ?? inst.url ?? null,
    usesLeft: inst.usesLeft,
    upc: inst.upc && inst.upc !== 'NA' ? inst.upc : null,
    policyId: inst.policyId ?? null,
    expiresOn: expiresYear >= NO_EXPIRY_YEAR ? null : inst.expiresOn,
  };
}

export class LiveRcxClient implements MemberFacingClient {
  constructor(private baseUrl: string) {}

  // loyaltyId is threaded explicitly through every call below instead of
  // living on `this` - a shared mutable field there raced across account
  // switches (switch to B while A's Promise.all is still in flight, and A's
  // still-pending requests would go out carrying B's id, or a stale response
  // would land after B's and overwrite it). Each in-flight request now
  // carries the id it was issued with, immune to a later switch.
  private async get<T>(path: string, loyaltyId: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      headers: { loyaltyid: loyaltyId },
    });
    if (!res.ok) throw new Error(`RCX ${res.status} ${res.statusText} - ${path}`);
    return res.json() as Promise<T>;
  }

  private async post<T = unknown>(path: string, body: unknown, loyaltyId: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', loyaltyid: loyaltyId },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    // Both a 400 and a 200 can carry the real rejection reason in the body's
    // errors array (e.g. a goal that's already Complete, or a cool-off window
    // still in effect) - always prefer that over a generic status line.
    const rejection = json?.errors?.[0]?.message;
    if (rejection) throw new Error(rejection);
    if (!res.ok) throw new Error(`RCX ${res.status} ${res.statusText} - ${path}`);
    return json as T;
  }

  /**
   * The program's ranked catalog: the "Get Benefits" activity (Offer
   * Personalization, sales7 v150+). Read-only; the ranker applies
   * eligibility server side, then the active scoring profiles. `count`
   * asks for the "All Benefits" slate (20 in the default profile) so one
   * call serves both the dashboard's top few and the Rewards page. Failing
   * here just means the UI falls back to its tier-only check.
   */
  private async getRankedBenefits(loyaltyId: string, surface: 'Home Page' | 'All Benefits'): Promise<Presentment | undefined> {
    try {
      // The surface rides as the activity's channel: the personalization
      // profile sizes and configures its answer per channel (Home Page 3,
      // All Benefits unlimited), so no count is sent from here.
      const res = await this.post<{ data?: { benefits?: CrudRankedSlate } }>('/api/utils/activity', {
        type: 'Get Benefits',
        srcChannelType: surface,
        date: new Date().toISOString(),
      }, loyaltyId);
      const b = res?.data?.benefits;
      if (!b || !Array.isArray(b.items)) return undefined;
      const byId: Record<string, RankedBenefit> = {};
      for (const x of b.items) {
        if (!x.policyId) continue;
        byId[x.policyId] = {
          policyId: x.policyId,
          rank: typeof x.rank === 'number' ? x.rank : Object.keys(byId).length + 1,
          score: typeof x.score === 'number' ? x.score : 0,
          category: x.category ?? null,
          inventoryLeft: typeof x.inventoryLeft === 'number' ? x.inventoryLeft : null,
          usesLeft: typeof x.usesLeft === 'number' ? x.usesLeft : null,
          signals: x.signals ?? {},
        };
      }
      return { channel: b.channel ?? null, profiles: b.profiles ?? [], candidates: b.candidates ?? b.items.length, byId };
    } catch (err) {
      console.warn('Get Benefits ranker unavailable, using the tier-only check:', err);
      return undefined;
    }
  }

  /**
   * Market name for a market code (PHL -> "Philadelphia Metro") from the
   * locations reference. The program used to resolve this on every event;
   * since v150 the household carries only the code.
   */
  private marketName(code: string): Promise<string | null> {
    return cachedGet<{ number?: string; name?: string }[]>(`${this.baseUrl}/api/utils/locations`)
      .then((list) => (Array.isArray(list) ? list : []).find((l) => l.number === code)?.name ?? null)
      .catch(() => null);
  }

  private async getChallenges(loyaltyId: string): Promise<Challenge[]> {
    try {
      const [instances, policies] = await Promise.all([
        this.get<CrudStreakInstance[]>('/api/member/streaks', loyaltyId),
        cachedGet<CrudStreakPolicy[]>(`${this.baseUrl}/api/utils/streakpolicies`),
      ]);
      const policyById = new Map(policies.map((p) => [p._id, p]));
      // The goals' accrual rules, one read for every policy in play, so each
      // step can say where it is done (see stepContext).
      const ruleIds = [...new Set(instances.flatMap((inst) => policyById.get(inst.policyId)?.goalPolicies ?? []).map((gp) => gp.accRule).filter((x): x is string => !!x))];
      const listens = new Map<string, GoalListen>();
      if (ruleIds.length > 0) {
        try {
          const rules = await cachedGet<CrudRule[]>(`${this.baseUrl}/api/utils/rules?query=${encodeURIComponent(JSON.stringify({ _id: { $in: ruleIds } }))}`);
          for (const r of Array.isArray(rules) ? rules : []) listens.set(r._id, parseGoalRule(r));
        } catch (err) {
          console.warn('Failed to read goal rules, steps fall back to their defaults:', err);
        }
      }
      return instances
        .map((inst, i) => {
          const policy = policyById.get(inst.policyId);
          return policy ? mapStreak(inst, policy, i, listens) : null;
        })
        .filter((c): c is Challenge => c !== null)
        // Weekly Hub Habit was only an extra test streak, not needed for the
        // demo (stakeholder call, 2026-09-02) - also the source of the
        // GOAL_HUB_VISIT/GOAL_WEEKLY_HUB rule conflict flagged to Michael,
        // dropping it resolves that too.
        .filter((c) => c.name !== 'Weekly Hub Habit');
    } catch (err) {
      console.warn('Failed to load live streaks, showing none:', err);
      return [];
    }
  }

  private async getAssets(memberId: string, loyaltyId: string): Promise<CrudMemberAsset[]> {
    try {
      return await this.get<CrudMemberAsset[]>(`/api/member/assets?memberId=${encodeURIComponent(memberId)}`, loyaltyId);
    } catch (err) {
      console.warn('Failed to load member assets, showing no services:', err);
      return [];
    }
  }

  // Catalog SKU -> product name, for purchase rows: crud only enriches
  // ADD/REMOVE_PRODUCT line items with the product, a plain Accrual keeps
  // the bare SKU. Fetched once per session, shared across members.
  private getProductPrices(): Promise<Map<string, number>> {
    return cachedGet<{ sku?: string; upc?: string; cost?: number }[]>(`${this.baseUrl}/api/utils/products`)
      .then((list) => new Map(list.flatMap((p) => (typeof p.cost === 'number' ? [[p.sku ?? p.upc ?? '', p.cost] as [string, number]] : []))))
      .catch(() => new Map());
  }

  /** service line -> its display name, the common prefix of the catalog's plan names on that line */
  private getProductLines(): Promise<Map<string, string>> {
    return cachedGet<{ name?: string; ext?: { serviceLine?: string } }[]>(`${this.baseUrl}/api/utils/products`)
      .then((list) => {
        const byLine = new Map<string, string[]>();
        for (const p of Array.isArray(list) ? list : []) {
          const line = p.ext?.serviceLine?.toLowerCase();
          if (line && p.name) byLine.set(line, [...(byLine.get(line) ?? []), p.name]);
        }
        return new Map([...byLine.entries()].map(([line, names]) => [line, commonWordPrefix(names)]));
      })
      .catch(() => new Map());
  }

  private getProductNames(): Promise<Map<string, string>> {
    return cachedGet<{ sku?: string; upc?: string; name?: string }[]>(`${this.baseUrl}/api/utils/products`)
      .then((list) => new Map(list.flatMap((p) => (p.name ? [[p.sku ?? p.upc ?? '', p.name] as [string, string]] : []))))
      .catch(() => new Map());
  }

  private getReasonLabels(): Promise<Map<string, string>> {
    const q = encodeURIComponent(JSON.stringify({ type: 'ActivityReasonCode', lang: 'en' }));
    return cachedGet<{ value?: string; label?: string }[]>(`${this.baseUrl}/api/utils/enums?query=${q}`)
      .then((list) => new Map((Array.isArray(list) ? list : []).flatMap((e) => (e.value && e.label ? [[e.value, e.label] as [string, string]] : []))))
      .catch(() => new Map());
  }

  private async getActivityHistory(memberId: string, loyaltyId: string): Promise<LedgerEntry[]> {
    try {
      const [history, names, reasons] = await Promise.all([
        this.get<CrudActivityHistory[]>(`/api/member/activityhistories?query=${encodeURIComponent(memberId)}`, loyaltyId),
        this.getProductNames(),
        this.getReasonLabels(),
      ]);
      return mapLedger(history, names, reasons);
    } catch (err) {
      console.warn('Failed to load activity history, showing none:', err);
      return [];
    }
  }

  /**
   * Offer instances issued to the member - crud `offers`, the coupon-side
   * twin of `rewards`: same shape (policyId, upc = the code to use,
   * usesLeft, expiresOn). Mapped through the same catalog lookup so the
   * Coupons tab can show the instance's code and expiry on the policy's card.
   */
  private async getEarnedOffers(memberId: string, loyaltyId: string): Promise<EarnedReward[]> {
    try {
      const query = encodeURIComponent(JSON.stringify({ member: memberId }));
      const [instances, policies] = await Promise.all([
        this.get<CrudRewardInstance[]>(`/api/utils/offers?query=${query}`, loyaltyId),
        cachedGet<CrudRewardPolicySummary[]>(`${this.baseUrl}/api/utils/rewardpolicies?query=${encodeURIComponent('{}')}`),
      ]);
      const policyById = new Map(policies.map((p) => [p._id, p]));
      const policyByUpc = new Map(policies.filter((p) => p.upc && p.upc !== 'NA').map((p) => [p.upc, p]));
      return (Array.isArray(instances) ? instances : [])
        .filter((r) => !r.isCancelled && r.usesLeft > 0)
        .map((r) => {
          const e = mapEarnedReward(r, (r.policyId && policyById.get(r.policyId)) || policyByUpc.get(r.upc));
          // An offer's usable code is its upc (XFMOBILE25), not the instance id.
          return { ...e, code: r.upc && r.upc !== 'NA' ? r.upc : e.code };
        });
    } catch (err) {
      console.warn('Failed to load issued offers, showing none:', err);
      return [];
    }
  }

  private async getEarnedRewards(memberId: string, loyaltyId: string): Promise<EarnedReward[]> {
    try {
      const query = encodeURIComponent(JSON.stringify({ member: memberId }));
      const [instances, policies] = await Promise.all([
        this.get<CrudRewardInstance[]>(`/api/utils/rewards?query=${query}`, loyaltyId),
        cachedGet<CrudRewardPolicySummary[]>(`${this.baseUrl}/api/utils/rewardpolicies?query=${encodeURIComponent('{}')}`),
      ]);
      // Key by policy _id: instances carry policyId, and UPCs are neither
      // unique nor stable on the tenant (eight policies now share upc "NA",
      // and renaming one silently orphaned earned rewards into raw slugs).
      // upc stays as a fallback for any instance without a policyId.
      const policyById = new Map(policies.map((p) => [p._id, p]));
      const policyByUpc = new Map(policies.filter((p) => p.upc && p.upc !== 'NA').map((p) => [p.upc, p]));
      return instances
        .filter((r) => !r.isCancelled && r.usesLeft > 0)
        .map((r) => mapEarnedReward(r, (r.policyId && policyById.get(r.policyId)) || policyByUpc.get(r.upc)));
    } catch (err) {
      console.warn('Failed to load earned rewards, showing none:', err);
      return [];
    }
  }

  /**
   * Tier progress the program's way: the TIER_STATUS panel (a read-only
   * PERSONALIZATION request) returns the ladder with hidden levels already
   * removed, the next milestone and the credits still needed - so the
   * portal never reads the raw tier-group field. The tier-policy
   * computation stays as the fallback if the panel is unavailable.
   */
  /** The TIER_STATUS panel request on its own, so it can start before /info returns. */
  private requestTierStatus(loyaltyId: string) {
    return this.post<{ data?: { tierProgress?: TierStatusPanel; household?: TierStatusHousehold } }>('/api/utils/activity', {
      type: 'PERSONALIZATION',
      reasonCode: 'TIER_STATUS',
      date: new Date().toISOString(),
    }, loyaltyId);
  }

  private async getTierProgress(
    info: CrudMemberInfo,
    member: Member,
    loyaltyId: string,
    pending?: ReturnType<LiveRcxClient['requestTierStatus']>,
  ): Promise<MemberView['tierProgress']> {
    const fallback: MemberView['tierProgress'] = { current: member.tier, next: null, pct: 1, label: 'Live from RCX' };
    try {
      const res = await (pending ?? this.requestTierStatus(loyaltyId));
      // The panel also resolves the member's market - the one place the
      // program says where the member is.
      const hh = res?.data?.household;
      member.market = hh?.resolvedLocation?.name ?? hh?.location
        ?? (hh?.market ? await this.marketName(hh.market) : null);
      const tp = res?.data?.tierProgress;
      if (tp) return tierProgressFromPanel(tp, member.tier);
    } catch (err) {
      console.warn('TIER_STATUS panel unavailable, computing from the tier policy:', err);
    }
    const tierRecord = info.tiers[0];
    if (!tierRecord?.policyId || tierRecord.level?.number == null) return fallback;
    try {
      const policy = await this.get<CrudTierPolicy>(`/api/member/tierpolicy/${tierRecord.policyId}`, loyaltyId);
      return computeTierProgress(policy, tierRecord.level.number, member.tierCreditsBalance ?? 0);
    } catch (err) {
      console.warn('Failed to load tier policy, showing flat progress:', err);
      return fallback;
    }
  }

  /**
   * The member's Preferences entity. Entertainment affinity lives here now
   * (not on member ext) - declared entries carry category "Preference",
   * model-derived ones "Inferred"/inferred=true. Missing or failing is not
   * fatal: the profile just shows no interests.
   */
  private async getPreferences(memberId: string, loyaltyId: string): Promise<CrudPreference[]> {
    try {
      const q = encodeURIComponent(JSON.stringify({ memberId }));
      const raw = await this.get<CrudPreference[] | { data?: CrudPreference[] }>(`/api/member/preferences?query=${q}`, loyaltyId);
      return Array.isArray(raw) ? raw : raw?.data ?? [];
    } catch (err) {
      console.warn('Failed to load preferences, showing none:', err);
      return [];
    }
  }

  async getMemberView(memberId: string): Promise<MemberView> {
    // memberId IS the crud loyaltyId in live mode - the account switcher sets
    // activeMemberId to a loyaltyId (the account switcher roster comes from GET /api/member/roster).
    const loyaltyId = memberId;
    // Everything keyed by loyaltyId starts immediately; only the reads that
    // need the member's crud _id wait for /info. The tenant answers each
    // call in 1-4s, so the dashboard is bounded by the slowest single call,
    // not by a chain of them. Activity history is
    // the slowest read of all and nothing here needs it - App fetches it
    // separately via getLedger once the view is on screen.
    const infoP = this.get<CrudMemberInfo>('/api/member/info', loyaltyId);
    const challengesP = this.getChallenges(loyaltyId);
    // Both surfaces, in parallel: the dashboard shows the Home Page slate,
    // the Rewards page the All Benefits one, whichever tab the app opens on.
    const homePresentmentP = this.getRankedBenefits(loyaltyId, 'Home Page');
    const presentmentP = this.getRankedBenefits(loyaltyId, 'All Benefits');
    const tierStatusP = this.requestTierStatus(loyaltyId).catch(() => undefined);
    // The crud _id behind a loyalty ID never changes, so once seen it is
    // remembered and the _id-keyed reads start with everything else instead
    // of after /info - the whole load is then one round of parallel calls.
    const knownId = rememberedMemberId(loyaltyId);
    const byId = (memberId: string) => Promise.all([
      this.getEarnedRewards(memberId, loyaltyId),
      this.getAssets(memberId, loyaltyId),
      this.getPreferences(memberId, loyaltyId),
      this.getEarnedOffers(memberId, loyaltyId),
    ]);
    const earlyP = knownId ? byId(knownId) : null;
    const info = await infoP;
    rememberMemberId(loyaltyId, info.memberId);
    const member = mapMember(info);
    const pricesP = this.getProductPrices();
    const linesP = this.getProductLines();
    const [challenges, [earnedRewards, assets, preferences, earnedOffers], tierProgress, homePresentment, presentment, prices, lineNames] = await Promise.all([
      challengesP,
      earlyP && knownId === info.memberId ? earlyP : byId(info.memberId),
      this.getTierProgress(info, member, loyaltyId, tierStatusP as ReturnType<LiveRcxClient['requestTierStatus']>),
      homePresentmentP,
      presentmentP,
      pricesP,
      linesP,
    ]);
    const ledger: LedgerEntry[] = [];
    member.products = productsFromAssets(assets);
    member.serviceDetails = serviceDetailsFromAssets(assets);
    member.services = servicesFromAssets(assets, lineNames);
    applyPreferences(member, preferences);
    return {
      member,
      homePresentment,
      presentment,
      available: [],
      blocked: [],
      claims: [],
      reasons: {},
      ledger,
      pointsActivity: [],
      challenges,
      earnedRewards,
      earnedOffers,
      notifications: [],
      tierProgress,
      billing: billingFromAssets(assets, prices),
    };
  }

  /**
   * The Claim step. `benefitId` is the reward policy's code (UPC, RWD_...);
   * the claim chain re-checks eligibility server-side (3510 with a
   * display-ready reason if not), issues the reward at zero cost with a
   * readable code, and returns it in data.claim.
   */
  /**
   * The Rewards page's refresh: the ranked list (Get Benefits) and the
   * wallet (reward instances) for this member, nothing else. The crud _id
   * is remembered from the dashboard load; one /info read if it is not.
   */
  async getRewardsSlice(memberId: string): Promise<Pick<MemberView, 'presentment' | 'earnedRewards' | 'earnedOffers'>> {
    const loyaltyId = memberId;
    const crudId = rememberedMemberId(loyaltyId) ?? (await this.get<CrudMemberInfo>('/api/member/info', loyaltyId)).memberId;
    const [presentment, earnedRewards, earnedOffers] = await Promise.all([
      this.getRankedBenefits(loyaltyId, 'All Benefits'),
      this.getEarnedRewards(crudId, loyaltyId),
      this.getEarnedOffers(crudId, loyaltyId),
    ]);
    return { presentment, earnedRewards, earnedOffers };
  }

  /** The member's activity history, fetched after the dashboard is up. */
  async getLedger(memberId: string): Promise<LedgerEntry[]> {
    const loyaltyId = memberId;
    const info = await this.get<CrudMemberInfo>('/api/member/info', loyaltyId);
    return this.getActivityHistory(info.memberId, loyaltyId);
  }

  /**
   * Opening the Rewards page is the program's HUB_VISIT: it enrols a Gold+
   * member in the Movie On Us challenge and ticks its "visit the hub" step.
   * Idempotent on the program side (a repeat is a no-op once the step is
   * done), so App posts it once per member per session.
   */
  async visitHub(memberId: string): Promise<void> {
    await this.post('/api/utils/activity', { type: 'HUB_VISIT', date: new Date().toISOString() }, memberId);
  }

  async claimBenefit(memberId: string, benefitId: string): Promise<Claim> {
    const loyaltyId = memberId;
    if (!benefitId || !/^RWD_/i.test(benefitId)) {
      throw new Error("This benefit is activated by the partner and can't be claimed here yet.");
    }
    // Peacock Premium Included is not a voucher: activating it is the
    // service add (ADD_PRODUCT of the Peacock SKU), which creates the asset,
    // joins the Peacock segment and is the challenge's "activate Peacock"
    // step. Nothing to copy, so the claim carries no code.
    if (benefitId.toUpperCase() === 'RWD_PEACOCK_INCLUDED') {
      const res = await this.post<{ data?: { activityId?: string } }>('/api/utils/activity', {
        type: 'ADD_PRODUCT',
        reasonCode: 'NEW_SERVICE',
        lineItems: [{ itemSKU: PEACOCK_SKU, quantity: 1 }],
        date: new Date().toISOString(),
      }, loyaltyId);
      return {
        id: res?.data?.activityId ?? `peacock-${Date.now()}`,
        benefitId, memberId, code: '', claimedAt: new Date().toISOString(), expiresAt: '',
        redeemedAt: null, status: 'active', fulfilmentRef: null,
      };
    }
    const res = await this.post<{ data?: { claim?: CrudClaim; activityId?: string } }>('/api/utils/activity', {
      type: 'BENEFIT_CLAIM',
      reasonCode: 'PORTAL_CLAIM',
      ext: { benefitCode: benefitId },
      date: new Date().toISOString(),
    }, loyaltyId);
    const c = res?.data?.claim ?? {};
    const code = c.code ?? c.voucherCode ?? c.couponCode ?? c.redemptionCode ?? '';
    if (!code) throw new Error('RCX accepted the claim but returned no redemption code.');
    return {
      id: c._id ?? c.id ?? c.rewardId ?? res?.data?.activityId ?? code,
      benefitId,
      memberId,
      code,
      claimedAt: c.issuedOn ?? c.claimedAt ?? new Date().toISOString(),
      expiresAt: c.expiresOn ?? c.expiresAt ?? '',
      redeemedAt: null,
      status: 'active',
      fulfilmentRef: c.fulfilmentRef ?? null,
    };
  }
  async redeemClaim(_claimId: string): Promise<Claim> {
    throw new Error('redeemClaim is not implemented in crud-only live mode - needs RC/rules integration');
  }
  async setInterests(_memberId: string, _interests: Interest[]): Promise<void> {
    throw new Error('setInterests is not implemented in crud-only live mode - needs RC/rules integration');
  }
  private async getGoalState(instanceId: string, goalName: string, loyaltyId: string): Promise<CrudStreakGoal | null> {
    try {
      const instances = await this.get<CrudStreakInstance[]>('/api/member/streaks', loyaltyId);
      const instance = instances.find((i) => i._id === instanceId);
      return instance?.goals.find((g) => g.name === goalName) ?? null;
    } catch {
      return null;
    }
  }

  async advanceChallenge(memberId: string, stepId: string): Promise<void> {
    const loyaltyId = memberId;
    const [instanceId, goalName] = stepId.split(':');
    const activity = goalName && GOAL_ACTIVITY[goalName];
    if (!activity) {
      throw new Error(`Completing "${goalName ?? stepId}" isn't wired to a live RCX activity yet.`);
    }

    const before = await this.getGoalState(instanceId, goalName, loyaltyId);

    await this.post('/api/utils/activity', {
      ...activity,
      date: new Date().toISOString(),
    }, loyaltyId);

    // RCX answers 200/"Processed" even when its own rules engine silently
    // declines to advance the goal (a repeating goal still inside its
    // cool-off window, most commonly) - post() only catches an explicit
    // errors[] rejection, not this silent no-op. Comparing the goal's value
    // before/after catches it, so the UI can say why instead of just
    // closing the modal as if nothing happened.
    if (before && before.status !== 'Complete') {
      const after = await this.getGoalState(instanceId, goalName, loyaltyId);
      if (after && after.value <= before.value && after.status !== 'Complete') {
        throw new Error("RCX didn't record this - this step may still be in its cool-off window (some goals only advance once every few days).");
      }
    }
  }
  async ingestProductAdded(_memberId: string, _product: ProductCode): Promise<void> {
    throw new Error('ingestProductAdded is superseded by placeOrder in live mode');
  }

  /**
   * Shop checkout, recorded the way billing would. A service line is an
   * ADD_PRODUCT of the catalog SKU (NEW_SERVICE for a line the member
   * doesn't have, PLAN_UPGRADE for a different plan on one they do) - the
   * program's product rules (tier accelerators, the Mobile welcome credit,
   * Peacock's challenge step) are meant to see those. One-time items are a
   * `Purchase` activity (the program's Purchase template, 2026-09-08) with
   * the priced line items (crud validates the activity schema, so no custom
   * ext fields). couponCode rides along only when a code was applied. It is
   * simply recorded on the member's history - a
   * purchase is not a benefit redemption and must never advance a
   * challenge step.
   * Lines post in order and the first rejection stops the order with the
   * program's own reason.
   */
  async placeOrder(memberId: string, lines: OrderLine[], coupons: OrderCoupon[] = []): Promise<void> {
    const loyaltyId = memberId;
    const services = lines.filter((l) => l.kind !== 'item');
    const items = lines.filter((l) => l.kind === 'item');
    for (const line of services) {
      await this.post('/api/utils/activity', {
        type: 'ADD_PRODUCT',
        reasonCode: line.kind === 'plan_change' ? 'PLAN_UPGRADE' : 'NEW_SERVICE',
        lineItems: [{ itemSKU: line.sku, quantity: 1 }],
        date: new Date().toISOString(),
      }, loyaltyId);
    }
    if (items.length > 0) {
      const round = (n: number) => Math.round(n * 100) / 100;
      // Each applied offer comes off the lines in its scope, first line
      // first, so a line's amount is what was actually charged for it.
      const net = items.map((l) => round((l.unitPrice - l.unitDiscount) * l.qty));
      const extra = items.map(() => 0);
      for (const c of coupons) {
        let left = c.amount;
        items.forEach((l, i) => {
          if (left <= 0 || !lineInScope(l, c.scope)) return;
          const off = Math.min(left, net[i]);
          net[i] = round(net[i] - off);
          extra[i] = round(extra[i] + off);
          left = round(left - off);
        });
      }
      // A wallet reward used on a purchase is a redemption of that voucher,
      // recorded before the purchase it paid for (Benefit Redeem - Use
      // Voucher marks the code used). A typed coupon code rides on the
      // purchase itself.
      for (const c of coupons.filter((x) => x.source === 'wallet' && x.voucherCode)) {
        const on = items.find((l) => lineInScope(l, c.scope)) ?? items[0];
        await this.post('/api/utils/activity', {
          type: 'BENEFIT_REDEEM',
          reasonCode: 'MEMBER_REDEEMED',
          ext: { voucherCode: c.voucherCode },
          lineItems: [{ itemSKU: on.sku, quantity: 1 }],
          date: new Date().toISOString(),
        }, loyaltyId);
      }
      const typed = coupons.find((x) => x.source === 'code');
      await this.post('/api/utils/activity', {
        type: 'Purchase',
        date: new Date().toISOString(),
        ...(typed ? { couponCode: typed.code } : {}),
        lineItems: items.map((l, i) => ({
          itemSKU: l.sku,
          quantity: l.qty,
          itemPrice: round(l.unitPrice - l.unitDiscount),
          itemAmount: net[i],
          discountAmount: round(l.unitDiscount * l.qty + extra[i]),
        })),
      }, loyaltyId);
    }
  }
}
