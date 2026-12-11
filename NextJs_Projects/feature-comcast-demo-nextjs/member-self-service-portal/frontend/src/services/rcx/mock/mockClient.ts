import type { RcxClient } from '../client';
import type {
  Benefit, Member, EligibilityRule, AudienceBreakdown, EligibilityTrace,
  AuditEntry, Persona, Environment, Claim, Challenge, MemberNotification,
  MemberView, Tier, ProductCode, Interest, PersonalisationReason, Region,
  PointsActivity, LedgerEntry, OrderLine, OrderCoupon } from '../types';
import { MEMBERS, CAST } from './seed';
import { BENEFITS } from './catalog';
import { evaluateAudience, isEligible, traceMember, memberInterests } from './engine';
import { CITIES_BY_REGION, signalsFor } from './seed';
import { POINTS_SHOP, SWEEPSTAKES, SURVEY, type PointsShopItem } from './pointsShop';
import { estimatePoints, deriveTier, computeTierProgress } from '@/lib/utils';

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const nowIso = () => new Date().toISOString();
const addDays = (d: number, from = new Date()) => new Date(from.getTime() + d * 86400000).toISOString();

const TIER_ORDER: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];

function code(seed: string) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  // xmur3 seed -> sfc32-ish mix; take high bits so the alphabet is used evenly
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let out = '';
  for (let i = 0; i < 12; i++) {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    out += A[(h >>> 8) % A.length];
  }
  return `${out.slice(0, 4)}-${out.slice(4, 8)}-${out.slice(8, 12)}`;
}

/**
 * In-memory ReactorCX. Holds live, mutable state so the demo can create a
 * benefit, fire an event, or exhaust inventory and have the member app react.
 */
class MockRcxClient implements RcxClient {
  benefits: Benefit[] = BENEFITS.map((b) => ({ ...b }));
  members: Member[] = MEMBERS;
  claims: Claim[] = [];
  audit: AuditEntry[] = [];
  notifications: Record<string, MemberNotification[]> = {};
  pointsActivity: Record<string, PointsActivity[]> = {};
  surveysCompleted: Record<string, string[]> = {};
  ledger: Record<string, LedgerEntry[]> = {};

  private pushLedger(memberId: string, entry: Omit<LedgerEntry, 'id'>) {
    const list = this.ledger[memberId] ?? (this.ledger[memberId] = []);
    list.unshift({ ...entry, id: `LED-${Date.now().toString().slice(-8)}${list.length}` });
  }
  challenges: Record<string, Challenge[]> = {};
  /** bumped on every mutation so subscribers re-render reliably */
  revision = 0;
  /** subscribers for live re-render when demo control mutates state */
  private subs = new Set<() => void>();

  subscribe(fn: () => void) { this.subs.add(fn); return () => { this.subs.delete(fn); }; }
  emit() { this.revision++; this.subs.forEach((f) => f()); }

  constructor() { this.seedChallenges(); this.seedNotificationHistory(); }

