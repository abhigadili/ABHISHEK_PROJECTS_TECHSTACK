import type { Member, Tier, ProductCode, Region, Interest, BehaviourSignal } from '../types';
import { deriveTier } from '@/lib/utils';

/** Deterministic PRNG so the demo is identical on every run. */
function mulberry32(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20260824);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const chance = (p: number) => rnd() < p;

export const REGIONS: Region[] = ['Northeast', 'Southeast', 'Central', 'West', 'Mountain'];

export const CITIES_BY_REGION: Record<Region, string[]> = {
  Northeast: ['Philadelphia', 'Boston', 'Hartford', 'Pittsburgh', 'Baltimore', 'Newark'],
  Southeast: ['Atlanta', 'Miami', 'Nashville', 'Charleston', 'Jacksonville'],
  Central:   ['Chicago', 'Detroit', 'Minneapolis', 'Indianapolis', 'St. Louis'],
  West:      ['Seattle', 'Portland', 'San Francisco', 'Sacramento', 'Fresno'],
  Mountain:  ['Denver', 'Salt Lake City', 'Albuquerque', 'Boise'],
};

export const ALL_CITIES = Object.values(CITIES_BY_REGION).flat();

export const PRODUCTS: { code: ProductCode; label: string }[] = [
  { code: 'INTERNET', label: 'Xfinity Internet' },
  { code: 'MOBILE',   label: 'Xfinity Mobile' },
  { code: 'TV',       label: 'Xfinity TV' },
  { code: 'VOICE',    label: 'Xfinity Voice' },
  { code: 'SHIELD',   label: 'Xfinity Shield' },
  { code: 'PEACOCK',  label: 'Peacock Premium' },
];

export const TIERS: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];

const FIRST = ['James','Maria','Robert','Linda','Michael','Patricia','David','Jennifer','Chris','Ashley','Daniel','Nicole','Marcus','Aisha','Kevin','Sofia','Brian','Danielle','Andre','Rachel','Tyler','Priya','Jordan','Elena','Omar','Grace','Victor','Naomi','Luis','Chloe','Devon','Hannah','Malik','Rosa','Ethan','Simone'];
const LAST  = ['Carter','Nguyen','Brooks','Alvarez','Whitfield','Okafor','Delgado','Sanders','Ramirez','Bennett','Kowalski','Hayes','Osei','Lindgren','Vargas','Bloom','Ferreira','Ashford','Mbeki','Castellano','Doyle','Rahman','Pierce','Novak','Silva','Winters','Adeyemi','Marchetti','Ruiz','Calloway'];

const AFFINITIES: Interest[] = ['gaming', 'movies', 'sports', 'music'];

/**
 * Observed first-party signals per interest. These are the kinds of signals a
 * Comcast programme genuinely has: streaming genre mix, app launches on X1,
 * PPV purchases, past redemptions, network/device patterns.
 */
const SIGNAL_BANK: Record<Interest, BehaviourSignal[]> = {
  gaming: [
    { interest: 'gaming', label: 'Console traffic on home network', detail: 'Sustained low-latency sessions, 4-6 nights a week', weight: .9 },
    { interest: 'gaming', label: 'Game streaming apps on X1',       detail: '18 launches in the last 30 days',           weight: .7 },
    { interest: 'gaming', label: 'Speed tier upgrade',              detail: 'Moved to Gigabit citing gaming',            weight: .5 },
  ],
  movies: [
    { interest: 'movies', label: 'Peacock genre mix',   detail: '74% film and scripted drama over 90 days', weight: .9 },
    { interest: 'movies', label: 'PPV rentals',         detail: '4 new-release rentals this quarter',       weight: .7 },
    { interest: 'movies', label: 'Past redemption',     detail: 'Redeemed a cinema benefit last season',    weight: .6 },
  ],
  sports: [
    { interest: 'sports', label: 'Live sports hours',   detail: '62% of viewing is live sport',             weight: .9 },
    { interest: 'sports', label: 'Team channel adds',   detail: 'Added the regional sports package',        weight: .7 },
    { interest: 'sports', label: 'Mobile viewing',      detail: 'Streams games away from home weekly',      weight: .5 },
  ],
  music: [
    { interest: 'music',  label: 'Music app launches',  detail: '31 sessions on music apps this month',     weight: .8 },
    { interest: 'music',  label: 'Concert PPV',         detail: 'Bought two live-event streams',            weight: .6 },
    { interest: 'music',  label: 'Audio-first evenings',detail: 'Audio dominates 7-10pm weekday usage',     weight: .5 },
  ],
  streaming: [
    { interest: 'streaming', label: 'Streaming app hours',  detail: 'Peacock and partner apps lead evening viewing', weight: .9 },
    { interest: 'streaming', label: 'Multi-device sessions',detail: 'Streams on 3+ devices in a typical week',       weight: .6 },
    { interest: 'streaming', label: 'Binge patterns',       detail: 'Full-season runs over weekends',                weight: .5 },
  ],
};

