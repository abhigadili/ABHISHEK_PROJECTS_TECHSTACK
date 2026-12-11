import type { ProductCode, Tier } from '../types';
import { SHOP_CATEGORY_META, type ShopDiscount, type ShopProduct } from '../mock/shopCatalog';
import { TIER_ORDER } from '@/lib/utils';

/**
 * Maps RCX's real `products` reference collection (GET /api/utils/products)
 * onto the Shop page's existing ShopProduct shape. Real products carry no
 * "requires" business rule, so none is invented. Membership pricing comes
 * from the product itself: `ext.includedFromTier` names the tier from which
 * the product is part of the membership (Peacock Premium from Gold), so the
 * Shop shows it at no cost to those members instead of the retail price.
 */

const atLeast = (tier: Tier, min: Tier) => TIER_ORDER.indexOf(tier) >= TIER_ORDER.indexOf(min);

const knownTier = (name?: string): Tier | undefined =>
  TIER_ORDER.find((t) => t.toLowerCase() === (name ?? '').toLowerCase());

interface CrudProductExt {
  serviceLine?: string;
  recurring?: boolean;
  redeemable?: boolean;
  unitValueUsd?: number;
  /** TierLevel enum value: the tier from which this product is included with membership */
  includedFromTier?: string;
}
interface CrudProduct {
  name: string;
  sku: string;
  desc?: string;
  cost?: number;
  category?: string;
  subcategory?: string;
  url?: string;
  ext?: CrudProductExt;
}

// Only the account-level services RCX tracks as tier-affecting ProductCodes -
// the rest (game passes, movie rentals, ...) are one-time redeemable items
// with no ProductCode of their own, same as the mock's accessory/parks items.
const SERVICE_LINE_CODE: Record<string, ProductCode> = {
  internet: 'INTERNET',
  mobile: 'MOBILE',
  tv: 'TV',
  ott: 'PEACOCK',
  home: 'SHIELD',
};

// Real category/subcategory pairs, joined into one grouping key - "Connectivity"
// alone would lump Internet and Mobile together, so the finer subcategory
// keeps each product line as its own Shop section. See SHOP_CATEGORY_META in
// mock/shopCatalog.ts for the friendly title each of these resolves to.
export function liveShopCategoryKey(category: string, subcategory?: string): string {
  const fine = subcategory ? `${category}::${subcategory}` : category;
  // Split by subcategory only where the Shop has a section for the pair;
  // otherwise the category is the section (so new subcategories added to
  // the tenant's catalog land in a named shelf, not a raw "A::B" key).
  return fine in SHOP_CATEGORY_META ? fine : category;
}

export function mapCrudProducts(raw: CrudProduct[]): ShopProduct[] {
  return raw
    .filter((p) => p.sku !== 'Missing Product' && !!p.category)
    .map((p) => {
      const line = p.ext?.serviceLine;
      const code = line ? SERVICE_LINE_CODE[line] : undefined;
      // Anything on a service line is a subscription on the account, whether
      // or not the record carries the recurring flag (Peacock's doesn't) -
      // that's what lets the Shop say "On your account" instead of offering
      // a service the member already has.
      const billing: ShopProduct['billing'] = p.ext?.recurring || line ? 'monthly' : 'one-time';
      // cost is the real price straight from the product record - it's set
      // for both recurring services and redeemable items now, so it always
      // takes priority over the older ext.unitValueUsd-only fallback.
      const price = p.cost ?? p.ext?.unitValueUsd ?? 0;
      const includedFrom = knownTier(p.ext?.includedFromTier);
      const discount = (tier: Tier): ShopDiscount | null =>
        includedFrom && atLeast(tier, includedFrom) && price > 0
          ? { label: `Included with ${includedFrom} membership`, amount: price, minTier: includedFrom }
          : null;
      return {
        id: p.sku,
        name: p.name,
        code,
        price,
        billing,
        description: p.desc ?? p.subcategory ?? p.category ?? '',
        image: p.url,
        perkId: liveShopCategoryKey(p.category as string, p.subcategory),
        discount,
      };
    });
}
