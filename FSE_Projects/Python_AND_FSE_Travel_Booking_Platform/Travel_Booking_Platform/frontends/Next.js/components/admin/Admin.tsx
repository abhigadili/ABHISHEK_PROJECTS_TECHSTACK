"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { api, ApiError, download } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useAsync } from "@/lib/hooks";
import { dt, inr, isoDate } from "@/lib/format";
import type { Page } from "@/lib/types";
import { Empty, ErrorNote, Field, Guard, Pager, Spinner, Status } from "@/components/ui";

const NAV = [["Overview", "/admin", "admin:dashboard"], ["Bookings", "/admin/bookings", "booking:read_all"], ["Payments", "/admin/payments", "payment:read_all"], ["Refunds", "/admin/refunds", "refund:read_all"], ["Users", "/admin/users", "user:read"], ["Coupons", "/admin/coupons", "coupon:manage"], ["Reports", "/admin/reports", "report:view"], ["Audit log", "/admin/audit", "audit:view"]] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const path = usePathname();
  const perms = new Set(user?.permissions ?? []);
  return (
    <Guard staff>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[12rem_1fr]">
        <nav aria-label="Staff console" className="md:sticky md:top-24 md:h-fit"><p className="kicker mb-4">Staff console</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm md:block">{NAV.filter(([, , p]) => perms.has(p)).map(([l, h]) => <li key={h} className="md:rule"><Link href={h} className={`block md:py-2.5 ${path === h ? "text-gold" : "hover:text-gold"}`}>{l}</Link></li>)}</ul></nav>
        <div>{children}</div>
      </div>
    </Guard>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h1 className="display mb-8 text-4xl">{children}</h1>;

function Bars({ data, money }: { data: { label: string; value: number }[]; money?: boolean }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div role="img" aria-label="Bar chart"><div className="flex h-40 items-end gap-1">{data.map((d) => <div key={d.label} className="group relative flex-1" title={`${d.label}: ${money ? inr(d.value) : d.value}`}><div className="w-full bg-gold/80 transition group-hover:bg-gold" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 2 : 0 }} /></div>)}</div>
      <div className="mt-2 flex justify-between text-[0.65rem] text-mute"><span>{data[0]?.label}</span><span>{data[data.length - 1]?.label}</span></div></div>
  );
}
function Hbars({ data }: { data: Record<string, number> }) {
  const rows = Object.entries(data), max = Math.max(1, ...rows.map(([, v]) => v));
  return <ul className="space-y-3">{rows.map(([k, v]) => <li key={k} className="text-sm"><div className="flex justify-between"><span>{k}</span><span className="text-mute">{v}</span></div><div className="mt-1 h-1.5 bg-paper2"><div className="h-full bg-gold" style={{ width: `${(v / max) * 100}%` }} /></div></li>)}</ul>;
}

type Dash = { total_users: number; new_users_7d: number; total_bookings: number; bookings_today: number; confirmed_bookings: number; cancelled_bookings: number; gross_revenue: number; refunded_amount: number; net_revenue: number; pending_refunds: number; failed_payments_7d: number; active_holds: number;
  bookings_by_category: Record<string, number>; revenue_by_category: Record<string, number>; revenue_trend: { label: string; value: number }[]; bookings_trend: { label: string; value: number }[]; top_routes: { label: string; value: number }[] };
