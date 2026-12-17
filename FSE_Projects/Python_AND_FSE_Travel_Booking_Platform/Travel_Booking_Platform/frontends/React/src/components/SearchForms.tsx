import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeftRight, Bed, Building2, Bus, CalendarDays, MapPin, Plane, PlaneLanding, PlaneTakeoff, Search, TrainFront, Users } from 'lucide-react'
import { Autocomplete, Counter, Tabs, type Option } from './ui'
import { addDays, isoDate, tomorrow } from '../lib/format'

const min = isoDate(new Date())
const max = isoDate(addDays(120))
const stationOpt = (s: any): Option => ({ key: s.code, label: `${s.city} (${s.code})`, sub: s.name, value: s.code })
const cityOpt = (c: any): Option => ({ key: c.city, label: c.city, sub: `${c.points} boarding points`, value: c.city })
const airportOpt = (a: any): Option => ({ key: a.iata, label: `${a.city} (${a.iata})`, sub: a.name, value: a.iata })
const destOpt = (d: any): Option => ({ key: d.city, label: d.city, sub: `${d.hotel_count} stays${d.from_price ? ` · from ₹${d.from_price}` : ''}`, value: d.city })

const DateField = ({ label, value, onChange, minD = min }: { label: string; value: string; onChange: (v: string) => void; minD?: string }) => (
  <div><label className="label">{label}</label><div className="relative"><CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-600" /><input type="date" className="input !pl-10" value={value} min={minD} max={max} onChange={(e) => onChange(e.target.value)} required /></div></div>
)

