import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Info, MapPin } from 'lucide-react'
import { del, get, post, apiError } from '../../lib/api'
import { Disclaimer, ErrorBox, SkeletonList, Steps } from '../../components/ui'
import { PassengersForm, QuoteCard, type PaxSpec } from '../../components/Booking'
import { clsx, dateOnly, money, time } from '../../lib/format'

function BusSeatLayout({ map, selected, max, onToggle }: { map: any; selected: number[]; max: number; onToggle: (id: number) => void }) {
  const decks: string[] = map.decks?.length ? map.decks : ['LOWER']
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 text-xs">{[['border-brand-500 bg-white', 'Available'], ['border-sun-500 bg-sun-500', 'Selected'], ['border-pink-400 bg-pink-100', 'Ladies only'], ['border-slate-200 bg-slate-200', 'Booked'], ['border-amber-300 bg-amber-100', 'Held']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className={clsx('h-4 w-6 rounded border-2', c)} />{l}</span>)}</div>
      <div className="grid gap-5 md:grid-cols-2">
        {decks.map((deck) => {
          const seats = map.seats.filter((s: any) => s.deck === deck); const rows = [...new Set(seats.map((s: any) => s.row))].sort((a: any, b: any) => a - b) as number[]
          return (
            <div key={deck} className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950"><p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-slate-400">{decks.length > 1 ? `${deck} deck` : 'Seats'} · front ↑</p>
              <div className="mx-auto w-fit space-y-2">{rows.map((r) => (
                <div key={r} className="flex items-center gap-1.5">{Array.from({ length: map.columns }, (_, c) => c + 1).map((c) => {
                  const s = seats.find((x: any) => x.row === r && x.col === c)
                  const aisle = c === map.aisle_after ? 'mr-6' : ''
                  if (!s) return <span key={c} className={clsx('h-10 w-10', aisle)} />
                  const sel = selected.includes(s.id); const taken = s.status !== 'AVAILABLE'; const disabled = taken || (!sel && selected.length >= max); const sleeper = s.seat_type === 'SLEEPER'
                  return <button key={c} disabled={disabled} onClick={() => onToggle(s.id)} aria-pressed={sel} aria-label={`Seat ${s.label}${s.ladies_only ? ' ladies only' : ''} ${s.status} fare ${s.fare}`} title={`${s.label} · ${money(s.fare)}${s.ladies_only ? ' · Ladies' : ''}`}
                    className={clsx('grid place-items-center rounded-lg border-2 text-[11px] font-bold transition', sleeper ? 'h-10 w-16' : 'h-10 w-10', aisle, sel ? 'border-sun-500 bg-sun-500 text-white' : s.status === 'BOOKED' ? 'border-slate-200 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-700' : s.status === 'HELD' ? 'border-amber-300 bg-amber-100 text-amber-500' : s.ladies_only ? 'border-pink-400 bg-pink-100 text-pink-700 hover:bg-pink-200' : 'border-brand-500 bg-white text-brand-700 hover:bg-brand-50 dark:bg-slate-900', disabled && !sel && 'cursor-not-allowed')}>{s.label}</button>
                })}</div>
              ))}</div></div>
          )
        })}
      </div>
    </div>
  )
}

