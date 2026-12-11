'use client';
import { useState } from 'react';
import { api, type ApiError } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { Alert, Button, Icon, PageHeader, Status, Steps, useT } from '@ecom/ui-react';

const FLOW = ['Created', 'PickedUp', 'InTransit', 'OutForDelivery', 'Delivered'];
export default function TrackPage() {
  const t = useT(); const [no, setNo] = useState(''); const [busy, setBusy] = useState(false); const [res, setRes] = useState<any>(null); const [err, setErr] = useState('');
  const go = async () => { if (!no.trim()) return; setBusy(true); setErr(''); setRes(null); try { setRes(await api.shipping.getShipmentsTrackByTrackingNumber({ path: { trackingNumber: no.trim() } })); } catch (e) { setErr((e as ApiError).status === 404 ? t('No parcel found with that tracking number.') : (e as ApiError).message); } finally { setBusy(false); } };
  const stage = res ? FLOW.indexOf(res.status) : -1;
  return <><PageHeader title="Track a parcel" subtitle="Enter the tracking number from your order e-mail" />
    <form className="row" onSubmit={(e) => { e.preventDefault(); void go(); }} style={{ maxWidth: 520 }}><input className="input" style={{ flex: 1 }} placeholder="ECM…" aria-label={t('Tracking number')} value={no} onChange={(e) => setNo(e.target.value)} /><Button variant="primary" type="submit" loading={busy} icon="search">{t('Track')}</Button></form>
    {err && <div className="mt-2" style={{ maxWidth: 520 }}><Alert kind="err">{err}</Alert></div>}
    {res && <div className="card mt-2" style={{ maxWidth: 760 }}><div className="row mb-1"><Icon name="truck" /><strong>{res.carrier}</strong><span className="mono">{res.trackingNumber}</span><span className="spacer" /><Status value={res.status} /></div>
      {stage >= 0 && <Steps steps={['Created', 'Picked up', 'In transit', 'Out for delivery', 'Delivered']} current={stage + (res.status === 'Delivered' ? 1 : 0)} />}<div className="small muted mt-1">{t('Estimated delivery')}: {fmtDate(res.estimatedDelivery)}</div>
      <ol style={{ paddingLeft: 18 }}>{[...(res.events || [])].reverse().map((e: any, i: number) => <li key={i} className="small" style={{ margin: '4px 0' }}><strong>{e.status}</strong> — {e.note} <span className="muted">· {fmtDate(e.at, true)}</span></li>)}</ol></div>}</>;
}
