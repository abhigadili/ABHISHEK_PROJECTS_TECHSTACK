"use client";
import Link from "next/link";
import { useState } from "react";
import { api, download } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dt, inr } from "@/lib/format";
import type { Notification, Order, Page, Payment, Refund } from "@/lib/types";
import { Empty, ErrorNote, Guard, Pager, Section, Spinner, Status } from "@/components/ui";

function usePaged<T>(path: string) {
  const [page, setPage] = useState(1);
  const r = useAsync(() => api<Page<T>>(path, { query: { page, page_size: 10 } }), [page, path]);
  return { ...r, page, setPage };
}

export function Orders() {
  const { data, loading, error, reload, page, setPage } = usePaged<Order>("/orders");
  return (
    <Guard><Section kicker="Account" title="Orders">
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.items.length === 0 && <Empty title="No orders yet" />}
      <ul>{data?.items.map((o) => (
        <li key={o.id} className="rule py-6"><div className="flex flex-wrap justify-between gap-4"><div><p className="kicker">{o.order_number}</p><p className="display text-2xl">{inr(o.total_amount)}</p><p className="text-xs text-mute">{dt(o.created_at)}{o.coupon_code ? ` · coupon ${o.coupon_code}` : ""}{o.payment_simulated ? " · simulated payment" : ""}</p></div><div className="text-right"><Status value={o.payment_status} /><div className="mt-2 flex justify-end gap-3 text-sm">{o.payment_status === "PAID" || o.payment_status.includes("REFUND") ? <button className="underline" onClick={() => download(`/orders/${o.id}/invoice`, `invoice-${o.order_number}.pdf`)}>Invoice</button> : o.status === "PENDING_PAYMENT" ? <Link className="underline" href={`/checkout?bookings=${o.items.map((i) => i.booking_id).join(",")}`}>Pay now</Link> : null}</div></div></div>
          <ul className="mt-3 text-sm text-mute">{o.items.map((i) => <li key={i.id}><Link className="hover:text-gold" href={`/bookings/${i.booking_id}`}>{i.booking_ref} · {i.description}</Link> — {inr(i.total_amount)}</li>)}</ul></li>))}</ul>
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
    </Section></Guard>
  );
}

export function Payments() {
  const { data, loading, error, reload, page, setPage } = usePaged<Payment>("/payments");
  return (
    <Guard><Section kicker="Account" title="Payments">
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.items.length === 0 && <Empty title="No payments yet" />}
      <ul>{data?.items.map((p) => <li key={p.id} className="rule grid gap-2 py-5 md:grid-cols-4 md:items-center"><span><span className="kicker block">{p.payment_ref}</span><span className="text-xs text-mute">{dt(p.created_at)}</span></span><span className="display text-xl">{inr(p.amount)}</span><span className="text-sm text-mute">{p.provider}{p.is_simulated ? " (simulated)" : ""}{p.refunded_amount > 0 ? ` · refunded ${inr(p.refunded_amount)}` : ""}{p.failure_reason ? ` · ${p.failure_reason}` : ""}</span><span className="md:text-right"><Status value={p.status} /></span></li>)}</ul>
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
    </Section></Guard>
  );
}

export function Refunds() {
  const { data, loading, error, reload, page, setPage } = usePaged<Refund>("/refunds");
  const [busy, setBusy] = useState<number | null>(null);
  return (
    <Guard><Section kicker="Account" title="Refunds">
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.items.length === 0 && <Empty title="No refunds" hint="Refunds from cancellations appear here." />}
      <ul>{data?.items.map((r) => <li key={r.id} className="rule grid gap-2 py-5 md:grid-cols-4 md:items-center"><span><span className="kicker block">{r.refund_ref}</span><Link className="text-xs text-mute hover:text-gold" href={`/bookings/${r.booking_id}`}>Booking {r.booking_ref}</Link></span><span className="display text-xl">{inr(r.amount)}</span><span className="text-xs text-mute">{r.is_simulated ? "Simulated refund · " : ""}{dt(r.created_at)}{r.failure_reason ? ` · ${r.failure_reason}` : ""}</span><span className="flex items-center gap-3 md:justify-end"><Status value={r.status} />{["PROCESSING", "INITIATED"].includes(r.status) && <button className="btn btn-ghost btn-sm" disabled={busy === r.id} onClick={async () => { setBusy(r.id); try { await api(`/refunds/${r.id}/refresh`, { method: "POST" }); await reload(); } finally { setBusy(null); } }}>Check status</button>}</span></li>)}</ul>
      <p className="mt-6 text-xs text-mute">A refund is marked successful only after the payment provider confirms it.</p>
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
    </Section></Guard>
  );
}

