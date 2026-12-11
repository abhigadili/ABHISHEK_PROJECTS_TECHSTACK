import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingCart, Check, Lock, X, Loader2, PartyPopper, Minus, Plus } from 'lucide-react';
import type { MemberView, OrderLine, ProductCode } from '@/services/rcx/types';
import { listShopProducts } from '@/services/rcx';
import { SHOP_CATEGORY_META, type ShopCategory, type ShopProduct } from '@/services/rcx/mock/shopCatalog';
import { MARKS } from '../components/brands';
import { FilterChips } from '../components/FilterChips';
import { useAppBarHeight, useScrolled } from '@/hooks/useStickyBar';
import { ProductGridSkeleton } from '../skeletons/ShopSkeleton';
import { RefreshButton } from '../components/RefreshButton';

// One line per distinct product - the shop grid can only add a product once
// (see addToCart), quantity beyond that is adjusted in the checkout modal.
interface CartLine { product: ShopProduct; qty: number }

// Explicit display order so sections read logically (services first, then
// redeemable perks) instead of whatever order the API happened to return
// products in. Unrecognised keys (new mock categories, say) sort to the end.
const CATEGORY_ORDER = [
  'parks', 'accessories', 'smartwatch',
  'Connectivity::Internet', 'Connectivity::Mobile',
  'Entertainment Svc::TV', 'Entertainment Svc::Streaming',
  'Home::Security',
  'Entertainment Item::Gaming', 'Entertainment Item::Movies',
  'Entertainment Item::Streaming', 'Entertainment Item::Mobile',
];

