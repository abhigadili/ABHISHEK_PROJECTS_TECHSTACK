import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@ecom/api-contract';
import { Empty, ErrorBox, Icon, Pager, useAsync, useDebounced, useT } from '@ecom/ui-react';
import { ProductCard, type Product } from './shared';
import { useWishlist } from './Home';

export function Catalog() {
  const t = useT(); const [sp, setSp] = useSearchParams(); const wish = useWishlist();
  const q = sp.get('q') || ''; const [qi, setQi] = useState(q); const dq = useDebounced(qi, 350);
  const get = (k: string) => sp.get(k) || ''; const page = +(sp.get('page') || 1);
  const upd = (patch: Record<string, string>) => { const n = new URLSearchParams(sp); Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); if (!('page' in patch)) n.delete('page'); setSp(n, { replace: true }); };
  useEffect(() => { if (dq !== q) upd({ q: dq }); }, [dq]); // eslint-disable-line react-hooks/exhaustive-deps
  const cats = useAsync(() => api.catalog.getCategories<any[]>(), []); const brands = useAsync(() => api.catalog.getBrands<any[]>(), []);
  const sort = get('sort') || 'relevance'; const [sk, desc] = sort.split(':');
  const list = useAsync(() => api.catalog.getProducts<any>({ query: { q: q || undefined, categoryId: get('categoryId') || undefined, brandId: get('brandId') || undefined, minPrice: get('minPrice') || undefined, maxPrice: get('maxPrice') || undefined, minRating: get('minRating') || undefined, sort: sk === 'relevance' ? undefined : sk, desc: desc === 'desc' ? true : undefined, page, pageSize: 12 } }), [sp.toString()]);
  const [mp, setMp] = useState({ min: get('minPrice'), max: get('maxPrice') });
  const active = ['categoryId', 'brandId', 'minPrice', 'maxPrice', 'minRating'].filter((k) => get(k)).length;
  const Filters = <div className="col" style={{ gap: 16 }}>
    <div className="field"><label htmlFor="cat">{t('Category')}</label><select id="cat" className="select" value={get('categoryId')} onChange={(e) => upd({ categoryId: e.target.value })}><option value="">{t('All categories')}</option>{(cats.data || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    <div className="field"><label htmlFor="brand">{t('Brand')}</label><select id="brand" className="select" value={get('brandId')} onChange={(e) => upd({ brandId: e.target.value })}><option value="">{t('All brands')}</option>{(brands.data || []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    <div className="field"><label>{t('Price range (₹)')}</label><div className="row nowrap"><input className="input" inputMode="numeric" placeholder={t('Min')} aria-label={t('Min')} value={mp.min} onChange={(e) => setMp({ ...mp, min: e.target.value.replace(/\D/g, '') })} onBlur={() => upd({ minPrice: mp.min })} /><input className="input" inputMode="numeric" placeholder={t('Max')} aria-label={t('Max')} value={mp.max} onChange={(e) => setMp({ ...mp, max: e.target.value.replace(/\D/g, '') })} onBlur={() => upd({ maxPrice: mp.max })} /></div></div>
    <div className="field"><label htmlFor="rt">{t('Minimum rating')}</label><select id="rt" className="select" value={get('minRating')} onChange={(e) => upd({ minRating: e.target.value })}><option value="">{t('Any')}</option>{[4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}★ {t('& up')}</option>)}</select></div>
    {active > 0 && <button className="btn" onClick={() => { setMp({ min: '', max: '' }); setSp(q ? { q } : {}, { replace: true }); }}>{t('Clear filters')}</button>}</div>;
  return <div className="container page"><h1>{t('Products')}</h1>
    <div className="row mb-2"><div style={{ position: 'relative', flex: '1 1 280px' }}><span style={{ position: 'absolute', left: 12, top: 11, color: 'var(--text-muted)' }}><Icon name="search" size={18} /></span><input className="input" style={{ paddingLeft: 38 }} type="search" aria-label={t('Search products')} placeholder={t('Search products…')} value={qi} onChange={(e) => setQi(e.target.value)} /></div>
      <select className="select" style={{ width: 'auto' }} aria-label={t('Sort by')} value={sort} onChange={(e) => upd({ sort: e.target.value })}><option value="relevance">{t('Relevance')}</option><option value="price:asc">{t('Price: low to high')}</option><option value="price:desc">{t('Price: high to low')}</option><option value="rating:desc">{t('Top rated')}</option><option value="newest:desc">{t('Newest')}</option><option value="name:asc">{t('Name A–Z')}</option></select></div>
    <div className="admin-layout" style={{ padding: 0 }}><aside className="sidebar card" aria-label={t('Filters')}><h6 style={{ margin: '0 0 12px' }}>{t('Filters')}</h6>{Filters}</aside>
      <div>{list.error ? <ErrorBox error={list.error} onRetry={list.reload} /> : list.loading && !list.data ? <div className="grid auto">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton card-sk" />)}</div> : !list.data?.items.length ? <Empty icon="search" title="No products match your filters" text="Try removing a filter or searching for something else." /> : <>
        <div className="muted small mb-1" aria-live="polite">{t('{n} products', { n: list.data.totalCount })}</div><div className="grid auto" style={{ opacity: list.loading ? 0.6 : 1 }}>{(list.data.items as Product[]).map((p) => <ProductCard key={p.id} p={p} wished={wish.ids} onWish={wish.set} />)}</div>
        <Pager page={page} pageSize={12} total={list.data.totalCount} onPage={(p) => { upd({ page: String(p) }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} /></>}</div></div></div>;
}
