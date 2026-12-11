import { Link } from 'react-router-dom';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { Confirm, Empty, ErrorBox, FormDialog, Icon, PageHeader, Skeleton, Stars, useAsync, useHost, useT, type Field } from '@ecom/ui-react';
import { useState } from 'react';
import { ProductCard, type Product } from './shared';

export function Wishlist() {
  const t = useT(); const host = useHost(); const w = useAsync(() => api.customer.getCustomersMeWishlist<any[]>(), []);
  const ids = (w.data || []).map((x: any) => x.productId);
  const prods = useAsync(async () => (ids.length ? Promise.all(ids.map((id: string) => api.catalog.getProductsById<Product>({ path: { id } }).catch(() => null))) : []), [ids.join(',')]);
  const set = new Set(ids);
  const checks = useAsync(async () => (ids.length ? api.catalog.postProductsPriceCheck<any[]>({ body: { productIds: ids } }) : []), [ids.join(',')]);
  const gone = (checks.data || []).filter((c: any) => c && c.isActive === false).length;
  return <div className="container page"><PageHeader title="My wishlist" subtitle="Products you saved for later" />
    {gone > 0 && <div className="alert warn mb-1" role="status">{t('{n} items', { n: gone })} — {t('Out of stock')}</div>}
    {w.error ? <ErrorBox error={w.error} onRetry={w.reload} /> : w.loading ? <div className="grid auto">{[1, 2, 3].map((i) => <div key={i} className="skeleton card-sk" />)}</div> : !ids.length ? <Empty icon="heart" title="Your wishlist is empty" text="Tap the heart on any product to save it here."><Link className="btn primary" to="/products">{t('Browse products')}</Link></Empty>
      : <div className="grid auto">{(prods.data || []).filter(Boolean).map((p: any) => <ProductCard key={p.id} p={p} wished={set} onWish={() => { w.reload(); host.bus.emit('counts'); }} />)}</div>}</div>;
}

export function Categories() {
  const t = useT(); const cats = useAsync(() => api.catalog.getCategories<any[]>(), []); const brands = useAsync(() => api.catalog.getBrands<any[]>(), []);
  return <div className="container page"><PageHeader title="Categories & brands" subtitle="Find products the way you like" />
    <h2>{t('Categories')}</h2>{cats.error ? <ErrorBox error={cats.error} onRetry={cats.reload} /> : <div className="grid auto">{cats.loading ? [1, 2, 3, 4].map((i) => <Skeleton key={i} h={90} />) : cats.data!.map((c) => <Link key={c.id} to={'/products?categoryId=' + c.id} className="card" style={{ color: 'inherit' }}><div className="row nowrap"><span className="stat-icon"><Icon name="grid" /></span><div><strong>{c.name}</strong><div className="small muted">{c.description}</div></div></div></Link>)}</div>}
    <h2 className="mt-3">{t('Brands')}</h2>{brands.error ? <ErrorBox error={brands.error} onRetry={brands.reload} /> : <div className="grid auto">{brands.loading ? [1, 2, 3, 4].map((i) => <Skeleton key={i} h={90} />) : brands.data!.map((c) => <Link key={c.id} to={'/products?brandId=' + c.id} className="card" style={{ color: 'inherit' }}><div className="row nowrap"><span className="stat-icon"><Icon name="tag" /></span><div><strong>{c.name}</strong><div className="small muted">{c.description}</div></div></div></Link>)}</div>}</div>;
}

const rf: Field[] = [{ key: 'rating', label: 'Rating', type: 'select', required: true, options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: '★'.repeat(n) })) }, { key: 'title', label: 'Title', full: true }, { key: 'comment', label: 'Comment', type: 'textarea' }];
export function MyReviews() {
  const t = useT(); const host = useHost(); const r = useAsync(() => api.review.getReviewsMine<any[]>(), []); const [edit, setEdit] = useState<any>(null); const [del, setDel] = useState<any>(null);
  return <div className="container page"><PageHeader title="My reviews" subtitle="Everything you have reviewed" />
    {r.error ? <ErrorBox error={r.error} onRetry={r.reload} /> : r.loading ? <Skeleton h={90} /> : !r.data?.length ? <Empty icon="star" title="You have not written any reviews yet" /> : <div className="col">{r.data.map((x: any) => <article key={x.id} className="card"><div className="row"><Stars value={x.rating} /><strong>{x.title}</strong>{x.isHidden && <span className="badge err">{t('Hidden')}</span>}<span className="spacer" /><span className="small muted">{fmtDate(x.createdAt)}</span></div><p>{x.comment}</p><div className="row"><Link to={'/product/' + x.productId}>{t('View product')}</Link><span className="spacer" /><button className="btn sm" onClick={() => setEdit(x)}>{t('Edit')}</button><button className="btn sm danger" onClick={() => setDel(x)}>{t('Delete')}</button></div></article>)}</div>}
    {edit && <FormDialog title="Edit review" fields={rf} value={edit} onSubmit={(v) => api.review.putReviewsById({ path: { id: edit.id }, body: { rating: +v['rating'], title: v['title'], comment: v['comment'] } }).then(() => { setEdit(null); host.toast('success', t('Review saved')); r.reload(); })} onClose={() => setEdit(null)} />}
    {del && <Confirm danger message="Delete this review?" confirmText="Delete" onNo={() => setDel(null)} onYes={() => api.review.deleteReviewsById({ path: { id: del.id } }).then(() => { setDel(null); r.reload(); }).catch((e) => host.toast('error', e.message))} />}</div>;
}