  private seedChallenges() {
    const mk = (memberId: string): Challenge[] => [
      {
        id: `CHL-MOVIE-${memberId}`,
        name: 'Movie On Us',
        description: 'Complete three qualifying actions in 30 days and a movie ticket is on us.',
        rewardBenefitId: 'BNF-MOVIES',
        rewardLabel: 'Movie On Us',
        rewardValue: 'Any film, any screen',
        accent: 'orange',
        windowDays: 30,
        startedAt: addDays(-6),
        endsAt: addDays(24),
        levels: [
          { level: 1, label: 'Warm-up', atSteps: 1, reward: '250 points' },
          { level: 2, label: 'On a roll', atSteps: 2, reward: '500 points' },
          { level: 3, label: 'Complete', atSteps: 3, reward: 'Movie On Us' },
        ],
        steps: [
          { id: 's1', label: 'Visit the member hub', hint: 'Open Xfinity Membership in the app', complete: false, action: 'visit_hub', brand: 'INTERNET' },
          { id: 's2', label: 'Redeem a benefit',     hint: 'Claim and redeem any reward',     complete: false, action: 'redeem_benefit' },
          { id: 's3', label: 'Activate Peacock Premium', hint: 'Start streaming on Peacock',  complete: false, action: 'activate_peacock', brand: 'PEACOCK' },
        ],
      },
      {
        id: `CHL-STREAM-${memberId}`,
        name: 'Stream Week',
        description: 'Stream five hours on Peacock this week to unlock a bonus drop.',
        rewardBenefitId: 'BNF-PEACOCK',
        rewardLabel: 'Peacock bonus month',
        rewardValue: '30 extra days',
        accent: 'blue',
        windowDays: 7,
        startedAt: addDays(-2),
        endsAt: addDays(5),
        levels: [
          { level: 1, label: 'Started',  atSteps: 1, reward: '100 points' },
          { level: 2, label: 'Complete', atSteps: 2, reward: 'Bonus month' },
        ],
        steps: [
          { id: 't1', label: 'Stream 5 hours on Peacock', hint: '3 of 5 hours so far', complete: false, action: 'stream_hours', progress: 3, target: 5, brand: 'PEACOCK' },
          { id: 't2', label: 'Rate something you watched', hint: 'One quick rating',    complete: false, action: 'take_quiz' },
        ],
      },
      {
        id: `CHL-MOBILE-${memberId}`,
        name: 'Mobile Milestone',
        description: 'Set up your account the easy way and earn a statement credit.',
        rewardBenefitId: 'BNF-MOBILE-WELCOME',
        rewardLabel: '$50 statement credit',
        rewardValue: 'Applied next bill',
        accent: 'green',
        windowDays: 60,
        startedAt: addDays(-12),
        endsAt: addDays(48),
        levels: [
          { level: 1, label: 'Set up',   atSteps: 1, reward: '200 points' },
          { level: 2, label: 'Secured',  atSteps: 2, reward: '400 points' },
          { level: 3, label: 'Complete', atSteps: 3, reward: '$50 credit' },
        ],
        steps: [
          { id: 'm1', label: 'Turn on autopay',      hint: 'Save $10 a month too',       complete: true,  action: 'setup_autopay' },
          { id: 'm2', label: 'Add an Xfinity Mobile line', hint: 'Unlimited from $25',   complete: false, action: 'add_line', brand: 'MOBILE' },
          { id: 'm3', label: 'Refer a friend',       hint: 'They get a month free',      complete: false, action: 'refer_friend' },
        ],
      },
    ];
    for (const m of [CAST.eligible, CAST.goldGaming, CAST.goldMovies, CAST.fastTrack, CAST.ineligible, CAST.edge]) {
      this.challenges[m.id] = mk(m.id);
    }
  }

  private seedNotificationHistory() {
    const TIER_ORDER_L: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];
    const TIER_UP_COPY: Record<Tier, string> = {
      Silver:   "Welcome perks are active - member pricing and a birthday reward are yours.",
      Gold:     "You unlocked 2x points on redemptions and early access to drops.",
      Platinum: "Priority support and a free line upgrade are now included.",
      Diamond:  "You've reached our top tier - a dedicated concierge and exclusive experiences await.",
    };

