"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiError, download, newKey } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dt, inr } from "@/lib/format";
import type { Booking, CancelQuote, Refund } from "@/lib/types";
import { ErrorNote, Guard, Row, SimNote, Spinner, Status } from "@/components/ui";

type Hist = { from_status: string | null; to_status: string; reason: string | null; created_at: string };

function Cancel({ b, onDone }: { b: Booking; onDone: () => void }) {
  const hotel = b.category === "HOTEL";
  const active = b.passengers.filter((p) => p.status === "ACTIVE");
  const [ids, setIds] = useState<number[]>(active.map((p) => p.id));
  const [rooms, setRooms] = useState(Math.max(1, new Set(active.map((p) => p.room_index)).size));
  const maxRooms = rooms;
  const [roomsSel, setRoomsSel] = useState(maxRooms);
  const [reason, setReason] = useState("");
  const [quote, setQuote] = useState<CancelQuote | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  void setRooms;
  const params = hotel ? { booking_id: b.id, rooms_to_cancel: roomsSel } : { booking_id: b.id, passenger_ids: ids };
  const getQuote = async () => { setBusy(true); setErr(null); try { setQuote(await api<CancelQuote>("/cancellations/quote", { query: params })); } catch (e) { setErr(e as ApiError); } finally { setBusy(false); } };
  const confirm = async () => { setBusy(true); setErr(null); try { await api("/cancellations", { body: { booking_id: b.id, ...(hotel ? { rooms_to_cancel: roomsSel } : { passenger_ids: ids }), reason: reason || undefined, idempotency_key: newKey(`cx-${b.id}`) } }); onDone(); } catch (e) { setErr(e as ApiError); setBusy(false); } };
  return (
    <div className="border border-line p-6">
      <h3 className="display mb-4 text-2xl">Cancel</h3>
      {hotel ? (
        <label className="block max-w-xs text-sm">Rooms to cancel <select className="field" value={roomsSel} onChange={(e) => { setRoomsSel(Number(e.target.value)); setQuote(null); }}>{Array.from({ length: maxRooms }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}</select></label>
      ) : (
        <fieldset><legend className="mb-2 text-xs uppercase tracking-widest text-mute">Select travellers to cancel</legend>
          {active.map((p) => <label key={p.id} className="flex items-center gap-3 py-1 text-sm"><input type="checkbox" checked={ids.includes(p.id)} onChange={(e) => { setIds(e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id)); setQuote(null); }} /> {p.full_name} {p.seat_label ? `· ${p.seat_label}` : ""} <span className="text-mute">({inr(p.paid_amount)})</span></label>)}</fieldset>
      )}
      <label className="mt-4 block"><span className="text-xs uppercase tracking-widest text-mute">Reason (optional)</span><input className="field" maxLength={255} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
      <ErrorNote error={err} />
      {!quote ? <button className="btn btn-ghost mt-5" disabled={busy || (!hotel && ids.length === 0)} onClick={getQuote}>{busy ? "Calculating…" : "See refund amount"}</button> : (
        <div className="mt-6">
          {!quote.eligible ? <p className="text-bad">{quote.reason_not_eligible}</p> : (<>
            <p className="text-xs text-mute">{quote.policy_name} · {quote.hours_before_travel.toFixed(0)} hours before travel</p>
            {quote.units.map((u, i) => <Row key={i} label={`${u.label} — ${u.rule}`} value={<>charge {inr(u.charge)} · refund {inr(u.refund)}</>} />)}
            <Row label="Paid" value={inr(quote.gross_amount)} /><Row label="Cancellation charges" value={`− ${inr(quote.charge_amount)}`} /><Row strong label="Refund" value={inr(quote.refund_amount)} />
            {quote.note && <p className="mt-2 text-xs text-mute">{quote.note} The convenience fee is non-refundable.</p>}
            <div className="mt-5 flex gap-4"><button className="btn" disabled={busy} onClick={confirm}>{busy ? "Cancelling…" : "Confirm cancellation"}</button><button className="btn btn-ghost" onClick={() => setQuote(null)}>Back</button></div></>)}
        </div>)}
    </div>
  );
}

function Review({ b, onDone }: { b: Booking; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [err, setErr] = useState<ApiError | null>(null);
  return (
    <div className="border border-line p-6"><h3 className="display mb-3 text-2xl">Review your {b.category.toLowerCase()}</h3>
      <div className="flex gap-2" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={rating === n} className={`h-9 w-9 border ${rating >= n ? "border-gold bg-gold text-paper" : "border-line"}`} onClick={() => setRating(n)}>{n}</button>)}</div>
      <textarea className="field mt-4" rows={3} maxLength={2000} placeholder="Tell other travellers about it" value={comment} onChange={(e) => setComment(e.target.value)} />
      <ErrorNote error={err} /><button className="btn btn-sm mt-4" onClick={async () => { try { await api("/reviews", { body: { booking_id: b.id, rating, comment: comment || undefined } }); onDone(); } catch (e) { setErr(e as ApiError); } }}>Submit review</button></div>
  );
}

