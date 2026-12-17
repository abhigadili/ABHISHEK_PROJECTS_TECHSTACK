import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, Plus } from 'lucide-react'
import { downloadBlob, errMsg, get, patch, post, put } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { Badge, Empty, ErrorBox, Field, Pager, PageHeader, Sheet, SkeletonList, Tabs, useToast } from '../../components/ui'
import { dateOnly, dateTime, isoDate, addDays, money, moneyExact, titleCase, today } from '../../lib/format'

const PALETTE = ['#0f9d94', '#f97316', '#6366f1', '#e11d48', '#eab308']

function BarChart({ data, label, fmt = (n: number) => String(n) }: { data: { x: string; y: number }[]; label: string; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.y)); const W = 600, H = 180, bw = W / Math.max(1, data.length)
  return (
    <figure><svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label={label}>
      {[0.25, 0.5, 0.75, 1].map((g) => <line key={g} x1="0" x2={W} y1={H - H * g} y2={H - H * g} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />)}
      {data.map((d, i) => { const h = (d.y / max) * H; return <g key={i}><rect x={i * bw + bw * 0.15} y={H - h} width={bw * 0.7} height={h} rx="4" fill={PALETTE[0]}><title>{`${d.x}: ${fmt(d.y)}`}</title></rect>{(data.length <= 10 || i % Math.ceil(data.length / 8) === 0) && <text x={i * bw + bw / 2} y={H + 16} textAnchor="middle" className="fill-slate-400 text-[10px]">{d.x}</text>}</g> })}
    </svg><figcaption className="sr-only">{label}</figcaption></figure>
  )
}
function Donut({ data, label }: { data: Record<string, number>; label: string }) {
  const entries = Object.entries(data); const total = entries.reduce((a, [, v]) => a + v, 0) || 1; let acc = 0
  return (
    <div className="flex items-center gap-5"><svg viewBox="0 0 42 42" className="h-32 w-32 -rotate-90" role="img" aria-label={label}><circle cx="21" cy="21" r="15.9" fill="none" stroke="currentColor" strokeWidth="6" className="text-slate-100 dark:text-slate-800" />
      {entries.map(([k, v], i) => { const pct = (v / total) * 100; const el = <circle key={k} cx="21" cy="21" r="15.9" fill="none" stroke={PALETTE[i % 5]} strokeWidth="6" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-acc}><title>{`${k}: ${v}`}</title></circle>; acc += pct; return el })}</svg>
      <ul className="space-y-1 text-sm">{entries.map(([k, v], i) => <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: PALETTE[i % 5] }} />{titleCase(k)} <b>{v}</b></li>)}</ul></div>
  )
}
const Kpi = ({ l, v, sub }: { l: string; v: React.ReactNode; sub?: string }) => <div className="card p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{l}</p><p className="mt-1 text-2xl font-extrabold">{v}</p>{sub && <p className="text-xs text-slate-400">{sub}</p>}</div>

