import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQueries } from '@tanstack/react-query'
import { Info, Plane } from 'lucide-react'
import { get, post, del, apiError } from '../../lib/api'
import { Disclaimer, ErrorBox, SkeletonList, Steps, Tabs } from '../../components/ui'
import { PassengersForm, QuoteCard, type PaxSpec } from '../../components/Booking'
import { clsx, dateOnly, money, time, titleCase } from '../../lib/format'

function SeatMap({ map, selected, max, onToggle }: { map: any; selected: number[]; max: number; onToggle: (id: number) => void }) {
  const letters: string[] = map.letters
  return (
    <div className="overflow-x-auto">
      <div className="mb-3 flex flex-wrap gap-4 text-xs">{[['border-brand-500 bg-white', 'Free'], ['border-sun-500 bg-sun-500', 'Selected'], ['border-indigo-400 bg-indigo-100', 'Extra legroom'], ['border-slate-200 bg-slate-200', 'Taken']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className={clsx('h-4 w-4 rounded border-2', c)} />{l}</span>)}</div>
      <div className="mx-auto w-fit rounded-[2.5rem] border-2 border-slate-200 bg-slate-50 px-6 pb-6 pt-10 dark:border-slate-700 dark:bg-slate-950">
        <div className="mb-2 flex items-center gap-1.5 pl-9">{letters.map((l, i) => <span key={l} className={clsx('w-9 text-center text-xs font-bold text-slate-400', i + 1 === map.aisle_after && 'mr-7')}>{l}</span>)}</div>
        {map.rows.map((r: any) => (
          <div key={r.row_no} className="mb-1.5 flex items-center gap-1.5"><span className="w-7 text-right text-xs text-slate-400">{r.row_no}</span>
            {letters.map((l, i) => { const s = r.seats.find((x: any) => x.letter === l); const gap = i + 1 === map.aisle_after ? 'mr-7' : ''; if (!s) return <span key={l} className={clsx('h-9 w-9', gap)} />
              const sel = selected.includes(s.id); const taken = s.status !== 'AVAILABLE'; const disabled = taken || (!sel && selected.length >= max)
              return <button key={l} disabled={disabled} onClick={() => onToggle(s.id)} aria-pressed={sel} aria-label={`Seat ${s.seat_number} ${s.seat_type}${s.extra_legroom ? ' extra legroom' : ''}${s.addon_price ? ` add-on ${s.addon_price}` : ''} ${s.status}`} title={`${s.seat_number}${s.addon_price ? ` · +${money(s.addon_price)}` : ' · free'}`}
                className={clsx('h-9 w-9 rounded-lg border-2 text-[10px] font-bold', gap, sel ? 'border-sun-500 bg-sun-500 text-white' : taken ? 'border-slate-200 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-700' : s.extra_legroom ? 'border-indigo-400 bg-indigo-100 text-indigo-700' : 'border-brand-500 bg-white text-brand-700 hover:bg-brand-50 dark:bg-slate-900', disabled && !sel && 'cursor-not-allowed')}>{s.seat_number}</button> })}
          </div>))}
      </div>
    </div>
  )
}

