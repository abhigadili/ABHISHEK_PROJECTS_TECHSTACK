import { useEffect, useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery } from '@tanstack/react-query'
import { Lock, UserPlus } from 'lucide-react'
import { apiError, get } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Countdown, ErrorBox, Field, Row, Spinner } from './ui'
import { money, moneyExact } from '../lib/format'

export function QuoteCard({ reservation, title = 'Price summary', onExpire, children }: { reservation: any; title?: string; onExpire?: () => void; children?: React.ReactNode }) {
  const q = reservation?.quote
  return (
    <aside className="card sticky top-24 p-5" aria-label={title}>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-extrabold">{title}</h2>{reservation && <Countdown until={reservation.expires_at} onExpire={onExpire} />}</div>
      {!q ? <p className="text-sm text-slate-500">Select your options to see the exact fare.</p> : (
        <>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {q.lines.map((l: any, i: number) => <div key={i} className="py-2 text-sm"><div className="flex justify-between gap-3"><span className="font-medium">{l.label}</span><span className="tabular-nums">{money(l.total)}</span></div><div className="text-xs text-slate-400">Base {money(l.base)} · tax {money(l.tax)} · fee {money(l.fee)}</div></div>)}
          </div>
          <div className="mt-3 space-y-0.5 border-t border-slate-200 pt-3 dark:border-slate-700"><Row label="Base fare" value={money(q.base_total)} /><Row label="Taxes" value={money(q.tax_total)} /><Row label="Convenience fee (non-refundable)" value={money(q.fee_total)} /><Row bold label="Total" value={moneyExact(q.total)} /></div>
        </>
      )}
      {children && <div className="mt-4">{children}</div>}
    </aside>
  )
}