export function Dashboard() {
  const [days, setDays] = useState('30')
  const q = useQuery({ queryKey: ['admin-dash', days], queryFn: () => get('/admin/dashboard', { days: Number(days) }) })
  const d = q.data
  return (
    <div><PageHeader title="Dashboard" actions={<Tabs value={days} onChange={setDays} tabs={[{ id: '7', label: '7d' }, { id: '30', label: '30d' }, { id: '90', label: '90d' }]} />} />
      {q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} /> : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Kpi l="Gross revenue" v={money(d.gross_revenue)} /><Kpi l="Net revenue" v={money(d.net_revenue)} sub={`Refunded ${money(d.refunded_amount)}`} /><Kpi l="Bookings" v={d.total_bookings} sub={`${d.bookings_today} today`} /><Kpi l="Users" v={d.total_users} sub={`${d.new_users_7d} new this week`} /><Kpi l="Confirmed" v={d.confirmed_bookings} /><Kpi l="Cancelled" v={d.cancelled_bookings} /><Kpi l="Pending refunds" v={d.pending_refunds} /><Kpi l="Failed payments (7d)" v={d.failed_payments_7d} sub={`${d.active_holds} active holds`} /></div>
          <div className="grid gap-5 lg:grid-cols-2"><section className="card p-5"><h2 className="mb-2 font-extrabold">Revenue trend</h2><BarChart label="Revenue per day" data={d.revenue_trend.map((p: any) => ({ x: p.label, y: p.value }))} fmt={money} /></section><section className="card p-5"><h2 className="mb-2 font-extrabold">Bookings trend</h2><BarChart label="Bookings per day" data={d.bookings_trend.map((p: any) => ({ x: p.label, y: p.value }))} /></section></div>
          <div className="grid gap-5 lg:grid-cols-3"><section className="card p-5"><h2 className="mb-3 font-extrabold">Bookings by category</h2><Donut label="Bookings by category" data={d.bookings_by_category} /></section><section className="card p-5"><h2 className="mb-3 font-extrabold">Revenue by category</h2><Donut label="Revenue by category" data={Object.fromEntries(Object.entries(d.revenue_by_category).map(([k, v]) => [k, Math.round(v as number)]))} /></section>
            <section className="card p-5"><h2 className="mb-3 font-extrabold">Top routes & stays</h2><ol className="space-y-1.5 text-sm">{d.top_routes.slice(0, 6).map((r: any, i: number) => <li key={i} className="flex justify-between gap-2"><span className="truncate">{r.label}</span><b>{r.value}</b></li>)}</ol></section></div>
          <p className="text-xs text-slate-400">{d.inventory_source === 'SIMULATED_LOCAL_INVENTORY' ? 'Figures are based on simulated inventory.' : d.inventory_source}</p>
        </div>
      )}
    </div>
  )
}

function Table({ cols, rows, empty }: { cols: [string, (r: any) => React.ReactNode][]; rows: any[]; empty: string }) {
  if (!rows.length) return <Empty title={empty} />
  return <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700"><tr>{cols.map(([h]) => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100 dark:divide-slate-800">{rows.map((r, i) => <tr key={r.id ?? i}>{cols.map(([h, f]) => <td key={h} className="px-4 py-3 align-top">{f(r)}</td>)}</tr>)}</tbody></table></div>
}
function usePaged(key: string, url: string, extra: Record<string, unknown> = {}) { const [page, setPage] = useState(1); const q = useQuery({ queryKey: [key, page, extra], queryFn: () => get(url, { page, page_size: 15, ...extra }) }); return { q, page, setPage } }
const Paged = ({ q, setPage, children, empty }: { q: any; setPage: (n: number) => void; children: (rows: any[]) => React.ReactNode; empty?: string }) => q.isLoading ? <SkeletonList /> : q.error ? <ErrorBox error={q.error} onRetry={() => q.refetch()} /> : <>{children(q.data.items ?? q.data)}{q.data.pages > 1 && <Pager page={q.data.page} pages={q.data.pages} onChange={setPage} />}</>

export function AdminBookings() {
  const [status, setStatus] = useState(''); const [category, setCategory] = useState(''); const [text, setText] = useState('')
  const { q, setPage } = usePaged('admin-bookings', '/admin/bookings', { status: status || undefined, category: category || undefined, q: text || undefined })
  return <div><PageHeader title="All bookings" />
    <div className="mb-4 flex flex-wrap gap-3"><input aria-label="Search" className="input !w-60" placeholder="Reference, name or email" onKeyDown={(e) => e.key === 'Enter' && setText((e.target as HTMLInputElement).value)} /><select aria-label="Category" className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All types</option>{['TRAIN', 'BUS', 'FLIGHT', 'HOTEL'].map((c) => <option key={c}>{c}</option>)}</select><select aria-label="Status" className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{['CONFIRMED', 'PENDING_PAYMENT', 'CANCELLED', 'PARTIALLY_CANCELLED', 'FAILED', 'EXPIRED', 'COMPLETED'].map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}</select></div>
    <Paged q={q} setPage={setPage}>{(rows) => <Table empty="No bookings" rows={rows} cols={[['Ref', (r) => <b>{r.booking_ref}</b>], ['Booking', (r) => r.summary], ['Customer', (r) => <>{r.customer}<br /><span className="text-xs text-slate-500">{r.customer_email}</span></>], ['Travel', (r) => dateOnly(r.travel_start)], ['Amount', (r) => moneyExact(r.total_amount)], ['Status', (r) => <Badge status={r.status} />]]} />}</Paged></div>
}

