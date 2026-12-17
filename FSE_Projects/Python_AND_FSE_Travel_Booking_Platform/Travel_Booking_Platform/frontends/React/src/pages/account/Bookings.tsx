import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bed, Bus, Download, FileText, Plane, Star, TrainFront } from 'lucide-react'
import { downloadBlob, errMsg, get, post } from '../../lib/api'
import { Badge, Confirm, Empty, ErrorBox, Field, Pager, PageHeader, Row, Sheet, SimulatedBanner, SkeletonList, Spinner, Tabs, useToast } from '../../components/ui'
import { TicketPreview } from '../../components/TicketPreview'
import { dateOnly, dateTime, money, moneyExact, titleCase, clsx } from '../../lib/format'

const catIcon: any = { TRAIN: TrainFront, BUS: Bus, FLIGHT: Plane, HOTEL: Bed }

export function BookingList({ fixedScope, title }: { fixedScope?: string; title: string }) {
  const [sp, setSp] = useSearchParams()
  const scope = fixedScope ?? sp.get('scope') ?? ''
  const category = sp.get('category') ?? ''; const qtext = sp.get('q') ?? ''; const page = Number(sp.get('page') ?? 1)
  const q = useQuery({ queryKey: ['bookings', scope, category, qtext, page], queryFn: () => get('/bookings', { scope: scope || undefined, category: category || undefined, q: qtext || undefined, page, page_size: 10 }) })
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n, { replace: true }) }
  return (
    <div>
      <PageHeader title={title} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {!fixedScope && <Tabs value={scope} onChange={(v) => set('scope', v)} tabs={[{ id: '', label: 'All' }, { id: 'upcoming', label: 'Upcoming' }, { id: 'history', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' }]} />}
        <select aria-label="Category" className="input !w-auto" value={category} onChange={(e) => set('category', e.target.value)}><option value="">All types</option><option value="TRAIN">Trains</option><option value="BUS">Buses</option><option value="FLIGHT">Flights</option><option value="HOTEL">Hotels</option></select>
        <input aria-label="Search bookings" className="input !w-56" placeholder="Search reference or route" defaultValue={qtext} onKeyDown={(e) => e.key === 'Enter' && set('q', (e.target as HTMLInputElement).value)} />
      </div>
      {q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : !q.data.items.length ? <Empty title="No bookings here yet" hint="When you book a trip it will show up here." action={<Link to="/" className="btn-primary">Plan a trip</Link>} /> : (
        <>
          <ul className="space-y-3">{q.data.items.map((b: any) => { const I = catIcon[b.category]; return (
            <li key={b.id}><Link to={`/account/bookings/${b.id}`} className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40"><I className="h-6 w-6" /></span>
              <div className="min-w-0 flex-1"><p className="truncate font-bold">{b.summary}</p><p className="text-xs text-slate-500">{b.booking_ref} · {b.passenger_count} {b.category === 'HOTEL' ? 'guest' : 'traveller'}{b.passenger_count > 1 ? 's' : ''} · {dateOnly(b.travel_start)}</p></div>
              <div className="text-right"><p className="font-extrabold">{money(b.total_amount)}</p><Badge status={b.status} /></div></Link></li>) })}</ul>
          <Pager page={q.data.page} pages={q.data.pages} onChange={(p) => set('page', String(p))} />
        </>
      )}
    </div>
  )
}

function CancelFlow({ booking, open, onClose }: { booking: any; open: boolean; onClose: () => void }) {
  const [ids, setIds] = useState<number[]>([]); const [rooms, setRooms] = useState(1); const [reason, setReason] = useState(''); const toast = useToast(); const qc = useQueryClient()
  const hotel = booking.category === 'HOTEL'; const active = booking.passengers.filter((p: any) => p.status === 'ACTIVE')
  const params = { booking_id: booking.id, ...(hotel ? { rooms_to_cancel: rooms } : ids.length ? { passenger_ids: ids } : {}) }
  const quote = useQuery({ queryKey: ['cq', params], queryFn: () => get('/cancellations/quote', params), enabled: open })
  const cancel = useMutation({ mutationFn: () => post('/cancellations', { ...params, reason: reason || undefined, idempotency_key: `can-${booking.id}-${Date.now()}` }), onSuccess: () => { void qc.invalidateQueries(); toast('ok', 'Cancellation confirmed. Track your refund under Refunds.'); onClose() } })
  const q = quote.data
  return (
    <Sheet open={open} onClose={onClose} title="Cancel booking" footer={<div className="flex justify-end gap-2"><button className="btn-ghost" onClick={onClose}>Keep booking</button><button className="btn-danger" disabled={!q?.eligible || cancel.isPending} onClick={() => cancel.mutate()}>{cancel.isPending ? <Spinner /> : `Cancel & refund ${q ? money(q.refund_amount) : ''}`}</button></div>}>
      <div className="space-y-4">
        {hotel ? <Field label="Rooms to cancel">{(id) => <select id={id} className="input" value={rooms} onChange={(e) => setRooms(Number(e.target.value))}>{Array.from({ length: booking.details.rooms_active }, (_, i) => <option key={i} value={i + 1}>{i + 1} room{i ? 's' : ''}{i + 1 === booking.details.rooms_active ? ' (all)' : ''}</option>)}</select>}</Field> : (
          <fieldset><legend className="label">Who is cancelling? (leave all unticked to cancel everyone)</legend><div className="space-y-1">{active.map((p: any) => <label key={p.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-600" checked={ids.includes(p.id)} onChange={(e) => setIds(e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id))} />{p.full_name} {p.seat_label && <span className="text-slate-400">({p.seat_label})</span>}</label>)}</div></fieldset>
        )}
        {quote.isLoading ? <SkeletonList n={1} h="h-32" /> : quote.error ? <ErrorBox error={quote.error} /> : q && (!q.eligible ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{q.reason_not_eligible}</p> : (
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60"><p className="mb-2 text-xs text-slate-500">{q.policy_name} · {q.hours_before_travel} hours before departure</p>
            {q.units.map((u: any, i: number) => <div key={i} className="mb-2 border-b border-slate-200 pb-2 text-sm last:border-0 dark:border-slate-700"><div className="flex justify-between font-semibold"><span>{u.label}</span><span>{money(u.refund)}</span></div><p className="text-xs text-slate-500">Paid {money(u.paid)} · charge {money(u.charge)} · non-refundable fee {money(u.non_refundable_fee)}</p><p className="text-xs text-slate-400">{u.rule}</p></div>)}
            <Row label="Paid" value={moneyExact(q.gross_amount)} /><Row label="Cancellation charges" value={`− ${moneyExact(q.charge_amount)}`} /><Row bold label="Refund" value={moneyExact(q.refund_amount)} />
            {q.is_partial && <p className="mt-2 text-xs text-amber-600">Partial cancellation: the remaining travellers stay booked.</p>}
            {q.note && <p className="mt-2 text-xs text-slate-500">{q.note}</p>}</div>
        ))}
        <Field label="Reason (optional)">{(id) => <input id={id} className="input" maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />}</Field>
        {cancel.error ? <ErrorBox error={cancel.error} /> : null}
      </div>
    </Sheet>
  )
}

function ReviewBox({ booking }: { booking: any }) {
  const [rating, setRating] = useState(5); const [comment, setComment] = useState(''); const toast = useToast(); const qc = useQueryClient()
  const m = useMutation({ mutationFn: () => post('/reviews', { booking_id: booking.id, rating, comment: comment || undefined }), onSuccess: () => { toast('ok', 'Thanks for your review!'); void qc.invalidateQueries({ queryKey: ['booking'] }) } })
  return (
    <section className="card p-5"><h2 className="mb-2 text-lg font-extrabold">How was your {booking.category === 'HOTEL' ? 'stay' : 'trip'}?</h2>
      <div className="mb-3 flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)}><Star className={clsx('h-7 w-7', n <= rating ? 'fill-sun-500 text-sun-500' : 'text-slate-300')} /></button>)}</div>
      <textarea className="input" rows={3} placeholder="Share a few words (optional)" value={comment} maxLength={2000} onChange={(e) => setComment(e.target.value)} />
      {m.error ? <div className="mt-2"><ErrorBox error={m.error} /></div> : null}<button className="btn-primary mt-3" disabled={m.isPending} onClick={() => m.mutate()}>Submit review</button></section>
  )
}

export function BookingDetail() {
  const { id } = useParams(); const [cancelOpen, setCancelOpen] = useState(false); const toast = useToast()
  const q = useQuery({ queryKey: ['booking', id], queryFn: () => get(`/bookings/${id}`) })
  const hist = useQuery({ queryKey: ['booking-hist', id], queryFn: () => get<any[]>(`/bookings/${id}/history`) })
  if (q.isLoading) return <SkeletonList />
  if (q.error) return <ErrorBox error={q.error} />
  const b = q.data
  return (
    <div className="space-y-5">
      <PageHeader title={b.summary} subtitle={`Reference ${b.booking_ref}${b.order_number ? ` · Order ${b.order_number}` : ''}`} actions={<Badge status={b.status} />} />
      {b.simulated_payment && <SimulatedBanner>Paid through the simulated gateway: no real money was charged and refunds are simulated as well.</SimulatedBanner>}
      <TicketPreview booking={b} />
      <div className="flex flex-wrap gap-3">
        {['INITIATED', 'PENDING_PAYMENT', 'PAYMENT_PROCESSING'].includes(b.status) && <Link className="btn-accent" to={`/checkout/${b.id}`}>Complete payment</Link>}
        {b.ticket_available && <button className="btn-ghost" onClick={() => downloadBlob(`/bookings/${b.id}/ticket`, `ticket-${b.booking_ref}.pdf`).catch((e) => toast('err', errMsg(e)))}><Download className="h-4 w-4" />Ticket PDF</button>}
        {b.order_id && <button className="btn-ghost" onClick={() => downloadBlob(`/orders/${b.order_id}/invoice`, `invoice-${b.order_number}.pdf`).catch((e) => toast('err', errMsg(e)))}><FileText className="h-4 w-4" />Invoice</button>}
        {b.can_cancel && <button className="btn-danger" onClick={() => setCancelOpen(true)}>Cancel booking</button>}
      </div>
      <section className="card p-5"><h2 className="mb-3 text-lg font-extrabold">Payment summary</h2><div className="max-w-sm"><Row label="Base fare" value={moneyExact(b.base_amount)} /><Row label="Taxes" value={moneyExact(b.tax_amount)} /><Row label="Convenience fee" value={moneyExact(b.fee_amount)} />{b.refunded_amount > 0 && <Row label="Refunded" value={moneyExact(b.refunded_amount)} />}<Row bold label="Total" value={moneyExact(b.total_amount)} /></div></section>
      {b.can_review && <ReviewBox booking={b} />}
      <section className="card p-5"><h2 className="mb-3 text-lg font-extrabold">Status timeline</h2>
        <ol className="space-y-3 border-l-2 border-brand-200 pl-5">{hist.data?.map((h, i) => <li key={i} className="relative"><span className="absolute -left-[1.6rem] top-1 h-2.5 w-2.5 rounded-full bg-brand-600" /><p className="text-sm font-bold">{titleCase(h.to_status)}</p><p className="text-xs text-slate-500">{dateTime(h.created_at)}{h.reason ? ` · ${h.reason}` : ''}</p></li>)}</ol></section>
      {cancelOpen && <CancelFlow booking={b} open onClose={() => setCancelOpen(false)} />}
    </div>
  )
}

export const MyBookings = () => <BookingList title="My bookings" />
export const TravelHistory = () => <BookingList fixedScope="history" title="Travel history" />