export function Shop({ view, onCheckout }: {
  view: MemberView;
  onCheckout: (lines: OrderLine[]) => Promise<void>;
}) {
  const { member } = view;
  const [cart, setCart] = useState<CartLine[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [products, setProducts] = useState<ShopProduct[] | null>(null);
  const [category, setCategory] = useState('all');
  // The page header (title, Cart, category filter) stays pinned under the
  // app bar while the catalog scrolls; the divider only shows once scrolled.
  const scrolled = useScrolled();
  const appBarHeight = useAppBarHeight();

  // Mock mode: the static SHOP_CATALOG. Live mode: RCX's real `products`
  // reference collection, mapped in services/rcx/http/liveProducts.ts.
  // Fresh on every visit to the tab: the catalog is re-read, never served from cache.
  useEffect(() => { listShopProducts(true).then(setProducts).catch(() => setProducts([])); }, []);
  // The page's own refresh: the product catalog again, behind the grid skeleton.
  const reload = () => { setProducts(null); listShopProducts(true).then(setProducts).catch(() => setProducts([])); };

  const inCartCodes = new Set(cart.map((l) => l.product.code).filter(Boolean) as ProductCode[]);
  const owns = (code?: ProductCode) => !!code && member.products.includes(code);
  // "On your account" is decided per plan, from the member's active assets:
  // the program keeps one asset per service line (e.g. 1002-INTERNET) whose
  // subType is the SKU the member actually holds, so only that plan is
  // owned - the other plan on the same line stays purchasable (the program
  // swaps the asset's SKU on the next ADD_PRODUCT). Live mode reads the SKUs
  // off the billing summary; the mock has none and falls back to the line.
  const ownedSkus = new Set((view.billing?.services ?? []).map((s) => s.sku).filter((x): x is string => !!x));
  const ownsPlan = (p: ShopProduct) => (view.billing ? ownedSkus.has(p.id) : owns(p.code));
  const hasOrWillHave = (code?: ProductCode) => !code || owns(code) || inCartCodes.has(code);
  const inCart = (id: string) => cart.some((l) => l.product.id === id);

  // Grid can only add a product once - re-clicking after that does nothing,
  // adjusting quantity happens in the checkout modal via setQty.
  const addToCart = (p: ShopProduct) => setCart((c) => (c.some((l) => l.product.id === p.id) ? c : [...c, { product: p, qty: 1 }]));
  const removeFromCart = (id: string) => setCart((c) => c.filter((l) => l.product.id !== id));
  const setQty = (id: string, qty: number) => setCart((c) => {
    if (qty <= 0) return c.filter((l) => l.product.id !== id);
    return c.map((l) => (l.product.id === id ? { ...l, qty } : l));
  });
  const totalUnits = cart.reduce((n, l) => n + l.qty, 0);

  const groups = useMemo(() => {
    const byCategory = new Map<ShopCategory, ShopProduct[]>();
    for (const p of products ?? []) {
      if (!byCategory.has(p.perkId)) byCategory.set(p.perkId, []);
      byCategory.get(p.perkId)!.push(p);
    }
    return Array.from(byCategory.entries())
      .map(([category, products]) => ({ category, products }))
      .sort((a, b) => {
        const ai = CATEGORY_ORDER.indexOf(a.category);
        const bi = CATEGORY_ORDER.indexOf(b.category);
        return (ai === -1 ? CATEGORY_ORDER.length : ai) - (bi === -1 ? CATEGORY_ORDER.length : bi);
      });
  }, [products]);

  const filterOptions = [
    { id: 'all', label: 'All', count: groups.reduce((n, g) => n + g.products.length, 0) },
    ...groups.map((g) => ({ id: g.category, label: (SHOP_CATEGORY_META[g.category] ?? { title: g.category }).title, count: g.products.length })),
  ];
  const visibleGroups = category === 'all' ? groups : groups.filter((g) => g.category === category);

  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-9 pt-5">
      {/* sticky page header, pinned directly under the (measured) app bar */}
      <div
        style={{ top: appBarHeight }}
        className={`sticky z-20 -mx-6 mb-5 border-b bg-grey-5/95 px-6 backdrop-blur-sm transition-colors ${
          scrolled ? 'border-line' : 'border-transparent'
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pt-4 pb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="t-h1 text-grey-90">Shop</h1>
              <RefreshButton busy={products === null} onClick={reload} label="Refresh the catalog" />
            </div>
            <p className="t-body mt-1 text-grey-50">
              Membership pricing applies automatically at checkout.
            </p>
          </div>
          <button
            onClick={() => cart.length > 0 && setCheckoutOpen(true)}
            disabled={cart.length === 0}
            className="btn-primary relative disabled:opacity-40"
          >
            <ShoppingCart size={15} />
            Cart
            {totalUnits > 0 && (
              <span className="ml-1 rounded-pill bg-white/20 px-1.5 py-0.5 text-[11px] num">{totalUnits}</span>
            )}
          </button>
        </div>
        {groups.length > 1 && (
          <div className="pb-3">
            <FilterChips options={filterOptions} value={category} onChange={setCategory} label="Shop categories" />
          </div>
        )}
      </div>

      {products === null ? (
        <ProductGridSkeleton />
      ) : groups.length === 0 ? (
        <p className="t-sm text-grey-50">No products available right now.</p>
      ) : (
      <div className="space-y-9">
        {visibleGroups.map(({ category, products }) => {
          // Real RCX categories (e.g. "Connectivity") have no curated meta entry -
          // the category string itself already reads fine as a section title.
          const meta = SHOP_CATEGORY_META[category] ?? { title: category, sub: '' };
          return (
            <section key={category}>
              <div className="mb-3.5">
                <h2 className="t-h3 text-grey-90">{meta.title}</h2>
                <p className="t-xs mt-0.5 text-grey-50">{meta.sub}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p, i) => {
                  const Mark = (p.code && MARKS[p.code]) || MARKS[p.perkId];
                  const already = ownsPlan(p) && p.billing === 'monthly';
                  const blockedByRequirement = p.requires && !hasOrWillHave(p.requires);
                  // A membership price rule that wipes the whole price (Peacock
                  // for Gold+) reads as "included", not as a discount.
                  const disc = p.discount(member.tier);
                  const included = !!disc && disc.amount >= p.price && p.price > 0;
                  const added = inCart(p.id);

                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: .35, delay: i * .04 }}
                      className="card flex flex-col overflow-hidden"
                    >
                      {p.image ? (
                        <div className="relative h-32 w-full shrink-0 bg-grey-10">
                          <img src={p.image} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
                          {Mark && (
                            <span className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-white shadow-xfin">
                              <Mark className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between px-5 pt-5">
                          {Mark ? <Mark className="h-9 w-9" /> : <div className="grid h-9 w-9 place-items-center rounded-md bg-grey-10 text-grey-40">•</div>}
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5 pt-4">
                        <h3 className="t-sm font-semibold leading-snug text-grey-90">{p.name}</h3>
                        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-grey-50">{p.description}</p>

                        <div className="mt-3 t-h4 num text-grey-90">
                          {p.price === 0 || included ? (
                            <span className="flex flex-wrap items-baseline gap-x-2">
                              <span className="t-sm font-medium text-purple-60">
                                {included ? `Included with ${disc!.minTier}` : 'Included with your plan'}
                              </span>
                              {included && (
                                <span className="text-[11px] font-normal text-grey-40 line-through">
                                  ${p.price.toFixed(2)}{p.billing === 'monthly' && '/mo'}
                                </span>
                              )}
                            </span>
                          ) : (
                            <>${p.price.toFixed(2)}{p.billing === 'monthly' && <span className="text-[11px] font-normal text-grey-50">/mo</span>}</>
                          )}
                        </div>

                        <div className="mt-auto pt-4">
                          {already ? (
                            <div className="flex items-center justify-center gap-2 rounded-pill bg-green-5 py-2 text-[12.5px] font-medium text-green-40">
                              <Check size={13} strokeWidth={2.5} /> On your account
                            </div>
                          ) : blockedByRequirement ? (
                            <div className="flex items-center justify-center gap-2 rounded-pill bg-grey-5 py-2 text-[11.5px] text-grey-40">
                              <Lock size={12} /> Requires Xfinity Mobile
                            </div>
                          ) : added ? (
                            <div className="flex items-center justify-center gap-2 rounded-pill border border-purple-20 bg-purple-5 py-2 text-[12.5px] font-medium text-purple-60">
                              <ShoppingCart size={13} /> In cart
                            </div>
                          ) : (
                            <button onClick={() => addToCart(p)} className="btn-primary w-full text-[13px]">
                              Add to cart
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      )}

      <AnimatePresence>
        {checkoutOpen && (
          <CheckoutModal
            view={view}
            cart={cart}
            onRemove={removeFromCart}
            onSetQty={setQty}
            onClose={() => setCheckoutOpen(false)}
            onDone={reload}
            onClearCart={() => setCart([])}
            onCheckout={onCheckout}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CheckoutModal({ view, cart, onRemove, onSetQty, onClose, onClearCart, onCheckout, onDone }: {
  view: MemberView;
  cart: CartLine[];
  onRemove: (id: string) => void;
  onSetQty: (id: string, qty: number) => void;
  onClose: () => void;
  /** after a placed order is dismissed: the Shop re-reads its catalog behind the skeleton */
  onDone: () => void;
  onClearCart: () => void;
  onCheckout: (lines: OrderLine[]) => Promise<void>;
}) {
  const { member } = view;
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'review' | 'placing' | 'done'>('review');

  const lines = useMemo(() => cart.map((l) => {
    const discount = l.product.discount?.(member.tier) ?? null;
    const unitFinal = discount ? Math.max(0, l.product.price - discount.amount) : l.product.price;
    return { ...l, discount, unitFinal, final: unitFinal * l.qty };
  }), [cart, member.tier]);

  const subtotal = lines.reduce((n, l) => n + l.product.price * l.qty, 0);
  const totalDiscount = lines.reduce((n, l) => n + (l.discount?.amount ?? 0) * l.qty, 0);

  // Redemptions happen outside the portal, so the order carries no coupon
  // or wallet offer: the total is list price less membership pricing.
  const total = Math.max(0, subtotal - totalDiscount);

  const placeOrder = async () => {
    setPhase('placing');
    setError('');
    const owned = member.products;
    const orderLines: OrderLine[] = lines.map((l) => ({
      sku: l.product.id,
      code: l.product.code,
      qty: l.qty,
      name: l.product.name,
      category: l.product.perkId,
      unitPrice: l.product.price,
      unitDiscount: l.discount?.amount ?? 0,
      kind: !l.product.code ? 'item' : owned.includes(l.product.code) ? 'plan_change' : 'new_service',
    }));
    try {
      await onCheckout(orderLines);
      setPhase('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't place the order");
      setPhase('review');
    }
  };

  const finish = () => { onClearCart(); onClose(); onDone(); };

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={phase === 'review' ? onClose : undefined} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .32, ease: [.2, .7, .3, 1] }}
        className="relative flex max-h-[min(90vh,880px)] w-full max-w-[644px] flex-col overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        {phase === 'review' && (
          <button onClick={onClose} aria-label="Close"
            className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/30">
            <X size={16} />
          </button>
        )}

        {phase !== 'done' && (
          <div className="shrink-0 bg-expressive-br px-7 pb-6 pt-7 text-white">
            <div className="micro text-white/70">Checkout</div>
            <h3 className="t-h2 mt-1">Order summary</h3>
            <p className="t-sm mt-1.5 text-white/75">
              {totalDiscount > 0
                ? `${member.tier} membership pricing applied where it qualifies.`
                : 'Review your order before placing it.'}
            </p>
          </div>
        )}

        {phase === 'review' && (
          <div className="flex min-h-0 flex-1 flex-col">
            {/* only the product lines scroll; offers, the breakdown and the
                button stay put below them at any height */}
            <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-3 pt-7">
            <div className="space-y-3">
              {lines.map((l, i) => {
                const Mark = (l.product.code && MARKS[l.product.code]) || MARKS[l.product.perkId];
                return (
                  <div key={`${l.product.id}-${i}`} className="rounded-base bg-grey-5 p-3">
                    <div className="flex items-start gap-3">
                      {l.product.image ? (
                        <img src={l.product.image} alt={l.product.name} className="h-8 w-8 shrink-0 rounded-md object-cover" />
                      ) : Mark ? (
                        <Mark className="h-8 w-8 shrink-0" />
                      ) : (
                        <div className="h-8 w-8 shrink-0 rounded-md bg-grey-10" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="t-sm font-medium text-grey-90">{l.product.name}</div>
                        {l.discount && (
                          <div className="mt-0.5 text-[11px] font-medium text-purple-60">{l.discount.label} applied</div>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        {l.discount && (
                          <div className="text-[11px] text-grey-40 line-through num">${l.product.price.toFixed(2)}</div>
                        )}
                        <div className="t-sm num text-grey-90">
                          {l.final === 0 ? 'Free' : `$${l.final.toFixed(2)}`}
                        </div>
                      </div>
                      <button onClick={() => onRemove(l.product.id)} aria-label={`Remove ${l.product.name}`}
                        className="shrink-0 text-grey-30 hover:text-red-50">
                        <X size={14} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between pl-11">
                      <div className="flex items-center gap-2.5 rounded-pill bg-white px-1 py-1 ring-1 ring-line">
                        <button onClick={() => onSetQty(l.product.id, l.qty - 1)} aria-label={`Decrease ${l.product.name} quantity`}
                          className="grid h-6 w-6 place-items-center rounded-full text-grey-60 hover:bg-grey-10">
                          <Minus size={11} />
                        </button>
                        <span className="w-4 text-center text-[12.5px] num text-grey-90">{l.qty}</span>
                        <button onClick={() => onSetQty(l.product.id, l.qty + 1)} aria-label={`Increase ${l.product.name} quantity`}
                          className="grid h-6 w-6 place-items-center rounded-full text-grey-60 hover:bg-grey-10">
                          <Plus size={11} />
                        </button>
                      </div>
                      {l.qty > 1 && (
                        <span className="text-[11px] text-grey-40 num">${l.unitFinal.toFixed(2)} each</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            </div>

            <div className="shrink-0 px-7">
            <dl className="mt-4 space-y-2 border-t border-line pt-4">
              <div className="flex justify-between text-[13px]">
                <dt className="text-grey-50">Subtotal</dt>
                <dd className="num text-grey-80">${subtotal.toFixed(2)}</dd>
              </div>

              {/* why each discount applied, grouped here instead of repeated per line above */}
              {lines.some((l) => l.discount) && (
                <div className="space-y-1.5 rounded-base bg-purple-5 px-3 py-2.5">
                  {lines.filter((l) => l.discount).map((l, i) => (
                    <div key={`${l.product.id}-why-${i}`} className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-purple-60">{l.product.name} - {l.discount!.minTier}+ tier, you're {member.tier}</span>
                      <span className="shrink-0 font-medium num text-purple-60">-${l.discount!.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              )}

              {totalDiscount > 0 && (
                <div className="flex justify-between text-[13px]">
                  <dt className="text-grey-50">Membership pricing</dt>
                  <dd className="num font-medium text-purple-60">-${totalDiscount.toFixed(2)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-2.5">
                <dt className="t-h4 text-grey-90">Total due today</dt>
                <dd className="t-h4 num text-grey-90">${total.toFixed(2)}</dd>
              </div>
            </dl>
            </div>

            <div className="shrink-0 border-t border-line px-7 pb-6 pt-4">
            {error && (
              <div className="mb-4 rounded-base border border-red-20 bg-red-5 px-4 py-3">
                <div className="micro mb-1 text-red-60">Couldn't place the order</div>
                <p className="text-[13px] leading-snug text-red-70">{error}</p>
              </div>
            )}

            <button onClick={placeOrder} className="btn-accent w-full">
              Place order
            </button>
            </div>
          </div>
        )}

        {phase === 'placing' && (
          <div className="flex flex-col items-center gap-3 p-14">
            <Loader2 size={22} className="animate-spin text-purple-60" />
            <p className="t-sm text-grey-50">Placing your order...</p>
          </div>
        )}

        {phase === 'done' && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 p-9 text-center">
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-purple-50"
            >
              <PartyPopper size={26} color="#fff" />
            </motion.div>
            <div>
              <h3 className="t-h3 text-grey-90">Order confirmed</h3>
              <p className="t-sm mt-1.5 text-grey-50">
                ${total.toFixed(2)} charged{totalDiscount > 0 ? ` after $${totalDiscount.toFixed(2)} in savings` : ''}.
              </p>
            </div>
            <button onClick={finish} className="btn-outline w-full">Done</button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
