import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Download, Heart, Trash2 } from 'lucide-react'
import { downloadBlob, errMsg, del, get, post } from '../../lib/api'
import { Badge, Empty, ErrorBox, Pager, PageHeader, SimulatedBanner, SkeletonList, Spinner, useToast } from '../../components/ui'
import { dateTime, dateOnly, moneyExact, money, clsx } from '../../lib/format'

function usePaged(key: string, url: string, extra: Record<string, unknown> = {}) {
  const [page, setPage] = useState(1)
  const q = useQuery({ queryKey: [key, page, extra], queryFn: () => get(url, { page, page_size: 10, ...extra }) })
  return { q, page, setPage }
}
function Shell({ title, sub, q, setPage, children, empty }: { title: string; sub?: string; q: any; setPage: (n: number) => void; children: (items: any[]) => React.ReactNode; empty: string }) {
  return <div><PageHeader title={title} subtitle={sub} />{q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : !q.data.items.length ? <Empty title={empty} /> : <>{children(q.data.items)}<Pager page={q.data.page} pages={q.data.pages} onChange={setPage} /></>}</div>
}

export function Orders() {
  const { q, setPage } = usePaged('orders', '/orders'); const toast = useToast()
  return (
    <Shell title="Orders" q={q} setPage={setPage} empty="No orders yet">{(items) => <ul className="space-y-3">{items.map((o) => (
      <li key={o.id} className="card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-bold">{o.order_number}</p><p className="text-xs text-slate-500">{dateTime(o.created_at)}{o.coupon_code ? ` · coupon ${o.coupon_code}` : ''}</p></div><div className="flex items-center gap-2"><Badge status={o.status} /><Badge status={o.payment_status} /><span className="font-extrabold">{moneyExact(o.total_amount)}</span></div></div>
        <ul className="mt-2 divide-y divide-slate-100 text-sm dark:divide-slate-800">{o.items.map((i: any) => <li key={i.id} className="flex items-center justify-between py-1.5"><Link className="text-brand-700 hover:underline dark:text-brand-300" to={`/account/bookings/${i.booking_id}`}>{i.description}</Link><span>{money(i.total_amount)}</span></li>)}</ul>
        <div className="mt-2 flex items-center gap-3">{o.payment_simulated && <span className="text-xs text-sun-600">Simulated payment</span>}{o.payment_status === 'PAID' || o.payment_status.includes('REFUND') ? <button className="btn-ghost !py-1 text-xs" onClick={() => downloadBlob(`/orders/${o.id}/invoice`, `invoice-${o.order_number}.pdf`).catch((e) => toast('err', errMsg(e)))}><Download className="h-3 w-3" />Invoice</button> : <Link className="btn-accent !py-1 text-xs" to={`/checkout/${o.items[0].booking_id}`}>Pay now</Link>}</div></li>))}</ul>}</Shell>
  )
}