export interface PaxSpec { label: string; minAge: number; maxAge: number; seat?: string; type?: string; gender?: 'M' | 'F' | 'O'; age?: number }
const nameRe = /^[A-Za-z][A-Za-z .'-]*$/

export function PassengersForm({ specs, kind, rooms = 1, extras = false, submitLabel = 'Continue to payment', submitting, error, onSubmit }: {
  specs: PaxSpec[]; kind: 'TRAIN' | 'BUS' | 'FLIGHT' | 'HOTEL'; rooms?: number; extras?: boolean; submitLabel?: string; submitting?: boolean; error?: unknown
  onSubmit: (contact: { name: string; email: string; phone: string }, passengers: any[]) => void
}) {
  const { user } = useAuth()
  const saved = useQuery({ queryKey: ['saved-pax'], queryFn: () => get<any[]>('/users/me/passengers'), enabled: !!user })
  const schema = z.object({
    contact: z.object({ name: z.string().min(2, 'Enter contact name'), email: z.string().email('Enter a valid email'), phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number') }),
    passengers: z.array(z.object({ full_name: z.string().min(2, 'Enter full name').regex(nameRe, 'Letters, spaces, apostrophes, dots and hyphens only'), age: z.coerce.number().int('Whole number').min(0, 'Invalid age').max(120, 'Invalid age'), gender: z.enum(['M', 'F', 'O']), preference: z.string().optional(), meal_preference: z.string().optional(), extra_baggage_kg: z.coerce.number().int().min(0).max(30).optional(), room_index: z.coerce.number().int().min(1).optional() })).length(specs.length),
  }).superRefine((v, ctx) => v.passengers.forEach((p, i) => { const s = specs[i]; if (p.age < s.minAge || p.age > s.maxAge) ctx.addIssue({ code: 'custom', path: ['passengers', i, 'age'], message: `${s.label}: age must be ${s.minAge}-${s.maxAge}` }) }))
  const f = useForm<any>({
    resolver: zodResolver(schema) as any,
    defaultValues: { contact: { name: user?.full_name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' }, passengers: specs.map((s, i) => ({ full_name: '', age: s.age ?? '', gender: s.gender ?? 'M', preference: '', meal_preference: 'NONE', extra_baggage_kg: 0, room_index: kind === 'HOTEL' ? (i % rooms) + 1 : undefined })) },
  })
  const arr = useFieldArray({ control: f.control, name: 'passengers' })
  useEffect(() => { if (user) { f.setValue('contact.name', f.getValues('contact.name') || user.full_name); f.setValue('contact.email', f.getValues('contact.email') || user.email) } }, [user, f])
  const fe = apiError(error).fields
  const errs = f.formState.errors as any
  const fill = (i: number, id: string) => {
    const p = saved.data?.find((x) => String(x.id) === id); if (!p) return
    f.setValue(`passengers.${i}.full_name`, p.full_name); f.setValue(`passengers.${i}.gender`, p.gender)
    if (p.date_of_birth) { const age = Math.floor((Date.now() - new Date(p.date_of_birth).getTime()) / 31557600000); f.setValue(`passengers.${i}.age`, age) }
    if (p.meal_preference) f.setValue(`passengers.${i}.meal_preference`, p.meal_preference)
  }
  return (
    <form noValidate className="space-y-5" onSubmit={f.handleSubmit((v: any) => onSubmit(v.contact, v.passengers.map((p: any, i: number) => ({ full_name: p.full_name.trim(), age: p.age, gender: p.gender, ...(kind === 'TRAIN' && p.preference ? { preference: p.preference } : {}), ...(kind === 'FLIGHT' ? { meal_preference: p.meal_preference || 'NONE', extra_baggage_kg: p.extra_baggage_kg || 0 } : {}), ...(kind === 'HOTEL' ? { room_index: Number(p.room_index) } : {}), ...(specs[i].seat ? {} : {}) }))))}>
      <section className="card p-5"><h3 className="mb-3 font-extrabold">Contact details</h3><p className="mb-3 text-xs text-slate-500">Your ticket and updates are sent here.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Name" error={errs.contact?.name?.message}>{(id) => <input id={id} className="input" {...f.register('contact.name')} />}</Field>
          <Field label="Email" error={errs.contact?.email?.message}>{(id) => <input id={id} type="email" className="input" {...f.register('contact.email')} />}</Field>
          <Field label="Mobile" error={errs.contact?.phone?.message}>{(id) => <input id={id} inputMode="numeric" className="input" {...f.register('contact.phone')} />}</Field>
        </div>
      </section>
      <section className="space-y-3">
        {arr.fields.map((fld, i) => (
          <div key={fld.id} className="card p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="font-extrabold">{specs[i].label}{specs[i].seat && <span className="ml-2 chip bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">Seat {specs[i].seat}</span>}</h3>
              {!!saved.data?.length && <select aria-label="Fill from saved traveller" className="input !w-auto !py-1.5 text-xs" defaultValue="" onChange={(e) => fill(i, e.target.value)}><option value="" disabled>Fill from saved…</option>{saved.data.map((p) => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select>}
            </div>
            <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
              <Field label="Full name (as on ID)" error={errs.passengers?.[i]?.full_name?.message ?? fe[`passengers.${i}.full_name`] ?? fe[`guests.${i}.full_name`]}>{(id) => <input id={id} className="input" {...f.register(`passengers.${i}.full_name`)} />}</Field>
              <Field label={`Age (${specs[i].minAge}-${specs[i].maxAge})`} error={errs.passengers?.[i]?.age?.message}>{(id) => <input id={id} inputMode="numeric" className="input" {...f.register(`passengers.${i}.age`)} />}</Field>
              <Field label="Gender">{(id) => <select id={id} className="input" {...f.register(`passengers.${i}.gender`)}><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select>}</Field>
            </div>
            {kind === 'TRAIN' && <div className="mt-3 sm:w-1/2"><Field label="Berth preference (if no seat chosen)">{(id) => <select id={id} className="input" {...f.register(`passengers.${i}.preference`)}><option value="">No preference</option>{['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper'].map((b) => <option key={b}>{b}</option>)}</select>}</Field></div>}
            {kind === 'FLIGHT' && extras && specs[i].type !== 'INFANT' && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Meal">{(id) => <select id={id} className="input" {...f.register(`passengers.${i}.meal_preference`)}><option value="NONE">No meal</option><option value="VEG">Vegetarian</option><option value="NON_VEG">Non-vegetarian</option><option value="JAIN">Jain</option><option value="VEGAN">Vegan</option></select>}</Field>
                <Field label="Extra baggage (kg)" hint="Charged per kg, shown in the price summary after reserve">{(id) => <select id={id} className="input" {...f.register(`passengers.${i}.extra_baggage_kg`)}>{[0, 5, 10, 15, 20].map((k) => <option key={k} value={k}>{k ? `+${k} kg` : 'None'}</option>)}</select>}</Field>
              </div>
            )}
            {kind === 'HOTEL' && rooms > 1 && <div className="mt-3 sm:w-1/3"><Field label="Room">{(id) => <select id={id} className="input" {...f.register(`passengers.${i}.room_index`)}>{Array.from({ length: rooms }, (_, r) => <option key={r} value={r + 1}>Room {r + 1}</option>)}</select>}</Field></div>}
          </div>
        ))}
      </section>
      {error ? <ErrorBox error={error} /> : null}
      <button className="btn-accent w-full py-3 text-base sm:w-auto" disabled={submitting}>{submitting ? <Spinner /> : <><Lock className="h-4 w-4" />{submitLabel}</>}</button>
    </form>
  )
}

export function SavedHint() { return <p className="flex items-center gap-1 text-xs text-slate-400"><UserPlus className="h-3 w-3" />Save frequent travellers under Profile to fill forms faster.</p> }

export function useReservationGuard() {
  const [expired, setExpired] = useState(false)
  return { expired, onExpire: () => setExpired(true), reset: () => setExpired(false) }
}