export default function FlightBook() {
  const [sp] = useSearchParams(); const nav = useNavigate()
  const legs = useMemo(() => (sp.get('legs') ?? '').split(',').filter(Boolean).map((l, i) => { const [id, date, cabin, fare] = l.split(':'); return { id: Number(id), date, cabin, fare, trip: i ? 'RETURN' : 'ONWARD' } }), [sp])
  const adults = Number(sp.get('adults') || 1), children = Number(sp.get('children') || 0), infants = Number(sp.get('infants') || 0)
  const seatCount = adults + children
  const [tab, setTab] = useState(0); const [seats, setSeats] = useState<number[][]>(legs.map(() => [])); const [res, setRes] = useState<any[] | null>(null); const [expired, setExpired] = useState(false)
  const details = useQueries({ queries: legs.map((l) => ({ queryKey: ['flight', l.id], queryFn: () => get(`/flights/${l.id}`) })) })
  const maps = useQueries({ queries: legs.map((l) => ({ queryKey: ['flight-seats', l.id, l.date, l.cabin], queryFn: () => get(`/flights/${l.id}/seats`, { date: l.date, cabin: l.cabin }), enabled: !res })) })
  const reserve = useMutation({
    mutationFn: async () => { const out: any[] = []; try { for (let i = 0; i < legs.length; i++) { const l = legs[i]; out.push(await post('/flights/reservations', { flight_id: l.id, flight_date: l.date, cabin_class: l.cabin, fare_type: l.fare, adults, children, infants, trip_leg: l.trip, ...(seats[i].length === seatCount ? { seat_ids: seats[i] } : {}) })) } } catch (e) { await Promise.all(out.map((r) => del(`/reservations/${r.id}`).catch(() => null))); throw e } return out },
    onSuccess: (r) => { setRes(r); setExpired(false) }, onError: (e) => { if (apiError(e).status === 409) { setSeats(legs.map(() => [])); maps.forEach((m) => void m.refetch()) } },
  })
  const book = useMutation({
    mutationFn: async (v: { contact: any; passengers: any[] }) => { const ids: number[] = []; for (const r of res!) { const b = await post('/flights/bookings', { reservation_id: r.id, contact: v.contact, passengers: v.passengers }); ids.push(b.id) } return ids },
    onSuccess: (ids) => nav(`/checkout/${ids[0]}${ids.length > 1 ? `?also=${ids.slice(1).join(',')}` : ''}`),
  })
  const specs: PaxSpec[] = useMemo(() => [...Array.from({ length: adults }, (_, i) => ({ label: `Adult ${i + 1}`, minAge: 12, maxAge: 120, type: 'ADULT' })), ...Array.from({ length: children }, (_, i) => ({ label: `Child ${i + 1}`, minAge: 2, maxAge: 11, type: 'CHILD' })), ...Array.from({ length: infants }, (_, i) => ({ label: `Infant ${i + 1}`, minAge: 0, maxAge: 1, type: 'INFANT' }))], [adults, children, infants])
  const toggle = (id: number) => setSeats((all) => all.map((s, i) => (i === tab ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : s)))
  const release = async () => { await Promise.all((res ?? []).map((r) => del(`/reservations/${r.id}`).catch(() => null))); setRes(null) }
  const m = maps[tab]; const d = details[tab]?.data
  if (!legs.length) return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorBox error={{ response: { status: 404, data: { detail: 'No flight selected. Search again.' } }, isAxiosError: true }} /></div>
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="flex items-center gap-2 text-2xl font-extrabold"><Plane className="text-brand-600" />Complete your flight booking</h1><p className="text-sm text-slate-500">{adults} adult{adults > 1 ? 's' : ''}{children ? `, ${children} child${children > 1 ? 'ren' : ''}` : ''}{infants ? `, ${infants} infant${infants > 1 ? 's' : ''}` : ''}</p></div><Steps steps={['Seats', 'Travellers', 'Payment']} current={res ? 1 : 0} /></div>
      {expired && <div className="mb-4"><ErrorBox error={{ response: { status: 410, data: { detail: 'Your hold expired. Please select again.' } }, isAxiosError: true }} /></div>}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <section className="card divide-y divide-slate-100 dark:divide-slate-800">{legs.map((l, i) => { const f = details[i]?.data; return <div key={i} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="text-xs font-bold uppercase text-sun-600">{l.trip}</p><p className="font-extrabold">{f ? `${f.origin.iata} → ${f.destination.iata} · ${f.airline.name} ${f.flight_number}` : '…'}</p><p className="text-xs text-slate-500">{dateOnly(l.date)} {f && `· ${time(f.departure_at)}`} · {titleCase(l.cabin)} · {titleCase(l.fare)}</p></div></div> })}</section>
          {!res ? (
            <section className="card p-5"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-extrabold">Choose seats <span className="text-sm font-medium text-slate-400">(optional)</span></h2>{legs.length > 1 && <Tabs value={String(tab) as any} onChange={(v) => setTab(Number(v))} tabs={legs.map((l, i) => ({ id: String(i) as any, label: l.trip === 'ONWARD' ? 'Onward' : 'Return' }))} />}</div>
              <p className="mb-3 flex items-center gap-2 text-sm text-slate-500"><Info className="h-4 w-4" />Select {seatCount} seat{seatCount > 1 ? 's' : ''} for adults and children (infants travel on a lap), or skip to have seats assigned at check-in. {seats[tab].length}/{seatCount} chosen. {d && <span className="hidden sm:inline">· {d.aircraft}</span>}</p>
              {m?.isLoading ? <SkeletonList n={1} h="h-64" /> : m?.error ? <ErrorBox error={m.error} onRetry={() => m.refetch()} /> : m?.data && <SeatMap map={m.data} selected={seats[tab]} max={seatCount} onToggle={toggle} />}
              {reserve.error ? <div className="mt-4"><ErrorBox error={reserve.error} /></div> : null}
              <button className="btn-accent mt-5" disabled={reserve.isPending || seats.some((s) => s.length > 0 && s.length !== seatCount)} onClick={() => reserve.mutate()}>{reserve.isPending ? 'Holding…' : 'Hold fare & continue'}</button>
            </section>
          ) : (
            <><div className="card flex items-center justify-between p-4 text-sm"><span>Fares held for all flights.</span><button className="font-semibold text-brand-600" onClick={release}>Change seats</button></div>
              <PassengersForm kind="FLIGHT" extras specs={specs} submitting={book.isPending} error={book.error} onSubmit={(contact, passengers) => book.mutate({ contact, passengers })} /></>
          )}
          <Disclaimer text={m?.data?.disclaimer ?? 'Flight schedules, seats and fares are simulated demonstration data.'} />
        </div>
        <div className="space-y-4">{res ? res.map((r, i) => <QuoteCard key={r.id} reservation={r} title={legs.length > 1 ? (i ? 'Return fare' : 'Onward fare') : 'Price summary'} onExpire={i === 0 ? () => { setExpired(true); setRes(null) } : undefined} />) : <QuoteCard reservation={null}><p className="text-sm text-slate-500">Exact taxes and fees are shown once the fare is held.</p></QuoteCard>}</div>
      </div>
    </div>
  )
}
