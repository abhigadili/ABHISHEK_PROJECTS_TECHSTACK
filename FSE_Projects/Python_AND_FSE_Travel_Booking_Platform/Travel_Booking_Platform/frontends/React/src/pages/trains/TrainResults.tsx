import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Coffee, TrainFront } from 'lucide-react'
import { motion } from 'framer-motion'
import { get } from '../../lib/api'
import { TrainForm } from '../../components/SearchForms'
import { Badge, Disclaimer, Empty, ErrorBox, Pill, Rating, SkeletonList } from '../../components/ui'
import { Check, FilterGroup, FilterShell, Radio, TIME_SLOTS } from '../../components/Filters'
import { dateOnly, dur, money, time } from '../../lib/format'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function RunningDays({ days }: { days: string[] | string }) {
  const arr = Array.isArray(days) ? days : []
  return <div className="flex gap-0.5" aria-label={`Runs on ${arr.join(', ')}`}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => <span key={d} className={`grid h-5 w-5 place-items-center rounded text-[10px] font-bold ${arr.includes(d) || arr.includes(d.toUpperCase()) || arr.includes(d.toLowerCase()) ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-300 dark:bg-slate-800'}`}>{DAYS[i]}</span>)}</div>
}

export default function TrainResults() {
  const [sp, setSp] = useSearchParams()
  const hasSearch = sp.get('from') && sp.get('to') && sp.get('date')
  const params = { from: sp.get('from'), to: sp.get('to'), date: sp.get('date'), class_code: sp.get('class') || undefined, quota: sp.get('quota') || 'GENERAL', passengers: Number(sp.get('pax') ?? 1), sort: sp.get('sort') || 'departure', train_type: sp.get('type') || undefined, departure_after: sp.get('after') || undefined, departure_before: sp.get('before') || undefined, available_only: sp.get('avail') === '1' || undefined }
  const q = useQuery({ queryKey: ['trains', params], queryFn: () => get('/trains/search', params), enabled: !!hasSearch })
  const set = (k: string, v?: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }) }
  const clear = () => { const n = new URLSearchParams(sp); ['sort', 'type', 'after', 'before', 'avail', 'class'].forEach((k) => n.delete(k)); setSp(n, { replace: true }) }
  const active = ['type', 'after', 'before', 'avail', 'class'].filter((k) => sp.get(k)).length
  return (
    <div>
      <div className="bg-gradient-to-r from-brand-700 to-brand-500 pb-16 pt-8"><div className="mx-auto max-w-7xl px-4"><h1 className="mb-4 flex items-center gap-2 text-2xl font-extrabold text-white"><TrainFront />Train tickets</h1><div className="card p-4 sm:p-5"><TrainForm compact /></div></div></div>
      <div className="mx-auto -mt-6 max-w-7xl px-4 pb-8">
        {!hasSearch ? <Empty title="Where are you headed?" hint="Choose stations and a date to see trains, classes and live (simulated) availability." icon={<TrainFront className="h-7 w-7" />} /> : (
          <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
            <div className="pt-8">
              <FilterShell onClear={clear} count={active}>
                <FilterGroup title="Sort by">{[['departure', 'Departure'], ['arrival', 'Arrival'], ['duration', 'Duration'], ['price', 'Price']].map(([v, l]) => <Radio key={v} label={l} checked={(sp.get('sort') || 'departure') === v} onChange={() => set('sort', v)} />)}</FilterGroup>
                <FilterGroup title="Train type">{['RAJDHANI', 'SHATABDI', 'DURONTO', 'SUPERFAST', 'MAIL', 'EXPRESS'].map((t) => <Radio key={t} label={t[0] + t.slice(1).toLowerCase()} checked={sp.get('type') === t} onChange={() => set('type', sp.get('type') === t ? undefined : t)} />)}</FilterGroup>
                <FilterGroup title="Departure time">{TIME_SLOTS.map(([l, a, b]) => <Radio key={l} label={l} checked={sp.get('after') === a} onChange={() => { const n = new URLSearchParams(sp); n.set('after', a); n.set('before', b); setSp(n, { replace: true }) }} />)}</FilterGroup>
                <Check label="Only with seats available" checked={sp.get('avail') === '1'} onChange={(v) => set('avail', v ? '1' : undefined)} />
              </FilterShell>
            </div>
            <section className="pt-8" aria-live="polite">
              {q.isLoading ? <SkeletonList h="h-52" /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : (
                <>
                  <div className="mb-3 flex items-center justify-between"><p className="font-bold">{q.data.count} train{q.data.count !== 1 ? 's' : ''} · {dateOnly(q.data.journey_date)}</p></div>
                  <div className="mb-4"><Disclaimer text={q.data.disclaimer} /></div>
                  {!q.data.count ? <Empty title="No trains found" hint="Try another date, class or relax the filters." /> : (
                    <div className="space-y-4">
                      {q.data.results.map((t: any, i: number) => (
                        <motion.article key={t.train_id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.04 }} className="card overflow-hidden">
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
                            <div className="min-w-48 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold">{t.name}</h2><span className="text-sm text-slate-400">#{t.number}</span></div><div className="mt-1 flex flex-wrap items-center gap-2"><Pill tone="brand">{t.train_type}</Pill>{t.pantry_available && <Pill><Coffee className="h-3 w-3" />Pantry</Pill>}<Rating value={t.avg_rating} count={t.rating_count} /></div><div className="mt-2"><RunningDays days={t.running_days} /></div></div>
                            <div className="flex items-center gap-4 text-center"><div><p className="text-2xl font-extrabold tabular-nums">{time(t.departure_at)}</p><p className="text-xs text-slate-500">{t.from_station.code}</p></div><div className="w-24"><p className="text-xs text-slate-400">{dur(t.duration_minutes)}</p><div className="my-1 h-px bg-slate-300" /><p className="text-xs text-slate-400">{t.distance_km} km</p></div><div><p className="text-2xl font-extrabold tabular-nums">{time(t.arrival_at)}</p><p className="text-xs text-slate-500">{t.to_station.code}</p></div></div>
                            <Link to={`/trains/${t.train_id}?${new URLSearchParams({ date: sp.get('date')!, from: t.from_station.code, to: t.to_station.code })}`} className="btn-ghost text-xs">Timetable <ChevronRight className="h-3 w-3" /></Link>
                          </div>
                          <div className="grid gap-px border-t border-slate-100 bg-slate-100 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800 dark:bg-slate-800">
                            {t.classes.map((c: any) => (
                              <div key={c.class_code} className="flex items-center justify-between gap-3 bg-white p-4 dark:bg-slate-900">
                                <div><p className="font-bold">{c.class_name} <span className="text-slate-400">({c.class_code})</span></p><Badge status={c.status} label={c.status === 'SOLD_OUT' ? 'Sold out' : `${c.available_seats} available`} /></div>
                                <div className="text-right"><p className="text-lg font-extrabold">{money(c.fare)}</p>
                                  {c.status === 'SOLD_OUT' ? <span className="text-xs text-slate-400">Unavailable</span> : <Link className="btn-accent !px-3 !py-1.5 text-xs" to={`/trains/${t.train_id}/book?${new URLSearchParams({ date: sp.get('date')!, from: t.from_station.code, to: t.to_station.code, fid: String(t.from_station.id), tid: String(t.to_station.id), class: c.class_code, quota: sp.get('quota') || 'GENERAL', pax: sp.get('pax') || '1' })}`}>Book</Link>}</div>
                              </div>
                            ))}
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
