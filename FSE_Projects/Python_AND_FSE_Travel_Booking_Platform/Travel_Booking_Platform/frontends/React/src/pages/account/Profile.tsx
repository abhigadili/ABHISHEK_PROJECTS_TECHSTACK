import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Camera, Pencil, Trash2, UserPlus } from 'lucide-react'
import { apiError, del, errMsg, get, mediaUrl, post, put } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { ErrorBox, Field, PageHeader, SkeletonList, Spinner, Tabs, useToast, Empty } from '../../components/ui'

type Tab = 'details' | 'travellers' | 'preferences' | 'security'

function Details() {
  const qc = useQueryClient(); const toast = useToast(); const { reload } = useAuth(); const file = useRef<HTMLInputElement>(null)
  const q = useQuery({ queryKey: ['profile'], queryFn: () => get('/users/me') })
  const f = useForm<any>({ values: q.data ? { full_name: q.data.user.full_name, phone: q.data.user.phone ?? '', date_of_birth: q.data.date_of_birth ?? '', gender: q.data.gender ?? '', city: q.data.city ?? '', state: q.data.state ?? '', country: q.data.country ?? '', nationality: q.data.nationality ?? '', emergency_contact_name: q.data.emergency_contact_name ?? '', emergency_contact_phone: q.data.emergency_contact_phone ?? '' } : undefined })
  const save = useMutation({ mutationFn: (v: any) => put('/users/me', Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x === '' ? null : x]))), onSuccess: () => { toast('ok', 'Profile saved'); void qc.invalidateQueries({ queryKey: ['profile'] }); void reload() } })
  const pic = useMutation({ mutationFn: (fl: File) => { const fd = new FormData(); fd.append('file', fl); return post('/users/me/profile-picture', fd) }, onSuccess: () => { toast('ok', 'Photo updated'); void qc.invalidateQueries({ queryKey: ['profile'] }); void reload() }, onError: (e) => toast('err', errMsg(e)) })
  const rmPic = useMutation({ mutationFn: () => del('/users/me/profile-picture'), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['profile'] }); void reload() } })
  if (q.isLoading) return <SkeletonList />
  if (q.error) return <ErrorBox error={q.error} />
  const u = q.data.user; const fe = apiError(save.error).fields
  return (
    <form className="space-y-5" onSubmit={f.handleSubmit((v) => save.mutate(v))}>
      <div className="card flex items-center gap-5 p-5">
        {u.profile_picture_url ? <img src={mediaUrl(u.profile_picture_url)} alt="Profile" className="h-20 w-20 rounded-full object-cover" /> : <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-600 text-3xl font-bold text-white">{u.full_name[0]}</span>}
        <div><p className="text-lg font-extrabold">{u.full_name}</p><p className="text-sm text-slate-500">{u.email} {u.is_email_verified ? '· verified' : '· not verified'}</p><div className="mt-2 flex gap-2"><input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => e.target.files?.[0] && pic.mutate(e.target.files[0])} /><button type="button" className="btn-ghost !py-1.5 text-xs" onClick={() => file.current?.click()} disabled={pic.isPending}><Camera className="h-3 w-3" />Change photo</button>{u.profile_picture_url && <button type="button" className="btn-ghost !py-1.5 text-xs" onClick={() => rmPic.mutate()}>Remove</button>}</div></div>
      </div>
      <div className="card grid gap-4 p-5 sm:grid-cols-2">
        <Field label="Full name" error={fe.full_name}>{(id) => <input id={id} className="input" {...f.register('full_name')} />}</Field>
        <Field label="Mobile" error={fe.phone}>{(id) => <input id={id} className="input" {...f.register('phone')} />}</Field>
        <Field label="Date of birth" error={fe.date_of_birth}>{(id) => <input id={id} type="date" className="input" {...f.register('date_of_birth')} />}</Field>
        <Field label="Gender">{(id) => <select id={id} className="input" {...f.register('gender')}><option value="">Prefer not to say</option><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select>}</Field>
        <Field label="City">{(id) => <input id={id} className="input" {...f.register('city')} />}</Field><Field label="State">{(id) => <input id={id} className="input" {...f.register('state')} />}</Field>
        <Field label="Country">{(id) => <input id={id} className="input" {...f.register('country')} />}</Field><Field label="Nationality">{(id) => <input id={id} className="input" {...f.register('nationality')} />}</Field>
        <Field label="Emergency contact">{(id) => <input id={id} className="input" {...f.register('emergency_contact_name')} />}</Field><Field label="Emergency phone" error={fe.emergency_contact_phone}>{(id) => <input id={id} className="input" {...f.register('emergency_contact_phone')} />}</Field>
      </div>
      {save.error ? <ErrorBox error={save.error} /> : null}<button className="btn-primary" disabled={save.isPending}>{save.isPending ? <Spinner /> : 'Save changes'}</button>
    </form>
  )
}

