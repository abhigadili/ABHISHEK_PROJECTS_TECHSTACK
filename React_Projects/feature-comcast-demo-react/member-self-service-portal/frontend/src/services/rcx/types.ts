/**
 * ReactorCX domain types.
 * These mirror RCX platform concepts so the UI layer never changes when the
 * mock adapter is swapped for the live RCX REST API.
 */

// ---------- Member ----------
export type Tier = 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
export type ProductCode = 'INTERNET' | 'MOBILE' | 'TV' | 'VOICE' | 'SHIELD' | 'PEACOCK';
export type Region = 'Northeast' | 'Southeast' | 'Central' | 'West' | 'Mountain';
export type Interest = 'gaming' | 'movies' | 'sports' | 'music' | 'streaming';

/**
 * The member's Preferences entity (live/RCX-backed members only). Declared
 * (zero-party, set at enrolment or in the preference centre) and inferred
 * (model/behaviour-derived) entries are kept apart on purpose - the UI shows
 * them differently and never mixes the two.
 */
export interface MemberPreferences {
  /** "Preferred Communication Channel" - Email | Push | SMS */
  channel: string | null;
  newsletter: boolean | null;
  specialOffers: boolean | null;
  autopay: boolean | null;
  paperless: boolean | null;
  /** inferred entries that are currently true, by their entity name, e.g. "Movie Affinity" */
  inferred: string[];
}

/** An observed, first-party behavioural signal. Shown in "why am I seeing this". */
export interface BehaviourSignal {
  interest: Interest;
  label: string;
  detail: string;
  /** 0..1 - how strongly this signal supports the interest */
  weight: number;
}

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  tier: Tier;
  /** hidden/unpublished tier assignment, e.g. Founders Circle */
  hiddenTier?: string | null;
  region: Region;
  city: string;
  products: ProductCode[];
  /**
   * Real per-service description text (live/RCX-backed members only), e.g.
   * "Xfinity Internet 800 Mbps" - straight from the member's asset record,
   * since plans genuinely vary per member. Undefined in mock mode.
   */
  serviceDetails?: Partial<Record<ProductCode, string>>;
  /**
   * One entry per service line held (live mode): the line's name as derived
   * from the catalog ("Xfinity Internet") and the plans held on it
   * ("800 Mbps · Gigabit"). Undefined in mock mode.
   */
  services?: { code: ProductCode; name: string; detail: string | null; sku: string | null }[];
  tenureYears: number;
  /** ISO date or null if never redeemed */
  lastRedemptionAt: string | null;
  engagementScore: number; // 0-100
  /** primary inferred affinity - derived from observed behaviour */
  affinity: Interest;
  /** zero-party: interests the member selected in their preference centre */
  interests: Interest[];
  /** first-party observed signals that feed the same segment */
  signals: BehaviourSignal[];
  /** the real Preferences entity (live/RCX-backed members only) - see MemberPreferences */
  preferences?: MemberPreferences;
  /** the program's resolved market for the member (live only), e.g. "Denver Metro"; null when it has none */
  market?: string | null;
  /** household reference from the member record (live only), e.g. "HH-1234" */
  householdId?: string | null;
  enrolledAt: string;
  /** mutable ledger for points earned/spent outside the tier-progress formula (surveys, points-shop, sweepstakes) */
  bonusPoints?: number;
  /**
   * Authoritative points balance, when known exactly (live/RCX-backed
   * members). When set, this overrides estimatePoints()'s hash-derived mock
   * formula entirely - see lib/utils.ts.
   */
  pointsBalance?: number;
  /**
   * Real, non-spendable Tier Credits balance (live/RCX-backed members only) -
   * the actual currency that drives tier qualification on this program, via
   * the "Tier Credits" purse. When set, the Tier widget shows this instead
   * of reward points, since Tier Credits (not points) is what the real
   * tier-progress ring should track. Undefined in mock mode.
   */
  tierCreditsBalance?: number;
}

