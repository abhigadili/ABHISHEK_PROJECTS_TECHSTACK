import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Member, Tier } from '@/services/rcx/types';

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));

/**
 * hex - brand spectrum, for fills and artwork
 * ink - the accessible ("alt") spectrum value, for text and icons on light
 * soft - tinted wash for artwork bands
 * text - foreground that sits on `hex`
 */
export const ACCENT: Record<string, { hex: string; ink: string; soft: string; text: string }> = {
  yellow: { hex: '#ffaa00', ink: '#8f5d00', soft: '#f2ead9', text: '#141417' },
  orange: { hex: '#f95600', ink: '#b33d00', soft: '#f2e1d9', text: '#ffffff' },
  red:    { hex: '#e6004a', ink: '#b7023c', soft: '#f2d9e1', text: '#ffffff' },
  purple: { hex: '#5a23b9', ink: '#481c94', soft: '#f1ecf8', text: '#ffffff' },
  blue:   { hex: '#1f69ff', ink: '#0051d0', soft: '#d9e1f2', text: '#ffffff' },
  green:  { hex: '#008558', ink: '#006851', soft: '#d9f2ea', text: '#ffffff' },
};

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const fmtDateLong = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export const daysLeft = (iso: string) =>
  Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));

/**
 * Colors sourced directly from Xfinity's real tier-breakdown assets
 * (CIX-9287 membership relaunch, assets.comcast.com) - sampled per-pixel from
 * each tier's official gradient image rather than guessed. Notably "Silver"
 * is not literal grey in the real brand system - it's an indigo-to-lavender
 * gradient, same family as Diamond but distinctly more muted/dark.
 */
/**
 * Per-tier palette. `hex` is the tier colour for fills (bars, avatars,
 * solid chips with `on` text). `ink` is the text colour to use on white or
 * on the pale `alt` background: darkened so it reads at body weight (Gold's
 * #d58f14 on #faf0da is under 2.5:1; its ink is over 5:1).
 */
export const TIER_STYLE: Record<string, { label: string; hex: string; ink: string; alt: string; on: string; grad: string }> = {
  Silver:   { label: 'Silver',   hex: '#5b4fa0', ink: '#3f3580', alt: '#ecebf5', on: '#ffffff', grad: 'linear-gradient(120deg,#271b63 0%,#4a3f82 55%,#847da7 100%)' },
  Gold:     { label: 'Gold',     hex: '#d58f14', ink: '#8a5300', alt: '#faf0da', on: '#ffffff', grad: 'linear-gradient(120deg,#52304b 0%,#8a5631 55%,#d58f14 100%)' },
  Platinum: { label: 'Platinum', hex: '#3c5fed', ink: '#2444c2', alt: '#dde3fc', on: '#ffffff', grad: 'linear-gradient(135deg,#180a5f 0%,#302d86 45%,#3c5fed 100%)' },
  Diamond:  { label: 'Diamond',  hex: '#7d33ea', ink: '#5a1fb5', alt: '#f0e6fb', on: '#ffffff', grad: 'linear-gradient(135deg,#3f10ad 0%,#5115b1 50%,#7d33ea 100%)' },
};

export const INTEREST_LABEL: Record<string, string> = {
  gaming: 'Gaming',
  movies: 'Movies & TV',
  sports: 'Sports',
  music:  'Music',
  streaming: 'Streaming',
};

export const TIER_ORDER: Tier[] = ['Silver', 'Gold', 'Platinum', 'Diamond'];

/**
 * Real Xfinity Membership tier qualification: tenure (years) OR active
 * service count, whichever qualifies the higher tier. Matches the published
 * rule at xfinity.com/membership - Silver 0-1yr/1 service, Gold >1-5yr/2,
 * Platinum >5-10yr/3, Diamond 10+yr/4. Tier is a derived value, never stored
 * independently, so it can't drift out of sync with tenure/services.
 */
export const TENURE_THRESHOLD: Record<Tier, number> = { Silver: 0, Gold: 1, Platinum: 5, Diamond: 10 };
export const SERVICE_THRESHOLD: Record<Tier, number> = { Silver: 1, Gold: 2, Platinum: 3, Diamond: 4 };

const tierByTenure = (years: number): Tier =>
  years >= 10 ? 'Diamond' : years > 5 ? 'Platinum' : years > 1 ? 'Gold' : 'Silver';
const tierByServices = (count: number): Tier =>
  count >= 4 ? 'Diamond' : count === 3 ? 'Platinum' : count === 2 ? 'Gold' : 'Silver';

export function deriveTier(tenureYears: number, serviceCount: number): Tier {
  const a = tierByTenure(tenureYears), b = tierByServices(serviceCount);
  return TIER_ORDER.indexOf(a) >= TIER_ORDER.indexOf(b) ? a : b;
}

export interface TierProgressInfo {
  current: Tier;
  next: Tier | null;
  /** 0..1, along whichever axis (tenure or services) is closer to qualifying */
  pct: number;
  label: string;
}

/** Progress toward the next tier, via whichever real qualifying path (tenure or services) is closer. */
export function computeTierProgress(tenureYears: number, serviceCount: number): TierProgressInfo {
  const current = deriveTier(tenureYears, serviceCount);
  const idx = TIER_ORDER.indexOf(current);
  if (idx === TIER_ORDER.length - 1) return { current, next: null, pct: 1, label: 'Top tier reached' };

  const next = TIER_ORDER[idx + 1];
  const yearsNeed = TENURE_THRESHOLD[next];
  const svcNeed = SERVICE_THRESHOLD[next];
  const yearsPct = Math.min(1, tenureYears / yearsNeed);
  const svcPct = Math.min(1, serviceCount / svcNeed);
  const pct = Math.max(yearsPct, svcPct);

  // Real qualifying rule is tenure OR services, whichever comes first - so the
  // "why" label always states both remaining paths, not just the closer one.
  const remainingYears = Math.max(0, yearsNeed - tenureYears);
  const remainingSvc = Math.max(0, svcNeed - serviceCount);
  const yearsText = remainingYears <= 0 ? null
    : remainingYears < 1 ? `${Math.max(1, Math.ceil(remainingYears * 12))} mo`
    : `${remainingYears.toFixed(1)} yrs`;
  const svcText = remainingSvc <= 0 ? null
    : `${remainingSvc} more service${remainingSvc > 1 ? 's' : ''}`;

  const label = !yearsText && !svcText ? `Ready for ${next}`
    : yearsText && svcText ? `${yearsText} or ${svcText} to reach ${next}`
    : `${yearsText ?? svcText} to reach ${next}`;

  return { current, next, pct, label };
}

/** points-per-engagement-point, chosen so the numbers land clean; this is purely
 * ReactorCX's redeemable-points layer now - independent of tier qualification. */
const POINTS_PER_SCORE = 120;
export const pointsForScore = (score: number) => Math.round(score * POINTS_PER_SCORE);

/** Single source of truth for a member's reward-point balance across the app. */
export function estimatePoints(m: Member): number {
  if (m.pointsBalance != null) return m.pointsBalance;
  let h = 0;
  for (let i = 0; i < m.id.length; i++) h = (h * 31 + m.id.charCodeAt(i)) >>> 0;
  const bonus = h % 240;
  const base = pointsForScore(m.engagementScore) + bonus;
  return Math.max(0, base + (m.bonusPoints ?? 0));
}
