import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Armchair, Info, Sparkles } from 'lucide-react'
import { get, post, del, apiError } from '../../lib/api'
import { Countdown, Disclaimer, ErrorBox, SkeletonList, Steps, Tabs, Badge } from '../../components/ui'
import { PassengersForm, QuoteCard, type PaxSpec } from '../../components/Booking'
import { clsx, dateOnly, money } from '../../lib/format'

const BAY: Record<string, number> = { SL: 8, '3A': 8, '3E': 8, '2A': 6, '1A': 2, CC: 5, '2S': 6 }
const PREFS = [['NO_PREFERENCE', 'No preference'], ['LOWER', 'Lower'], ['MIDDLE', 'Middle'], ['UPPER', 'Upper'], ['SIDE_LOWER', 'Side lower'], ['SIDE_UPPER', 'Side upper'], ['WINDOW', 'Window'], ['AISLE', 'Aisle']]
const BERTH: Record<string, string> = { LB: 'LB', MB: 'MB', UB: 'UB', SL: 'SL', SU: 'SU', WS: 'W', MS: 'M', AS: 'A' }

export function TrainSeatMap({ coaches, cls, selected, max, onToggle }: { coaches: any[]; cls: string; selected: number[]; max: number; onToggle: (id: number) => void }) {
  const [coach, setCoach] = useState(coaches[0]?.coach)
  const c = coaches.find((x) => x.coach === coach) ?? coaches[0]
  const bay = BAY[cls] ?? 8
  const bays = useMemo(() => { const out: any[][] = []; (c?.seats ?? []).forEach((s: any, i: number) => { (out[Math.floor(i / bay)] ??= []).push(s) }); return out }, [c, bay])
  return (
    <div>
      <div className="scroll-thin mb-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Coaches">{coaches.map((x) => { const free = x.seats.filter((s: any) => s.status === 'AVAILABLE').length; return <button key={x.coach} role="tab" aria-selected={x.coach === coach} onClick={() => setCoach(x.coach)} className={clsx('shrink-0 rounded-xl border px-3 py-1.5 text-sm font-bold', x.coach === coach ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 dark:border-slate-700')}>{x.coach}<span className="ml-1 text-xs font-medium opacity-80">{free}</span></button> })}</div>
      <div className="mb-3 flex flex-wrap gap-4 text-xs"><Legend c="border-brand-500 bg-white" l="Available" /><Legend c="border-sun-500 bg-sun-500" l="Selected" /><Legend c="border-slate-200 bg-slate-200 dark:bg-slate-700" l="Booked" /><Legend c="border-amber-300 bg-amber-100" l="Held" /></div>
      <div className="overflow-x-auto rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
        <div className="mb-2 text-center text-xs font-semibold uppercase tracking-widest text-slate-400">Coach {c?.coach} · engine →</div>
        <div className="flex gap-3">
          {bays.map((b, i) => (
            <div key={i} className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-dashed border-slate-300 p-1.5 dark:border-slate-700">
              {b.map((s: any) => {
                const sel = selected.includes(s.id); const disabled = s.status !== 'AVAILABLE' || (!sel && selected.length >= max)
                return <button key={s.id} disabled={disabled} onClick={() => onToggle(s.id)} aria-pressed={sel} aria-label={`Seat ${s.seat_number} ${s.berth_type} ${s.status}`}
                  className={clsx('grid h-11 w-11 place-items-center rounded-lg border-2 text-[11px] font-bold leading-tight transition', sel ? 'border-sun-500 bg-sun-500 text-white' : s.status === 'AVAILABLE' ? 'border-brand-500 bg-white text-brand-700 hover:bg-brand-50 dark:bg-slate-900' : s.status === 'HELD' ? 'border-amber-300 bg-amber-100 text-amber-500' : 'border-slate-200 bg-slate-200 text-slate-400 dark:border-slate-700 dark:bg-slate-700', disabled && !sel && 'cursor-not-allowed')}>{s.seat_number}<span className="text-[9px] font-medium opacity-80">{BERTH[s.berth_type] ?? s.berth_type}</span></button>
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
const Legend = ({ c, l }: { c: string; l: string }) => <span className="flex items-center gap-1.5"><span className={clsx('h-4 w-4 rounded border-2', c)} />{l}</span>

export default function TrainBook() {
  const { id } = useParams(); const [sp] = useSearchParams(); const nav = useNavigate(); const qc = useQueryClient()
  const date = sp.get('date')!, from = sp.get('from')!, to = sp.get('to')!, cls = sp.get('class')!, quota = sp.get('quota') || 'GENERAL', pax = Number(sp.get('pax') || 1)
  const [mode, setMode] = useState<'auto' | 'manual'>('auto'); const [selected, setSelected] = useState<number[]>([]); const [pref, setPref] = useState('NO_PREFERENCE')
  const [reservation, setReservation] = useState<any>(null); const [expired, setExpired] = useState(false)
  const train = useQuery({ queryKey: ['train', id], queryFn: () => get(`/trains/${id}`) })
  const av = useQuery({ queryKey: ['train-av', id, date, from, to, cls, quota], queryFn: () => get(`/trains/${id}/availability`, { date, from, to, class_code: cls, quota }), enabled: !reservation })
  const reserve = useMutation({
    mutationFn: () => post('/trains/reservations', { train_id: Number(id), journey_date: date, from_station_id: Number(sp.get('fid') ?? av.data?.from_station.id), to_station_id: Number(sp.get('tid') ?? av.data?.to_station.id), class_code: cls, quota, ...(mode === 'manual' ? { seat_ids: selected } : { passenger_count: pax, berth_preference: pref }) }),
    onSuccess: (r) => { setReservation(r); setExpired(false) }, onError: (e) => { if (apiError(e).status === 409) { setSelected([]); void av.refetch() } },
  })
  const book = useMutation({ mutationFn: (v: { contact: any; passengers: any[] }) => post('/trains/bookings', { reservation_id: reservation.id, contact: v.contact, passengers: v.passengers }), onSuccess: (b) => { void qc.invalidateQueries({ queryKey: ['reservations'] }); nav(`/checkout/${b.id}`) } })
  const seats: any[] = reservation?.selection?.seats ?? []
  const specs: PaxSpec[] = useMemo(() => Array.from({ length: seats.length || pax }, (_, i) => ({ label: `Passenger ${i + 1}`, minAge: 5, maxAge: 120, seat: seats[i]?.label })), [seats, pax])
  const klass = av.data?.classes?.find((c: any) => c.class_code === cls)
  const step = reservation ? 1 : 0
  const toggle = (sid: number) => setSelected((s) => (s.includes(sid) ? s.filter((x) => x !== sid) : [...s, sid]))
  const canHold = mode === 'auto' || selected.length === pax

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold">{train.data?.name ?? 'Train'} <span className="text-slate-400">#{train.data?.number}</span></h1><p className="text-sm text-slate-500">{from} → {to} · {dateOnly(date)} · {klass?.class_name ?? cls} · {quota.replace('_', ' ')} quota</p></div><Steps steps={['Choose seats', 'Passengers', 'Payment']} current={step} /></div>
      {expired && <div className="mb-4"><ErrorBox error={{ response: { status: 410, data: { detail: 'Your seat hold expired. Please select seats again.', code: 'reservation_expired' } }, isAxiosError: true }} /></div>}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          {!reservation ? (
            <section className="card p-5">
              {av.isLoading ? <SkeletonList n={1} h="h-64" /> : av.error ? <ErrorBox error={av.error} onRetry={() => av.refetch()} /> : (
                <>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-extrabold">Seats & berths</h2><Tabs value={mode} onChange={setMode} tabs={[{ id: 'auto', label: 'Auto-assign', icon: <Sparkles className="h-4 w-4" /> }, { id: 'manual', label: 'Pick seats', icon: <Armchair className="h-4 w-4" /> }]} /></div>
                  {mode === 'auto' ? (
                    <div><p className="mb-3 text-sm text-slate-500">We'll allocate {pax} seat{pax > 1 ? 's' : ''} together where possible. Tell us your berth preference:</p>
                      <div className="flex flex-wrap gap-2">{PREFS.map(([v, l]) => <button key={v} onClick={() => setPref(v)} aria-pressed={pref === v} className={clsx('rounded-full border px-4 py-2 text-sm font-semibold', pref === v ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 dark:border-slate-700')}>{l}</button>)}</div>
                      <p className="mt-4 flex items-center gap-2 text-sm"><Badge status={klass?.status ?? 'AVAILABLE'} label={`${klass?.available_seats ?? '-'} seats available in ${cls}`} /></p></div>
                  ) : (
                    <>
                      <p className="mb-3 flex items-center gap-2 text-sm text-slate-500"><Info className="h-4 w-4" />Select exactly {pax} seat{pax > 1 ? 's' : ''} ({selected.length}/{pax} chosen).</p>
                      {av.data.coaches?.length ? <TrainSeatMap coaches={av.data.coaches} cls={cls} selected={selected} max={pax} onToggle={toggle} /> : <p className="text-sm text-slate-500">No seats to show.</p>}
                    </>
                  )}
                  {reserve.error ? <div className="mt-4"><ErrorBox error={reserve.error} /></div> : null}
                  <button className="btn-accent mt-5 w-full sm:w-auto" disabled={!canHold || reserve.isPending || klass?.status === 'SOLD_OUT'} onClick={() => reserve.mutate()}>{reserve.isPending ? 'Holding…' : `Hold ${pax} seat${pax > 1 ? 's' : ''} for 10 minutes`}</button>
                </>
              )}
            </section>
          ) : (
            <>
              <section className="card flex flex-wrap items-center gap-3 p-4"><span className="font-bold">Held seats:</span>{seats.map((s) => <span key={s.id} className="chip bg-sun-100 text-sun-600">{s.label}</span>)}{reservation.selection?.preference_met === false && <span className="text-xs text-amber-600">Your berth preference could not be fully met.</span>}<Link to="#" onClick={async (e) => { e.preventDefault(); try { await del(`/reservations/${reservation.id}`) } catch { /* hold already gone */ } ; setReservation(null); }} className="ml-auto text-sm font-semibold text-brand-600">Change seats</Link></section>
              <PassengersForm kind="TRAIN" specs={specs} submitting={book.isPending} error={book.error} onSubmit={(contact, passengers) => book.mutate({ contact, passengers })} />
            </>
          )}
          <Disclaimer text={av.data?.disclaimer ?? 'Seat availability and fares are simulated demonstration data.'} />
        </div>
        <div><QuoteCard reservation={reservation} onExpire={() => { setExpired(true); setReservation(null) }}>{!reservation && klass && <p className="text-sm text-slate-500">Fare from <strong>{money(klass.fare)}</strong> per passenger, incl. taxes and fees. Exact total shown once seats are held.</p>}</QuoteCard></div>
      </div>
    </div>
  )
}
