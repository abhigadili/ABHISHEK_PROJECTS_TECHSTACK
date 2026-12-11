'use client';
import { useState } from 'react';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { Dialog, Empty, ErrorBox, Money, PageHeader, Status, Table, useAsync, useT } from '@ecom/ui-react';

export default function ReturnsPage() {
  const t = useT(); const r = useAsync(() => api.order.getReturnsMine<any[]>(), []); const [open, setOpen] = useState<any>(null);
  const show = async (x: any) => { try { setOpen(await api.order.getReturnsById({ path: { id: x.id } })); } catch { setOpen(x); } };
  return <><PageHeader title="Returns & refunds" subtitle="Track the status of your return requests" />
    {r.error ? <ErrorBox error={r.error} onRetry={r.reload} /> : !r.loading && !r.data?.length ? <Empty icon="refund" title="No returns yet" text="Return requests you make from an order show up here." /> :
      <Table loading={r.loading} rows={r.data || []} onRow={show} columns={[{ key: 'orderNumber', label: 'Order', render: (x: any) => <span className="mono">{x.orderNumber}</span> }, { key: 'createdAt', label: 'Requested', render: (x: any) => fmtDate(x.createdAt) }, { key: 'status', label: 'Status', render: (x: any) => <Status value={x.status} /> }, { key: 'reason', label: 'Reason' }, { key: 'refundAmount', label: 'Refund', align: 'right', render: (x: any) => <Money v={x.refundAmount} /> }]} />}
    {open && <Dialog title={'Return ' + (open.orderNumber || '')} onClose={() => setOpen(null)}><div className="row mb-1"><Status value={open.status} /><span className="spacer" /><strong><Money v={open.refundAmount} /></strong></div><p>{open.reason}</p>{open.decisionNote && <div className="alert info"><div className="grow">{open.decisionNote}</div></div>}{open.isCancellation && <span className="badge">{t('Cancellation refund')}</span>}</Dialog>}</>;
}
