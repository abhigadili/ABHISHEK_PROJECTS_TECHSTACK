import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bed, Check, Clock, Heart, MapPin, Users, X } from 'lucide-react'
import { get, mediaUrl, post, del } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { Disclaimer, ErrorBox, Pill, Rating, SkeletonList, Row, useToast } from '../../components/ui'
import { ReviewsBlock } from '../../components/Reviews'
import { clsx, dateOnly, money, stars } from '../../lib/format'

export default function HotelDetails() {
  const { id } = useParams(); const [sp, setSp] = useSearchParams(); const nav = useNavigate(); const { user } = useAuth(); const toast = useToast(); const qc = useQueryClient()
  const [img, setImg] = useState(0); const [error, setError] = useState<unknown>(null)
  const dates = { check_in: sp.get('check_in') ?? '', check_out: sp.get('check_out') ?? '', rooms: Number(sp.get('rooms') ?? 1), adults: Number(sp.get('adults') ?? 2), children: Number(sp.get('children') ?? 0) }
  const q = useQuery({ queryKey: ['hotel', id, dates], queryFn: () => get(`/hotels/${id}`, dates.check_in ? dates : {}) })
  const wl = useQuery({ queryKey: ['wishlist'], queryFn: () => get<any[]>('/users/me/wishlist'), enabled: !!user })
  const saved = wl.data?.find((w) => w.item_type === 'HOTEL' && w.ref_key === String(id))
  const toggleWl = useMutation({ mutationFn: () => (saved ? del(`/users/me/wishlist/${saved.id}`) : post('/users/me/wishlist', { item_type: 'HOTEL', ref_key: String(id), label: q.data.name, meta: { city: q.data.city } })), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['wishlist'] }); toast('ok', saved ? 'Removed from wishlist' : 'Saved to wishlist') }, onError: () => nav('/login', { state: { from: location.pathname + location.search } }) })
  const reserve = useMutation({ mutationFn: (roomId: number) => post('/hotels/reservations', { hotel_id: Number(id), room_id: roomId, check_in: dates.check_in, check_out: dates.check_out, rooms: dates.rooms, adults: dates.adults, children: dates.children }), onSuccess: (r) => nav(`/hotels/${id}/book`, { state: { reservation: r, dates } }), onError: (e) => { setError(e); void q.refetch() } })
  if (q.isLoading) return <div className="mx-auto max-w-6xl px-4 py-8"><SkeletonList h="h-64" /></div>
  if (q.error) return <div className="mx-auto max-w-6xl px-4 py-8"><ErrorBox error={q.error} onRetry={() => q.refetch()} /></div>
  const h = q.data; const imgs: any[] = h.images
  const needDates = !dates.check_in || !dates.check_out
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="text-sun-500">{stars(h.star_rating)} <span className="text-xs text-slate-400">{h.property_type}</span></p><h1 className="text-3xl font-extrabold">{h.name}</h1><p className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" />{h.address}</p></div>
        <div className="flex items-center gap-3"><Rating value={h.reviews.avg_rating} count={h.reviews.rating_count} /><button aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={!!saved} className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 dark:border-slate-700" onClick={() => (user ? toggleWl.mutate() : nav('/login', { state: { from: location.pathname + location.search } }))}><Heart className={clsx('h-5 w-5', saved ? 'fill-rose-500 text-rose-500' : 'text-slate-400')} /></button></div></div>
      <div className="grid gap-2 md:grid-cols-[2fr_1fr]"><img src={mediaUrl(imgs[img]?.url)} alt={imgs[img]?.caption ?? h.name} className="h-72 w-full rounded-3xl object-cover md:h-96" /><div className="hidden grid-cols-2 gap-2 md:grid">{imgs.slice(0, 4).map((m, i) => <button key={i} onClick={() => setImg(i)} aria-label={`Show photo: ${m.caption ?? i + 1}`} className={clsx('overflow-hidden rounded-2xl', img === i && 'ring-4 ring-brand-500')}><img src={mediaUrl(m.url)} alt="" loading="lazy" className="h-[11.5rem] w-full object-cover" /></button>)}</div></div>
      <div className="mt-2 flex gap-2 overflow-x-auto md:hidden">{imgs.map((m, i) => <button key={i} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`}><img src={mediaUrl(m.url)} alt="" className={clsx('h-14 w-20 rounded-lg object-cover', img === i && 'ring-2 ring-brand-500')} /></button>)}</div>
      <div className="mt-6"><Disclaimer text={h.disclaimer} /></div>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <section><h2 className="mb-2 text-xl font-extrabold">About this stay</h2><p className="text-slate-600 dark:text-slate-300">{h.description}</p><p className="mt-2 flex items-center gap-4 text-sm text-slate-500"><span className="flex items-center gap-1"><Clock className="h-4 w-4" />Check-in {h.checkin_time}</span><span>Check-out {h.checkout_time}</span></p></section>
          <section><h2 className="mb-3 text-xl font-extrabold">Amenities</h2><ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">{h.amenities.map((a: any) => <li key={a.code} className="flex items-center gap-2 text-sm"><Check className="h-4 w-4 text-brand-600" />{a.name}</li>)}</ul></section>
          <section><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-extrabold">Choose your room</h2>{!needDates && <span className="text-sm text-slate-500">{dateOnly(dates.check_in)} → {dateOnly(dates.check_out)} · {h.nights} night{h.nights > 1 ? 's' : ''} · {dates.rooms} room{dates.rooms > 1 ? 's' : ''}, {dates.adults} adult{dates.adults > 1 ? 's' : ''}</span>}</div>
            {needDates && <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-3"><label className="text-sm font-semibold">Check-in<input type="date" className="input mt-1" onChange={(e) => { const n = new URLSearchParams(sp); n.set('check_in', e.target.value); setSp(n) }} /></label><label className="text-sm font-semibold">Check-out<input type="date" className="input mt-1" onChange={(e) => { const n = new URLSearchParams(sp); n.set('check_out', e.target.value); setSp(n) }} /></label><p className="self-end text-xs text-slate-500">Pick dates to see per-night prices.</p></div>}
            {error ? <div className="mb-3"><ErrorBox error={error} /></div> : null}
            <div className="space-y-4">{h.rooms.map((r: any) => (
              <article key={r.id} className="card p-5"><div className="flex flex-wrap justify-between gap-4"><div className="min-w-56 flex-1"><h3 className="text-lg font-extrabold">{r.name}</h3><p className="text-sm text-slate-500">{r.description}</p><div className="mt-2 flex flex-wrap gap-1.5"><Pill><Bed className="h-3 w-3" />{r.bed_type}</Pill>{r.size_sqm && <Pill>{r.size_sqm} m²</Pill>}<Pill><Users className="h-3 w-3" />{r.max_adults} adults{r.max_children ? ` + ${r.max_children} child` : ''}</Pill>{r.breakfast_included && <Pill tone="brand">Breakfast included</Pill>}<Pill tone={r.refundable ? 'brand' : 'rose'}>{r.refundable ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}{r.refundable ? 'Refundable' : 'Non-refundable'}</Pill></div>
                <ul className="mt-2 flex flex-wrap gap-x-3 text-xs text-slate-500">{r.features.map((f: string) => <li key={f}>• {f}</li>)}</ul><p className="mt-2 text-xs text-slate-500">{r.cancellation_summary}</p></div>
                <div className="w-full min-w-52 sm:w-60">{r.total_price != null ? <>
                  <div className="rounded-2xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">{r.price_lines.map((l: any, i: number) => <Row key={i} label={l.label} value={money(l.total)} />)}<Row bold label="Total" value={money(r.total_price)} /></div>
                  <p className="mt-1 text-right text-xs text-slate-500">avg {money(r.avg_nightly_rate)} / night, taxes & fee included</p></> : <p className="text-right text-xl font-extrabold">{money(r.base_price)}<span className="text-xs font-normal text-slate-400"> /night</span></p>}
                  {r.available_rooms != null && r.available_rooms < 4 && !r.sold_out && <p className="text-right text-xs font-semibold text-rose-600">Only {r.available_rooms} left</p>}
                  {!r.fits_party && !needDates && <p className="text-right text-xs text-amber-600">Too small for your party</p>}
                  <button className="btn-accent mt-2 w-full" disabled={needDates || r.sold_out || !r.fits_party || reserve.isPending} onClick={() => (user ? reserve.mutate(r.id) : nav('/login', { state: { from: location.pathname + location.search } }))}>{r.sold_out ? 'Sold out' : user ? 'Reserve this room' : 'Sign in to reserve'}</button></div></div></article>))}</div></section>
          <section><h2 className="mb-2 text-xl font-extrabold">Cancellation policy</h2><ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">{h.cancellation_rules.map((r: string) => <li key={r}>{r}</li>)}</ul>{h.policies && <p className="mt-2 text-sm text-slate-500">{typeof h.policies === 'string' ? h.policies : JSON.stringify(h.policies)}</p>}</section>
          {!!h.nearby_attractions?.length && <section><h2 className="mb-2 text-xl font-extrabold">Nearby</h2><div className="flex flex-wrap gap-2">{h.nearby_attractions.map((a: string) => <Pill key={a}>{a}</Pill>)}</div></section>}
          <ReviewsBlock type="HOTEL" id={h.id} />
        </div>
        <aside className="hidden lg:block"><div className="card sticky top-24 p-5"><p className="text-sm text-slate-500">Prices come from live room rates for your dates.</p><p className="mt-2 text-xs text-slate-400">Rooms are held for 10 minutes once reserved.</p></div></aside>
      </div>
    </div>
  )
}
