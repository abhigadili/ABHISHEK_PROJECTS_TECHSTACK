import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Coffee, MapPin } from 'lucide-react'
import { get } from '../../lib/api'
import { Disclaimer, ErrorBox, Pill, Rating, SkeletonList } from '../../components/ui'
import { RunningDays } from './TrainResults'
import { money } from '../../lib/format'
import { ReviewsBlock } from '../../components/Reviews'

export default function TrainDetails() {
  const { id } = useParams(); const [sp] = useSearchParams()
  const q = useQuery({ queryKey: ['train', id], queryFn: () => get(`/trains/${id}`) })
  if (q.isLoading) return <div className="mx-auto max-w-5xl px-4 py-8"><SkeletonList /></div>
  if (q.error) return <div className="mx-auto max-w-5xl px-4 py-8"><ErrorBox error={q.error} /></div>
  const t = q.data
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-extrabold">{t.name} <span className="text-slate-400">#{t.number}</span></h1><p className="mt-1 flex items-center gap-1 text-slate-500"><MapPin className="h-4 w-4" />{t.source.name} → {t.destination.name}</p><div className="mt-3 flex flex-wrap items-center gap-2"><Pill tone="brand">{t.train_type}</Pill>{t.pantry_available && <Pill><Coffee className="h-3 w-3" />Pantry car</Pill>}<Rating value={t.avg_rating} count={t.rating_count} /></div></div><div><p className="label">Runs on</p><RunningDays days={t.running_days} /></div></div>
      </div>
      <div className="mt-4"><Disclaimer text="Timetable, seats and fares are simulated demonstration data." /></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6"><h2 className="mb-4 text-xl font-extrabold">Timetable</h2>
          <ol className="relative space-y-0 border-l-2 border-brand-200 pl-6 dark:border-brand-800">
            {t.stops.map((s: any) => (
              <li key={s.sequence} className="relative pb-5 last:pb-0"><span className="absolute -left-[2.05rem] top-1 h-3 w-3 rounded-full border-2 border-brand-600 bg-white dark:bg-slate-900" />
                <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="font-bold">{s.station.name} <span className="text-xs text-slate-400">({s.station.code})</span></p><p className="text-sm tabular-nums text-slate-600 dark:text-slate-300">{s.arrival_time ?? '—'} / {s.departure_time ?? '—'} {s.day > 1 && <span className="text-xs text-sun-600">Day {s.day}</span>}</p></div><p className="text-xs text-slate-400">{s.distance_km} km{s.halt_minutes ? ` · halt ${s.halt_minutes} min` : ''}</p></li>
            ))}
          </ol>
        </section>
        <section className="card h-fit p-6"><h2 className="mb-4 text-xl font-extrabold">Classes & fares</h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">{t.classes.map((c: any) => <li key={c.class_code} className="flex items-center justify-between py-3"><div><p className="font-bold">{c.class_name}</p><p className="text-xs text-slate-500">{c.coaches} coaches × {c.seats_per_coach} seats{c.is_ac ? ' · AC' : ''}</p></div><p className="font-semibold">from {money(c.base_fare)}</p></li>)}</ul>
          <Link to={`/trains?${new URLSearchParams({ from: sp.get('from') ?? t.source.code, to: sp.get('to') ?? t.destination.code, date: sp.get('date') ?? '', pax: '1', quota: 'GENERAL' })}`} className="btn-accent mt-4 w-full">Check availability</Link>
        </section>
      </div>
      <ReviewsBlock type="TRAIN" id={t.id} />
    </div>
  )
}
