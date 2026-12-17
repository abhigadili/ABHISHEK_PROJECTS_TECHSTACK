import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Armchair, Bus, Snowflake, Wifi, Zap, Droplets, Tv, Plug, BedDouble } from 'lucide-react'
import { motion } from 'framer-motion'
import { get } from '../../lib/api'
import { BusForm } from '../../components/SearchForms'
import { Disclaimer, Empty, ErrorBox, Pill, Rating, SkeletonList } from '../../components/ui'
import { Check, FilterGroup, FilterShell, Radio, TIME_SLOTS } from '../../components/Filters'
import { dateOnly, dur, money, time, titleCase } from '../../lib/format'

const AMEN = ['WIFI', 'CHARGING_POINT', 'WATER_BOTTLE', 'BLANKET', 'TV', 'READING_LIGHT']
const amenIcon = (a: string) => (a.includes('WIFI') ? <Wifi className="h-3 w-3" /> : a.includes('CHARG') ? <Plug className="h-3 w-3" /> : a.includes('WATER') ? <Droplets className="h-3 w-3" /> : a.includes('TV') ? <Tv className="h-3 w-3" /> : a.includes('BLANKET') ? <BedDouble className="h-3 w-3" /> : <Zap className="h-3 w-3" />)

export default function BusResults() {
  const [sp, setSp] = useSearchParams()
  const has = sp.get('from') && sp.get('to') && sp.get('date')
  const amen = sp.getAll('amenity')
  const params = { from: sp.get('from'), to: sp.get('to'), date: sp.get('date'), passengers: Number(sp.get('pax') ?? 1), bus_type: sp.get('type') || undefined, ac: sp.get('ac') === '1' ? true : sp.get('ac') === '0' ? false : undefined, departure_after: sp.get('after') || undefined, departure_before: sp.get('before') || undefined, max_price: sp.get('max') || undefined, min_rating: sp.get('rating') || undefined, amenities: amen.length ? amen : undefined, available_only: sp.get('avail') === '1', sort: sp.get('sort') || 'departure' }
  const q = useQuery({ queryKey: ['buses', params], queryFn: () => get('/buses/search', params), enabled: !!has })
  const set = (k: string, v?: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const clear = () => { const n = new URLSearchParams(); ['from', 'to', 'date', 'pax'].forEach((k) => sp.get(k) && n.set(k, sp.get(k)!)); setSp(n, { replace: true }) }
  const toggleAmen = (a: string, on: boolean) => { const n = new URLSearchParams(sp); n.delete('amenity'); (on ? [...amen, a] : amen.filter((x) => x !== a)).forEach((x) => n.append('amenity', x)); setSp(n, { replace: true }) }
  const count = ['type', 'ac', 'after', 'max', 'rating', 'avail'].filter((k) => sp.get(k)).length + amen.length
  return (
    <div>
      <div className="bg-gradient-to-r from-sun-600 to-sun-400 pb-16 pt-8"><div className="mx-auto max-w-7xl px-4"><h1 className="mb-4 flex items-center gap-2 text-2xl font-extrabold text-white"><Bus />Bus tickets</h1><div className="card p-4 sm:p-5"><BusForm /></div></div></div>
      <div className="mx-auto -mt-6 max-w-7xl px-4 pb-8">
        {!has ? <Empty title="Choose your route" hint="Pick a source and destination city to see buses, seat layouts and boarding points." icon={<Bus className="h-7 w-7" />} /> : (
          <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
            <div className="pt-8"><FilterShell onClear={clear} count={count}>
              <FilterGroup title="Sort by">{[['departure', 'Departure'], ['price', 'Price'], ['duration', 'Duration'], ['rating', 'Rating']].map(([v, l]) => <Radio key={v} label={l} checked={(sp.get('sort') || 'departure') === v} onChange={() => set('sort', v)} />)}</FilterGroup>
              <FilterGroup title="Bus type">{[['SEATER', 'Seater'], ['SEMI_SLEEPER', 'Semi sleeper'], ['SLEEPER', 'Sleeper'], ['AC_SLEEPER', 'AC sleeper']].map(([v, l]) => <Radio key={v} label={l} checked={sp.get('type') === v} onChange={() => set('type', sp.get('type') === v ? undefined : v)} />)}</FilterGroup>
              <FilterGroup title="Air conditioning"><Radio label="AC" checked={sp.get('ac') === '1'} onChange={() => set('ac', sp.get('ac') === '1' ? undefined : '1')} /><Radio label="Non-AC" checked={sp.get('ac') === '0'} onChange={() => set('ac', sp.get('ac') === '0' ? undefined : '0')} /></FilterGroup>
              <FilterGroup title="Departure">{TIME_SLOTS.map(([l, a, b]) => <Radio key={l} label={l} checked={sp.get('after') === a} onChange={() => { const n = new URLSearchParams(sp); n.set('after', a); n.set('before', b); setSp(n, { replace: true }) }} />)}</FilterGroup>
              <div><label className="label" htmlFor="maxp">Max price: {sp.get('max') ? money(Number(sp.get('max'))) : 'Any'}</label><input id="maxp" type="range" min={300} max={5000} step={100} className="w-full accent-brand-600" value={sp.get('max') ?? 5000} onChange={(e) => set('max', e.target.value === '5000' ? undefined : e.target.value)} /></div>
              <FilterGroup title="Rating"><Radio label="4.0 and above" checked={sp.get('rating') === '4'} onChange={() => set('rating', sp.get('rating') === '4' ? undefined : '4')} /></FilterGroup>
              <FilterGroup title="Amenities">{AMEN.map((a) => <Check key={a} label={titleCase(a)} checked={amen.includes(a)} onChange={(v) => toggleAmen(a, v)} />)}</FilterGroup>
              <Check label="Only with seats available" checked={sp.get('avail') === '1'} onChange={(v) => set('avail', v ? '1' : undefined)} />
            </FilterShell></div>
            <section className="pt-8" aria-live="polite">
              {q.isLoading ? <SkeletonList h="h-44" /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : (
                <><p className="mb-3 font-bold">{q.data.count} bus{q.data.count !== 1 ? 'es' : ''} · {dateOnly(q.data.journey_date)}</p><div className="mb-4"><Disclaimer text={q.data.disclaimer} /></div>
                  {!q.data.count ? <Empty title="No buses match" hint="Try different filters or another date." /> : (
                    <div className="space-y-4">{q.data.results.map((b: any, i: number) => (
                      <motion.article key={b.schedule_id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.04 }} className="card p-5">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="min-w-56 flex-1"><h2 className="text-lg font-extrabold">{b.operator.name}</h2><p className="text-sm text-slate-500">{b.bus_name} · {b.layout_name}</p><div className="mt-2 flex flex-wrap gap-1.5">{b.is_ac && <Pill tone="brand"><Snowflake className="h-3 w-3" />AC</Pill>}{b.amenities.slice(0, 5).map((a: string) => <Pill key={a}>{amenIcon(a)}{titleCase(a)}</Pill>)}</div></div>
                          <div className="flex items-center gap-4 text-center"><div><p className="text-2xl font-extrabold tabular-nums">{time(b.departure_at)}</p><p className="text-xs text-slate-500">{b.from_city}</p></div><div><p className="text-xs text-slate-400">{dur(b.duration_minutes)}</p><div className="my-1 h-px w-20 bg-slate-300" /></div><div><p className="text-2xl font-extrabold tabular-nums">{time(b.arrival_at)}</p><p className="text-xs text-slate-500">{b.to_city}</p></div></div>
                          <div className="text-right"><Rating value={b.operator.avg_rating} count={b.operator.rating_count} /><p className="mt-2 text-xs text-slate-500">from</p><p className="text-2xl font-extrabold">{money(b.fare_from)}</p><p className={`text-xs font-semibold ${b.available_seats < 8 ? 'text-rose-600' : 'text-emerald-600'}`}><Armchair className="mr-1 inline h-3 w-3" />{b.available_seats} seats left</p></div>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800"><p className="text-xs text-slate-500">{b.boarding_points.length} boarding · {b.dropping_points.length} dropping points</p>
                          <Link className="btn-accent" to={`/buses/${b.schedule_id}/book?${new URLSearchParams({ date: sp.get('date')!, pax: sp.get('pax') || '1' })}`}>{b.available_seats ? 'View seats' : 'Sold out'}</Link></div>
                      </motion.article>))}</div>
                  )}</>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
