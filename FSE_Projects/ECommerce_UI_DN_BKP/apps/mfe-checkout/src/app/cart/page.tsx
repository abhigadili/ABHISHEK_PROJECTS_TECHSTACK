'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@ecom/api-contract';
import { Alert, Button, Confirm, Empty, ErrorBox, Icon, Money, PageHeader, ProductImage, Qty, Skeleton, useAsync, useHost, useT } from '@ecom/ui-react';

export default function CartPage() {
  const t = useT(); const host = useHost();
  const cart = useAsync(() => api.cart.getCart<any>(), []); const coupons = useAsync(() => api.catalog.getCouponsAvailable<any[]>(), []);
  const [busy, setBusy] = useState(''); const [code, setCode] = useState(''); const [couponErr, setCouponErr] = useState(''); const [clear, setClear] = useState(false);
  const c = cart.data;
  const run = async (key: string, fn: () => Promise<unknown>) => { setBusy(key); try { await fn(); await cart.reload(); host.bus.emit('counts'); } catch (e: any) { host.toast('error', e.message); } finally { setBusy(''); } };
  const apply = async (cd: string) => { setCouponErr(''); setBusy('coupon'); try { const v: any = await api.catalog.postCouponsValidate({ body: { code: cd, subtotal: c.subtotal, lines: c.items.map((i: any) => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })) } }); if (!v.valid) { setCouponErr(v.message || v.reason || t('This coupon cannot be applied to your cart.')); return; } await api.cart.postCartCoupon({ body: { code: cd } }); setCode(''); host.toast('success', t('Coupon {code} applied', { code: cd })); cart.reload(); } catch (e: any) { setCouponErr(e.message); } finally { setBusy(''); } };
  if (cart.error) return <div className="container page"><ErrorBox error={cart.error} onRetry={cart.reload} /></div>;
  if (!c) return <div className="container page"><Skeleton h={28} w={220} /><div style={{ height: 16 }} /><Skeleton h={240} /></div>;
  return <div className="container page">
    <PageHeader title="Shopping cart" subtitle={c.itemCount ? t('{n} item(s) in your cart', { n: c.itemCount }) : undefined}>{c.items.length > 0 && <Button icon="trash" onClick={() => setClear(true)}>{t('Clear cart')}</Button>}</PageHeader>
    {!c.items.length ? <Empty icon="cart" title="Your cart is empty" text="Add a few products and they will show up here."><button className="btn primary" onClick={() => host.navigate('/shop/products')}>{t('Continue shopping')}</button></Empty> :
    <div className="admin-layout" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px', padding: 0 }}>
      <div className="col">{c.items.map((i: any) => <article key={i.productId} className="card row nowrap" style={{ alignItems: 'flex-start' }}>
        <div style={{ width: 96, height: 72, borderRadius: 10, overflow: 'hidden', flex: 'none' }}><ProductImage name={i.name} /></div>
        <div style={{ flex: 1, minWidth: 0 }}><a href="#" onClick={(e) => { e.preventDefault(); host.navigate('/shop/product/' + i.productId); }} style={{ fontWeight: 650 }}>{i.name}</a><div className="small muted">SKU {i.sku} · <Money v={i.unitPrice} /></div>
          <div className="row mt-1"><Qty value={i.quantity} onChange={(n) => run(i.productId, () => api.cart.putCartItemsByProductId({ path: { productId: i.productId }, body: { quantity: n } }))} /><button className="btn sm ghost" onClick={() => run(i.productId, () => api.cart.deleteCartItemsByProductId({ path: { productId: i.productId } }))}><Icon name="trash" size={15} />{t('Remove')}</button>{busy === i.productId && <span className="spinner" />}</div></div>
        <strong><Money v={i.lineTotal} /></strong></article>)}</div>
      <aside className="card" style={{ position: 'sticky', top: 16 }}><h3 style={{ marginTop: 0 }}>{t('Order summary')}</h3>
        {c.couponCode ? <div className="alert ok mb-2"><Icon name="percent" /><div className="grow"><strong className="mono">{c.couponCode}</strong> {t('applied')}</div><button className="btn sm" onClick={() => run('coupon', () => api.cart.deleteCartCoupon())}>{t('Remove')}</button></div>
          : <div className="mb-2"><form className="row nowrap" onSubmit={(e) => { e.preventDefault(); if (code.trim()) void apply(code.trim().toUpperCase()); }}><input className="input" placeholder={t('Coupon code')} aria-label={t('Coupon code')} value={code} onChange={(e) => setCode(e.target.value)} /><Button type="submit" loading={busy === 'coupon'}>{t('Apply')}</Button></form>{couponErr && <div className="error mt-1" role="alert">{couponErr}</div>}
            <div className="row mt-1" style={{ gap: 6 }}>{(coupons.data || []).map((x: any) => <button key={x.code} className="chip" title={x.description} onClick={() => apply(x.code)}><span className="mono">{x.code}</span></button>)}</div></div>}
        <div className="price-line"><span>{t('Subtotal')}</span><span><Money v={c.subtotal} /></span></div>
        {c.discount > 0 && <div className="price-line" style={{ color: 'var(--success)' }}><span>{t('Discount')}</span><span>−<Money v={c.discount} /></span></div>}
        <div className="price-line muted small"><span>{t('Shipping')}</span><span>{t('Calculated at checkout')}</span></div>
        <div className="price-line total"><span>{t('Total')}</span><span><Money v={c.total} /></span></div>
        <Link href="/checkout" className="btn primary lg w-full mt-2" style={{ width: '100%' }}>{t('Proceed to checkout')}<Icon name="arrowRight" size={18} /></Link>
        <Alert kind="info"><span className="small">{t('Taxes are included in the price.')}</span></Alert></aside></div>}
    {clear && <Confirm danger message="Remove every item from your cart?" confirmText="Clear cart" onNo={() => setClear(false)} onYes={() => { setClear(false); void run('clear', () => api.cart.deleteCart()); }} />}
  </div>;
}
