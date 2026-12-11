import type {
  Member, Benefit, EligibilityRule, EligibilityTrace, AudienceBreakdown,
} from '../types';

const NOW = () => new Date();

/** Declared interests win; fall back to the inferred affinity. */
export const memberInterests = (m: Member) =>
  m.interests?.length ? m.interests : [m.affinity];

const daysSince = (iso: string | null) =>
  iso === null ? Infinity : (NOW().getTime() - new Date(iso).getTime()) / 86400000;

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/* ---------- clause evaluators ---------- */

export function passesWho(m: Member, r: EligibilityRule): boolean {
  const w = r.who;
  if (w.tiers.length && !w.tiers.includes(m.tier)) return false;
  if (w.minTenureYears != null && m.tenureYears < w.minTenureYears) return false;
  if (w.maxTenureYears != null && m.tenureYears > w.maxTenureYears) return false;
  if (w.minEngagement != null && m.engagementScore < w.minEngagement) return false;
  if (w.affinities?.length && !w.affinities.some((a) => memberInterests(m).includes(a))) return false;
  return true;
}

export function passesWhere(m: Member, r: EligibilityRule): boolean {
  const w = r.where;
  if (w.cities.length) return w.cities.includes(m.city);
  if (w.regions.length) return w.regions.includes(m.region);
  return true;
}

export function passesWhen(_m: Member, r: EligibilityRule, at = NOW()): boolean {
  const w = r.when;
  if (w.startDate && at < new Date(w.startDate)) return false;
  if (w.endDate && at > new Date(w.endDate)) return false;
  if (w.daysOfWeek.length && !w.daysOfWeek.includes(DOW[at.getDay()] as never)) return false;
  return true;
}

export function passesWhat(m: Member, r: EligibilityRule): boolean {
  const w = r.what;
  if (w.productsAll.length && !w.productsAll.every((p) => m.products.includes(p))) return false;
  if (w.productsAny.length && !w.productsAny.some((p) => m.products.includes(p))) return false;
  if (w.excludeRedeemedWithinDays != null && daysSince(m.lastRedemptionAt) < w.excludeRedeemedWithinDays) return false;
  return true;
}

export function isEligible(m: Member, r: EligibilityRule, at = NOW()): boolean {
  return passesWho(m, r) && passesWhere(m, r) && passesWhen(m, r, at) && passesWhat(m, r);
}

/* ---------- audience ---------- */

export function evaluateAudience(members: Member[], rule: EligibilityRule): AudienceBreakdown {
  const t0 = performance.now();
  const matched: Member[] = [];
  let who = 0, where = 0, when = 0, what = 0;

  for (const m of members) {
    if (passesWho(m, rule)) who++;
    if (passesWhere(m, rule)) where++;
    if (passesWhen(m, rule)) when++;
    if (passesWhat(m, rule)) what++;
    if (isEligible(m, rule)) matched.push(m);
  }

  return {
    total: members.length,
    matched: matched.length,
    byClause: { who, where, when, what },
    sample: matched.slice(0, 8),
    evaluatedInMs: Math.round((performance.now() - t0) * 100) / 100,
  };
}

/* ---------- explainability: "why does this member qualify?" ---------- */

export function traceMember(m: Member, b: Benefit, at = NOW()): EligibilityTrace {
  const r = b.eligibility;
  const g = b.guardrails;
  const checks: EligibilityTrace['checks'] = [];

  const tierOk = !r.who.tiers.length || r.who.tiers.includes(m.tier);
  checks.push({
    clause: 'WHO', label: 'Tier', passed: tierOk,
    detail: r.who.tiers.length
      ? `Member is ${m.tier}; rule requires ${r.who.tiers.join(' or ')}`
      : 'No tier restriction',
  });

  if (r.who.minTenureYears != null) {
    checks.push({
      clause: 'WHO', label: 'Tenure', passed: m.tenureYears >= r.who.minTenureYears,
      detail: `${m.tenureYears.toFixed(1)} yrs on account; rule requires ${r.who.minTenureYears}+`,
    });
  }

  if (r.who.minEngagement != null) {
    checks.push({
      clause: 'WHO', label: 'Engagement', passed: m.engagementScore >= r.who.minEngagement,
      detail: `Engagement ${m.engagementScore}; rule requires ${r.who.minEngagement}+`,
    });
  }

  if (r.who.affinities?.length) {
    checks.push({
      clause: 'WHO', label: 'Interest', passed: r.who.affinities.some((a) => memberInterests(m).includes(a)),
      detail: `Member interests: ${memberInterests(m).join(', ')}; rule targets ${r.who.affinities.join(' or ')}`,
    });
  }

  const whereOk = passesWhere(m, r);
  checks.push({
    clause: 'WHERE', label: r.where.cities.length ? 'City' : 'Region', passed: whereOk,
    detail: r.where.cities.length
      ? `Member in ${m.city}; rule targets ${r.where.cities.join(', ')}`
      : r.where.regions.length
      ? `Member in ${m.region}; rule targets ${r.where.regions.join(', ')}`
      : 'No location restriction',
  });

  const whenOk = passesWhen(m, r, at);
  checks.push({
    clause: 'WHEN', label: 'Active window', passed: whenOk,
    detail: r.when.daysOfWeek.length
      ? `Today is ${DOW[at.getDay()]}; rule active ${r.when.daysOfWeek.join(', ')}`
      : r.when.endDate
      ? `Runs to ${new Date(r.when.endDate).toLocaleDateString()}`
      : 'Always active',
  });

  if (r.what.productsAll.length) {
    const ok = r.what.productsAll.every((p) => m.products.includes(p));
    checks.push({
      clause: 'WHAT', label: 'Products held', passed: ok,
      detail: `Holds ${m.products.join(' + ')}; rule requires ${r.what.productsAll.join(' + ')}`,
    });
  }

  if (r.what.excludeRedeemedWithinDays != null) {
    const d = daysSince(m.lastRedemptionAt);
    checks.push({
      clause: 'WHAT', label: 'Redemption recency', passed: d >= r.what.excludeRedeemedWithinDays,
      detail: m.lastRedemptionAt
        ? `Last redeemed ${Math.floor(d)} days ago; rule excludes within ${r.what.excludeRedeemedWithinDays}`
        : 'Never redeemed - passes',
    });
  }

  if (g.totalInventory != null) {
    const left = g.totalInventory - g.inventoryUsed;
    checks.push({
      clause: 'GUARDRAIL', label: 'Inventory', passed: left > 0,
      detail: left > 0
        ? `${left.toLocaleString()} of ${g.totalInventory.toLocaleString()} remaining`
        : `Exhausted - 0 of ${g.totalInventory.toLocaleString()} remaining`,
    });
  }

  return { memberId: m.id, eligible: checks.every((c) => c.passed), checks };
}
