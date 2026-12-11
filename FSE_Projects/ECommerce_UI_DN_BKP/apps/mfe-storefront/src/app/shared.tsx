import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@ecom/api-contract';
import { Icon, ProductImage, Stars, Money, useHost, useT, useUser } from '@ecom/ui-react';

export interface Product { id: string; sku: string; name: string; price: number; compareAtPrice?: number | null; imageUrl?: string | null; averageRating: number; ratingCount: number; categoryId: string; categoryName: string; brandId: string; brandName: string; isActive?: boolean }

/** Wishlist ids + add-to-cart helpers shared by cards and the detail page. */
export function useShopActions(wished?: Set<string>, onWish?: (id: string, on: boolean) => void) {
  const host = useHost(); const t = useT(); const user = useUser(); const [busy, setBusy] = useState<string | null>(null);
  const needLogin = () => { host.toast('info', t('Please sign in first.')); host.navigate('/login?next=' + encodeURIComponent(location.pathname + location.search)); };
  return {
    busy,
    async addToCart(p: { id: string; name: string }, quantity = 1) {
      if (!user) return needLogin(); setBusy(p.id);
      try { await api.cart.postCartItems({ body: { productId: p.id, quantity } }); host.toast('success', t('{name} added to cart', { name: p.name })); host.bus.emit('counts'); } catch (e: any) { host.toast('error', e.message); } finally { setBusy(null); }
    },
    async toggleWish(id: string) {
      if (!user) return needLogin(); const on = !wished?.has(id);
      try { on ? await api.customer.postCustomersMeWishlist({ body: { productId: id } }) : await api.customer.deleteCustomersMeWishlistByProductId({ path: { productId: id } }); onWish?.(id, on); host.bus.emit('counts'); host.toast('success', on ? t('Saved to wishlist') : t('Removed from wishlist')); } catch (e: any) { host.toast('error', e.message); }
    },
  };
}

export function ProductCard({ p, wished, onWish }: { p: Product; wished: Set<string>; onWish: (id: string, on: boolean) => void }) {
  const t = useT(); const a = useShopActions(wished, onWish); const off = p.compareAtPrice && p.compareAtPrice > p.price ? Math.round((1 - p.price / p.compareAtPrice) * 100) : 0; const on = wished.has(p.id);
  return <article className="card product-card">
    <Link to={'/product/' + p.id} className="media" aria-label={p.name}><ProductImage name={p.name} category={p.categoryName} url={p.imageUrl} />{off > 0 && <span className="badge accent corner">−{off}%</span>}</Link>
    <button className="btn icon sm heart" aria-pressed={on} aria-label={on ? t('Remove from wishlist') : t('Add to wishlist')} onClick={() => a.toggleWish(p.id)} style={{ background: 'var(--surface)' }}><Icon name="heart" size={16} style={{ color: on ? 'var(--danger)' : undefined, fill: on ? 'var(--danger)' : 'none' } as any} /></button>
    <div className="body"><span className="small muted">{p.brandName} · {p.categoryName}</span><Link to={'/product/' + p.id} className="name">{p.name}</Link>
      <div className="row nowrap" style={{ gap: 6 }}><Stars value={p.averageRating} size={14} /><span className="small muted">({p.ratingCount})</span></div>
      <div className="row" style={{ gap: 8, marginTop: 'auto' }}><span className="price"><Money v={p.price} /></span>{off > 0 && <span className="was"><Money v={p.compareAtPrice!} /></span>}</div>
      <button className="btn primary sm" disabled={a.busy === p.id} onClick={() => a.addToCart(p)}><Icon name="cart" size={15} />{t('Add to cart')}</button></div>
  </article>;
}
export const useWishIds = (list: any[] | undefined) => new Set((list || []).map((w: any) => w.productId ?? w.id));