export function AdminRefunds() {
  const [status, setStatus] = useState(''); const { q, setPage } = usePaged('admin-refunds', '/admin/refunds', { status: status || undefined })
  const pay = usePaged('admin-payments', '/admin/payments'); const [tab, setTab] = useState<'refunds' | 'payments'>('refunds'); const { can } = useAuth()
  return <div><PageHeader title="Refunds & payments" /><div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ id: 'refunds', label: 'Refunds' }, ...(can('payment:read_all') ? [{ id: 'payments' as const, label: 'Payments' }] : [])]} /></div>
    {tab === 'refunds' ? <><select aria-label="Status" className="input mb-4 !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{['INITIATED', 'PROCESSING', 'SUCCESS', 'FAILED'].map((s) => <option key={s}>{s}</option>)}</select><Paged q={q} setPage={setPage}>{(rows) => <Table empty="No refunds" rows={rows} cols={[['Ref', (r) => <b>{r.refund_ref}</b>], ['Booking', (r) => r.booking_ref], ['Amount', (r) => moneyExact(r.amount)], ['Requested', (r) => dateTime(r.created_at)], ['Status', (r) => <><Badge status={r.status} />{r.failure_reason && <p className="text-xs text-rose-600">{r.failure_reason}</p>}</>]]} />}</Paged></>
      : <Paged q={pay.q} setPage={pay.setPage}>{(rows) => <Table empty="No payments" rows={rows} cols={[['Ref', (r) => <b>{r.payment_ref}</b>], ['Amount', (r) => moneyExact(r.amount)], ['Provider', (r) => `${r.provider}${r.is_simulated ? ' (simulated)' : ''}`], ['Created', (r) => dateTime(r.created_at)], ['Status', (r) => <Badge status={r.status} />]]} />}</Paged>}</div>
}

