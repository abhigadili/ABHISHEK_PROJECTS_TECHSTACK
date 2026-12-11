import { Link } from 'react-router-dom';
import { api } from '@ecom/api-contract';
import { Icon, ErrorBox, Skeleton, useAsync, useT, useUser } from '@ecom/ui-react';
import { useState, useEffect } from 'react';
import { ProductCard, type Product } from './shared';

export function useWishlist() {
  const user = useUser(); const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => { if (!user) { setIds(new Set()); return; } api.customer.getCustomersMeWishlist().then((w: any) => setIds(new Set((Array.isArray(w) ? w : w?.items || []).map((x: any) => x.productId)))).catch(() => undefined); }, [user?.id]);
  return { ids, set: (id: string, on: boolean) => setIds((s) => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; }) };
}

export function Home() {
  const t = useT(); const wish = useWishlist();
  const cats = useAsync(() => api.catalog.getCategories<any[]>(), []);
  const top = useAsync(() => api.catalog.getProducts<any>({ query: { sort: 'rating', desc: true, pageSize: 8 } }), []);
  const deals = useAsync(() => api.catalog.getCouponsAvailable<any[]>(), []);
  const newest = useAsync(() => api.catalog.getProducts<any>({ query: { sort: 'newest', desc: true, pageSize: 4 } }), []);
  return <div className="container page">
    <section className="hero mb-3"><div><span className="badge accent">{t('New season deals')}</span><h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)', margin: '12px 0' }}>{t('Everything you need, delivered fast.')}</h1><p className="muted" style={{ fontSize: '1.05rem' }}>{t('Browse electronics, fashion, books and more with transparent pricing, easy returns and live order tracking.')}</p>
      <div className="row mt-2"><Link className="btn primary lg" to="/products">{t('Shop now')}<Icon name="arrowRight" size={18} /></Link><Link className="btn lg" to="/categories">{t('Browse categories')}</Link></div></div>
      <div className="grid cols-2" aria-hidden="true">{[['truck', 'Free shipping over ₹999'], ['refund', '30-day easy returns'], ['shield', 'Secure payments'], ['gift', 'Coupons & offers']].map(([i, l]) => <div key={i} className="card row nowrap"><span className="stat-icon"><Icon name={i} /></span><strong className="small">{t(l)}</strong></div>)}</div></section>
    {deals.data && deals.data.length > 0 && <section className="mb-3"><h2>{t('Available coupons')}</h2><div className="row">{deals.data.map((c: any) => <div key={c.code} className="card" style={{ flex: '1 1 220px' }}><span className="badge ok mono">{c.code}</span><p className="small mt-1" style={{ marginBottom: 0 }}>{c.description}</p></div>)}</div></section>}
    <section className="mb-3"><div className="row"><h2 style={{ margin: 0 }}>{t('Shop by category')}</h2></div><div className="row mt-1">{cats.loading ? <Skeleton h={34} w={400} /> : (cats.data || []).map((c: any) => <Link key={c.id} className="chip" to={'/products?categoryId=' + c.id}>{c.name}</Link>)}</div></section>
    <Section title="Top rated" state={top} wish={wish} /><Section title="New arrivals" state={newest} wish={wish} />
  </div>;
}
function Section({ title, state, wish }: { title: string; state: ReturnType<typeof useAsync<any>>; wish: ReturnType<typeof useWishlist> }) {
  const t = useT();
  return <section className="mb-3"><div className="row mb-1"><h2 style={{ margin: 0 }}>{t(title)}</h2><span className="spacer" /><Link to="/products">{t('View all')}</Link></div>
    {state.error ? <ErrorBox error={state.error} onRetry={state.reload} /> : <div className="grid auto">{state.loading ? [1, 2, 3, 4].map((i) => <div key={i} className="skeleton card-sk" />) : (state.data?.items as Product[]).map((p) => <ProductCard key={p.id} p={p} wished={wish.ids} onWish={wish.set} />)}</div>}</section>;
}