// ---------- Eligibility rule (WHO / WHERE / WHEN / WHAT) ----------
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface WhoClause {
  tiers: Tier[];
  minTenureYears?: number | null;
  maxTenureYears?: number | null;
  minEngagement?: number | null;
  affinities?: Interest[];
}
export interface WhereClause {
  regions: Region[];
  cities: string[];
}
export interface WhenClause {
  startDate?: string | null;
  endDate?: string | null;
  daysOfWeek: DayOfWeek[];
}
export interface WhatClause {
  /** member must hold ALL of these products */
  productsAll: ProductCode[];
  /** ...and at least one of these, if non-empty */
  productsAny: ProductCode[];
  /** exclude members who redeemed within the last N days */
  excludeRedeemedWithinDays?: number | null;
}

export interface EligibilityRule {
  who: WhoClause;
  where: WhereClause;
  when: WhenClause;
  what: WhatClause;
}

// ---------- Guardrails ----------
export interface Guardrails {
  redemptionsPerMember: number | null;
  totalInventory: number | null;
  inventoryUsed: number;
  budgetCeiling: number | null;
  coolOffDays: number | null;
}

// ---------- Benefit ----------
export type BenefitStatus = 'draft' | 'in_qa' | 'pending_approval' | 'published' | 'archived';
export type Environment = 'QA' | 'PROD';

export interface Benefit {
  id: string;
  name: string;
  description: string;
  category: 'entertainment' | 'connectivity' | 'partner' | 'service';
  /** display artwork accent, drawn from the Comcast brand spectrum */
  accent: 'yellow' | 'orange' | 'red' | 'purple' | 'blue' | 'green';
  durationDays: number;
  validFrom: string | null;
  validTo: string | null;
  eligibility: EligibilityRule;
  guardrails: Guardrails;
  status: BenefitStatus;
  environment: Environment;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ---------- Audience evaluation ----------
export interface AudienceBreakdown {
  total: number;
  matched: number;
  /** how many members each clause eliminates, evaluated in isolation */
  byClause: { who: number; where: number; when: number; what: number };
  /** small sample of matched members for the UI */
  sample: Member[];
  /** ms the evaluation took - surfaced to prove real-time evaluation */
  evaluatedInMs: number;
}

/** Per-member explainability - answers "why does this member qualify?" */
export interface EligibilityTrace {
  memberId: string;
  eligible: boolean;
  checks: {
    clause: 'WHO' | 'WHERE' | 'WHEN' | 'WHAT' | 'GUARDRAIL';
    label: string;
    passed: boolean;
    detail: string;
  }[];
}

// ---------- Audit ----------
export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  detail: string;
  outcome: 'success' | 'denied';
}

// ---------- Personas (UC8) ----------
export type RoleId = 'marketing' | 'loyalty_ops' | 'approver' | 'executive';
export interface Persona {
  id: RoleId;
  name: string;
  title: string;
  initials: string;
  accent: Benefit['accent'];
  can: {
    createBenefit: boolean;
    editEligibility: boolean;
    publish: boolean;
    adjustMember: boolean;
    viewReports: boolean;
  };
}

// ---------- Shop order ----------
/** One cart line at checkout, in the terms the program records it. */
export interface OrderLine {
  /** catalog SKU (RCX product upc), e.g. PROD_PEACOCK_PREM */
  sku: string;
  /** account-level service code, when the product is one */
  code?: ProductCode;
  qty: number;
  name: string;
  /** shop section / product category, for offer scoping */
  category: string;
  /** list price per unit and the membership discount per unit, in dollars */
  unitPrice: number;
  unitDiscount: number;
  /**
   * new_service: a service line the member doesn't have yet (ADD_PRODUCT / NEW_SERVICE)
   * plan_change: a different plan on a line they already have (ADD_PRODUCT / PLAN_UPGRADE)
   * item: a one-time purchase, recorded as a plain Accrual - no program rule reads it
   */
  kind: 'new_service' | 'plan_change' | 'item';
}

/** An offer applied at checkout and the dollars it took off. */
/**
 * An offer's product scope, straight from the policy's primary product
 * filter: the SKUs it applies to (null = every line) and a label for the
 * checkout copy, derived from those products.
 */
export interface OfferScope {
  skus: string[] | null;
  label: string;
}

export interface OrderCoupon {
  /** the policy code (coupon code for a typed code, reward UPC for a wallet item) */
  code: string;
  amount: number;
  /** code = a coupon policy; wallet = an issued reward instance being used */
  source: 'code' | 'wallet';
  /** the wallet instance's own code (wallet only) */
  voucherCode: string | null;
  /** which lines the discount applied to */
  scope: OfferScope;
}

