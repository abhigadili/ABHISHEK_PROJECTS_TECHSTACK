import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { del, post } from '../../lib/api'
import { Disclaimer, Steps } from '../../components/ui'
import { PassengersForm, QuoteCard, type PaxSpec } from '../../components/Booking'
import { dateOnly } from '../../lib/format'

export default function HotelBook() {
  const { id } = useParams(); const nav = useNavigate(); const { state } = useLocation() as any
  const [expired, setExpired] = useState(false); const [requests, setRequests] = useState('')
  const r = state?.reservation; const dates = state?.dates
  const specs: PaxSpec[] = useMemo(() => dates ? [...Array.from({ length: dates.adults }, (_, i) => ({ label: `Adult ${i + 1}`, minAge: 18, maxAge: 120, type: 'ADULT' })), ...Array.from({ length: dates.children }, (_, i) => ({ label: `Child ${i + 1}`, minAge: 0, maxAge: 17, type: 'CHILD' }))] : [], [dates])
  const book = useMutation({ mutationFn: (v: any) => post('/hotels/bookings', { reservation_id: r.id, contact: v.contact, guests: v.passengers, special_requests: requests || undefined }), onSuccess: (b) => nav(`/checkout/${b.id}`) })
  if (!r) return <Navigate to={`/hotels/${id}`} replace />
  const back = `/hotels/${id}?${new URLSearchParams({ check_in: dates.check_in, check_out: dates.check_out, rooms: String(dates.rooms), adults: String(dates.adults), children: String(dates.children) })}`
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold">Guest details</h1><p className="text-sm text-slate-500">{dateOnly(dates.check_in)} → {dateOnly(dates.check_out)} · {dates.rooms} room{dates.rooms > 1 ? 's' : ''}</p></div><Steps steps={['Room', 'Guests', 'Payment']} current={1} /></div>
      {expired ? <div className="card p-8 text-center"><p className="font-bold">Your room hold expired.</p><Link to={back} className="btn-accent mt-3">Choose a room again</Link></div> : (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-5">
            <PassengersForm kind="HOTEL" specs={specs} rooms={dates.rooms} submitting={book.isPending} error={book.error} onSubmit={(c, g) => book.mutate({ contact: c, passengers: g })} />
            <section className="card p-5"><label className="label" htmlFor="sr">Special requests (optional)</label><textarea id="sr" className="input" rows={2} maxLength={500} value={requests} onChange={(e) => setRequests(e.target.value)} placeholder="Early check-in, high floor… (subject to availability)" /></section>
            <button className="text-sm font-semibold text-brand-600" onClick={async () => { await del(`/reservations/${r.id}`).catch(() => null); nav(back) }}>← Release room and go back</button>
            <Disclaimer text="Hotel rooms, rates and photos are simulated demonstration data." />
          </div>
          <QuoteCard reservation={r} onExpire={() => setExpired(true)} />
        </div>
      )}
    </div>
  )
}