export function Notifications() {
  const { data, loading, error, reload, page, setPage } = usePaged<Notification>("/notifications");
  const sync = async (fn: () => Promise<unknown>) => { await fn(); window.dispatchEvent(new Event("tb-notif")); reload(); };
  return (
    <Guard><Section kicker="Account" title="Notifications" aside={<button className="btn btn-ghost btn-sm" onClick={() => sync(() => api("/notifications/read-all", { method: "POST" }))}>Mark all read</button>}>
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.items.length === 0 && <Empty title="All quiet" hint="Booking, payment and refund updates will appear here." />}
      <ul>{data?.items.map((n) => <li key={n.id} className={`rule flex justify-between gap-6 py-5 ${n.is_read ? "opacity-70" : ""}`}><div><p className="display text-xl">{!n.is_read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-gold" />}{n.title}</p><p className="text-sm text-mute">{n.message}</p><p className="mt-1 text-xs text-mute">{dt(n.created_at)}</p></div><div className="flex shrink-0 gap-3 text-xs">{!n.is_read && <button className="underline" onClick={() => sync(() => api(`/notifications/${n.id}/read`, { method: "POST" }))}>Mark read</button>}<button className="underline" onClick={() => sync(() => api(`/notifications/${n.id}`, { method: "DELETE" }))}>Delete</button></div></li>)}</ul>
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
    </Section></Guard>
  );
}

type Wish = { id: number; item_type: string; ref_key: string; label: string; meta: Record<string, string> };
export function Wishlist() {
  const { data, loading, error, reload } = useAsync(() => api<Wish[]>("/users/me/wishlist"), []);
  return (
    <Guard><Section kicker="Account" title="Wishlist">
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.length === 0 && <Empty title="Nothing saved" hint="Save hotels you love from their page." action={<Link className="btn" href="/hotels">Browse hotels</Link>} />}
      <ul>{data?.map((w) => <li key={w.id} className="rule flex items-center justify-between py-5"><span><span className="kicker block">{w.item_type.replace("_", " ")}</span>{w.item_type === "HOTEL" ? <Link className="display text-2xl hover:text-gold" href={`/hotels/${w.ref_key}`}>{w.label}</Link> : <span className="display text-2xl">{w.label}</span>}{w.meta?.city && <span className="ml-3 text-sm text-mute">{w.meta.city}</span>}</span><button className="text-sm underline" onClick={async () => { await api(`/users/me/wishlist/${w.id}`, { method: "DELETE" }); reload(); }}>Remove</button></li>)}</ul>
    </Section></Guard>
  );
}

type Hist = { id: number; category: string; label: string; params: Record<string, string>; created_at: string };
const PATHS: Record<string, string> = { TRAIN: "/trains", BUS: "/buses", FLIGHT: "/flights", HOTEL: "/hotels" };
export function SearchHistory() {
  const { data, loading, error, reload } = useAsync(() => api<Hist[]>("/users/me/search-history", { query: { limit: 30 } }), []);
  return (
    <Guard><Section kicker="Account" title="Recent searches" aside={<button className="btn btn-ghost btn-sm" onClick={async () => { await api("/users/me/search-history", { method: "DELETE" }); reload(); }}>Clear</button>}>
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.length === 0 && <Empty title="No searches yet" />}
      <ul>{data?.map((h) => { const { results: _r, ...p } = h.params as Record<string, string>; void _r; return <li key={h.id} className="rule flex justify-between py-4"><Link className="hover:text-gold" href={`${PATHS[h.category]}?${new URLSearchParams(Object.entries(p).filter(([, v]) => v != null).map(([k, v]) => [k, String(v)])).toString()}`}><span className="kicker mr-3">{h.category}</span>{h.label}</Link><span className="text-xs text-mute">{dt(h.created_at)}</span></li>; })}</ul>
    </Section></Guard>
  );
}

type Rv = { id: number; booking_id: number; target_type: string; rating: number; title: string | null; comment: string | null; created_at: string };
export function MyReviews() {
  const { data, loading, error, reload } = useAsync(() => api<Page<Rv>>("/reviews/mine"), []);
  return (
    <Guard><Section kicker="Account" title="My reviews">
      {loading && <Spinner />}<ErrorNote error={error} retry={reload} />
      {data?.items.length === 0 && <Empty title="No reviews yet" hint="After a completed journey you can review it from the booking page." />}
      <ul>{data?.items.map((r) => <li key={r.id} className="rule flex justify-between gap-6 py-5"><div><p className="kicker">{r.target_type.replace("_", " ")} · {"★".repeat(r.rating)}</p><p>{r.comment ?? "—"}</p><Link className="text-xs text-mute underline" href={`/bookings/${r.booking_id}`}>Booking</Link></div><button className="text-sm underline" onClick={async () => { await api(`/reviews/${r.id}`, { method: "DELETE" }); reload(); }}>Delete</button></li>)}</ul>
    </Section></Guard>
  );
}

export function AccountHome() {
  const { data: b } = useAsync(() => api<Page<unknown>>("/bookings", { query: { scope: "upcoming", page_size: 1 } }), []);
  const { data: o } = useAsync(() => api<Page<unknown>>("/orders", { query: { page_size: 1 } }), []);
  const { data: u } = useAsync(() => api<{ unread: number }>("/notifications/unread-count"), []);
  const tiles = [["Upcoming journeys", b?.total, "/bookings"], ["Orders", o?.total, "/account/orders"], ["Unread notifications", u?.unread, "/account/notifications"]] as const;
  const links = [["Payments", "/account/payments"], ["Refunds", "/account/refunds"], ["Wishlist", "/account/wishlist"], ["Recent searches", "/account/history"], ["My reviews", "/account/reviews"], ["Profile & travellers", "/account/profile"], ["Offers & coupons", "/offers"]];
  return (
    <Guard><Section kicker="Account" title="Your dashboard">
      <div className="grid gap-px bg-line md:grid-cols-3">{tiles.map(([l, v, h]) => <Link key={l} href={h} className="bg-paper p-8 hover:bg-paper2"><p className="display text-6xl">{v ?? "–"}</p><p className="kicker mt-3">{l}</p></Link>)}</div>
      <ul className="mt-12 grid gap-x-12 md:grid-cols-2">{links.map(([l, h]) => <li key={h} className="rule"><Link className="flex justify-between py-4 hover:text-gold" href={h}>{l}<span>→</span></Link></li>)}</ul>
    </Section></Guard>
  );
}
