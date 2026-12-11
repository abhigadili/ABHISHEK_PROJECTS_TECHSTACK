import type { ProductCode, Tier } from '../types';
import { TIER_ORDER } from '@/lib/utils';

const atLeast = (tier: Tier, min: Tier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(min);

export interface ShopDiscount {
  label: string;
  amount: number;
  /** the minimum tier that unlocks this discount, so checkout can explain "why" */
  minTier: Tier;
}

// Was a closed union of the three mock categories; widened to `string` so the
// live adapter can group by RCX's real product categories too (Shop.tsx now
// groups by whatever keys are actually present, not a fixed list).
export type ShopCategory = string;

export interface ShopProduct {
  id: string;
  name: string;
  /** a real membership-eligible service (adds to the account, counts toward
   * tier); omitted for physical/accessory items that don't affect tier */
  code?: ProductCode;
  price: number;
  billing: 'monthly' | 'one-time';
  description: string;
  /** product photo (live/RCX-backed catalog only) - undefined in mock mode */
  image?: string;
  /** must already own (or have in cart) this product for this item to be purchasable */
  requires?: ProductCode;
  /** the Membership perk (perks.ts) this discount is drawn from, shown as a cross-reference */
  perkId: ShopCategory;
  discount: (tier: Tier) => ShopDiscount | null;
}

/** % off, gated at minTier - used for Universal Parks tickets and mobile accessories. */
const pctOff = (price: number, pct: number, minTier: Tier) => (tier: Tier): ShopDiscount | null =>
  atLeast(tier, minTier) ? { label: `${pct}% off`, amount: +(price * pct / 100).toFixed(2), minTier } : null;

/** Flat-dollar smartwatch discount - $150 off at Gold, $299.99 off at Platinum & Diamond. */
const watchDiscount = (tier: Tier): ShopDiscount | null =>
  atLeast(tier, 'Platinum') ? { label: '$299.99 off', amount: 299.99, minTier: 'Platinum' }
  : atLeast(tier, 'Gold') ? { label: '$150 off', amount: 150, minTier: 'Gold' }
  : null;

export const SHOP_CATEGORY_META: Record<ShopCategory, { title: string; sub: string }> = {
  parks: { title: 'Universal Parks tickets', sub: '15% off tickets and packages - Silver and up' },
  accessories: { title: 'Mobile accessories', sub: '50% off - Gold and up, Xfinity Mobile members' },
  smartwatch: { title: 'Smartwatches', sub: 'Up to $299.99 off - Gold and up, Xfinity Mobile members' },

  // Live catalog groups - keyed by liveShopCategoryKey(category, subcategory)
  // in http/liveProducts.ts, since RCX's real `products` reference data
  // separates e.g. Internet from Mobile rather than one "Connectivity" bucket.
  'Connectivity::Internet': { title: 'Internet', sub: 'Xfinity Internet plans' },
  'Connectivity::Mobile': { title: 'Mobile', sub: 'Xfinity Mobile plans' },
  'Entertainment Svc::TV': { title: 'TV', sub: 'Xfinity TV packages' },
  'Entertainment Svc::Streaming': { title: 'Streaming', sub: 'Included and add-on streaming' },
  'Entertainment Item::Gaming': { title: 'Gaming perks', sub: 'Redeemable gaming rewards' },
  'Entertainment Item::Movies': { title: 'Movie rentals', sub: 'On-demand movie rewards' },
  'Entertainment Item::Streaming': { title: 'Streaming passes', sub: 'Limited-time streaming rewards' },
  'Home::Security': { title: 'Home security', sub: 'Protect your home' },
  // Accessories are one section whatever their subcategory (Cases, Chargers,
  // Audio) - three shelves of one product each would read as clutter.
  'Mobile Accessory': { title: 'Mobile accessories', sub: 'Cases, chargers and audio for Xfinity Mobile' },
};

export const SHOP_CATALOG: ShopProduct[] = [
  // ---------------- Universal Parks ticket discounts ----------------
  {
    id: 'SHOP-PARKS-1DAY', name: 'Universal Orlando 1-Day Base Ticket', price: 129, billing: 'one-time',
    description: 'One-day admission to one park at Universal Orlando Resort.',
    perkId: 'parks', discount: pctOff(129, 15, 'Silver'),
  },
  {
    id: 'SHOP-PARKS-2DAY-P2P', name: 'Universal Orlando 2-Day Park-to-Park', price: 219, billing: 'one-time',
    description: 'Two days, same-day access to both parks plus Volcano Bay.',
    perkId: 'parks', discount: pctOff(219, 15, 'Silver'),
  },
  {
    id: 'SHOP-PARKS-HOLLYWOOD', name: 'Universal Studios Hollywood 1-Day', price: 109, billing: 'one-time',
    description: 'General admission for one day at Universal Studios Hollywood.',
    perkId: 'parks', discount: pctOff(109, 15, 'Silver'),
  },
  {
    id: 'SHOP-PARKS-ANNUAL', name: 'Universal Orlando Seasonal Annual Pass', price: 299, billing: 'one-time',
    description: 'A full year of admission with blockout dates, plus parking discounts.',
    perkId: 'parks', discount: pctOff(299, 15, 'Silver'),
  },

  // ---------------- 50% off mobile accessories ----------------
  {
    id: 'SHOP-ACC-CASE', name: 'Phone Case & Screen Protector Bundle', price: 49.99, billing: 'one-time',
    description: 'Drop-tested case with a tempered-glass screen protector.',
    requires: 'MOBILE', perkId: 'accessories', discount: pctOff(49.99, 50, 'Gold'),
  },
  {
    id: 'SHOP-ACC-CHARGER', name: 'Fast Wall Charger (25W)', price: 29.99, billing: 'one-time',
    description: 'USB-C fast charging block for supported phones.',
    requires: 'MOBILE', perkId: 'accessories', discount: pctOff(29.99, 50, 'Gold'),
  },
  {
    id: 'SHOP-ACC-EARBUDS', name: 'Wireless Earbuds', price: 79.99, billing: 'one-time',
    description: 'Bluetooth earbuds with charging case, up to 24-hour battery.',
    requires: 'MOBILE', perkId: 'accessories', discount: pctOff(79.99, 50, 'Gold'),
  },
  {
    id: 'SHOP-ACC-POWERBANK', name: 'Portable Power Bank (10,000 mAh)', price: 44.99, billing: 'one-time',
    description: 'Slim power bank with dual USB-C fast-charge ports.',
    requires: 'MOBILE', perkId: 'accessories', discount: pctOff(44.99, 50, 'Gold'),
  },

  // ---------------- Smartwatch discounts (Xfinity Mobile members only) ----------------
  {
    id: 'SHOP-WATCH-XM1', name: 'Xfinity Mobile Smartwatch', price: 399.99, billing: 'one-time',
    description: 'Cellular smartwatch, stay connected without your phone nearby.',
    requires: 'MOBILE', perkId: 'smartwatch', discount: watchDiscount,
  },
  {
    id: 'SHOP-WATCH-APPLE-SE', name: 'Apple Watch SE', price: 249.99, billing: 'one-time',
    description: 'GPS + Cellular, activity tracking and notifications.',
    requires: 'MOBILE', perkId: 'smartwatch', discount: watchDiscount,
  },
  {
    id: 'SHOP-WATCH-GALAXY7', name: 'Samsung Galaxy Watch 7', price: 349.99, billing: 'one-time',
    description: 'Advanced health tracking with LTE connectivity.',
    requires: 'MOBILE', perkId: 'smartwatch', discount: watchDiscount,
  },
  {
    id: 'SHOP-WATCH-KIDS', name: 'Kids Smartwatch (GPS Tracker)', price: 149.99, billing: 'one-time',
    description: 'Location tracking and calling for your child, on its own line.',
    requires: 'MOBILE', perkId: 'smartwatch', discount: watchDiscount,
  },
];