function Inner() {
  const { id } = useParams<{ id: string }>();
  const paid = useSearchParams().get("paid");
  const { data: b, loading, error, reload } = useAsync(() => api<Booking>(`/bookings/${id}`), [id]);
  const { data: hist } = useAsync(() => api<Hist[]>(`/bookings/${id}/history`), [id, b?.status]);
  const { data: refunds } = useAsync(() => api<{ items: Refund[] }>("/refunds", { query: { page_size: 50 } }), [id, b?.status]);
  const [showCancel, setShowCancel] = useState(false);
  const [dlErr, setDlErr] = useState<ApiError | null>(null);
  if (loading) return <Spinner />;
  if (error || !b) return <div className="mx-auto max-w-4xl px-6 py-14"><ErrorNote error={error} retry={reload} /></div>;
  const mine = refunds?.items.filter((r) => r.booking_id === b.id) ?? [];
  const d = b.details as Record<string, unknown>;
  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      {paid && b.status === "CONFIRMED" && <div className="mb-8 border border-ok/50 bg-ok/5 p-4 text-sm text-ok" role="status">Payment received — your booking is confirmed. {b.simulated_payment && "(Simulated payment: no real money moved.)"}</div>}
      <div className="flex flex-wrap items-start justify-between gap-6">
        <div><p className="kicker mb-2">{b.category} · {b.booking_ref}</p><h1 className="display text-4xl md:text-5xl">{b.summary}</h1></div><Status value={b.status} />
      </div>
      <div className="mt-8 flex flex-wrap gap-4">
        {b.status === "INITIATED" || b.status === "PENDING_PAYMENT" ? <Link className="btn" href={`/checkout?bookings=${b.id}`}>Complete payment</Link> : null}
        {b.ticket_available && <button className="btn" onClick={() => download(`/bookings/${b.id}/ticket`, `ticket-${b.booking_ref}.pdf`).catch((e) => setDlErr(e))}>Download ticket (PDF)</button>}
        {b.order_id && ["CONFIRMED", "PARTIALLY_CANCELLED", "CANCELLED", "REFUND_PENDING", "REFUNDED", "PARTIALLY_REFUNDED"].includes(b.status) && <button className="btn btn-ghost" onClick={() => download(`/orders/${b.order_id}/invoice`, `invoice-${b.order_number}.pdf`).catch((e) => setDlErr(e))}>Invoice</button>}
        {b.can_cancel && <button className="btn btn-ghost" onClick={() => setShowCancel(!showCancel)}>Cancel…</button>}
      </div>
      <ErrorNote error={dlErr} />
      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="display mb-3 text-2xl">Travel</h2>
          <Row label="Departs / check-in" value={dt(b.travel_start)} /><Row label="Arrives / check-out" value={dt(b.travel_end)} />
          {Object.entries(d).filter(([, v]) => typeof v === "string" || typeof v === "number").slice(0, 10).map(([k, v]) => <Row key={k} label={k.replace(/_/g, " ")} value={String(v)} />)}
          <h2 className="display mb-3 mt-10 text-2xl">{b.category === "HOTEL" ? "Guests" : "Travellers"}</h2>
          <ul>{b.passengers.map((p) => <li key={p.id} className="rule flex justify-between py-3 text-sm"><span>{p.full_name} <span className="text-mute">· {p.passenger_type.toLowerCase()}, {p.age}</span>{p.seat_label ? ` · ${p.seat_label}` : ""}{p.room_index ? ` · Room ${p.room_index}` : ""}{p.ticket_number ? <span className="block text-xs text-mute">Ticket {p.ticket_number}</span> : null}</span><span><Status value={p.status} /></span></li>)}</ul>
        </div>
        <div>
          <h2 className="display mb-3 text-2xl">Payment</h2>
          <Row label="Base fare" value={inr(b.base_amount)} /><Row label="Taxes" value={inr(b.tax_amount)} /><Row label="Convenience fee" value={inr(b.fee_amount)} /><Row strong label="Total" value={inr(b.total_amount)} />
          {b.refunded_amount > 0 && <Row label="Refunded" value={inr(b.refunded_amount)} />}
          {b.order_number && <p className="mt-2 text-xs text-mute">Order {b.order_number}</p>}
          {mine.length > 0 && <><h2 className="display mb-3 mt-10 text-2xl">Refunds</h2>{mine.map((r) => <div key={r.id} className="rule flex justify-between py-3 text-sm"><span>{r.refund_ref}<span className="block text-xs text-mute">{r.is_simulated ? "Simulated refund · " : ""}{dt(r.created_at)}{r.failure_reason ? ` · ${r.failure_reason}` : ""}</span></span><span className="text-right">{inr(r.amount)}<br /><Status value={r.status} /></span></div>)}
            <p className="mt-2 text-xs text-mute">A refund is shown as completed only after the payment provider confirms it.</p></>}
          <div className="mt-6"><SimNote>{b.inventory_source === "SIMULATED_LOCAL_INVENTORY" ? "This booking uses simulated inventory." : undefined}</SimNote></div>
        </div>
      </div>
      {showCancel && b.can_cancel && <div className="mt-12"><Cancel b={b} onDone={() => { setShowCancel(false); reload(); }} /></div>}
      {b.can_review && <div className="mt-12"><Review b={b} onDone={reload} /></div>}
      {hist && hist.length > 0 && (<div className="mt-12"><h2 className="display mb-3 text-2xl">Timeline</h2><ol className="border-l border-line pl-6">{hist.map((h, i) => <li key={i} className="relative pb-5 text-sm"><span className="absolute -left-[1.85rem] top-1.5 h-2 w-2 rounded-full bg-gold" /><Status value={h.to_status} /> <span className="ml-3 text-mute">{dt(h.created_at)}{h.reason ? ` · ${h.reason}` : ""}</span></li>)}</ol></div>)}
    </div>
  );
}
export const BookingDetail = () => <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