export function AdminUsers() {
  const { can } = useAuth(); const qc = useQueryClient(); const toast = useToast(); const [text, setText] = useState(''); const [role, setRole] = useState(''); const [edit, setEdit] = useState<any>(null)
  const { q, setPage } = usePaged('admin-users', '/admin/users', { q: text || undefined, role: role || undefined })
  const roles = useQuery({ queryKey: ['admin-roles'], queryFn: () => get<any[]>('/admin/roles') })
  const [sel, setSel] = useState<string[]>([])
  const toggle = useMutation({ mutationFn: (u: any) => patch(`/admin/users/${u.id}`, { is_active: !u.is_active }), onSuccess: () => { void qc.invalidateQueries({ queryKey: ['admin-users'] }) }, onError: (e) => toast('err', errMsg(e)) })
  const saveRoles = useMutation({ mutationFn: () => put(`/admin/users/${edit.id}/roles`, { roles: sel }), onSuccess: () => { toast('ok', 'Roles updated'); setEdit(null); void qc.invalidateQueries({ queryKey: ['admin-users'] }) }, onError: (e) => toast('err', errMsg(e)) })
  const manage = can('user:manage')
  return <div><PageHeader title="Users" />
    <div className="mb-4 flex flex-wrap gap-3"><input aria-label="Search users" className="input !w-60" placeholder="Name or email" onKeyDown={(e) => e.key === 'Enter' && setText((e.target as HTMLInputElement).value)} /><select aria-label="Role" className="input !w-auto" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option>{roles.data?.map((r) => <option key={r.name}>{r.name}</option>)}</select></div>
    <Paged q={q} setPage={setPage}>{(rows) => <Table empty="No users" rows={rows} cols={[['User', (r) => <><b>{r.full_name}</b><br /><span className="text-xs text-slate-500">{r.email}</span></>], ['Roles', (r) => r.roles.map((x: string) => <span key={x} className="chip mr-1 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">{x}</span>)], ['Last login', (r) => (r.last_login_at ? dateTime(r.last_login_at) : '-')], ['Status', (r) => <Badge status={r.is_active ? 'ACTIVE' : 'INACTIVE'} />], ...(manage ? [['Actions', (r: any) => <span className="flex gap-2"><button className="btn-ghost !py-1 text-xs" onClick={() => { setEdit(r); setSel(r.roles) }}>Roles</button><button className="btn-ghost !py-1 text-xs" onClick={() => toggle.mutate(r)}>{r.is_active ? 'Deactivate' : 'Activate'}</button></span>] as [string, (r: any) => React.ReactNode]] : [])]} />}</Paged>
    <Sheet open={!!edit} onClose={() => setEdit(null)} title={`Roles for ${edit?.full_name ?? ''}`} footer={<button className="btn-primary" disabled={saveRoles.isPending || !sel.length} onClick={() => saveRoles.mutate()}>Save roles</button>}><div className="space-y-2">{roles.data?.map((r) => <label key={r.name} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-brand-600" checked={sel.includes(r.name)} onChange={(e) => setSel(e.target.checked ? [...sel, r.name] : sel.filter((x) => x !== r.name))} /><span><b>{r.name}</b><span className="block text-xs text-slate-500">{r.description}</span></span></label>)}</div></Sheet></div>
}

export function AdminCoupons() {
  const qc = useQueryClient(); const toast = useToast(); const [open, setOpen] = useState(false); const { q, setPage } = usePaged('admin-coupons', '/admin/coupons')
  const f = useForm<any>({ defaultValues: { discount_type: 'PERCENT', per_user_limit: 1, valid_from: today(), valid_to: isoDate(addDays(90)), is_active: true } })
  const create = useMutation({ mutationFn: (v: any) => post('/admin/coupons', { ...v, code: v.code.toUpperCase(), discount_value: Number(v.discount_value), per_user_limit: Number(v.per_user_limit), max_discount: v.max_discount ? Number(v.max_discount) : null, min_booking_amount: v.min_booking_amount ? Number(v.min_booking_amount) : 0, usage_limit: v.usage_limit ? Number(v.usage_limit) : null, category: v.category || null, valid_from: `${v.valid_from}T00:00:00Z`, valid_to: `${v.valid_to}T23:59:59Z` }), onSuccess: () => { toast('ok', 'Coupon created'); setOpen(false); f.reset(); void qc.invalidateQueries({ queryKey: ['admin-coupons'] }) } })
  const toggle = useMutation({ mutationFn: (c: any) => patch(`/admin/coupons/${c.id}`, { is_active: !c.is_active }), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-coupons'] }), onError: (e) => toast('err', errMsg(e)) })
  return <div><PageHeader title="Coupons" actions={<button className="btn-accent" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />New coupon</button>} />
    <Paged q={q} setPage={setPage}>{(rows) => <Table empty="No coupons" rows={rows} cols={[['Code', (r) => <><b className="font-mono">{r.code}</b><br /><span className="text-xs text-slate-500">{r.description}</span></>], ['Discount', (r) => (r.discount_type === 'PERCENT' ? `${r.discount_value}%${r.max_discount ? ` up to ${money(r.max_discount)}` : ''}` : money(r.discount_value))], ['Applies to', (r) => r.category ?? 'All'], ['Valid', (r) => `${dateOnly(r.valid_from)} – ${dateOnly(r.valid_to)}`], ['Used', (r) => `${r.used_count}${r.usage_limit ? ` / ${r.usage_limit}` : ''}`], ['Active', (r) => <button role="switch" aria-checked={r.is_active} aria-label={`Toggle ${r.code}`} onClick={() => toggle.mutate(r)} className={`h-6 w-11 rounded-full p-0.5 transition ${r.is_active ? 'bg-brand-600' : 'bg-slate-300'}`}><span className={`block h-5 w-5 rounded-full bg-white transition ${r.is_active ? 'translate-x-5' : ''}`} /></button>]]} />}</Paged>
    <Sheet open={open} onClose={() => setOpen(false)} title="New coupon" footer={<button className="btn-primary" disabled={create.isPending} onClick={f.handleSubmit((v) => create.mutate(v))}>Create</button>}>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Code">{(id) => <input id={id} className="input uppercase" {...f.register('code', { required: true, minLength: 3 })} />}</Field><Field label="Type">{(id) => <select id={id} className="input" {...f.register('discount_type')}><option value="PERCENT">Percent</option><option value="FLAT">Flat amount</option></select>}</Field>
        <Field label="Value">{(id) => <input id={id} type="number" step="0.01" className="input" {...f.register('discount_value', { required: true })} />}</Field><Field label="Max discount (₹)">{(id) => <input id={id} type="number" className="input" {...f.register('max_discount')} />}</Field>
        <Field label="Min booking (₹)">{(id) => <input id={id} type="number" className="input" {...f.register('min_booking_amount')} />}</Field><Field label="Category">{(id) => <select id={id} className="input" {...f.register('category')}><option value="">All</option>{['TRAIN', 'BUS', 'FLIGHT', 'HOTEL'].map((c) => <option key={c}>{c}</option>)}</select>}</Field>
        <Field label="Valid from">{(id) => <input id={id} type="date" className="input" {...f.register('valid_from')} />}</Field><Field label="Valid to">{(id) => <input id={id} type="date" className="input" {...f.register('valid_to')} />}</Field>
        <Field label="Total usage limit">{(id) => <input id={id} type="number" className="input" {...f.register('usage_limit')} />}</Field><Field label="Per-user limit">{(id) => <input id={id} type="number" className="input" {...f.register('per_user_limit')} />}</Field>
        <div className="sm:col-span-2"><Field label="Description">{(id) => <input id={id} className="input" {...f.register('description', { required: true })} />}</Field></div></div>{create.error ? <div className="mt-3"><ErrorBox error={create.error} /></div> : null}</Sheet></div>
}

export function Reports() {
  const toast = useToast(); const [kind, setKind] = useState('bookings'); const [fmt, setFmt] = useState('csv'); const [start, setStart] = useState(isoDate(addDays(-30))); const [end, setEnd] = useState(today()); const [category, setCategory] = useState(''); const [busy, setBusy] = useState(false)
  const go = async () => { setBusy(true); try { await downloadBlob(`/reports/${kind}`, `${kind}-report.${fmt}`, { format: fmt, start, end, category: category || undefined }); toast('ok', 'Report downloaded') } catch (e) { toast('err', errMsg(e)) } finally { setBusy(false) } }
  return <div><PageHeader title="Reports" subtitle="Export business data for the selected period." /><div className="card grid max-w-3xl gap-4 p-5 sm:grid-cols-2">
    <Field label="Report">{(id) => <select id={id} className="input" value={kind} onChange={(e) => setKind(e.target.value)}>{['bookings', 'revenue', 'cancellations', 'refunds', 'payments'].map((k) => <option key={k} value={k}>{titleCase(k)}</option>)}</select>}</Field>
    <Field label="Format">{(id) => <select id={id} className="input" value={fmt} onChange={(e) => setFmt(e.target.value)}>{['csv', 'xlsx', 'pdf', 'json'].map((k) => <option key={k} value={k}>{k.toUpperCase()}</option>)}</select>}</Field>
    <Field label="From">{(id) => <input id={id} type="date" className="input" value={start} max={end} onChange={(e) => setStart(e.target.value)} />}</Field><Field label="To">{(id) => <input id={id} type="date" className="input" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />}</Field>
    <Field label="Category">{(id) => <select id={id} className="input" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{['TRAIN', 'BUS', 'FLIGHT', 'HOTEL'].map((c) => <option key={c}>{c}</option>)}</select>}</Field>
    <div className="self-end"><button className="btn-primary" disabled={busy} onClick={go}><Download className="h-4 w-4" />{busy ? 'Preparing…' : 'Download'}</button></div></div></div>
}