export function Reservations() {
  const qc = useQueryClient(); const toast = useToast()
  const q = useQuery({ queryKey: ['reservations'], queryFn: () => get<any[]>('/reservations', { active_only: false }) })
  const rel = useMutation({ mutationFn: (id: number) => del(`/reservations/${id}`), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['reservations'] }); toast('ok', 'Reservation released.') }, onError: (e) => toast('err', errMsg(e)) })
  return (
    <div><PageHeader title="Reservations" subtitle="Seats and rooms are held for a short time while you complete your booking." />
      {q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} /> : !q.data!.length ? <Empty title="No reservations" /> : <ul className="space-y-3">{q.data!.map((r) => (
        <li key={r.id} className="card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-bold">{r.category} reservation #{r.id}</p><p className="text-xs text-slate-500">{r.status === 'HELD' ? `Expires ${dateTime(r.expires_at)}` : `Updated ${dateTime(r.expires_at)}`} · {money(r.quote?.total)}</p></div><div className="flex items-center gap-2"><Badge status={r.status} />{r.status === 'HELD' && <button className="btn-ghost !py-1.5 text-xs" disabled={rel.isPending} onClick={() => rel.mutate(r.id)}>Release</button>}</div></li>))}</ul>}</div>
  )
}

export function Cancellations() {
  const { q, setPage } = usePaged('cancellations', '/cancellations')
  return <Shell title="Cancellations" q={q} setPage={setPage} empty="No cancellations">{(items) => <ul className="space-y-3">{items.map((c) => <li key={c.id} className="card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-bold">{c.cancellation_ref} <span className="font-normal text-slate-400">· {c.is_partial ? 'Partial' : 'Full'}</span></p><Link className="text-sm text-brand-700 hover:underline" to={`/account/bookings/${c.booking_id}`}>Booking {c.booking_ref}</Link><p className="text-xs text-slate-500">{dateTime(c.created_at)}{c.reason ? ` · ${c.reason}` : ''}</p></div><div className="text-right text-sm"><p>Charges {money(c.charge_amount)}</p><p className="font-extrabold">Refund {money(c.refund_amount)}</p>{c.refund_status && <Badge status={c.refund_status} />}</div></div></li>)}</ul>}</Shell>
}

export function Refunds() {
  const { q, setPage } = usePaged('refunds', '/refunds'); const qc = useQueryClient(); const toast = useToast()
  const refresh = useMutation({ mutationFn: (id: number) => post(`/refunds/${id}/refresh`), onSuccess: (r) => { void qc.invalidateQueries({ queryKey: ['refunds'] }); toast(r.status === 'SUCCESS' ? 'ok' : 'info', `Refund is ${r.status.toLowerCase()}.`) }, onError: (e) => toast('err', errMsg(e)) })
  return <Shell title="Refunds" sub="A refund is complete only after the payment provider confirms it." q={q} setPage={setPage} empty="No refunds">{(items) => <ul className="space-y-3">{items.map((r) => <li key={r.id} className="card p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{r.refund_ref}</p><Link className="text-sm text-brand-700 hover:underline" to={`/account/bookings/${r.booking_id}`}>Booking {r.booking_ref}</Link><p className="text-xs text-slate-500">Requested {dateTime(r.created_at)}{r.processed_at ? ` · completed ${dateTime(r.processed_at)}` : ''}</p>{r.failure_reason && <p className="text-xs text-rose-600">{r.failure_reason}</p>}{r.is_simulated && <p className="text-xs text-sun-600">Simulated refund</p>}</div><div className="flex items-center gap-3"><span className="text-lg font-extrabold">{moneyExact(r.amount)}</span><Badge status={r.status} />{['INITIATED', 'PROCESSING', 'FAILED'].includes(r.status) && <button className="btn-ghost !py-1.5 text-xs" disabled={refresh.isPending} onClick={() => refresh.mutate(r.id)}>{refresh.isPending ? <Spinner /> : 'Check status'}</button>}</div></div></li>)}</ul>}</Shell>
}

export function Payments() {
  const { q, setPage } = usePaged('payments', '/payments')
  return <Shell title="Payments" q={q} setPage={setPage} empty="No payments">{(items) => <div className="space-y-3"><SimulatedBanner>Payments made in demo mode go through a simulated gateway.</SimulatedBanner><ul className="space-y-3">{items.map((p: any) => <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-bold">{p.payment_ref}</p><p className="text-xs text-slate-500">{dateTime(p.created_at)} · {p.provider}{p.method ? ` · ${p.method}` : ''}{p.is_simulated ? ' · simulated' : ''}</p>{p.failure_reason && <p className="text-xs text-rose-600">{p.failure_reason}</p>}</div><div className="flex items-center gap-3"><span className="font-extrabold">{moneyExact(p.amount)}</span>{p.refunded_amount > 0 && <span className="text-xs text-slate-500">refunded {money(p.refunded_amount)}</span>}<Badge status={p.status} /></div></li>)}</ul></div>}</Shell>
}

export function Notifications() {
  const qc = useQueryClient(); const [page, setPage] = useState(1)
  const q = useQuery({ queryKey: ['notifications', page], queryFn: () => get('/notifications', { page, page_size: 15 }) })
  const done = () => { void qc.invalidateQueries({ queryKey: ['notifications'] }); void qc.invalidateQueries({ queryKey: ['unread'] }) }
  const readAll = useMutation({ mutationFn: () => post('/notifications/read-all'), onSuccess: done })
  const readOne = useMutation({ mutationFn: (id: number) => post(`/notifications/${id}/read`), onSuccess: done })
  const remove = useMutation({ mutationFn: (id: number) => del(`/notifications/${id}`), onSuccess: done })
  return (
    <div><PageHeader title="Notifications" actions={<button className="btn-ghost" onClick={() => readAll.mutate()}>Mark all read</button>} />
      {q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} /> : !q.data.items.length ? <Empty title="You're all caught up" icon={<Bell className="h-7 w-7" />} /> : <><ul className="space-y-2">{q.data.items.map((n: any) => (
        <li key={n.id} className={clsx('card flex items-start gap-3 p-4', !n.is_read && 'border-brand-300 bg-brand-50/50 dark:bg-brand-900/20')}><span className={clsx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', n.is_read ? 'bg-slate-300' : 'bg-sun-500')} /><button className="flex-1 text-left" onClick={() => !n.is_read && readOne.mutate(n.id)}><p className="font-bold">{n.title}</p><p className="text-sm text-slate-600 dark:text-slate-300">{n.message}</p><p className="mt-1 text-xs text-slate-400">{dateTime(n.created_at)}</p></button><button aria-label="Delete notification" className="text-slate-400 hover:text-rose-600" onClick={() => remove.mutate(n.id)}><Trash2 className="h-4 w-4" /></button></li>))}</ul><Pager page={q.data.page} pages={q.data.pages} onChange={setPage} /></>}</div>
  )
}

export function Wishlist() {
  const qc = useQueryClient(); const toast = useToast()
  const q = useQuery({ queryKey: ['wishlist'], queryFn: () => get<any[]>('/users/me/wishlist') })
  const hist = useQuery({ queryKey: ['search-history'], queryFn: () => get<any[]>('/users/me/search-history') })
  const rm = useMutation({ mutationFn: (id: number) => del(`/users/me/wishlist/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }) })
  const clear = useMutation({ mutationFn: () => del('/users/me/search-history'), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['search-history'] }); toast('ok', 'Search history cleared') } })
  const link = (h: any) => { const p = h.params ?? {}; const c = h.category; const qs = new URLSearchParams(Object.entries(p).filter(([k, v]) => v != null && k !== 'results').map(([k, v]) => [k, String(v)])); return c === 'HOTEL' ? `/hotels?${qs}` : `/${c.toLowerCase()}s?${qs}` }
  return (
    <div><PageHeader title="Wishlist & recent searches" />
      <h2 className="mb-2 font-extrabold">Saved</h2>
      {q.isLoading ? <SkeletonList n={1} h="h-20" /> : q.error ? <ErrorBox error={q.error} /> : !q.data!.length ? <Empty title="Nothing saved yet" hint="Tap the heart on a hotel to save it here." icon={<Heart className="h-7 w-7" />} /> : <ul className="grid gap-3 sm:grid-cols-2">{q.data!.map((w) => <li key={w.id} className="card flex items-center justify-between p-4"><div><p className="font-bold">{w.label}</p><p className="text-xs text-slate-500">{w.item_type.replace('_', ' ')}</p></div><div className="flex gap-2">{w.item_type === 'HOTEL' && <Link className="btn-ghost !py-1 text-xs" to={`/hotels/${w.ref_key}`}>View</Link>}<button aria-label="Remove" onClick={() => rm.mutate(w.id)} className="text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button></div></li>)}</ul>}
      <div className="mb-2 mt-8 flex items-center justify-between"><h2 className="font-extrabold">Recent searches</h2>{!!hist.data?.length && <button className="text-sm font-semibold text-brand-600" onClick={() => clear.mutate()}>Clear</button>}</div>
      {!hist.data?.length ? <p className="text-sm text-slate-500">No recent searches.</p> : <ul className="flex flex-wrap gap-2">{hist.data.map((h) => <li key={h.id}><Link to={link(h)} className="chip bg-slate-100 !px-3 !py-1.5 text-slate-700 hover:bg-brand-50 dark:bg-slate-800 dark:text-slate-200">{h.category[0] + h.category.slice(1).toLowerCase()}: {h.label}</Link></li>)}</ul>}</div>
  )
}

export function Overview() {
  const b = useQuery({ queryKey: ['bookings', 'upcoming-mini'], queryFn: () => get('/bookings', { scope: 'upcoming', page_size: 3 }) })
  const n = useQuery({ queryKey: ['unread'], queryFn: () => get('/notifications/unread-count') })
  return (
    <div><PageHeader title="Your travel hub" />
      <div className="grid gap-4 sm:grid-cols-3">{[['Upcoming trips', b.data?.total ?? '-', '/account/bookings?scope=upcoming'], ['Unread notifications', n.data?.unread ?? '-', '/account/notifications'], ['Plan something new', 'Search', '/']].map(([l, v, to]) => <Link key={l as string} to={to as string} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm text-slate-500">{l}</p><p className="mt-1 text-3xl font-extrabold text-brand-700 dark:text-brand-300">{v}</p></Link>)}</div>
      <h2 className="mb-2 mt-8 font-extrabold">Next up</h2>
      {!b.data?.items?.length ? <Empty title="No upcoming trips" action={<Link to="/" className="btn-accent">Book a trip</Link>} /> : <ul className="space-y-3">{b.data.items.map((x: any) => <li key={x.id}><Link to={`/account/bookings/${x.id}`} className="card flex items-center justify-between p-4"><div><p className="font-bold">{x.summary}</p><p className="text-xs text-slate-500">{dateOnly(x.travel_start)} · {x.booking_ref}</p></div><Badge status={x.status} /></Link></li>)}</ul>}</div>
  )
}
