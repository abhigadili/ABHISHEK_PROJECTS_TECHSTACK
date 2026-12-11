import type { Benefit, EligibilityRule, Guardrails } from '../types';

const iso = (d: Date) => d.toISOString();
const NOW = new Date('2026-08-24T12:00:00Z');
const plusDays = (n: number) => iso(new Date(NOW.getTime() + n * 86400000));

const rule = (p: Partial<EligibilityRule>): EligibilityRule => ({
  who:   { tiers: [], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [], ...(p.who ?? {}) },
  where: { regions: [], cities: [], ...(p.where ?? {}) },
  when:  { startDate: null, endDate: null, daysOfWeek: [], ...(p.when ?? {}) },
  what:  { productsAll: [], productsAny: [], excludeRedeemedWithinDays: null, ...(p.what ?? {}) },
});

const guard = (p: Partial<Guardrails> = {}): Guardrails => ({
  redemptionsPerMember: 1, totalInventory: null, inventoryUsed: 0,
  budgetCeiling: null, coolOffDays: null, ...p,
});

const base = {
  status: 'published' as const,
  environment: 'PROD' as const,
  version: 1,
  createdBy: 'Loyalty Marketing',
  createdAt: plusDays(-30),
  updatedAt: plusDays(-2),
};

/**
 * The benefit catalogue as configured in ReactorCX.
 * In the live integration this comes from GET /v1/benefits.
 */
export const BENEFITS: Benefit[] = [
  // ---- UC1: the benefit built live on stage. Gold, entertainment, 30 days. ----
  {
    ...base,
    id: 'BNF-ENT-30',
    name: 'Netflix Premium - On Us',
    description: '30 days of Netflix Premium, on us. Stream on up to four screens in Ultra HD.',
    category: 'entertainment',
    accent: 'red',
    durationDays: 30,
    validFrom: plusDays(0),
    validTo: plusDays(90),
    eligibility: rule({ who: { tiers: ['Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] } }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 25000, inventoryUsed: 18342 }),
    createdBy: 'Marketing',
    createdAt: plusDays(0),
    version: 1,
  },

  // ---- UC2: Philadelphia Diamond, Internet+Mobile, not redeemed in 12mo ----
  {
    ...base,
    id: 'BNF-PHL-DIA',
    name: 'Diamond Nights - Philadelphia',
    description: 'Two premium seats to a Philadelphia home game, plus lounge access.',
    category: 'partner',
    accent: 'purple',
    durationDays: 45,
    validFrom: plusDays(0),
    validTo: plusDays(120),
    eligibility: rule({
      who:   { tiers: ['Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] },
      where: { regions: [], cities: ['Philadelphia'] },
      what:  { productsAll: ['INTERNET', 'MOBILE'], productsAny: [], excludeRedeemedWithinDays: 365 },
    }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 400, inventoryUsed: 271 }),
  },

  // ---- UC4: personalisation pair - same tier, different affinity ----
  {
    ...base,
    id: 'BNF-GAMING',
    name: 'Game Pass Ultimate - 3 Months',
    description: 'Three months of Game Pass Ultimate. Hundreds of titles, day-one releases.',
    category: 'entertainment',
    accent: 'green',
    durationDays: 90,
    validFrom: plusDays(0),
    validTo: plusDays(120),
    eligibility: rule({ who: { tiers: ['Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: ['gaming'] } }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 12000, inventoryUsed: 4180 }),
  },
  {
    ...base,
    id: 'BNF-MOVIES',
    name: 'Fandango - Movie On Us',
    description: 'One ticket to any film, any screen, any night. Redeem at Fandango checkout.',
    category: 'entertainment',
    accent: 'orange',
    durationDays: 60,
    validFrom: plusDays(0),
    validTo: plusDays(120),
    eligibility: rule({ who: { tiers: ['Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: ['movies'] } }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 30000, inventoryUsed: 9902 }),
  },

  // ---- UC9: the Thursday benefit that breaks (inventory exhausted) ----
  {
    ...base,
    id: 'BNF-THU',
    name: 'Thursday Night Drop',
    description: 'A limited drop every Thursday. First come, first served.',
    category: 'entertainment',
    accent: 'yellow',
    durationDays: 7,
    validFrom: plusDays(0),
    validTo: plusDays(60),
    eligibility: rule({
      who:  { tiers: ['Silver', 'Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] },
      when: { startDate: null, endDate: null, daysOfWeek: ['Thu'] },
    }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 5000, inventoryUsed: 5000 }), // exhausted
  },

  // ---- broad-base benefits so the hub is never thin ----
  {
    ...base,
    id: 'BNF-PEACOCK',
    name: 'Peacock Premium - 60 Days',
    description: 'Two months of Peacock Premium. Live sports, originals, and next-day TV.',
    category: 'entertainment',
    accent: 'blue',
    durationDays: 60,
    validFrom: plusDays(0),
    validTo: plusDays(150),
    eligibility: rule({ who: { tiers: ['Silver', 'Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] } }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 100000, inventoryUsed: 41203 }),
  },
  {
    ...base,
    id: 'BNF-SPEED',
    name: 'Speed Boost - 90 Days',
    description: 'Step up to the next Internet tier for 90 days. No equipment change needed.',
    category: 'connectivity',
    accent: 'blue',
    durationDays: 90,
    validFrom: plusDays(0),
    validTo: plusDays(180),
    eligibility: rule({
      who:  { tiers: ['Silver', 'Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] },
      what: { productsAll: ['INTERNET'], productsAny: [], excludeRedeemedWithinDays: null },
    }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: null, inventoryUsed: 0 }),
  },
  {
    ...base,
    id: 'BNF-SHIELD',
    name: 'Xfinity Shield - 3 Months Free',
    description: 'Three months of intelligent home protection across every device on your network.',
    category: 'service',
    accent: 'purple',
    durationDays: 90,
    validFrom: plusDays(0),
    validTo: plusDays(180),
    eligibility: rule({
      who:  { tiers: ['Gold', 'Platinum', 'Diamond'], minTenureYears: null, maxTenureYears: null, minEngagement: null, affinities: [] },
      what: { productsAll: ['INTERNET'], productsAny: [], excludeRedeemedWithinDays: null },
    }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 8000, inventoryUsed: 6614 }),
  },

  // ---- UC3 / UC10: unlocked by adding Mobile ----
  {
    ...base,
    id: 'BNF-MOBILE-WELCOME',
    name: 'Mobile Welcome - Unlimited Data Month',
    description: 'A full month of unlimited data on every line, on us. Applied to your next bill.',
    category: 'connectivity',
    accent: 'green',
    durationDays: 30,
    validFrom: plusDays(0),
    validTo: plusDays(120),
    eligibility: rule({
      what: { productsAll: ['MOBILE'], productsAny: [], excludeRedeemedWithinDays: null },
    }),
    guardrails: guard({ redemptionsPerMember: 1, totalInventory: 50000, inventoryUsed: 12040 }),
  },
];

/** Brand-spectrum artwork per benefit. Kept out of the type so it stays presentational. */
export const BRAND_MARK: Record<string, string> = {
  'BNF-ENT-30': 'NETFLIX',
  'BNF-GAMING': 'GAME PASS',
  'BNF-MOVIES': 'FANDANGO',
  'BNF-PEACOCK': 'PEACOCK',
  'BNF-SHIELD': 'XFINITY SHIELD',
  'BNF-SPEED': 'XFINITY INTERNET',
  'BNF-PHL-DIA': 'XFINITY REWARDS',
  'BNF-THU': 'XFINITY REWARDS',
  'BNF-MOBILE-WELCOME': 'XFINITY MOBILE',
};
