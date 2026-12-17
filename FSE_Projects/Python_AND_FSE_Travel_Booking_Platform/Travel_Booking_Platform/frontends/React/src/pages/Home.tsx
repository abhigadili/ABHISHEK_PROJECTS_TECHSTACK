import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Bed, Bus, Plane, ShieldCheck, Sparkles, TrainFront, Zap } from 'lucide-react'
import { get, mediaUrl } from '../lib/api'
import { SearchHero } from '../components/SearchForms'
import { Skeleton, SimulatedBanner } from '../components/ui'
import { addDays, isoDate, money } from '../lib/format'

function DestinationCard({ d }: { d: { city: string; hotel_count: number; from_price?: number | null } }) {
  const q = useQuery({ queryKey: ['dest-img', d.city], queryFn: () => get('/hotels/search', { city: d.city, page_size: 1, sort: 'rating' }) })
  const img = q.data?.results?.[0]?.primary_image
  const ci = isoDate(addDays(7)), co = isoDate(addDays(9))
  return (
    <Link to={`/hotels?city=${encodeURIComponent(d.city)}&check_in=${ci}&check_out=${co}&rooms=1&adults=2&children=0`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-brand-800">
      {img && <img src={mediaUrl(img)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" />}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4 text-white"><h3 className="text-xl font-extrabold">{d.city}</h3><p className="text-sm opacity-90">{d.hotel_count} stays{d.from_price ? ` · from ${money(d.from_price)}` : ''}</p></div>
    </Link>
  )
}

const routes = [
  { t: 'trains', from: 'NDLS', to: 'BCT', a: 'New Delhi', b: 'Mumbai Central', icon: TrainFront }, { t: 'trains', from: 'MAS', to: 'SBC', a: 'Chennai', b: 'Bengaluru', icon: TrainFront },
  { t: 'flights', from: 'DEL', to: 'BOM', a: 'Delhi', b: 'Mumbai', icon: Plane }, { t: 'flights', from: 'BLR', to: 'HYD', a: 'Bengaluru', b: 'Hyderabad', icon: Plane },
  { t: 'buses', from: 'Bengaluru', to: 'Chennai', a: 'Bengaluru', b: 'Chennai', icon: Bus }, { t: 'buses', from: 'Delhi', to: 'Jaipur', a: 'Delhi', b: 'Jaipur', icon: Bus },
]

export default function Home() {
  const offers = useQuery({ queryKey: ['offers'], queryFn: () => get<any[]>('/offers') })
  const dest = useQuery({ queryKey: ['destinations'], queryFn: () => get<any[]>('/hotels/destinations', { limit: 8 }) })
  const d = isoDate(addDays(5))
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-teal-500 pb-24 pt-14 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sun-400/30 blur-3xl" /><div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl">
            <span className="chip bg-white/15 backdrop-blur"><Sparkles className="h-3.5 w-3.5" />One app, every journey</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">Plan the trip.<br /><span className="text-sun-400">We'll book the rest.</span></h1>
            <p className="mt-4 text-lg text-teal-50">Trains, buses, flights and stays in one place, with clear fares and flexible cancellation.</p>
          </motion.div>
        </div>
      </section>
      <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4"><SearchHero /><div className="mt-3"><SimulatedBanner /></div></div>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-extrabold">Deals picked for you</h2><Link to="/offers" className="flex items-center gap-1 text-sm font-semibold text-brand-600">All offers <ArrowRight className="h-4 w-4" /></Link></div>
        {offers.isLoading ? <Skeleton className="h-36" /> : (
          <div className="scroll-thin flex gap-4 overflow-x-auto pb-2">
            {offers.data?.map((o) => (
              <Link to="/offers" key={o.id} style={{ background: `linear-gradient(135deg, ${o.banner_color}, ${o.banner_color}bb)` }} className="relative min-w-72 shrink-0 overflow-hidden rounded-3xl p-5 text-white shadow-lg transition hover:-translate-y-1">
                <Zap className="absolute -right-3 -top-3 h-24 w-24 opacity-15" /><p className="text-xs font-bold uppercase tracking-wider opacity-80">{o.category ?? 'All travel'}</p><h3 className="mt-1 text-xl font-extrabold">{o.title}</h3><p className="text-sm opacity-90">{o.subtitle}</p>
                {o.coupon_code && <span className="mt-4 inline-block rounded-lg border border-dashed border-white/80 px-3 py-1 text-sm font-bold tracking-widest">{o.coupon_code}</span>}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <h2 className="mb-4 text-2xl font-extrabold">Popular routes</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((r) => {
            const qs = r.t === 'flights' ? `from=${r.from}&to=${r.to}&fromText=${r.a}&toText=${r.b}&date=${d}&adults=1&children=0&infants=0&cabin=ECONOMY` : r.t === 'trains' ? `from=${r.from}&to=${r.to}&fromText=${r.a}&toText=${r.b}&date=${d}&quota=GENERAL&pax=1` : `from=${r.from}&to=${r.to}&date=${d}&pax=1`
            return <Link key={r.a + r.b} to={`/${r.t}?${qs}`} className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-lg"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40"><r.icon className="h-6 w-6" /></span><div className="flex-1"><p className="font-bold">{r.a} → {r.b}</p><p className="text-xs capitalize text-slate-500">{r.t.slice(0, -1)} · tomorrow onwards</p></div><ArrowRight className="h-4 w-4 text-slate-400" /></Link>
          })}
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <h2 className="mb-4 text-2xl font-extrabold">Stays worth the trip</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{dest.isLoading ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-[4/5]" />) : dest.data?.slice(0, 8).map((x) => <DestinationCard key={x.city} d={x} />)}</div>
      </section>

      <section className="mx-auto mt-14 grid max-w-7xl gap-4 px-4 md:grid-cols-3">
        {[[ShieldCheck, 'Clear, honest pricing', 'Fares, taxes and fees are itemised before you pay. Cancellation charges are shown up front.'], [BadgeCheck, 'Held seats, no surprises', 'Your seats are held while you check out so nobody can book them from under you.'], [Bed, 'Manage everything', 'Cancel in part, track refunds and download tickets from one place.']].map(([I, t, s]: any) => (
          <div key={t} className="card p-6"><I className="h-8 w-8 text-sun-500" /><h3 className="mt-3 text-lg font-bold">{t}</h3><p className="mt-1 text-sm text-slate-500">{s}</p></div>
        ))}
      </section>
    </>
  )
}