// ---------- Claimed benefit (the issued card the member holds) ----------
export type ClaimStatus = 'active' | 'redeemed' | 'expired';

export interface Claim {
  id: string;
  benefitId: string;
  memberId: string;
  /** the code the member presents / enters at the partner */
  code: string;
  claimedAt: string;
  expiresAt: string;
  redeemedAt: string | null;
  status: ClaimStatus;
  /** partner-side fulfilment reference, when applicable */
  fulfilmentRef?: string | null;
}

// ---------- Challenge (UC6) ----------
/** What the member does to finish a step - drives the action UI in the modal. */
export type StepAction =
  | 'visit_hub' | 'redeem_benefit' | 'activate_peacock'
  | 'stream_hours' | 'add_line' | 'setup_autopay' | 'refer_friend' | 'take_quiz';

/** Where in the portal a challenge step is actually done. */
export interface StepTarget {
  page: 'rewards' | 'shop' | 'overview';
  tab?: 'available' | 'wallet' | 'offers';
}

export interface ChallengeStep {
  id: string;
  label: string;
  hint: string;
  complete: boolean;
  action: StepAction;
  /** call to action and destination, read off the goal's own rule in live mode; the UI falls back to a per-action default */
  cta?: string;
  goTo?: StepTarget;
  /** for measurable steps, e.g. 3 of 5 hours streamed */
  progress?: number;
  target?: number;
  /** partner/service the step relates to, for the mark shown in the UI */
  brand?: string;
}
export interface Challenge {
  id: string;
  name: string;
  description: string;
  rewardBenefitId: string;
  rewardLabel: string;
  rewardValue: string;
  accent: Benefit['accent'];
  windowDays: number;
  startedAt: string;
  endsAt: string;
  /** shown as a level ladder: each level unlocks at N completed steps */
  levels: { level: number; label: string; atSteps: number; reward: string }[];
  steps: ChallengeStep[];
}

// ---------- Member-facing notification (UC5) ----------
export interface MemberNotification {
  id: string;
  kind: 'welcome' | 'tier_up' | 'benefit_unlocked' | 'expiring' | 'challenge' | 'redeemed';
  title: string;
  body: string;
  at: string;
  read: boolean;
  accent: Benefit['accent'];
  benefitIds?: string[];
}

// ---------- What the member app renders ----------
/** Why a benefit surfaced - the disclosure shown to the member. */
export interface PersonalisationReason {
  benefitId: string;
  /** the rule clause that targeted them */
  ruleLabel: string;
  declared: Interest[];
  observed: BehaviourSignal[];
}

/**
 * A reward the member has actually earned/been issued - a wallet voucher,
 * not a browsable catalog entry (see RewardItem in services/rcx/http/liveRewards.ts, the
 * full reward-policy catalog everyone can see). Live-only: RCX's `rewards`
 * collection, scoped to this member; the mock has no equivalent yet.
 */
export interface EarnedReward {
  id: string;
  code: string;
  /** the reward policy it was issued from - links a wallet item back to the catalog */
  upc: string | null;
  policyId: string | null;
  name: string;
  description: string;
  imageUrl: string | null;
  usesLeft: number;
  /** null = no expiration */
  expiresOn: string | null;
}

/**
 * The program's ranked catalog for one member - the "Get Benefits" activity
 * (Emil's Offer Personalization, sales7 v150+). Evaluated server side
 * against eligibility, then scored by the active profiles' signals
 * (declared interest, propensity, tier, segment, recency, inventory,
 * proximity). Keyed by reward policy _id.
 */
export interface RankedBenefit {
  policyId: string;
  rank: number;
  score: number;
  category: string | null;
  inventoryLeft: number | null;
  usesLeft: number | null;
  /** each signal the profile weighed, with its contribution */
  signals: Record<string, { value: number; weight: number; term: number }>;
}
export interface Presentment {
  /** channel the ranker answered for (srcChannelType) */
  channel: string | null;
  /** scoring profiles that applied, base first */
  profiles: string[];
  /** how many policies passed eligibility before the slate was cut */
  candidates: number;
  byId: Record<string, RankedBenefit>;
}

