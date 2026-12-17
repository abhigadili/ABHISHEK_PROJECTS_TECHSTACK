import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bed, MapPin } from 'lucide-react'
import { motion } from 'framer-motion'
import { get, mediaUrl } from '../../lib/api'
import { HotelForm } from '../../components/SearchForms'
import { Disclaimer, Empty, ErrorBox, Pager, Pill, Rating, SkeletonList } from '../../components/ui'
import { Check, FilterGroup, FilterShell, Radio } from '../../components/Filters'
import { money, stars } from '../../lib/format'

const AMEN = ['Free WiFi', 'Swimming pool', 'Free parking', 'Breakfast available', 'Spa', 'Air conditioning', 'Restaurant', 'Pet friendly']
const TYPES = ['HOTEL', 'RESORT', 'HOMESTAY', 'APARTMENT']

export default function HotelResults() {
  const [sp, setSp] = useSearchParams(); const has = sp.get('city') && sp.get('check_in') && sp.get('check_out')
  const st = sp.getAll('star'); const am = sp.getAll('amenity'); const page = Number(sp.get('page') ?? 1)
  const params = { city: sp.get('city'), check_in: sp.get('check_in'), check_out: sp.get('check_out'), rooms: Number(sp.get('rooms') ?? 1), adults: Number(sp.get('adults') ?? 2), children: Number(sp.get('children') ?? 0), max_price: sp.get('max') || undefined, stars: st.length ? st.map(Number) : undefined, min_rating: sp.get('rating') || undefined, amenities: am.length ? am : undefined, property_type: sp.get('type') || undefined, free_cancellation: sp.get('free') === '1' ? true : undefined, available_only: sp.get('avail') === '1', sort: sp.get('sort') || 'recommended', page, page_size: 12 }
  const q = useQuery({ queryKey: ['hotels', params], queryFn: () => get('/hotels/search', params), enabled: !!has })
  const upd = (fn: (n: URLSearchParams) => void) => { const n = new URLSearchParams(sp); fn(n); n.delete('page'); setSp(n, { replace: true }) }
  const set = (k: string, v?: string) => upd((n) => (v ? n.set(k, v) : n.delete(k)))
  const multi = (k: string, cur: string[], val: string, on: boolean) => upd((n) => { n.delete(k); (on ? [...cur, val] : cur.filter((x) => x !== val)).forEach((x) => n.append(k, x)) })
  const clear = () => { const n = new URLSearchParams(); ['city', 'check_in', 'check_out', 'rooms', 'adults', 'children'].forEach((k) => sp.get(k) && n.set(k, sp.get(k)!)); setSp(n, { replace: true }) }
  const detailQs = new URLSearchParams({ check_in: sp.get('check_in') ?? '', check_out: sp.get('check_out') ?? '', rooms: String(params.rooms), adults: String(params.adults), children: String(params.children) })
  const count = ['max', 'rating', 'type', 'free', 'avail'].filter((k) => sp.get(k)).length + st.length + am.length
  return (
    <div>
      <div className="bg-gradient-to-r from-rose-500 via-sun-500 to-amber-400 pb-16 pt-8"><div className="mx-auto max-w-7xl px-4"><h1 className="mb-4 flex items-center gap-2 text-2xl font-extrabold text-white"><Bed />Hotels & stays</h1><div className="card p-4 sm:p-5"><HotelForm /></div></div></div>
      <div className="mx-auto -mt-6 max-w-7xl px-4 pb-8">
        {!has ? <Empty title="Find your stay" hint="Choose a destination and dates to compare rooms and per-night prices." icon={<Bed className="h-7 w-7" />} /> : (
          <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
            <div className="pt-8"><FilterShell onClear={clear} count={count}>
              <FilterGroup title="Sort by">{[['recommended', 'Recommended'], ['price_low', 'Price: low to high'], ['price_high', 'Price: high to low'], ['rating', 'Guest rating'], ['stars', 'Star rating']].map(([v, l]) => <Radio key={v} label={l} checked={(sp.get('sort') || 'recommended') === v} onChange={() => set('sort', v)} />)}</FilterGroup>
              <div><label className="label" htmlFor="hmax">Max price per night: {sp.get('max') ? money(Number(sp.get('max'))) : 'Any'}</label><input id="hmax" type="range" min={1000} max={30000} step={500} className="w-full accent-brand-600" value={sp.get('max') ?? 30000} onChange={(e) => set('max', e.target.value === '30000' ? undefined : e.target.value)} /></div>
              <FilterGroup title="Star rating">{[5, 4, 3].map((n) => <Check key={n} label={`${n} stars`} checked={st.includes(String(n))} onChange={(v) => multi('star', st, String(n), v)} />)}</FilterGroup>
              <FilterGroup title="Guest rating"><Radio label="4.0+ Very good" checked={sp.get('rating') === '4'} onChange={() => set('rating', sp.get('rating') === '4' ? undefined : '4')} /></FilterGroup>
              <FilterGroup title="Property type">{TYPES.map((t) => <Radio key={t} label={t[0] + t.slice(1).toLowerCase()} checked={sp.get('type') === t} onChange={() => set('type', sp.get('type') === t ? undefined : t)} />)}</FilterGroup>
              <FilterGroup title="Amenities">{AMEN.map((a) => <Check key={a} label={a} checked={am.includes(a)} onChange={(v) => multi('amenity', am, a, v)} />)}</FilterGroup>
              <Check label="Free cancellation" checked={sp.get('free') === '1'} onChange={(v) => set('free', v ? '1' : undefined)} /><Check label="Only available" checked={sp.get('avail') === '1'} onChange={(v) => set('avail', v ? '1' : undefined)} />
            </FilterShell></div>
            <section className="pt-8" aria-live="polite">
              {q.isLoading ? <SkeletonList h="h-52" /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : (
                <><p className="mb-3 font-bold">{q.data.total} stay{q.data.total !== 1 ? 's' : ''} in {q.data.city} · {q.data.nights} night{q.data.nights !== 1 ? 's' : ''}</p><div className="mb-4"><Disclaimer text={q.data.disclaimer} /></div>
                  {!q.data.results.length ? <Empty title="No stays match" hint="Loosen the filters or change your dates." /> : <div className="space-y-4">{q.data.results.map((h: any, i: number) => (
                    <motion.article key={h.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.04 }} className="card flex flex-col overflow-hidden sm:flex-row">
                      <div className="h-48 shrink-0 bg-slate-200 sm:h-auto sm:w-64">{h.primary_image && <img loading="lazy" src={mediaUrl(h.primary_image)} alt={h.name} className="h-full w-full object-cover" />}</div>
                      <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:flex-row">
                        <div className="min-w-0"><p className="text-sun-500" aria-label={`${h.star_rating} stars`}>{stars(h.star_rating)}</p><h2 className="text-lg font-extrabold">{h.name}</h2><p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" />{h.area}, {h.city} · {h.distance_from_center_km} km from centre</p><div className="mt-2"><Rating value={h.avg_rating} count={h.rating_count} /></div><div className="mt-3 flex flex-wrap gap-1.5">{h.amenities.slice(0, 4).map((a: string) => <Pill key={a}>{a}</Pill>)}{h.free_cancellation && <Pill tone="brand">Free cancellation</Pill>}</div></div>
                        <div className="shrink-0 text-right sm:self-end"><p className="text-xs text-slate-500">from</p><p className="text-2xl font-extrabold">{money(h.from_price)}<span className="text-xs font-normal text-slate-400"> /night</span></p>{h.total_price != null && <p className="text-xs text-slate-500">{money(h.total_price)} total incl. taxes</p>}{h.rooms_left != null && h.rooms_left < 4 && !h.sold_out && <p className="text-xs font-semibold text-rose-600">Only {h.rooms_left} left</p>}<Link to={`/hotels/${h.id}?${detailQs}`} className="btn-accent mt-2">{h.sold_out ? 'Sold out' : 'View rooms'}</Link></div>
                      </div></motion.article>))}</div>}
                  <Pager page={q.data.page} pages={q.data.pages} onChange={(p) => { const n = new URLSearchParams(sp); n.set('page', String(p)); setSp(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }} /></>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
