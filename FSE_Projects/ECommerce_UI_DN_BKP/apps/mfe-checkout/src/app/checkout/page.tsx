'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, type ApiError } from '@ecom/api-contract';
import { Alert, Button, Empty, ErrorBox, Form, Icon, Money, PageHeader, Skeleton, Steps, hasErrors, useAsync, useHost, useT, type Field } from '@ecom/ui-react';

const COUNTRIES = ['India', 'US', 'UK', 'UAE', 'Singapore'];
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

export default function CheckoutPage() {
  const t = useT(); const host = useHost(); const router = useRouter();
  const cart = useAsync(() => api.cart.getCart<any>(), []); const addrs = useAsync(() => api.customer.getCustomersMeAddresses<any[]>(), []); const pay = useAsync(() => api.payment.getPaymentsMethods<any>(), []);
  const [step, setStep] = useState(0); const [addrId, setAddrId] = useState<string>(''); const [newAddr, setNewAddr] = useState<Record<string, any>>({ fullName: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India', phone: '', save: true }); const [touched, setTouched] = useState(false);
  const [ship, setShip] = useState('standard'); const [method, setMethod] = useState('card'); const [token, setToken] = useState('tok_ok'); const [placing, setPlacing] = useState(false); const [err, setErr] = useState<ApiError | null>(null); const [key] = useState(uuid);
  const country = addrId ? (addrs.data || []).find((a) => a.id === addrId)?.country : newAddr['country']; const qty = cart.data?.itemCount || 1;
  const rates = useAsync(() => api.shipping.getShipmentsRates<any[]>({ query: { quantity: qty, country: country === 'India' ? 'IN' : country } }), [qty, country]);
  useEffect(() => { if (addrs.data?.length && !addrId) { setAddrId((addrs.data.find((a) => a.isDefault) || addrs.data[0]).id); } }, [addrs.data]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (rates.data?.length && !rates.data.some((r) => r.method === ship)) setShip(rates.data[0].method); }, [rates.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const fields: Field[] = [{ key: 'fullName', label: 'Full name', required: true }, { key: 'phone', label: 'Phone', type: 'tel', required: true, pattern: '^[0-9+\\-\\s()]{7,20}$' }, { key: 'line1', label: 'Address line 1', required: true, full: true }, { key: 'line2', label: 'Address line 2', full: true }, { key: 'city', label: 'City', required: true }, { key: 'state', label: 'State', required: true }, { key: 'postalCode', label: 'Postal code', required: true, pattern: '^[A-Za-z0-9\\- ]{3,10}$' }, { key: 'country', label: 'Country', type: 'select', required: true, options: COUNTRIES.map((c) => ({ value: c, label: c })) }, { key: 'save', label: 'Save', type: 'checkbox', hint: 'Save this address for next time', full: true }];
  const chosen = useMemo(() => (addrId ? (addrs.data || []).find((a) => a.id === addrId) : newAddr), [addrId, addrs.data, newAddr]);
  const rate = (rates.data || []).find((r) => r.method === ship); const total = (cart.data?.total || 0) + (rate?.cost || 0);
  if (cart.error) return <div className="container page"><ErrorBox error={cart.error} onRetry={cart.reload} /></div>;
  if (!cart.data || addrs.loading) return <div className="container page"><Skeleton h={28} w={220} /><div style={{ height: 16 }} /><Skeleton h={260} /></div>;
  if (!cart.data.items.length) return <div className="container page"><Empty icon="cart" title="Your cart is empty" text="Add products before checking out."><Link href="/cart" className="btn primary">{t('Back to cart')}</Link></Empty></div>;

  const next = async () => {
    if (step === 0) { setTouched(true); if (!addrId && hasErrors(fields, newAddr)) return; if (!addrId && newAddr['save']) { try { const { save, ...b } = newAddr; const r: any = await api.customer.postCustomersMeAddresses({ body: { ...b, label: 'Home', isDefault: !(addrs.data || []).length } }); host.toast('success', t('Address saved')); await addrs.reload(); setAddrId(r.id); } catch (e: any) { host.toast('error', e.message); return; } } }
    setStep((s) => s + 1);
  };
  const place = async () => {
    setPlacing(true); setErr(null);
    try {
      const a: any = chosen; const shippingAddress = { fullName: a.fullName, line1: a.line1, line2: a.line2 || undefined, city: a.city, state: a.state, postalCode: a.postalCode, country: a.country, phone: a.phone };
      const o: any = await api.order.postOrders({ headers: { 'Idempotency-Key': key }, body: { shippingAddress, shippingMethod: ship, paymentMethod: method, paymentToken: token } });
      host.bus.emit('counts'); router.push('/checkout/confirmation?orderId=' + (o.id || o.orderId));
    } catch (e) { setErr(e as ApiError); } finally { setPlacing(false); }
  };
  const steps = ['Address', 'Delivery', 'Payment', 'Review'];
  return <div className="container page"><PageHeader title="Checkout" subtitle="Secure checkout in four quick steps" /><Steps steps={steps} current={step} />
    <div className="admin-layout" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px', padding: '16px 0 0' }}>
      <section className="card">
        {step === 0 && <><h3 style={{ marginTop: 0 }}>{t('Where should we deliver?')}</h3>
          {(addrs.data || []).map((a) => <label key={a.id} className="card row nowrap mb-1" style={{ cursor: 'pointer', borderColor: addrId === a.id ? 'var(--accent-ui)' : undefined }}><input type="radio" name="addr" checked={addrId === a.id} onChange={() => setAddrId(a.id)} /><div><strong>{a.label || a.fullName}</strong>{a.isDefault && <span className="badge ok" style={{ marginLeft: 8 }}>{t('Default')}</span>}<div className="small muted">{a.fullName}, {a.line1}, {a.city} {a.postalCode}, {a.country}</div></div></label>)}
          <label className="card row nowrap" style={{ cursor: 'pointer', borderColor: !addrId ? 'var(--accent-ui)' : undefined }}><input type="radio" name="addr" checked={!addrId} onChange={() => setAddrId('')} /><strong>{t('Use a new address')}</strong></label>
          {!addrId && <div className="mt-2"><Form fields={fields} model={newAddr} onChange={setNewAddr} touched={touched} /></div>}</>}
        {step === 1 && <><h3 style={{ marginTop: 0 }}>{t('Choose a delivery option')}</h3>{rates.loading ? <Skeleton h={80} /> : (rates.data || []).map((r) => <label key={r.method} className="card row nowrap mb-1" style={{ cursor: 'pointer', borderColor: ship === r.method ? 'var(--accent-ui)' : undefined }}><input type="radio" name="ship" checked={ship === r.method} onChange={() => setShip(r.method)} /><Icon name="truck" /><div style={{ flex: 1 }}><strong style={{ textTransform: 'capitalize' }}>{r.method}</strong><div className="small muted">{r.carrier} · {t('{n} days', { n: r.days })}</div></div><strong><Money v={r.cost} /></strong></label>)}</>}
        {step === 2 && <><h3 style={{ marginTop: 0 }}>{t('Payment')}</h3><div className="row mb-2">{(pay.data?.methods || ['card', 'upi']).map((m: string) => <label key={m} className="chip" style={{ borderColor: method === m ? 'var(--accent-ui)' : undefined }}><input type="radio" name="pm" checked={method === m} onChange={() => setMethod(m)} /><Icon name={m === 'card' ? 'card' : 'wallet'} size={16} />{m.toUpperCase()}</label>)}</div>
          <div className="field"><label htmlFor="tok">{t('Demo payment token')}</label><select id="tok" className="select" value={token} onChange={(e) => setToken(e.target.value)}>{(pay.data?.demoTokens || ['tok_ok', 'tok_decline']).map((x: string) => <option key={x} value={x}>{x}{x === 'tok_ok' ? ' — ' + t('approved') : x.includes('decline') ? ' — ' + t('declined') : ''}</option>)}</select><span className="hint">{t('No real card is charged. Pick a declined token to see how a failed payment is handled.')}</span></div></>}
        {step === 3 && <><h3 style={{ marginTop: 0 }}>{t('Review your order')}</h3><div className="grid cols-2"><div className="card"><div className="small muted">{t('Deliver to')}</div><strong>{(chosen as any)?.fullName}</strong><div className="small">{(chosen as any)?.line1}, {(chosen as any)?.city} {(chosen as any)?.postalCode}</div></div><div className="card"><div className="small muted">{t('Delivery & payment')}</div><strong style={{ textTransform: 'capitalize' }}>{ship}</strong><div className="small">{method.toUpperCase()} · {token}</div></div></div>
          {err && <div className="mt-2"><ErrorBox error={err} /></div>}</>}
        <div className="row mt-3">{step > 0 && <Button icon="arrowLeft" onClick={() => setStep(step - 1)}>{t('Back')}</Button>}<span className="spacer" />{step < 3 ? <Button variant="primary" onClick={next}>{t('Continue')}<Icon name="arrowRight" size={16} /></Button> : <Button variant="primary" size="lg" loading={placing} onClick={place}>{t('Place order')} · <Money v={total} /></Button>}</div></section>
      <aside className="card" style={{ position: 'sticky', top: 16 }}><h3 style={{ marginTop: 0 }}>{t('Summary')}</h3>{cart.data.items.map((i: any) => <div key={i.productId} className="price-line small"><span>{i.name} × {i.quantity}</span><span><Money v={i.lineTotal} /></span></div>)}<hr style={{ border: 0, borderTop: '1px solid var(--border)' }} />
        <div className="price-line"><span>{t('Subtotal')}</span><span><Money v={cart.data.subtotal} /></span></div>{cart.data.discount > 0 && <div className="price-line" style={{ color: 'var(--success)' }}><span>{t('Discount')} ({cart.data.couponCode})</span><span>−<Money v={cart.data.discount} /></span></div>}<div className="price-line"><span>{t('Shipping')}</span><span>{rate ? <Money v={rate.cost} /> : '—'}</span></div><div className="price-line total"><span>{t('Total')}</span><span><Money v={total} /></span></div>
        <Alert kind="info"><span className="small">{t('Your order is processed asynchronously: stock, payment and shipping are confirmed in a few seconds.')}</span></Alert></aside></div></div>;
}