export default function BusBook() {
  const { scheduleId } = useParams(); const [sp] = useSearchParams(); const nav = useNavigate()
  const date = sp.get('date')!; const pax = Number(sp.get('pax') || 1)
  const [selected, setSelected] = useState<number[]>([]); const [boarding, setBoarding] = useState<number | ''>(''); const [dropping, setDropping] = useState<number | ''>(''); const [reservation, setReservation] = useState<any>(null); const [expired, setExpired] = useState(false)
  const detail = useQuery({ queryKey: ['bus-sched', scheduleId], queryFn: () => get(`/buses/schedules/${scheduleId}`) })
  const map = useQuery({ queryKey: ['bus-seats', scheduleId, date], queryFn: () => get(`/buses/schedules/${scheduleId}/seats`, { date }), enabled: !reservation })
  const bp = map.data?.boarding_points ?? detail.data?.boarding_points ?? []; const dp = map.data?.dropping_points ?? detail.data?.dropping_points ?? []
  const reserve = useMutation({ mutationFn: () => post('/buses/reservations', { schedule_id: Number(scheduleId), journey_date: date, boarding_point_id: boarding, dropping_point_id: dropping, seat_ids: selected }), onSuccess: (r) => { setReservation(r); setExpired(false) }, onError: (e) => { if (apiError(e).status === 409) { setSelected([]); void map.refetch() } } })
  const book = useMutation({ mutationFn: (v: any) => post('/buses/bookings', { reservation_id: reservation.id, contact: v.contact, passengers: v.passengers }), onSuccess: (b) => nav(`/checkout/${b.id}`) })
  const seats: any[] = reservation?.selection?.seats ?? []
  const specs: PaxSpec[] = useMemo(() => seats.map((s, i) => ({ label: `Passenger ${i + 1}`, minAge: 1, maxAge: 120, seat: s.label, gender: s.ladies_only ? 'F' : 'M' })), [seats])
  const d = detail.data
  const total = selected.reduce((t, id) => t + (map.data?.seats.find((s: any) => s.id === id)?.fare ?? 0), 0)
  const ready = selected.length === pax && boarding && dropping
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold">{d ? `${d.operator.name} · ${d.from_city} → ${d.to_city}` : 'Bus'}</h1><p className="text-sm text-slate-500">{d?.bus_name} · {d?.layout_name} · {dateOnly(date)}</p></div><Steps steps={['Seats & points', 'Passengers', 'Payment']} current={reservation ? 1 : 0} /></div>
      {expired && <div className="mb-4"><ErrorBox error={{ response: { status: 410, data: { detail: 'Your seat hold expired. Please select seats again.' } }, isAxiosError: true }} /></div>}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          {!reservation ? (
            <>
              <section className="card p-5"><h2 className="mb-1 text-lg font-extrabold">Choose {pax} seat{pax > 1 ? 's' : ''}</h2><p className="mb-4 flex items-center gap-2 text-sm text-slate-500"><Info className="h-4 w-4" />{selected.length}/{pax} selected. Pink seats are reserved for women travellers.</p>
                {map.isLoading ? <SkeletonList n={1} h="h-72" /> : map.error ? <ErrorBox error={map.error} onRetry={() => map.refetch()} /> : <BusSeatLayout map={map.data} selected={selected} max={pax} onToggle={(id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))} />}</section>
              <section className="card grid gap-4 p-5 sm:grid-cols-2"><div><h2 className="mb-2 flex items-center gap-2 font-extrabold"><MapPin className="h-4 w-4 text-brand-600" />Boarding point</h2><div className="space-y-2" role="radiogroup" aria-label="Boarding point">{bp.map((p: any) => <label key={p.id} className={clsx('flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm', boarding === p.id ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'border-slate-200 dark:border-slate-700')}><input type="radio" name="bp" className="mt-1 accent-brand-600" checked={boarding === p.id} onChange={() => setBoarding(p.id)} /><span><b>{p.name}</b>{p.time && <span className="ml-2 text-slate-500">{time(p.time)}</span>}<span className="block text-xs text-slate-500">{p.landmark}</span></span></label>)}</div></div>
                <div><h2 className="mb-2 flex items-center gap-2 font-extrabold"><MapPin className="h-4 w-4 text-sun-500" />Dropping point</h2><div className="space-y-2" role="radiogroup" aria-label="Dropping point">{dp.map((p: any) => <label key={p.id} className={clsx('flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm', dropping === p.id ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'border-slate-200 dark:border-slate-700')}><input type="radio" name="dp" className="mt-1 accent-brand-600" checked={dropping === p.id} onChange={() => setDropping(p.id)} /><span><b>{p.name}</b>{p.time && <span className="ml-2 text-slate-500">{time(p.time)}</span>}<span className="block text-xs text-slate-500">{p.landmark}</span></span></label>)}</div></div></section>
              {reserve.error ? <ErrorBox error={reserve.error} /> : null}
              <button className="btn-accent w-full sm:w-auto" disabled={!ready || reserve.isPending} onClick={() => reserve.mutate()}>{reserve.isPending ? 'Holding…' : 'Hold seats & continue'}</button>
            </>
          ) : (
            <>
              <section className="card flex flex-wrap items-center gap-3 p-4"><span className="font-bold">Held seats:</span>{seats.map((s) => <span key={s.id} className="chip bg-sun-100 text-sun-600">{s.label}</span>)}<Link to="#" className="ml-auto text-sm font-semibold text-brand-600" onClick={async (e) => { e.preventDefault(); try { await del(`/reservations/${reservation.id}`) } catch { /* gone */ } setReservation(null); setSelected([]) }}>Change seats</Link></section>
              <PassengersForm kind="BUS" specs={specs} submitting={book.isPending} error={book.error} onSubmit={(contact, passengers) => book.mutate({ contact, passengers })} />
            </>
          )}
          <Disclaimer text={map.data?.disclaimer ?? 'Seat availability and fares are simulated demonstration data.'} />
        </div>
        <QuoteCard reservation={reservation} onExpire={() => { setExpired(true); setReservation(null) }}>{!reservation && <p className="text-sm text-slate-500">{selected.length ? <>Selected seats total approx. <strong>{money(total)}</strong> before taxes & fees. Exact price shown when seats are held.</> : 'Pick seats to see the fare.'}</p>}</QuoteCard>
      </div>
    </div>
  )
}