export function Overview() {
  const { data, loading, error, reload } = useAsync(() => api<Dash>("/admin/dashboard"), []);
  return (
    <AdminShell><H>Overview</H>
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data && (<>
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">{[["Net revenue", inr(data.net_revenue)], ["Gross revenue", inr(data.gross_revenue)], ["Refunded", inr(data.refunded_amount)], ["Bookings", data.total_bookings], ["Today", data.bookings_today], ["Confirmed", data.confirmed_bookings], ["Pending refunds", data.pending_refunds], ["Active holds", data.active_holds]].map(([l, v]) => <div key={l as string} className="bg-paper p-6"><p className="display text-3xl">{v}</p><p className="kicker mt-2">{l}</p></div>)}</div>
        <div className="mt-12 grid gap-12 md:grid-cols-2"><div><h2 className="display mb-4 text-2xl">Revenue, last 14 days</h2><Bars data={data.revenue_trend} money /></div><div><h2 className="display mb-4 text-2xl">Bookings, last 14 days</h2><Bars data={data.bookings_trend} /></div>
          <div><h2 className="display mb-4 text-2xl">Bookings by category</h2><Hbars data={data.bookings_by_category} /></div><div><h2 className="display mb-4 text-2xl">Popular itineraries</h2><ul className="text-sm">{data.top_routes.map((r) => <li key={r.label} className="rule flex justify-between py-2"><span>{r.label}</span><span className="text-mute">{r.value}</span></li>)}</ul></div></div>
        <p className="mt-10 text-xs text-mute">{data.total_users} users ({data.new_users_7d} new this week) · {data.failed_payments_7d} failed payments in 7 days · simulated inventory.</p></>)}
    </AdminShell>
  );
}

