'use client';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@ecom/api-contract';
import { Alert, Button, Icon, Money, Skeleton, Steps, useHost, useT } from '@ecom/ui-react';

const FLOW = ['Order placed', 'Inventory reserved', 'Payment', 'Shipment created'];
export default function Confirmation() {
  const t = useT(); const host = useHost(); const id = useSearchParams().get('orderId') || ''; const [o, setO] = useState<any>(null); const [err, setErr] = useState(''); const tries = useRef(0);
  useEffect(() => {
    let stop = false; let timer: ReturnType<typeof setTimeout>;
    const poll = async () => { try { const r: any = await api.order.getOrdersById({ path: { id } }); if (stop) return; setO(r); if (r.status === 'Pending' && ++tries.current < 40) timer = setTimeout(poll, 1200); else host.bus.emit('counts'); } catch (e: any) { if (!stop) setErr(e.message); } };
    if (id) void poll(); return () => { stop = true; clearTimeout(timer); };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (err) return <div className="container page"><Alert kind="err">{err}</Alert></div>;
  if (!o) return <div className="container page"><Skeleton h={28} w={260} /><div style={{ height: 16 }} /><Skeleton h={200} /></div>;
  const pending = o.status === 'Pending'; const failed = o.status === 'Cancelled'; const hist = (o.saga?.history || '') as string;
  const stage = failed ? Math.max(1, (hist.match(/>/g) || []).length) : pending ? Math.max(0, (hist.match(/>/g) || []).length) + 1 : 4;
  return <div className="container page" style={{ maxWidth: 820 }}>
    <div className="card center" style={{ padding: 32 }}><div style={{ display: 'inline-grid', placeItems: 'center', width: 72, height: 72, borderRadius: '50%', background: failed ? 'var(--danger-soft, var(--surface-3))' : 'var(--accent-soft)', color: failed ? 'var(--danger)' : 'var(--accent-text)' }}>{pending ? <span className="spinner" style={{ width: 32, height: 32 }} /> : <Icon name={failed ? 'alert' : 'check'} size={36} />}</div>
      <h1 style={{ marginBottom: 4 }}>{pending ? t('Processing your order…') : failed ? t('We could not complete your order') : t('Thank you! Your order is confirmed')}</h1>
      <p className="muted">{t('Order')} <strong className="mono">{o.orderNumber}</strong> · <Money v={o.total} /></p>
      <Steps steps={FLOW} current={stage} failed={failed} />
      {failed && <div className="mt-2"><Alert kind="err">{o.failureReason || t('The payment or stock check did not succeed. No money was taken.')}</Alert></div>}
      {!pending && !failed && <p className="muted mt-2">{t('Tracking number')}: <strong className="mono">{o.trackingNumber}</strong> · {o.carrier}</p>}
      <div className="row mt-2" style={{ justifyContent: 'center' }}><button className="btn primary" onClick={() => host.navigate('/orders/' + o.id)}>{t('View order')}</button>{failed ? <Link className="btn" href="/checkout">{t('Try again')}</Link> : <button className="btn" onClick={() => host.navigate('/shop')}>{t('Continue shopping')}</button>}</div></div>
    <div className="card mt-2"><h3 style={{ marginTop: 0 }}>{t('Items')}</h3>{o.items.map((i: any) => <div key={i.id} className="price-line"><span>{i.name} × {i.quantity}</span><span><Money v={i.lineTotal} /></span></div>)}<div className="price-line total"><span>{t('Total')}</span><span><Money v={o.total} /></span></div></div></div>;
}