const paxSchema = z.object({ full_name: z.string().min(2, 'Enter a name').regex(/^[A-Za-z][A-Za-z .'-]*$/, 'Letters, spaces, apostrophes, dots and hyphens only'), gender: z.enum(['M', 'F', 'O']), date_of_birth: z.string().optional(), relation: z.string().max(30).optional(), meal_preference: z.string().optional() })

function Travellers() {
  const qc = useQueryClient(); const toast = useToast(); const [editing, setEditing] = useState<any>(null)
  const q = useQuery({ queryKey: ['saved-pax'], queryFn: () => get<any[]>('/users/me/passengers') })
  const f = useForm<any>({ resolver: zodResolver(paxSchema) as any, defaultValues: { gender: 'M', meal_preference: 'NONE' } })
  const save = useMutation({ mutationFn: (v: any) => { const body = { kind: 'PASSENGER', ...v, date_of_birth: v.date_of_birth || null, relation: v.relation || null }; return editing ? put(`/users/me/passengers/${editing.id}`, body) : post('/users/me/passengers', body) }, onSuccess: () => { toast('ok', 'Traveller saved'); setEditing(null); f.reset({ full_name: '', gender: 'M', date_of_birth: '', relation: '', meal_preference: 'NONE' }); void qc.invalidateQueries({ queryKey: ['saved-pax'] }) } })
  const rm = useMutation({ mutationFn: (id: number) => del(`/users/me/passengers/${id}`), onSuccess: () => qc.invalidateQueries({ queryKey: ['saved-pax'] }) })
  const e = f.formState.errors as any
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <div>{q.isLoading ? <SkeletonList /> : !q.data?.length ? <Empty title="No saved travellers" hint="Save family and friends to fill booking forms in one tap." icon={<UserPlus className="h-7 w-7" />} /> : <ul className="space-y-2">{q.data.map((p) => <li key={p.id} className="card flex items-center justify-between p-4"><div><p className="font-bold">{p.full_name}</p><p className="text-xs text-slate-500">{p.gender}{p.relation ? ` · ${p.relation}` : ''}{p.date_of_birth ? ` · born ${p.date_of_birth}` : ''}</p></div><div className="flex gap-3"><button aria-label="Edit" onClick={() => { setEditing(p); f.reset({ full_name: p.full_name, gender: p.gender, date_of_birth: p.date_of_birth ?? '', relation: p.relation ?? '', meal_preference: p.meal_preference ?? 'NONE' }) }}><Pencil className="h-4 w-4 text-slate-400 hover:text-brand-600" /></button><button aria-label="Delete" onClick={() => rm.mutate(p.id)}><Trash2 className="h-4 w-4 text-slate-400 hover:text-rose-600" /></button></div></li>)}</ul>}</div>
      <form className="card h-fit space-y-3 p-5" onSubmit={f.handleSubmit((v) => save.mutate(v))}><h2 className="font-extrabold">{editing ? 'Edit traveller' : 'Add traveller'}</h2>
        <Field label="Full name" error={e.full_name?.message}>{(id) => <input id={id} className="input" {...f.register('full_name')} />}</Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Gender">{(id) => <select id={id} className="input" {...f.register('gender')}><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select>}</Field><Field label="Relation">{(id) => <input id={id} className="input" placeholder="Spouse" {...f.register('relation')} />}</Field></div>
        <Field label="Date of birth">{(id) => <input id={id} type="date" className="input" {...f.register('date_of_birth')} />}</Field>
        {save.error ? <ErrorBox error={save.error} /> : null}<div className="flex gap-2"><button className="btn-primary flex-1" disabled={save.isPending}>Save</button>{editing && <button type="button" className="btn-ghost" onClick={() => { setEditing(null); f.reset() }}>Cancel</button>}</div></form>
    </div>
  )
}

function Preferences() {
  const toast = useToast(); const q = useQuery({ queryKey: ['profile'], queryFn: () => get('/users/me') })
  const f = useForm<any>({ values: q.data ? { berth_preference: q.data.travel_preferences?.berth_preference ?? 'NO_PREFERENCE', meal_preference: q.data.travel_preferences?.meal_preference ?? 'NONE', preferred_cabin: q.data.travel_preferences?.preferred_cabin ?? 'ECONOMY', seat_preference: q.data.travel_preferences?.seat_preference ?? 'NO_PREFERENCE', home_city: q.data.travel_preferences?.home_city ?? '' } : undefined })
  const m = useMutation({ mutationFn: (v: any) => put('/users/me/travel-preferences', { ...v, home_city: v.home_city || null }), onSuccess: () => toast('ok', 'Preferences saved') })
  return (
    <form className="card grid max-w-2xl gap-4 p-5 sm:grid-cols-2" onSubmit={f.handleSubmit((v) => m.mutate(v))}>
      <Field label="Berth preference (trains)">{(id) => <select id={id} className="input" {...f.register('berth_preference')}>{['NO_PREFERENCE', 'LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER', 'WINDOW', 'AISLE'].map((x) => <option key={x}>{x}</option>)}</select>}</Field>
      <Field label="Meal">{(id) => <select id={id} className="input" {...f.register('meal_preference')}>{['NONE', 'VEG', 'NON_VEG', 'JAIN', 'VEGAN'].map((x) => <option key={x}>{x}</option>)}</select>}</Field>
      <Field label="Cabin (flights)">{(id) => <select id={id} className="input" {...f.register('preferred_cabin')}>{['ECONOMY', 'PREMIUM_ECONOMY', 'BUSINESS'].map((x) => <option key={x}>{x}</option>)}</select>}</Field>
      <Field label="Seat (flights)">{(id) => <select id={id} className="input" {...f.register('seat_preference')}>{['NO_PREFERENCE', 'WINDOW', 'AISLE'].map((x) => <option key={x}>{x}</option>)}</select>}</Field>
      <Field label="Home city">{(id) => <input id={id} className="input" {...f.register('home_city')} />}</Field>
      <div className="sm:col-span-2">{m.error ? <ErrorBox error={m.error} /> : null}<button className="btn-primary mt-2" disabled={m.isPending}>Save preferences</button></div>
    </form>
  )
}

function Security() {
  const toast = useToast()
  const f = useForm<any>({ resolver: zodResolver(z.object({ current_password: z.string().min(1, 'Required'), new_password: z.string().min(8, 'At least 8 characters').regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number') })) as any })
  const m = useMutation({ mutationFn: (v: any) => post('/auth/change-password', v), onSuccess: () => { toast('ok', 'Password changed'); f.reset() } })
  const e = f.formState.errors as any
  return <form className="card max-w-md space-y-4 p-5" onSubmit={f.handleSubmit((v) => m.mutate(v))}><Field label="Current password" error={e.current_password?.message}>{(id) => <input id={id} type="password" autoComplete="current-password" className="input" {...f.register('current_password')} />}</Field><Field label="New password" error={e.new_password?.message}>{(id) => <input id={id} type="password" autoComplete="new-password" className="input" {...f.register('new_password')} />}</Field>{m.error ? <ErrorBox error={m.error} /> : null}<button className="btn-primary" disabled={m.isPending}>Change password</button></form>
}

export default function Profile() {
  const [tab, setTab] = useState<Tab>('details')
  return (
    <div><PageHeader title="Profile & settings" />
      <div className="mb-5"><Tabs<Tab> value={tab} onChange={setTab} tabs={[{ id: 'details', label: 'My details' }, { id: 'travellers', label: 'Saved travellers' }, { id: 'preferences', label: 'Travel preferences' }, { id: 'security', label: 'Password' }]} /></div>
      {tab === 'details' && <Details />}{tab === 'travellers' && <Travellers />}{tab === 'preferences' && <Preferences />}{tab === 'security' && <Security />}
    </div>
  )
}