export const signalsFor = (i: Interest) => SIGNAL_BANK[i];

/**
 * Tier is derived (see lib/utils.deriveTier), never rolled directly - so
 * product count has to come first. A light tenure correlation (longer-tenured
 * customers tend to have picked up more services) keeps the distribution
 * realistic without making tier circular.
 */
function rollProducts(tenureYears: number): ProductCode[] {
  const out: ProductCode[] = ['INTERNET']; // effectively everyone
  const lift = Math.min(0.35, tenureYears / 40);
  if (chance(0.42 + lift)) out.push('MOBILE');
  if (chance(0.36 + lift)) out.push('TV');
  if (chance(0.18 + lift * 0.5)) out.push('VOICE');
  if (chance(0.15 + lift)) out.push('SHIELD');
  if (chance(0.28 + lift)) out.push('PEACOCK');
  return out;
}

function daysAgoIso(d: number) {
  const t = new Date('2026-08-24T12:00:00Z').getTime() - d * 86400000;
  return new Date(t).toISOString();
}

function build(count: number): Member[] {
  const list: Member[] = [];
  for (let i = 0; i < count; i++) {
    const region = pick(REGIONS);
    const city = pick(CITIES_BY_REGION[region]);
    const tenureYears = Math.round((rnd() ** 1.7) * 28 * 10) / 10;
    const products = rollProducts(tenureYears);
    const tier = deriveTier(tenureYears, products.length);
    // ~38% have never redeemed or last redeemed >1yr ago - matters for UC2
    const redeemedRoll = rnd();
    const lastRedemptionAt =
      redeemedRoll < 0.18 ? null : daysAgoIso(Math.floor((redeemedRoll - 0.18) ** 1.4 * 900) + 1);

    const first = pick(FIRST), last = pick(LAST);
    const aff = pick(AFFINITIES);
    list.push({
      id: `MBR-${(100000 + i).toString()}`,
      firstName: first,
      lastName: last,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i % 97}@example.com`,
      tier,
      hiddenTier: tier === 'Diamond' && tenureYears >= 20 ? 'Founders Circle' : null,
      region,
      city,
      products,
      tenureYears,
      lastRedemptionAt,
      // purely a points-earning-activity signal now - tier no longer depends on it
      engagementScore: Math.min(100, Math.round(rnd() * 75 + 15)),
      affinity: aff,
      interests: [aff],
      signals: SIGNAL_BANK[aff].slice(0, 2),
      enrolledAt: daysAgoIso(Math.floor(rnd() * 3200) + 30),
    });
  }
  return list;
}

export const MEMBERS: Member[] = build(2400);

/** Keep affinity, declared interests and observed signals consistent. */
function setInterest(m: Member, i: Interest) {
  m.affinity = i;
  m.interests = [i];
  m.signals = SIGNAL_BANK[i];
}

/**
 * Hand-placed demo members. These are the ones walked through on stage, so they
 * are pinned to exact attribute values rather than left to the generator.
 */
export const CAST = {
  /** qualifies for the Philadelphia Diamond benefit */
  eligible: (() => {
    const m = MEMBERS[7];
    m.id = 'MBR-100007'; m.firstName = 'Denise'; m.lastName = 'Whitfield';
    m.email = 'denise.whitfield@example.com';
    m.region = 'Northeast'; m.city = 'Philadelphia';
    // 3 services + 8 yrs -> Platinum both ways, one service short of Diamond
    m.products = ['INTERNET', 'MOBILE', 'TV'];
    m.tenureYears = 8.0; m.lastRedemptionAt = null; m.engagementScore = 74;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'movies'); m.hiddenTier = null;
    return m;
  })(),
  /** same tier + city, but redeemed 3 months ago -> ineligible */
  ineligible: (() => {
    const m = MEMBERS[19];
    m.id = 'MBR-100019'; m.firstName = 'Marcus'; m.lastName = 'Okafor';
    m.email = 'marcus.okafor@example.com';
    m.region = 'Northeast'; m.city = 'Philadelphia';
    // Diamond via tenure (10+ yrs), independent of a 3-service Platinum-only profile
    m.products = ['INTERNET', 'MOBILE', 'SHIELD'];
    m.tenureYears = 10.5; m.lastRedemptionAt = daysAgoIso(92); m.engagementScore = 71;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'sports'); m.hiddenTier = null;
    return m;
  })(),
  /** edge case: 20+ yr Diamond, hidden tier, no Mobile */
  edge: (() => {
    const m = MEMBERS[31];
    m.id = 'MBR-100031'; m.firstName = 'Rosa'; m.lastName = 'Castellano';
    m.email = 'rosa.castellano@example.com';
    m.region = 'Northeast'; m.city = 'Philadelphia';
    m.products = ['INTERNET', 'TV', 'VOICE'];
    m.tenureYears = 23.8; m.lastRedemptionAt = daysAgoIso(410); m.engagementScore = 64;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'music'); m.hiddenTier = 'Founders Circle';
    return m;
  })(),
  /** Gold + gaming affinity - personalisation pair A (UC4) */
  goldGaming: (() => {
    const m = MEMBERS[44];
    m.id = 'MBR-100044'; m.firstName = 'Devon'; m.lastName = 'Pierce';
    m.email = 'devon.pierce@example.com';
    m.region = 'Northeast'; m.city = 'Boston';
    // 2 services + 4.2 yrs -> Gold both ways
    m.products = ['INTERNET', 'MOBILE'];
    m.tenureYears = 4.2; m.lastRedemptionAt = daysAgoIso(500); m.engagementScore = 79;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'gaming'); m.hiddenTier = null;
    return m;
  })(),
  /** Gold + movies affinity - personalisation pair B (UC4) */
  goldMovies: (() => {
    const m = MEMBERS[58];
    m.id = 'MBR-100058'; m.firstName = 'Priya'; m.lastName = 'Rahman';
    m.email = 'priya.rahman@example.com';
    m.region = 'Northeast'; m.city = 'Boston';
    // matches Devon's profile exactly (2 services, similar tenure) so the
    // personalisation pair differs ONLY on declared interest, nothing else
    m.products = ['INTERNET', 'MOBILE'];
    m.tenureYears = 3.8; m.lastRedemptionAt = daysAgoIso(620); m.engagementScore = 82;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'movies'); m.hiddenTier = null;
    return m;
  })(),
  /** Silver about to fast-track to Gold on Mobile add (UC3 / UC10) */
  fastTrack: (() => {
    const m = MEMBERS[63];
    m.id = 'MBR-100063'; m.firstName = 'Elena'; m.lastName = 'Vargas';
    m.email = 'elena.vargas@example.com';
    m.region = 'Northeast'; m.city = 'Philadelphia';
    // 1 service + <1 yr -> Silver both ways; adding Mobile alone (2 services)
    // is enough to cross into Gold, live, on stage
    m.products = ['INTERNET'];
    m.tenureYears = 0.8; m.lastRedemptionAt = daysAgoIso(240); m.engagementScore = 41;
    m.tier = deriveTier(m.tenureYears, m.products.length);
    setInterest(m, 'movies'); m.hiddenTier = null;
    return m;
  })(),
};
