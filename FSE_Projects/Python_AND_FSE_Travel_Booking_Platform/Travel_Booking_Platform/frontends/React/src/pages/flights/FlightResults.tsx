import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Briefcase, CheckCircle2, Plane, Utensils } from 'lucide-react'
import { motion } from 'framer-motion'
import { get, mediaUrl } from '../../lib/api'
import { FlightForm } from '../../components/SearchForms'
import { Disclaimer, Empty, ErrorBox, Pill, Rating, SkeletonList, Tabs } from '../../components/ui'
import { Check, FilterGroup, FilterShell, Radio, TIME_SLOTS } from '../../components/Filters'
import { clsx, dateOnly, dur, money, time, titleCase } from '../../lib/format'

interface Pick { flight: any; fare: any; cabin: string }

function FlightCard({ f, cabinFilter, picked, onPick }: { f: any; cabinFilter: string; picked?: Pick; onPick: (p: Pick) => void }) {
  const [open, setOpen] = useState(false)
  const cabins = f.cabins.filter((c: any) => !cabinFilter || c.cabin_class === cabinFilter)
  return (
    <motion.article initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={clsx('card overflow-hidden', picked?.flight.flight_id === f.flight_id && 'ring-2 ring-brand-500')}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
        <div className="flex min-w-44 items-center gap-3">{f.airline.logo_url ? <img src={mediaUrl(f.airline.logo_url)} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-xl text-white" style={{ background: f.airline.brand_color }}><Plane className="h-5 w-5" /></span>}<div><p className="font-extrabold">{f.airline.name}</p><p className="text-xs text-slate-500">{f.airline.code} {f.flight_number} · {f.aircraft}</p></div></div>
        <div className="flex flex-1 items-center justify-center gap-4 text-center"><div><p className="text-2xl font-extrabold tabular-nums">{time(f.departure_at)}</p><p className="text-sm font-semibold">{f.origin.iata}</p></div>
          <div className="w-32"><p className="text-xs text-slate-500">{dur(f.duration_minutes)}</p><div className="relative my-1 h-px bg-slate-300"><Plane className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 bg-white text-brand-600 dark:bg-slate-900" /></div><p className={clsx('text-xs font-semibold', f.stops ? 'text-sun-600' : 'text-emerald-600')}>{f.stops ? `${f.stops} stop${f.via ? ` via ${f.via.iata}` : ''}` : 'Non-stop'}</p></div>
          <div><p className="text-2xl font-extrabold tabular-nums">{time(f.arrival_at)}</p><p className="text-sm font-semibold">{f.destination.iata}</p></div></div>
        <div className="text-right"><Rating value={f.airline.avg_rating} count={f.airline.rating_count} />{f.cheapest_fare != null && <p className="mt-1 text-xl font-extrabold">{money(f.cheapest_fare)}<span className="block text-[10px] font-normal text-slate-400">per party total, cheapest</span></p>}<button className="btn-accent mt-2 !py-1.5 text-xs" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide fares' : 'View fares'}</button></div>
      </div>
      {open && (
        <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950 md:grid-cols-2">
          {cabins.flatMap((c: any) => c.fares.map((fare: any) => (
            <div key={fare.fare_id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-start justify-between"><div><p className="font-extrabold">{titleCase(c.cabin_class)} · {titleCase(fare.fare_type)}</p><div className="mt-1 flex flex-wrap gap-1.5"><Pill><Briefcase className="h-3 w-3" />{fare.cabin_baggage_kg}+{fare.checkin_baggage_kg} kg</Pill>{fare.meal_included && <Pill><Utensils className="h-3 w-3" />Meal</Pill>}<Pill tone={fare.refundable ? 'brand' : 'rose'}>{fare.refundable ? 'Refundable' : 'Non-refundable'}</Pill></div><p className="mt-1 text-xs text-slate-500">Change fee {money(fare.change_fee)} · {c.available_seats} seats left</p></div>
                <div className="text-right"><p className="text-xl font-extrabold">{money(fare.party_total)}</p><p className="text-[10px] text-slate-400">{money(fare.adult_fare)} / adult</p></div></div>
              <button disabled={c.status === 'SOLD_OUT'} className={clsx('mt-3 w-full', picked?.fare.fare_id === fare.fare_id ? 'btn-primary' : 'btn-ghost')} onClick={() => onPick({ flight: f, fare, cabin: c.cabin_class })}>{picked?.fare.fare_id === fare.fare_id ? <><CheckCircle2 className="h-4 w-4" />Selected</> : 'Select'}</button>
            </div>)))}
        </div>
      )}
    </motion.article>
  )
}

export default function FlightResults() {
  const [sp, setSp] = useSearchParams(); const nav = useNavigate()
  const has = sp.get('from') && sp.get('to') && sp.get('date'); const round = !!sp.get('return')
  const [leg, setLeg] = useState<'onward' | 'return'>('onward'); const [onward, setOnward] = useState<Pick | null>(null); const [ret, setRet] = useState<Pick | null>(null)
  const airlines = sp.get('airline')?.split(',').filter(Boolean) ?? []
  const params = { from: sp.get('from'), to: sp.get('to'), date: sp.get('date'), return_date: sp.get('return') || undefined, cabin: sp.get('cabin') || undefined, adults: Number(sp.get('adults') ?? 1), children: Number(sp.get('children') ?? 0), infants: Number(sp.get('infants') ?? 0), stops: sp.get('stops') ?? undefined, airline: airlines.join(',') || undefined, departure_after: sp.get('after') || undefined, departure_before: sp.get('before') || undefined, max_price: sp.get('max') || undefined, refundable_only: sp.get('refundable') === '1', sort: sp.get('sort') || 'price' }
  const q = useQuery({ queryKey: ['flights', params], queryFn: () => get('/flights/search', params), enabled: !!has })
  const set = (k: string, v?: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const clear = () => { const n = new URLSearchParams(); ['from', 'to', 'fromText', 'toText', 'date', 'return', 'adults', 'children', 'infants', 'cabin'].forEach((k) => sp.get(k) && n.set(k, sp.get(k)!)); setSp(n, { replace: true }) }
  const allAirlines = useMemo(() => { const m = new Map<string, string>(); [...(q.data?.results ?? []), ...(q.data?.return_results ?? [])].forEach((f: any) => m.set(f.airline.code, f.airline.name)); return [...m] }, [q.data])
  const list = leg === 'onward' ? q.data?.results : q.data?.return_results
  const picked = leg === 'onward' ? onward : ret
  const go = () => {
    const legs = [onward!, ...(round ? [ret!] : [])].map((p, i) => `${p.flight.flight_id}:${i ? sp.get('return') : sp.get('date')}:${p.cabin}:${p.fare.fare_type}`)
    nav(`/flights/book?${new URLSearchParams({ legs: legs.join(','), adults: String(params.adults), children: String(params.children), infants: String(params.infants) })}`)
  }
  const ready = onward && (!round || ret)
  const count = ['stops', 'after', 'max', 'refundable'].filter((k) => sp.get(k)).length + airlines.length
  return (
    <div>
      <div className="bg-gradient-to-r from-indigo-700 via-brand-700 to-sky-500 pb-16 pt-8"><div className="mx-auto max-w-7xl px-4"><h1 className="mb-4 flex items-center gap-2 text-2xl font-extrabold text-white"><Plane />Flights</h1><div className="card p-4 sm:p-5"><FlightForm /></div></div></div>
      <div className="mx-auto -mt-6 max-w-7xl px-4 pb-28">
        {!has ? <Empty title="Where to next?" hint="Search one-way or round-trip flights and compare fares by cabin." icon={<Plane className="h-7 w-7" />} /> : (
          <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
            <div className="pt-8"><FilterShell onClear={clear} count={count}>
              <FilterGroup title="Sort by">{[['price', 'Cheapest'], ['duration', 'Fastest'], ['departure', 'Departure'], ['arrival', 'Arrival']].map(([v, l]) => <Radio key={v} label={l} checked={(sp.get('sort') || 'price') === v} onChange={() => set('sort', v)} />)}</FilterGroup>
              <FilterGroup title="Stops">{[['0', 'Non-stop'], ['1', '1 stop'], ['2', '2+ stops']].map(([v, l]) => <Radio key={v} label={l} checked={sp.get('stops') === v} onChange={() => set('stops', sp.get('stops') === v ? undefined : v)} />)}</FilterGroup>
              <FilterGroup title="Airlines">{allAirlines.map(([code, name]) => <Check key={code} label={name} checked={airlines.includes(code)} onChange={(v) => set('airline', (v ? [...airlines, code] : airlines.filter((x) => x !== code)).join(',') || undefined)} />)}</FilterGroup>
              <FilterGroup title="Departure time">{TIME_SLOTS.map(([l, a, b]) => <Radio key={l} label={l} checked={sp.get('after') === a} onChange={() => { const n = new URLSearchParams(sp); n.set('after', a); n.set('before', b); setSp(n, { replace: true }) }} />)}</FilterGroup>
              <div><label className="label" htmlFor="fmax">Max price: {sp.get('max') ? money(Number(sp.get('max'))) : 'Any'}</label><input id="fmax" type="range" min={2000} max={40000} step={500} className="w-full accent-brand-600" value={sp.get('max') ?? 40000} onChange={(e) => set('max', e.target.value === '40000' ? undefined : e.target.value)} /></div>
              <Check label="Refundable fares only" checked={sp.get('refundable') === '1'} onChange={(v) => set('refundable', v ? '1' : undefined)} />
            </FilterShell></div>
            <section className="pt-8" aria-live="polite">
              {round && <div className="mb-4"><Tabs value={leg} onChange={setLeg} tabs={[{ id: 'onward', label: `Onward ${sp.get('from')} → ${sp.get('to')}` }, { id: 'return', label: `Return ${sp.get('to')} → ${sp.get('from')}` }]} /></div>}
              {q.isLoading ? <SkeletonList h="h-32" /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : (
                <><p className="mb-3 font-bold">{list?.length ?? 0} flight{list?.length !== 1 ? 's' : ''} · {dateOnly(leg === 'onward' ? sp.get('date') : sp.get('return'))}</p><div className="mb-4"><Disclaimer text={q.data.disclaimer} /></div>
                  {!list?.length ? <Empty title="No flights found" hint="Try nearby dates or fewer filters." /> : <div className="space-y-4">{list.map((f: any) => <FlightCard key={f.flight_id} f={f} cabinFilter={sp.get('cabin') ?? ''} picked={picked ?? undefined} onPick={(p) => { if (leg === 'onward') { setOnward(p); if (round) setLeg('return') } else setRet(p) }} />)}</div>}</>
              )}
            </section>
          </div>
        )}
      </div>
      {ready && <div className="fixed inset-x-0 bottom-16 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur md:bottom-0 dark:border-slate-800 dark:bg-slate-950/95"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-2"><div className="text-sm"><b>{onward!.flight.airline.code} {onward!.flight.flight_number}</b> {titleCase(onward!.fare.fare_type)} · {money(onward!.fare.party_total)}{round && <> + <b>{ret!.flight.airline.code} {ret!.flight.flight_number}</b> · {money(ret!.fare.party_total)}</>}<span className="ml-2 font-extrabold">Total ≈ {money(onward!.fare.party_total + (ret?.fare.party_total ?? 0))}</span></div><button className="btn-accent" onClick={go}>Continue</button></div></div>}
    </div>
  )
}