function Table<T extends { id: number }>({ path, query, cols, empty }: { path: string; query?: Record<string, unknown>; cols: [string, (r: T) => React.ReactNode][]; empty: string }) {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useAsync(() => api<Page<T>>(path, { query: { ...query, page, page_size: 15 } }), [page, path, JSON.stringify(query)]);
  return (<>
    {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
    {data?.items.length === 0 && <Empty title={empty} />}
    {data && data.items.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-[0.65rem] uppercase tracking-widest text-mute"><tr>{cols.map(([h]) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr></thead><tbody>{data.items.map((r) => <tr key={r.id} className="rule">{cols.map(([h, f]) => <td key={h} className="py-3 pr-4 align-top">{f(r)}</td>)}</tr>)}</tbody></table></div>}
    {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
  </>);
}

type BRow = { id: number; booking_ref: string; category: string; status: string; summary: string; customer: string; customer_email: string; total_amount: number; created_at: string };
export function AdminBookings() {
  const [q, setQ] = useState(""); const [cat, setCat] = useState(""); const [status, setStatus] = useState("");
  return (<AdminShell><H>Bookings</H>
    <div className="mb-6 flex flex-wrap gap-6 text-sm"><input className="field max-w-60" placeholder="Reference, name or email" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      <select className="border-b border-line bg-transparent" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category"><option value="">All types</option><option>TRAIN</option><option>BUS</option><option>FLIGHT</option><option>HOTEL</option></select>
      <select className="border-b border-line bg-transparent" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="">Any status</option>{["CONFIRMED", "PENDING_PAYMENT", "CANCELLED", "PARTIALLY_CANCELLED", "REFUND_PENDING", "REFUNDED", "FAILED", "EXPIRED"].map((s) => <option key={s}>{s}</option>)}</select></div>
    <Table<BRow> path="/admin/bookings" query={{ q, category: cat, status }} empty="No bookings" cols={[["Ref", (r) => <Link className="hover:text-gold" href={`/bookings/${r.id}`}>{r.booking_ref}</Link>], ["Type", (r) => r.category], ["Summary", (r) => r.summary], ["Customer", (r) => <>{r.customer}<span className="block text-xs text-mute">{r.customer_email}</span></>], ["Total", (r) => inr(r.total_amount)], ["Status", (r) => <Status value={r.status} />]]} /></AdminShell>);
}

type PRow = { id: number; payment_ref: string; order_id: number; amount: number; provider: string; is_simulated: boolean; status: string; created_at: string };
export function AdminPayments() {
  return (<AdminShell><H>Payments</H><Table<PRow> path="/admin/payments" empty="No payments" cols={[["Ref", (r) => r.payment_ref], ["Amount", (r) => inr(r.amount)], ["Provider", (r) => `${r.provider}${r.is_simulated ? " (simulated)" : ""}`], ["Created", (r) => dt(r.created_at)], ["Status", (r) => <Status value={r.status} />]]} /></AdminShell>);
}

type RRow = { id: number; refund_ref: string; booking_ref: string | null; amount: number; status: string; is_simulated: boolean; failure_reason: string | null; attempts: number };
export function AdminRefunds() {
  const { user } = useAuth();
  const can = user?.permissions.includes("refund:manage");
  const [tick, setTick] = useState(0); const [err, setErr] = useState<ApiError | null>(null);
  const act = async (id: number, a: "retry" | "refresh") => { setErr(null); try { await api(`/refunds/${id}/${a}`, { method: "POST" }); setTick(tick + 1); } catch (e) { setErr(e as ApiError); } };
  return (<AdminShell><H>Refunds</H><ErrorNote error={err} /><Table<RRow> path="/admin/refunds" query={{ t: tick }} empty="No refunds" cols={[["Ref", (r) => r.refund_ref], ["Booking", (r) => r.booking_ref], ["Amount", (r) => inr(r.amount)], ["Detail", (r) => <span className="text-xs text-mute">{r.is_simulated ? "simulated · " : ""}{r.attempts} attempt(s){r.failure_reason ? ` · ${r.failure_reason}` : ""}</span>], ["Status", (r) => <Status value={r.status} />],
    ["", (r) => can ? <span className="flex gap-3 text-xs">{["PROCESSING", "INITIATED"].includes(r.status) && <button className="underline" onClick={() => act(r.id, "refresh")}>Check</button>}{r.status === "FAILED" && <button className="underline" onClick={() => act(r.id, "retry")}>Retry</button>}</span> : null]]} /></AdminShell>);
}

type URow = { id: number; email: string; full_name: string; roles: string[]; is_active: boolean; last_login_at: string | null };
const ROLES = ["CUSTOMER", "SUPPORT_AGENT", "TRAVEL_OPERATOR", "HOTEL_MANAGER", "ADMIN", "SUPER_ADMIN"];
export function AdminUsers() {
  const { user } = useAuth();
  const [q, setQ] = useState(""); const [tick, setTick] = useState(0); const [err, setErr] = useState<ApiError | null>(null);
  const manage = user?.permissions.includes("user:manage");
  const isSuper = user?.roles.includes("SUPER_ADMIN");
  const call = async (fn: () => Promise<unknown>) => { setErr(null); try { await fn(); setTick(tick + 1); } catch (e) { setErr(e as ApiError); } };
  return (<AdminShell><H>Users</H>
    <input className="field mb-6 max-w-72" placeholder="Search name, email, phone" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} /><ErrorNote error={err} />
    <Table<URow> path="/admin/users" query={{ q, t: tick }} empty="No users" cols={[["Name", (r) => <>{r.full_name}<span className="block text-xs text-mute">{r.email}</span></>], ["Roles", (r) => manage ? <select className="border-b border-line bg-transparent text-xs" value={r.roles[0]} aria-label={`Role for ${r.email}`} onChange={(e) => call(() => api(`/admin/users/${r.id}/roles`, { method: "PUT", body: { roles: [e.target.value] } }))}>{ROLES.filter((x) => isSuper || !["ADMIN", "SUPER_ADMIN"].includes(x)).concat(r.roles.filter((x) => !isSuper && ["ADMIN", "SUPER_ADMIN"].includes(x))).filter((v, i, a) => a.indexOf(v) === i).map((x) => <option key={x}>{x}</option>)}</select> : r.roles.join(", ")], ["Last sign-in", (r) => dt(r.last_login_at)], ["Active", (r) => manage ? <button className="underline" onClick={() => call(() => api(`/admin/users/${r.id}`, { method: "PATCH", body: { is_active: !r.is_active } }))}>{r.is_active ? "Active — disable" : "Disabled — enable"}</button> : r.is_active ? "Yes" : "No"]]} />
    {manage && <NewUser onDone={() => setTick(tick + 1)} isSuper={!!isSuper} />}</AdminShell>);
}
function NewUser({ onDone, isSuper }: { onDone: () => void; isSuper: boolean }) {
  const [f, setF] = useState({ email: "", full_name: "", password: "", role: "SUPPORT_AGENT" }); const [err, setErr] = useState<ApiError | null>(null);
  return (<form className="mt-12 grid gap-6 md:grid-cols-5" onSubmit={async (e) => { e.preventDefault(); setErr(null); try { await api("/admin/users", { body: { email: f.email, full_name: f.full_name, password: f.password, roles: [f.role] } }); setF({ ...f, email: "", full_name: "", password: "" }); onDone(); } catch (x) { setErr(x as ApiError); } }}>
    <h2 className="display text-2xl md:col-span-5">Add a staff member</h2>
    <Field label="Email"><input className="field" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
    <Field label="Full name"><input className="field" required minLength={2} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></Field>
    <Field label="Temporary password" hint="8+ chars, letter and digit"><input className="field" type="password" required minLength={8} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></Field>
    <Field label="Role"><select className="field" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{ROLES.filter((r) => isSuper || !["ADMIN", "SUPER_ADMIN"].includes(r)).map((r) => <option key={r}>{r}</option>)}</select></Field>
    <div className="flex items-end"><button className="btn btn-sm">Create</button></div><div className="md:col-span-5"><ErrorNote error={err} /></div></form>);
}

type CRow = { id: number; code: string; description: string; discount_type: string; discount_value: number; max_discount: number | null; min_booking_amount: number; category: string | null; used_count: number; usage_limit: number | null; valid_to: string; is_active: boolean };
export function AdminCoupons() {
  const [tick, setTick] = useState(0); const [err, setErr] = useState<ApiError | null>(null);
  const [f, setF] = useState({ code: "", description: "", discount_type: "PERCENT", discount_value: "10", max_discount: "", min_booking_amount: "0", category: "", valid_to: isoDate(90), usage_limit: "" });
  return (<AdminShell><H>Coupons</H>
    <Table<CRow> path="/admin/coupons" query={{ t: tick }} empty="No coupons" cols={[["Code", (r) => <span className="font-mono">{r.code}</span>], ["Discount", (r) => r.discount_type === "PERCENT" ? `${r.discount_value}%${r.max_discount ? ` (max ${inr(r.max_discount)})` : ""}` : inr(r.discount_value)], ["Scope", (r) => `${r.category ?? "All"} · min ${inr(r.min_booking_amount)}`], ["Used", (r) => `${r.used_count}${r.usage_limit ? ` / ${r.usage_limit}` : ""}`], ["Until", (r) => dt(r.valid_to)],
      ["", (r) => <button className="text-xs underline" onClick={async () => { try { await api(`/admin/coupons/${r.id}`, { method: "PATCH", body: { is_active: !r.is_active } }); setTick(tick + 1); } catch (e) { setErr(e as ApiError); } }}>{r.is_active ? "Deactivate" : "Activate"}</button>]]} />
    <form className="mt-12 grid gap-6 md:grid-cols-4" onSubmit={async (e) => { e.preventDefault(); setErr(null); try { await api("/admin/coupons", { body: { code: f.code, description: f.description, discount_type: f.discount_type, discount_value: Number(f.discount_value), max_discount: f.max_discount ? Number(f.max_discount) : null, min_booking_amount: Number(f.min_booking_amount), category: f.category || null, valid_from: new Date().toISOString(), valid_to: new Date(f.valid_to + "T23:59:59").toISOString(), usage_limit: f.usage_limit ? Number(f.usage_limit) : null } }); setTick(tick + 1); setF({ ...f, code: "", description: "" }); } catch (x) { setErr(x as ApiError); } }}>
      <h2 className="display text-2xl md:col-span-4">New coupon</h2>
      <Field label="Code"><input className="field uppercase" required minLength={3} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
      <div className="md:col-span-3"><Field label="Description"><input className="field" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field></div>
      <Field label="Type"><select className="field" value={f.discount_type} onChange={(e) => setF({ ...f, discount_type: e.target.value })}><option value="PERCENT">Percent</option><option value="FIXED">Fixed (INR)</option></select></Field>
      <Field label="Value"><input className="field" type="number" min={1} step="any" required value={f.discount_value} onChange={(e) => setF({ ...f, discount_value: e.target.value })} /></Field>
      <Field label="Max discount"><input className="field" type="number" min={0} value={f.max_discount} onChange={(e) => setF({ ...f, max_discount: e.target.value })} /></Field>
      <Field label="Minimum booking"><input className="field" type="number" min={0} value={f.min_booking_amount} onChange={(e) => setF({ ...f, min_booking_amount: e.target.value })} /></Field>
      <Field label="Category"><select className="field" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}><option value="">All</option><option>TRAIN</option><option>BUS</option><option>FLIGHT</option><option>HOTEL</option></select></Field>
      <Field label="Valid until"><input className="field" type="date" min={isoDate(1)} value={f.valid_to} onChange={(e) => setF({ ...f, valid_to: e.target.value })} /></Field>
      <Field label="Usage limit"><input className="field" type="number" min={1} value={f.usage_limit} onChange={(e) => setF({ ...f, usage_limit: e.target.value })} /></Field>
      <div className="flex items-end"><button className="btn btn-sm">Create</button></div><div className="md:col-span-4"><ErrorNote error={err} /></div></form></AdminShell>);
}

export function AdminReports() {
  const [kind, setKind] = useState("bookings"); const [fmt, setFmt] = useState("csv"); const [start, setStart] = useState(isoDate(-29)); const [end, setEnd] = useState(isoDate(0)); const [cat, setCat] = useState("");
  const [err, setErr] = useState<ApiError | null>(null); const [busy, setBusy] = useState(false);
  return (<AdminShell><H>Reports</H>
    <div className="grid max-w-3xl gap-6 md:grid-cols-3">
      <Field label="Report"><select className="field" value={kind} onChange={(e) => setKind(e.target.value)}>{["bookings", "revenue", "cancellations", "refunds", "payments"].map((k) => <option key={k}>{k}</option>)}</select></Field>
      <Field label="Format"><select className="field" value={fmt} onChange={(e) => setFmt(e.target.value)}><option value="csv">CSV</option><option value="xlsx">Excel</option><option value="pdf">PDF</option></select></Field>
      <Field label="Category"><select className="field" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All</option><option>TRAIN</option><option>BUS</option><option>FLIGHT</option><option>HOTEL</option></select></Field>
      <Field label="From"><input className="field" type="date" value={start} max={end} onChange={(e) => setStart(e.target.value)} /></Field>
      <Field label="To"><input className="field" type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></Field></div>
    <ErrorNote error={err} />
    <button className="btn mt-8" disabled={busy} onClick={async () => { setBusy(true); setErr(null); try { await download(`/reports/${kind}`, `${kind}-report.${fmt}`, { format: fmt, start, end, category: cat }); } catch (e) { setErr(e as ApiError); } finally { setBusy(false); } }}>{busy ? "Preparing…" : "Download report"}</button>
    <p className="mt-4 text-xs text-mute">Operators and hotel managers receive only their own inventory.</p></AdminShell>);
}

type ARow = { id: number; actor_user_id: number | null; action: string; entity_type: string; entity_id: number | null; created_at: string };
export function AdminAudit() {
  const [a, setA] = useState("");
  return (<AdminShell><H>Audit log</H><input className="field mb-6 max-w-60" placeholder="Action prefix, e.g. payment" value={a} onChange={(e) => setA(e.target.value)} aria-label="Filter action" />
    <Table<ARow> path="/admin/audit-logs" query={{ action: a }} empty="No entries" cols={[["When", (r) => dt(r.created_at)], ["Action", (r) => r.action], ["Entity", (r) => `${r.entity_type}${r.entity_id ? ` #${r.entity_id}` : ""}`], ["Actor", (r) => r.actor_user_id ?? "system"]]} /></AdminShell>);
}