export interface MemberView {
  member: Member;
  /** the program's ranked catalog (live mode only); absent = fall back to the client-side tier check */
  presentment?: Presentment;
  /** the Home Page slate: the same ranker asked for the "Home Page" surface, sized by the profile (3 today) - what the dashboard shows */
  homePresentment?: Presentment;
  /** benefits the member is eligible for and has not yet claimed */
  available: Benefit[];
  /** eligible-but-blocked, with the reason - powers "why can't I redeem?" */
  blocked: { benefit: Benefit; reason: string }[];
  claims: (Claim & { benefit: Benefit })[];
  /** keyed by benefit id, for the "why am I seeing this" disclosure */
  reasons: Record<string, PersonalisationReason>;
  /** full activity history: claims, redemptions, points earned and spent */
  ledger: LedgerEntry[];
  /** points-shop redemptions and sweepstakes wins, for the "Availed" view */
  pointsActivity: PointsActivity[];
  challenges: Challenge[];
  /** rewards actually earned/issued to this member's wallet - see EarnedReward */
  earnedRewards: EarnedReward[];
  /** offer instances issued to the member (crud `offers`): coupon codes with their own expiry, shown on the Coupons tab */
  earnedOffers: EarnedReward[];
  notifications: MemberNotification[];
  tierProgress: {
    current: Tier;
    next: Tier | null;
    /** 0..1 */
    pct: number;
    label: string;
    /**
     * The next tier's qualifying threshold, in whatever single unit `pct`
     * was computed from (e.g. Tier Credits). Only set when progress reduces
     * to one real number - the mock's tenure-OR-service-count rule has two
     * different units, so it leaves this unset.
     */
    target?: number;
  };
  /**
   * Real service/billing summary derived from the member's Assets (live
   * mode only - see LiveRcxClient). No real dollar amount exists on an
   * asset, only dates, so this deliberately doesn't invent a bill total;
   * the Billing widget falls back to its existing mock figures when unset.
   */
  billing?: {
    activeServiceCount: number;
    nextRenewal: { serviceName: string; date: string } | null;
    lastPaymentDate: string | null;
    /** every active service with its renewal date, auto-renew flag and catalog list price, soonest renewal first */
    services: { name: string; sku: string | null; renewsOn: string | null; autoRenew: boolean; price: number | null }[];
    /** the sum of the catalog's list prices for the active plans - a guide, not a bill; null when no price is known */
    planTotal: number | null;
  };
}

// ---------- Points economy: shop redemptions & sweepstakes wins ----------
export type PointsActivityKind = 'shop' | 'sweepstakes';

export interface PointsActivity {
  id: string;
  memberId: string;
  kind: PointsActivityKind;
  itemId: string;
  name: string;
  product: ProductCode;
  accent: Benefit['accent'];
  cost: number;
  code: string;
  redeemedAt: string;
  expiresAt: string;
}

// ---------- Survey ----------
export interface SurveyQuestion {
  id: string;
  prompt: string;
  kind: 'choice' | 'rating';
  options?: string[];
}
export interface Survey {
  id: string;
  title: string;
  description: string;
  reward: number;
  minutes: number;
  questions: SurveyQuestion[];
}

// ---------- Unified activity ledger (claims + points earn/burn) ----------
export type LedgerKind = 'benefit_claim' | 'benefit_redeem' | 'points_earn' | 'points_burn' | 'activity' | 'activity_failed';

export interface LedgerEntry {
  id: string;
  at: string;
  kind: LedgerKind;
  title: string;
  detail: string;
  /** positive = earned, negative = spent, 0 = not points-related (a plain claim) */
  points: number;
  code?: string | null;
  accent: Benefit['accent'];
  // ---- straight from the program's activity record (live mode) ----
  /** whether the program accepted it */
  status?: 'ok' | 'failed';
  /** the activity template's reason code and its reference-data label */
  reasonCode?: string | null;
  reasonLabel?: string | null;
  /** source channel (Web, Mobile, Care Center, Billing) and the member's market at the time */
  channel?: string | null;
  market?: string | null;
  /** dollars charged, for purchases */
  amount?: number | null;
  /** Tier Credits this activity awarded */
  tierCredits?: number;
  /** Tier Credits balance after the program processed it */
  balanceAfter?: number | null;
}
