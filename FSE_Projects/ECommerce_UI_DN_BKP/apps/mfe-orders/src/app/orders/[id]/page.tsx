'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { Alert, Button, Confirm, Dialog, ErrorBox, Icon, Money, PageHeader, Skeleton, Status, Steps, useAsync, useHost, useT } from '@ecom/ui-react';

const SHIP_FLOW = ['Created', 'PickedUp', 'InTransit', 'OutForDelivery', 'Delivered'];
export default function OrderDetail() {
  const { id } = useParams<{ id: string }>(); const t = useT(); const host = useHost();
  const o = useAsync(() => api.order.getOrdersById<any>({ path: { id } }), [id]);
  const ship = useAsync(() => api.shipping.getShipmentsOrderByOrderId<any>({ path: { orderId: id } }).catch(() => null), [id]);
  const pay = useAsync(() => api.payment.getPaymentsOrderByOrderId<any>({ path: { orderId: id } }).catch(() => null), [id]);
  const [cancel, setCancel] = useState(false); const [ret, setRet] = useState(false); const [reason, setReason] = useState(''); const [sel, setSel] = useState<Record<string, number>>({}); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  if (o.error) return <ErrorBox error={o.error} onRetry={o.reload} />;
  if (!o.data) return <><Skeleton h={28} w={260} /><div style={{ height: 16 }} /><Skeleton h={260} /></>;
  const d = o.data; const canCancel = d.status === 'Pending' || d.status === 'Confirmed'; const canReturn = d.status === 'Delivered' || d.status === 'PartiallyReturned' || d.status === 'Confirmed' || d.status === 'Shipped';
  const returnable = d.items.filter((i: any) => i.quantity - (i.returnedQuantity || 0) > 0);
  const sh = ship.data; const stage = sh ? SHIP_FLOW.indexOf(sh.status) : -1;
  /** Cancelling runs through the saga (stock release, refund): poll until the status leaves Confirmed/Pending, then refresh. */
  const settle = async () => { for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 1500)); const r: any = await api.order.getOrdersById<any>({ path: { id } }).catch(() => null); if (r && r.status !== 'Confirmed' && r.status !== 'Pending') break; } o.reload(); host.bus.emit('counts'); };
  const doCancel = async () => { setCancel(false); try { await api.order.postOrdersByIdCancel({ path: { id } }); host.toast('success', t('Order cancelled')); o.reload(); host.bus.emit('counts'); void settle(); } catch (e: any) { host.toast('error', e.message); } };
  const doReturn = async () => { const items = Object.entries(sel).filter(([, q]) => q > 0).map(([orderItemId, quantity]) => ({ orderItemId, quantity })); if (!items.length) { setErr(t('Select at least one item.')); return; } if (!reason.trim()) { setErr(t('Please tell us why you are returning.')); return; } setBusy(true); setErr(''); try { await api.order.postOrdersByIdReturns({ path: { id }, body: { reason, items } }); host.toast('success', t('Return requested')); setRet(false); setSel({}); setReason(''); o.reload(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); } };
  return <>
    <PageHeader title={d.orderNumber}><Status value={d.status} />{canCancel && <Button variant="danger" onClick={() => setCancel(true)}>{t('Cancel order')}</Button>}{canReturn && returnable.length > 0 && <Button onClick={() => setRet(true)}>{t('Request return')}</Button>}</PageHeader>
    <div className="small muted mb-2">{t('Placed')} {fmtDate(d.createdAt, true)} · <Link href="/orders">{t('Back to orders')}</Link></div>
    {d.status === 'Cancelled' && d.failureReason && <div className="mb-2"><Alert kind="err">{d.failureReason}</Alert></div>}
    <div className="admin-layout" style={{ gridTemplateColumns: 'minmax(0,1fr) 340px', padding: 0 }}>
      <div className="col">
        <section className="card"><h3 style={{ marginTop: 0 }}>{t('Items')}</h3>{d.items.map((i: any) => <div key={i.id} className="price-line"><span><strong>{i.name}</strong><div className="small muted">SKU {i.sku} · <Money v={i.unitPrice} /> × {i.quantity}{i.returnedQuantity > 0 && <span className="badge warn" style={{ marginLeft: 8 }}>{t('{n} returned', { n: i.returnedQuantity })}</span>}</div></span><span><Money v={i.lineTotal} /></span></div>)}
          <hr style={{ border: 0, borderTop: '1px solid var(--border)' }} /><div className="price-line"><span>{t('Subtotal')}</span><span><Money v={d.subtotal} /></span></div>{d.discount > 0 && <div className="price-line"><span>{t('Discount')} {d.couponCode && <span className="badge ok mono">{d.couponCode}</span>}</span><span>−<Money v={d.discount} /></span></div>}<div className="price-line"><span>{t('Shipping')} ({d.shippingMethod})</span><span><Money v={d.shippingCost} /></span></div><div className="price-line total"><span>{t('Total')}</span><span><Money v={d.total} /></span></div></section>
        <section className="card"><h3 style={{ marginTop: 0 }}><Icon name="truck" size={18} /> {t('Shipping & tracking')}</h3>
          {!sh ? <p className="muted">{d.status === 'Pending' ? t('A shipment will be created once payment succeeds.') : t('No shipment for this order.')}</p> : <>
            <div className="row mb-1"><span>{sh.carrier}</span><span className="mono">{sh.trackingNumber}</span><span className="spacer" /><span className="small muted">{t('ETA')}: {fmtDate(sh.estimatedDelivery)}</span></div>
            {stage >= 0 ? <Steps steps={['Created', 'Picked up', 'In transit', 'Out for delivery', 'Delivered']} current={stage + (sh.status === 'Delivered' ? 1 : 0)} /> : <Status value={sh.status} />}
            <ol style={{ margin: '12px 0 0', paddingLeft: 18 }}>{[...(sh.events || [])].reverse().map((e: any, i: number) => <li key={i} className="small" style={{ margin: '4px 0' }}><strong>{e.status}</strong> — {e.note} <span className="muted">· {fmtDate(e.at, true)}</span></li>)}</ol></>}</section>
        <section className="card"><h3 style={{ marginTop: 0 }}>{t('Order processing')}</h3><div className="small muted mb-1">{t('State')}: <strong>{d.saga?.state}</strong></div><div className="mono small" style={{ wordBreak: 'break-word' }}>{d.saga?.history}</div></section></div>
      <aside className="col"><section className="card"><h4 style={{ marginTop: 0 }}>{t('Delivery address')}</h4><div className="small">{d.shippingAddress?.fullName}<br />{d.shippingAddress?.line1}{d.shippingAddress?.line2 ? ', ' + d.shippingAddress.line2 : ''}<br />{d.shippingAddress?.city}, {d.shippingAddress?.state} {d.shippingAddress?.postalCode}<br />{d.shippingAddress?.country}</div></section>
        <section className="card"><h4 style={{ marginTop: 0 }}>{t('Payment')}</h4><div className="small">{String(d.paymentMethod || '').toUpperCase()} · <span className="mono">{d.transactionRef || '—'}</span></div>{pay.data && <div className="small mt-1"><Status value={pay.data.status} /> {pay.data.refundedAmount > 0 && <span className="muted">{t('Refunded')}: <Money v={pay.data.refundedAmount} /></span>}</div>}</section></aside></div>
    {cancel && <Confirm danger title="Cancel this order?" message="Stock is released and any payment is refunded automatically." confirmText="Cancel order" onNo={() => setCancel(false)} onYes={doCancel} />}
    {ret && <Dialog title="Request a return" onClose={() => setRet(false)} footer={<><button className="btn" onClick={() => setRet(false)}>{t('Cancel')}</button><Button variant="primary" loading={busy} onClick={doReturn}>{t('Submit request')}</Button></>}>
      {returnable.map((i: any) => { const max = i.quantity - (i.returnedQuantity || 0); return <div key={i.id} className="row mb-1"><span style={{ flex: 1 }}>{i.name}</span><select className="select" style={{ width: 90 }} aria-label={t('Quantity')} value={sel[i.id] || 0} onChange={(e) => setSel({ ...sel, [i.id]: +e.target.value })}>{Array.from({ length: max + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}</select></div>; })}
      <div className="field mt-2"><label htmlFor="rr">{t('Reason')}</label><textarea id="rr" className="textarea" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></div>{err && <div className="error" role="alert">{err}</div>}</Dialog>}
  </>;
}
