'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { Empty, ErrorBox, Money, PageHeader, Pager, Status, Table, useAsync, useT } from '@ecom/ui-react';
import { useRouter } from 'next/navigation';

const STATUSES = ['', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled', 'PartiallyReturned', 'Returned'];
export default function OrdersPage() {
  const t = useT(); const router = useRouter(); const [page, setPage] = useState(1); const [status, setStatus] = useState('');
  const r = useAsync(() => api.order.getOrdersMine<any>({ query: { page, pageSize: 8, status: status || undefined } }), [page, status]);
  return <><PageHeader title="My orders" subtitle="Everything you have bought"><select className="select" style={{ width: 'auto' }} aria-label={t('Status')} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>{STATUSES.map((s) => <option key={s} value={s}>{s ? t(s) : t('All statuses')}</option>)}</select></PageHeader>
    {r.error ? <ErrorBox error={r.error} onRetry={r.reload} /> : !r.loading && !r.data?.items.length ? <Empty icon="receipt" title="No orders yet" text="When you place an order it will appear here."><a className="btn primary" href="/shop" onClick={(e) => { e.preventDefault(); window.parent.postMessage({ ecom: 1, type: 'navigate', to: '/shop' }, location.origin); }}>{t('Start shopping')}</a></Empty> : <>
      <Table loading={r.loading} rows={r.data?.items || []} onRow={(o: any) => router.push('/orders/' + o.id)} columns={[{ key: 'orderNumber', label: 'Order', render: (o: any) => <Link href={'/orders/' + o.id} className="mono">{o.orderNumber}</Link> }, { key: 'createdAt', label: 'Placed', render: (o: any) => fmtDate(o.createdAt, true) }, { key: 'status', label: 'Status', render: (o: any) => <Status value={o.status} /> }, { key: 'itemCount', label: 'Items', align: 'right' }, { key: 'total', label: 'Total', align: 'right', render: (o: any) => <Money v={o.total} /> }, { key: 'trackingNumber', label: 'Tracking', render: (o: any) => <span className="mono small">{o.trackingNumber || '—'}</span> }]} />
      <Pager page={page} pageSize={8} total={r.data?.totalCount || 0} onPage={setPage} /></>}</>;
}