    for (const m of this.members.filter((x) => this.challenges[x.id])) {
      const idx = TIER_ORDER_L.indexOf(m.tier);
      const list: MemberNotification[] = [];
      let daysAgo = 30 + idx * 95;

      list.push({
        id: `NTF-${m.id}-welcome`, kind: 'welcome', accent: 'blue',
        title: 'Welcome to Xfinity Membership',
        body: `Hi ${m.firstName} - you're enrolled. Start earning points on qualifying purchases, streaks, and challenges, and redeem them for benefits any time.`,
        at: addDays(-daysAgo), read: true,
      });

      for (let i = 1; i <= idx; i++) {
        daysAgo -= 70;
        const tier = TIER_ORDER_L[i];
        list.push({
          id: `NTF-${m.id}-tier-${tier}`, kind: 'tier_up', accent: 'purple',
          title: `You're ${tier} now`,
          body: `${m.firstName}, you've moved up to ${tier}. ${TIER_UP_COPY[tier]}`,
          at: addDays(-daysAgo), read: true,
        });
      }

      daysAgo = Math.max(12, daysAgo - 40);
      list.push({
        id: `NTF-${m.id}-unlock`, kind: 'benefit_unlocked', accent: 'green',
        title: 'New benefit unlocked',
        body: `Based on your ${m.tier} status and account activity, a new reward is ready to claim in Rewards.`,
        at: addDays(-daysAgo), read: true,
      });

      list.push({
        id: `NTF-${m.id}-challenge-start`, kind: 'challenge', accent: 'orange',
        title: 'Movie On Us challenge started',
        body: `Complete 3 qualifying actions in 30 days and a movie ticket is on us. Track your progress any time from Overview.`,
        at: addDays(-6), read: true,
      });

      list.push({
        id: `NTF-${m.id}-expiring`, kind: 'expiring', accent: 'yellow',
        title: 'A reward is expiring soon',
        body: `One of your active benefits expires in the next few days. Redeem it from My Benefits before it lapses.`,
        at: addDays(-2), read: false,
      });

      this.notifications[m.id] = list.sort((a, b) => +new Date(b.at) - +new Date(a.at));
    }
  }

  /* ---------------- benefits ---------------- */

  async listBenefits(env: Environment = 'PROD') {
    await wait(240);
    return this.benefits.filter((b) => b.environment === env || env === 'PROD');
  }
  async getBenefit(id: string) { await wait(120); return this.benefits.find((b) => b.id === id) ?? null; }

  async createBenefit(draft: Partial<Benefit>) {
    await wait(360);
    const b: Benefit = {
      id: draft.id ?? `BNF-${Date.now().toString().slice(-6)}`,
      name: draft.name ?? 'Untitled benefit',
      description: draft.description ?? '',
      category: draft.category ?? 'entertainment',
      accent: draft.accent ?? 'purple',
      durationDays: draft.durationDays ?? 30,
      validFrom: draft.validFrom ?? nowIso(),
      validTo: draft.validTo ?? addDays(90),
      eligibility: draft.eligibility ?? { who: { tiers: [] }, where: { regions: [], cities: [] }, when: { daysOfWeek: [] }, what: { productsAll: [], productsAny: [] } } as EligibilityRule,
      guardrails: draft.guardrails ?? { redemptionsPerMember: 1, totalInventory: null, inventoryUsed: 0, budgetCeiling: null, coolOffDays: null },
      status: draft.status ?? 'published',
      environment: draft.environment ?? 'PROD',
      version: 1,
      createdBy: draft.createdBy ?? 'Marketing',
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    this.benefits = [b, ...this.benefits];
    this.emit();
    return b;
  }

  async updateBenefit(id: string, patch: Partial<Benefit>) {
    await wait(220);
    const i = this.benefits.findIndex((b) => b.id === id);
    if (i < 0) throw new Error(`No benefit ${id}`);
    this.benefits[i] = { ...this.benefits[i], ...patch, version: this.benefits[i].version + 1, updatedAt: nowIso() };
    this.emit();
    return this.benefits[i];
  }

  async publishBenefit(id: string, actor: Persona) {
    if (!actor.can.publish) {
      await this.recordAudit({ actor: actor.name, role: actor.title, action: 'PUBLISH_BENEFIT', target: id, detail: 'Blocked - role lacks publish permission', outcome: 'denied' });
      throw new Error('Not permitted to publish');
    }
    return this.updateBenefit(id, { status: 'published', environment: 'PROD' });
  }

  /* ---------------- audience ---------------- */

  async evaluateAudience(rule: EligibilityRule): Promise<AudienceBreakdown> {
    await wait(90);
    return evaluateAudience(this.members, rule);
  }
  async traceMember(memberId: string, benefit: Benefit): Promise<EligibilityTrace> {
    await wait(140);
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error(`No member ${memberId}`);
    return traceMember(m, benefit);
  }

  /* ---------------- members ---------------- */

  async listMembers(q = '', limit = 25) {
    await wait(180);
    const s = q.trim().toLowerCase();
    const hits = s
      ? this.members.filter((m) =>
          m.id.toLowerCase().includes(s) ||
          `${m.firstName} ${m.lastName}`.toLowerCase().includes(s) ||
          m.email.toLowerCase().includes(s) ||
          m.city.toLowerCase().includes(s))
      : this.members;
    return hits.slice(0, limit);
  }
  async getMember(id: string) { await wait(100); return this.members.find((m) => m.id === id) ?? null; }

  async benefitsForMember(memberId: string) {
    await wait(200);
    const m = this.members.find((x) => x.id === memberId);
    if (!m) return [];
    return this.benefits.filter((b) => b.status === 'published' && isEligible(m, b.eligibility));
  }

  /* ---------------- the member view ---------------- */

  async getMemberView(memberId: string): Promise<MemberView> {
    await wait(260);
    const member = this.members.find((x) => x.id === memberId);
    if (!member) throw new Error(`No member ${memberId}`);

    const claimed = new Set(this.claims.filter((c) => c.memberId === memberId).map((c) => c.benefitId));
    const available: Benefit[] = [];
    const blocked: MemberView['blocked'] = [];

    for (const b of this.benefits) {
      if (b.status !== 'published' || claimed.has(b.id)) continue;
      const t = traceMember(member, b);
      if (t.eligible) { available.push(b); continue; }
      // Surface only near-misses that the member could plausibly act on,
      // plus guardrail failures (the "why can't I redeem" case).
      const failed = t.checks.filter((c) => !c.passed);
      const guardrailFail = failed.find((c) => c.clause === 'GUARDRAIL');
      const whatFail = failed.find((c) => c.clause === 'WHAT' && c.label === 'Products held');
      if (guardrailFail && failed.length === 1) blocked.push({ benefit: b, reason: guardrailFail.detail });
      else if (whatFail && failed.length === 1) blocked.push({ benefit: b, reason: whatFail.detail });
    }

    const reasons: Record<string, PersonalisationReason> = {};
    for (const b of available) {
      const targeted = b.eligibility.who.affinities ?? [];
      if (!targeted.length) continue;
      const declared = memberInterests(member).filter((i) => targeted.includes(i));
      reasons[b.id] = {
        benefitId: b.id,
        ruleLabel: `Targets members interested in ${targeted.join(' or ')}`,
        declared,
        observed: (member.signals ?? []).filter((s) => targeted.includes(s.interest)),
      };
    }

    const claims = this.claims
      .filter((c) => c.memberId === memberId)
      .map((c) => ({ ...c, benefit: this.benefits.find((b) => b.id === c.benefitId)! }))
      .filter((c) => c.benefit)
      .sort((a, b) => +new Date(b.claimedAt) - +new Date(a.claimedAt));

    // Tier qualification is the real Xfinity Membership rule - tenure or
    // service count, whichever is higher - not points. Points stay a
    // separate, independent redeemable currency (see estimatePoints).
    const tp = computeTierProgress(member.tenureYears, member.products.length);

    return {
      member,
      available,
      blocked,
      claims,
      reasons,
      ledger: this.ledger[memberId] ?? [],
      pointsActivity: this.pointsActivity[memberId] ?? [],
      challenges: this.challenges[memberId] ?? [],
      earnedRewards: [],
      earnedOffers: [],
      notifications: this.notifications[memberId] ?? [],
      tierProgress: {
        current: tp.current,
        next: tp.next,
        pct: tp.pct,
        label: tp.label,
      },
    };
  }

  /* ---------------- claim / redeem ---------------- */

  async claimBenefit(memberId: string, benefitId: string): Promise<Claim> {
    await wait(700);
    const b = this.benefits.find((x) => x.id === benefitId);
    const m = this.members.find((x) => x.id === memberId);
    if (!b || !m) throw new Error('Not found');

    const t = traceMember(m, b);
    if (!t.eligible) {
      const why = t.checks.find((c) => !c.passed)?.detail ?? 'Not eligible';
      throw new Error(why);
    }

    const claim: Claim = {
      id: `CLM-${Date.now().toString().slice(-8)}`,
      benefitId, memberId,
      code: code(`${memberId}${benefitId}${this.claims.length}`),
      claimedAt: nowIso(),
      expiresAt: addDays(b.durationDays),
      redeemedAt: null,
      status: 'active',
      fulfilmentRef: null,
    };
    this.claims = [claim, ...this.claims];
    b.guardrails.inventoryUsed += 1;

    this.pushNotification(memberId, {
      kind: 'benefit_unlocked',
      title: `${b.name} is ready`,
      body: `Your code is active for ${b.durationDays} days. Expires ${new Date(claim.expiresAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.`,
      accent: b.accent,
      benefitIds: [b.id],
    });

    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'CLAIM_BENEFIT', target: b.name, detail: `Code ${claim.code} issued, expires ${claim.expiresAt}`, outcome: 'success' });
    this.pushLedger(memberId, {
      at: claim.claimedAt, kind: 'benefit_claim', title: b.name,
      detail: `Claimed, valid ${b.durationDays} days`, points: 0, code: claim.code, accent: b.accent,
    });
    this.emit();
    return claim;
  }

  async redeemClaim(claimId: string): Promise<Claim> {
    await wait(500);
    const c = this.claims.find((x) => x.id === claimId);
    if (!c) throw new Error('No claim');
    c.redeemedAt = nowIso();
    c.status = 'redeemed';
    c.fulfilmentRef = `FUL-${Math.abs(hash(claimId)) % 900000 + 100000}`;
    const m = this.members.find((x) => x.id === c.memberId);
    if (m) m.lastRedemptionAt = c.redeemedAt;
    const b = this.benefits.find((x) => x.id === c.benefitId);
    if (b) {
      this.pushLedger(c.memberId, {
        at: c.redeemedAt, kind: 'benefit_redeem', title: b.name,
        detail: `Redeemed - ref ${c.fulfilmentRef}`, points: 0, code: c.code, accent: b.accent,
      });
    }
    // completes challenge step 2
    const chs = this.challenges[c.memberId] ?? [];
    chs.forEach((ch) => { const s = ch.steps.find((s) => s.id === 's2'); if (s) s.complete = true; });
    this.emit();
    return c;
  }

  /* ---------------- events (UC10) ---------------- */

  /** An event arriving from another system - e.g. member adds Xfinity Mobile. */
  /** Mock: only account-level services change anything; one-time items just clear the cart. */
  async getLedger(memberId: string): Promise<LedgerEntry[]> {
    return (await this.getMemberView(memberId)).ledger;
  }

  async placeOrder(memberId: string, lines: OrderLine[], _coupons: OrderCoupon[] = []): Promise<void> {
    const codes = [...new Set(lines.map((l) => l.code).filter((c): c is ProductCode => !!c))];
    for (const code of codes) await this.ingestProductAdded(memberId, code);
  }

  async ingestProductAdded(memberId: string, product: ProductCode): Promise<void> {
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    if (!m.products.includes(product)) m.products.push(product);

    // Real Xfinity Membership rule: tier is tenure OR service count, whichever
    // is higher. One more service can cross a tier line on its own.
    const previousTier = m.tier;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    const tierChanged = m.tier !== previousTier;
    if (tierChanged) {
      const unlocked = this.benefits.filter((b) => b.status === 'published' && isEligible(m, b.eligibility));
      this.pushNotification(memberId, {
        kind: 'tier_up',
        title: `You're ${m.tier} now`,
        body: `${unlocked.length} benefits just unlocked, including ${unlocked[0]?.name ?? 'new rewards'}.`,
        accent: 'yellow',
        benefitIds: unlocked.slice(0, 3).map((b) => b.id),
      });
    } else {
      this.pushNotification(memberId, {
        kind: 'benefit_unlocked',
        title: 'New benefits available',
        body: `Adding ${product} unlocked new rewards in your account.`,
        accent: 'green',
      });
    }
    await this.recordAudit({ actor: 'Integration', role: 'System', action: 'EVENT_PRODUCT_ADDED', target: memberId, detail: `${product} added${tierChanged ? `, fast-tracked to ${m.tier}` : ''}`, outcome: 'success' });
    this.emit();
  }

  async getRewardsSlice(memberId: string) {
    const v = await this.getMemberView(memberId);
    return { presentment: v.presentment, earnedRewards: v.earnedRewards, earnedOffers: v.earnedOffers };
  }

  async visitHub(_memberId: string) { /* the mock's hub step is advanced from the demo drawer */ }

  async advanceChallenge(memberId: string, stepId: string) {
    const chs = this.challenges[memberId] ?? [];
    let ch: Challenge | undefined;
    for (const c of chs) {
      const st = c.steps.find((x) => x.id === stepId);
      if (st) {
        st.complete = true;
        if (st.target != null) st.progress = st.target;
        ch = c;
      }
    }
    if (ch && ch.steps.every((s) => s.complete)) {
      this.pushNotification(memberId, {
        kind: 'challenge',
        title: 'Challenge complete',
        body: `You finished ${ch.name}. Your reward is ready to claim.`,
        accent: ch.accent,
        benefitIds: [ch.rewardBenefitId],
      });
    }
    this.emit();
  }

  /** Member updates their preference centre. Re-personalises immediately. */
  async setInterests(memberId: string, interests: Interest[]): Promise<void> {
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    m.interests = interests;
    if (interests.length) {
      m.affinity = interests[0];
      m.signals = interests.flatMap((i) => signalsFor(i).slice(0, 2));
    }
    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'UPDATE_PREFERENCES', target: memberId, detail: `Interests set to ${interests.join(', ') || 'none'}`, outcome: 'success' });
    this.emit();
  }

  /** Service address change. Location-scoped benefits and streaks follow it. */
  async setLocation(memberId: string, city: string) {
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    const region = (Object.keys(CITIES_BY_REGION) as Region[]).find((r) => CITIES_BY_REGION[r].includes(city));
    m.city = city;
    if (region) m.region = region;
    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'CHANGE_LOCATION', target: memberId, detail: `Service location set to ${city}`, outcome: 'success' });
    this.emit();
    return m;
  }

  markNotificationRead(memberId: string, id: string) {
    const list = this.notifications[memberId] ?? [];
    const n = list.find((x) => x.id === id);
    if (n) { n.read = true; this.emit(); }
  }

  /* ---------------- points economy ---------------- */

  private spendPoints(memberId: string, cost: number) {
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    const balance = estimatePoints(m);
    if (balance < cost) {
      throw new Error(`Not enough points - you have ${balance.toLocaleString()}, this costs ${cost.toLocaleString()}.`);
    }
    m.bonusPoints = (m.bonusPoints ?? 0) - cost;
  }

  async redeemPointsItem(memberId: string, item: PointsShopItem): Promise<PointsActivity> {
    await wait(650);
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    this.spendPoints(memberId, item.cost);
    const rec: PointsActivity = {
      id: `PTA-${Date.now().toString().slice(-8)}`,
      memberId, kind: 'shop', itemId: item.id, name: item.name,
      product: item.product, accent: item.accent, cost: item.cost,
      code: code(`${memberId}${item.id}${Date.now()}`),
      redeemedAt: nowIso(), expiresAt: addDays(item.days),
    };
    (this.pointsActivity[memberId] ??= []).unshift(rec);
    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'REDEEM_POINTS', target: item.name, detail: `${item.cost.toLocaleString()} points spent, code ${rec.code}`, outcome: 'success' });
    this.pushLedger(memberId, {
      at: rec.redeemedAt, kind: 'points_burn', title: item.name,
      detail: 'Redeemed with points', points: -item.cost, code: rec.code, accent: item.accent,
    });
    this.emit();
    return rec;
  }

  async enterSweepstakes(memberId: string): Promise<PointsActivity> {
    await wait(500);
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    this.spendPoints(memberId, SWEEPSTAKES.cost);
    const prize = SWEEPSTAKES.prizePool[Math.floor(Math.random() * SWEEPSTAKES.prizePool.length)];
    const rec: PointsActivity = {
      id: `PTA-${Date.now().toString().slice(-8)}`,
      memberId, kind: 'sweepstakes', itemId: prize.id, name: `2 Months of ${prize.name}`,
      product: prize.product, accent: prize.accent, cost: SWEEPSTAKES.cost,
      code: code(`${memberId}${prize.id}${Date.now()}`),
      redeemedAt: nowIso(), expiresAt: addDays(60),
    };
    (this.pointsActivity[memberId] ??= []).unshift(rec);
    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'ENTER_SWEEPSTAKES', target: SWEEPSTAKES.name, detail: `Won ${rec.name}, code ${rec.code}`, outcome: 'success' });
    this.pushLedger(memberId, {
      at: rec.redeemedAt, kind: 'points_burn', title: `Entered ${SWEEPSTAKES.name}`,
      detail: `Won ${rec.name}`, points: -SWEEPSTAKES.cost, code: rec.code, accent: prize.accent,
    });
    this.emit();
    return rec;
  }

  isSurveyDone(memberId: string, surveyId = SURVEY.id) {
    return (this.surveysCompleted[memberId] ?? []).includes(surveyId);
  }

  async completeSurvey(memberId: string, surveyId = SURVEY.id, reward = SURVEY.reward) {
    await wait(700);
    const m = this.members.find((x) => x.id === memberId);
    if (!m) throw new Error('No member');
    if (this.isSurveyDone(memberId, surveyId)) return m;
    m.bonusPoints = (m.bonusPoints ?? 0) + reward;
    (this.surveysCompleted[memberId] ??= []).push(surveyId);
    await this.recordAudit({ actor: `${m.firstName} ${m.lastName}`, role: 'Member', action: 'COMPLETE_SURVEY', target: surveyId, detail: `Earned ${reward.toLocaleString()} points`, outcome: 'success' });
    this.pushLedger(memberId, {
      at: nowIso(), kind: 'points_earn', title: SURVEY.title,
      detail: 'Survey completed', points: reward, accent: 'purple',
    });
    this.emit();
    return m;
  }

  pointsBalance(memberId: string): number {
    const m = this.members.find((x) => x.id === memberId);
    return m ? estimatePoints(m) : 0;
  }

  pushNotification(memberId: string, n: Omit<MemberNotification, 'id' | 'at' | 'read'>) {
    const list = this.notifications[memberId] ?? (this.notifications[memberId] = []);
    list.unshift({ ...n, id: `NTF-${Date.now()}${list.length}`, at: nowIso(), read: false });
    this.emit();
  }

  /* ---------------- audit ---------------- */

  async listAudit(limit = 50) { await wait(150); return this.audit.slice(0, limit); }
  async recordAudit(e: Omit<AuditEntry, 'id' | 'at'>) {
    const entry: AuditEntry = { ...e, id: `AUD-${Date.now()}${this.audit.length}`, at: nowIso() };
    this.audit = [entry, ...this.audit];
    return entry;
  }
}

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

export const mockClient = new MockRcxClient();