export function TrainForm({ compact }: { compact?: boolean }) {
  const [q] = useSearchParams(); const nav = useNavigate()
  const [from, setFrom] = useState(q.get('from') ?? ''); const [to, setTo] = useState(q.get('to') ?? '')
  const [fromText, setFromText] = useState(q.get('fromText') ?? q.get('from') ?? ''); const [toText, setToText] = useState(q.get('toText') ?? q.get('to') ?? '')
  const [date, setDate] = useState(q.get('date') ?? tomorrow()); const [cls, setCls] = useState(q.get('class') ?? ''); const [quota, setQuota] = useState(q.get('quota') ?? 'GENERAL'); const [pax, setPax] = useState(Number(q.get('pax') ?? 1))
  const [err, setErr] = useState('')
  const swap = () => { setFrom(to); setTo(from); setFromText(toText); setToText(fromText) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!from || !to) return setErr('Pick both stations from the suggestions.')
    if (from === to) return setErr('From and To stations must be different.')
    nav(`/trains?${new URLSearchParams({ from, to, fromText, toText, date, class: cls, quota, pax: String(pax) })}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Train search">
      <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr_11rem]">
        <Autocomplete label="From" value={fromText} onPick={(v, t) => { setFrom(v); setFromText(t); setErr('') }} endpoint="/trains/stations" map={stationOpt} placeholder="City or station" icon={<TrainFront className="h-4 w-4" />} />
        <button type="button" onClick={swap} className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-brand-600 shadow-sm hover:rotate-180 dark:border-slate-700 dark:bg-slate-900" style={{ transition: 'transform .3s' }} aria-label="Swap stations"><ArrowLeftRight className="h-4 w-4" /></button>
        <Autocomplete label="To" value={toText} onPick={(v, t) => { setTo(v); setToText(t); setErr('') }} endpoint="/trains/stations" map={stationOpt} placeholder="City or station" icon={<MapPin className="h-4 w-4" />} />
        <DateField label="Journey date" value={date} onChange={setDate} />
      </div>
      <div className="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <div><label className="label" htmlFor="tcls">Class</label><select id="tcls" className="input" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">All classes</option>{[['SL', 'Sleeper'], ['3A', 'AC 3 Tier'], ['2A', 'AC 2 Tier'], ['1A', 'First AC'], ['CC', 'Chair Car'], ['2S', 'Second Sitting']].map(([c, n]) => <option key={c} value={c}>{n} ({c})</option>)}</select></div>
        <div><label className="label" htmlFor="tq">Quota</label><select id="tq" className="input" value={quota} onChange={(e) => setQuota(e.target.value)}><option value="GENERAL">General</option><option value="TATKAL">Tatkal</option><option value="LADIES">Ladies</option><option value="SENIOR_CITIZEN">Senior citizen</option></select></div>
        <div><label className="label">Passengers</label><div className="input !py-1.5"><Counter label="passengers" value={pax} onChange={setPax} min={1} max={6} /></div></div>
        <button className="btn-accent h-11 px-8" type="submit"><Search className="h-4 w-4" />Search trains</button>
      </div>
      {err && <p role="alert" className="text-sm font-medium text-rose-600">{err}</p>}
      {!compact && <p className="text-xs text-slate-400">Try New Delhi → Mumbai Central, or Chennai → Bengaluru.</p>}
    </form>
  )
}

export function BusForm() {
  const [q] = useSearchParams(); const nav = useNavigate()
  const [from, setFrom] = useState(q.get('from') ?? ''); const [to, setTo] = useState(q.get('to') ?? ''); const [date, setDate] = useState(q.get('date') ?? tomorrow()); const [pax, setPax] = useState(Number(q.get('pax') ?? 1)); const [err, setErr] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); if (!from || !to) return setErr('Pick both cities from the suggestions.'); if (from === to) return setErr('Source and destination must be different.'); nav(`/buses?${new URLSearchParams({ from, to, date, pax: String(pax) })}`) }
  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Bus search">
      <div className="grid items-end gap-3 md:grid-cols-[1fr_1fr_11rem_10rem_auto]">
        <Autocomplete label="Leaving from" value={from} onPick={(v) => { setFrom(v); setErr('') }} endpoint="/buses/cities" map={cityOpt} placeholder="Source city" icon={<Building2 className="h-4 w-4" />} />
        <Autocomplete label="Going to" value={to} onPick={(v) => { setTo(v); setErr('') }} endpoint="/buses/cities" map={cityOpt} placeholder="Destination city" icon={<MapPin className="h-4 w-4" />} />
        <DateField label="Travel date" value={date} onChange={setDate} />
        <div><label className="label">Seats</label><div className="input !py-1.5"><Counter label="seats" value={pax} onChange={setPax} min={1} max={6} /></div></div>
        <button className="btn-accent h-11 px-6" type="submit"><Search className="h-4 w-4" />Find buses</button>
      </div>
      {err && <p role="alert" className="text-sm font-medium text-rose-600">{err}</p>}
    </form>
  )
}

export function FlightForm() {
  const [q] = useSearchParams(); const nav = useNavigate()
  const [trip, setTrip] = useState<'oneway' | 'round'>(q.get('return') ? 'round' : 'oneway')
  const [from, setFrom] = useState(q.get('from') ?? ''); const [to, setTo] = useState(q.get('to') ?? ''); const [fromText, setFromText] = useState(q.get('fromText') ?? q.get('from') ?? ''); const [toText, setToText] = useState(q.get('toText') ?? q.get('to') ?? '')
  const [date, setDate] = useState(q.get('date') ?? tomorrow()); const [ret, setRet] = useState(q.get('return') ?? isoDate(addDays(4)))
  const [adults, setAdults] = useState(Number(q.get('adults') ?? 1)); const [children, setChildren] = useState(Number(q.get('children') ?? 0)); const [infants, setInfants] = useState(Number(q.get('infants') ?? 0)); const [cabin, setCabin] = useState(q.get('cabin') ?? 'ECONOMY'); const [err, setErr] = useState('')
  const swap = () => { setFrom(to); setTo(from); setFromText(toText); setToText(fromText) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!from || !to) return setErr('Pick both airports from the suggestions.'); if (from === to) return setErr('Origin and destination must differ.')
    if (infants > adults) return setErr('Each infant must travel with an adult.')
    if (trip === 'round' && ret < date) return setErr('Return date cannot be before departure.')
    const p: Record<string, string> = { from, to, fromText, toText, date, adults: String(adults), children: String(children), infants: String(infants), cabin }
    if (trip === 'round') p.return = ret
    nav(`/flights?${new URLSearchParams(p)}`)
  }
  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Flight search">
      <div className="flex flex-wrap items-center gap-2">
        {([['oneway', 'One way'], ['round', 'Round trip']] as const).map(([k, l]) => <button key={k} type="button" onClick={() => setTrip(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${trip === k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{l}</button>)}
        <span title="The API supports one-way and round-trip searches only" className="cursor-not-allowed rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-400 dark:bg-slate-800">Multi-city (not available)</span>
      </div>
      <div className="grid items-end gap-3 md:grid-cols-[1fr_auto_1fr_10rem_10rem]">
        <Autocomplete label="From" value={fromText} onPick={(v, t) => { setFrom(v); setFromText(t); setErr('') }} endpoint="/flights/airports" map={airportOpt} placeholder="City or airport" icon={<PlaneTakeoff className="h-4 w-4" />} />
        <button type="button" onClick={swap} className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-brand-600 dark:border-slate-700 dark:bg-slate-900" aria-label="Swap airports"><ArrowLeftRight className="h-4 w-4" /></button>
        <Autocomplete label="To" value={toText} onPick={(v, t) => { setTo(v); setToText(t); setErr('') }} endpoint="/flights/airports" map={airportOpt} placeholder="City or airport" icon={<PlaneLanding className="h-4 w-4" />} />
        <DateField label="Depart" value={date} onChange={setDate} />
        {trip === 'round' ? <DateField label="Return" value={ret} onChange={setRet} minD={date} /> : <div className="hidden md:block" />}
      </div>
      <div className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <div><label className="label">Adults (12+)</label><div className="input !py-1.5"><Counter label="adults" value={adults} onChange={setAdults} min={1} max={9 - children - infants} /></div></div>
        <div><label className="label">Children (2-11)</label><div className="input !py-1.5"><Counter label="children" value={children} onChange={setChildren} max={9 - adults - infants} /></div></div>
        <div><label className="label">Infants (&lt;2)</label><div className="input !py-1.5"><Counter label="infants" value={infants} onChange={setInfants} max={Math.min(adults, 9 - adults - children)} /></div></div>
        <div><label className="label" htmlFor="fc">Cabin</label><select id="fc" className="input" value={cabin} onChange={(e) => setCabin(e.target.value)}><option value="ECONOMY">Economy</option><option value="PREMIUM_ECONOMY">Premium economy</option><option value="BUSINESS">Business</option></select></div>
        <button className="btn-accent h-11 px-6" type="submit"><Search className="h-4 w-4" />Search flights</button>
      </div>
      {err && <p role="alert" className="text-sm font-medium text-rose-600">{err}</p>}
    </form>
  )
}

export function HotelForm() {
  const [q] = useSearchParams(); const nav = useNavigate()
  const [city, setCity] = useState(q.get('city') ?? ''); const [ci, setCi] = useState(q.get('check_in') ?? tomorrow()); const [co, setCo] = useState(q.get('check_out') ?? isoDate(addDays(3)))
  const [rooms, setRooms] = useState(Number(q.get('rooms') ?? 1)); const [adults, setAdults] = useState(Number(q.get('adults') ?? 2)); const [children, setChildren] = useState(Number(q.get('children') ?? 0)); const [guestsOpen, setGuestsOpen] = useState(false); const [err, setErr] = useState('')
  const submit = (e: FormEvent) => { e.preventDefault(); if (!city) return setErr('Choose a destination.'); if (co <= ci) return setErr('Check-out must be after check-in.'); if (adults < rooms) return setErr('At least one adult is needed per room.'); nav(`/hotels?${new URLSearchParams({ city, check_in: ci, check_out: co, rooms: String(rooms), adults: String(adults), children: String(children) })}`) }
  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Hotel search">
      <div className="grid items-end gap-3 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <Autocomplete label="Destination" value={city} onPick={(v) => { setCity(v); setErr('') }} endpoint="/hotels/destinations" map={destOpt} placeholder="Where to?" icon={<Bed className="h-4 w-4" />} />
        <DateField label="Check-in" value={ci} onChange={(v) => { setCi(v); if (co <= v) setCo(isoDate(addDays(1, new Date(v)))) }} />
        <DateField label="Check-out" value={co} onChange={setCo} minD={ci} />
        <div className="relative"><label className="label">Guests & rooms</label><button type="button" className="input flex items-center gap-2 text-left" onClick={() => setGuestsOpen((o) => !o)} aria-expanded={guestsOpen}><Users className="h-4 w-4 text-brand-600" />{rooms} room · {adults + children} guest{adults + children > 1 ? 's' : ''}</button>
          {guestsOpen && <div className="absolute z-30 mt-1 w-64 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"><div className="text-sm font-semibold">Rooms</div><Counter label="rooms" value={rooms} onChange={setRooms} min={1} max={5} /><div className="text-sm font-semibold">Adults</div><Counter label="adults" value={adults} onChange={setAdults} min={1} max={12} /><div className="text-sm font-semibold">Children</div><Counter label="children" value={children} onChange={setChildren} max={6} /><button type="button" className="btn-primary w-full" onClick={() => setGuestsOpen(false)}>Done</button></div>}</div>
        <button className="btn-accent h-11 px-6" type="submit"><Search className="h-4 w-4" />Find stays</button>
      </div>
      {err && <p role="alert" className="text-sm font-medium text-rose-600">{err}</p>}
    </form>
  )
}

export type Cat = 'trains' | 'buses' | 'flights' | 'hotels'
export function SearchHero({ initial = 'trains' }: { initial?: Cat }) {
  const [tab, setTab] = useState<Cat>(initial)
  return (
    <div className="card p-4 shadow-xl shadow-brand-900/10 sm:p-6">
      <Tabs<Cat> value={tab} onChange={setTab} tabs={[{ id: 'trains', label: 'Trains', icon: <TrainFront className="h-4 w-4" /> }, { id: 'buses', label: 'Buses', icon: <Bus className="h-4 w-4" /> }, { id: 'flights', label: 'Flights', icon: <Plane className="h-4 w-4" /> }, { id: 'hotels', label: 'Hotels', icon: <Bed className="h-4 w-4" /> }]} />
      <div className="mt-5">{tab === 'trains' && <TrainForm />}{tab === 'buses' && <BusForm />}{tab === 'flights' && <FlightForm />}{tab === 'hotels' && <HotelForm />}</div>
    </div>
  )
}
