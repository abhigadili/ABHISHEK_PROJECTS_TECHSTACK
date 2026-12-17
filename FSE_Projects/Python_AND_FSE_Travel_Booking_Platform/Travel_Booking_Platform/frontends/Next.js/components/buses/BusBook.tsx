"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiError, newKey } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { inr, tm } from "@/lib/format";
import type { Booking, Reservation } from "@/lib/types";
import { ErrorNote, Guard, Row, SimNote, Spinner } from "@/components/ui";
import { PassengerForm, toApiPassengers } from "@/components/PassengerForm";
import { HoldBar } from "@/components/HoldBar";

type Pt = { id: number; name: string; landmark: string | null; time: string | null };
type Seat = { id: number; label: string; deck: string; row: number; col: number; seat_type: string; ladies_only: boolean; status: string; fare: number };
type Map = { columns: number; aisle_after: number; decks: string[]; seats: Seat[]; boarding_points: Pt[]; dropping_points: Pt[]; disclaimer: string };

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const schedule = Number(sp.get("schedule")), date = sp.get("date") ?? "", pax = Number(sp.get("pax") ?? 1);
  const { data: m, loading, error } = useAsync(() => api<Map>(`/buses/schedules/${schedule}/seats`, { query: { date } }), [schedule, date]);
  const [picked, setPicked] = useState<number[]>([]);
  const [board, setBoard] = useState<number | "">("");
  const [drop, setDrop] = useState<number | "">("");
  const [res, setRes] = useState<Reservation | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <Spinner label="Loading seat layout" />;
  if (error || !m) return <ErrorNote error={error} />;
  const chosen = m.seats.filter((s) => picked.includes(s.id));
  const total = chosen.reduce((a, s) => a + s.fare, 0);

  const reserve = async () => {
    setBusy(true);
    setErr(null);
    try {
      setRes(await api<Reservation>("/buses/reservations", { body: { schedule_id: schedule, journey_date: date, boarding_point_id: board, dropping_point_id: drop, seat_ids: picked, idempotency_key: newKey(`bus-${schedule}-${date}`) } }));
    } catch (e) {
      setErr(e as ApiError);
    } finally {
      setBusy(false);
    }
  };
  const resSeats = ((res?.selection as { seats?: { id: number; label: string }[] } | undefined)?.seats ?? []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="kicker mb-3">{res ? "Step 2 of 2 · Travellers" : "Step 1 of 2 · Seats & points"}</p>
      <h1 className="display text-4xl md:text-5xl">{sp.get("name")}</h1>
      <p className="mt-2 text-mute">{date}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.5fr_1fr]">
        <div>
          {!res ? (
            <>
              <div className="flex flex-wrap gap-10">
                {m.decks.map((deck) => {
                  const seats = m.seats.filter((s) => s.deck === deck);
                  const rows = [...new Set(seats.map((s) => s.row))].sort((a, b) => a - b);
                  return (
                    <div key={deck}>
                      {m.decks.length > 1 && <p className="kicker mb-3">{deck} deck</p>}
                      <div className="inline-block border border-line p-4" aria-label={`${deck} deck`}>
                        {rows.map((r) => (
                          <div key={r} className="mb-2 flex gap-2">
                            {Array.from({ length: m.columns }, (_, c) => c + 1).map((c) => {
                              const s = seats.find((x) => x.row === r && x.col === c);
                              const gap = c === m.aisle_after ? "mr-6" : "";
                              if (!s) return <span key={c} className={`h-11 w-11 ${gap}`} />;
                              const on = picked.includes(s.id), taken = s.status !== "AVAILABLE";
                              return (
                                <button key={c} disabled={taken || (!on && picked.length >= pax)} aria-pressed={on} title={`${s.label} · ${inr(s.fare)}${s.ladies_only ? " · ladies only" : ""}`} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])}
                                  className={`h-11 w-11 border text-xs ${gap} ${s.seat_type !== "SEATER" ? "h-11 w-16" : ""} ${taken ? "border-line bg-paper2 text-mute line-through" : on ? "border-gold bg-gold text-paper" : s.ladies_only ? "border-[#b4546e] text-[#b4546e] hover:bg-[#b4546e22]" : "border-line hover:border-gold"}`}>{s.label}</button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 flex flex-wrap gap-5 text-xs text-mute"><span>▢ Available</span><span className="text-[#b4546e]">▢ Ladies only</span><span className="text-gold">■ Selected</span><span className="line-through">▢ Booked</span></p>
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Boarding point</span><select className="field" value={board} onChange={(e) => setBoard(Number(e.target.value))}><option value="">Select</option>{m.boarding_points.map((p) => <option key={p.id} value={p.id}>{p.time ? `${tm(p.time)} · ` : ""}{p.name}</option>)}</select></label>
                <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Dropping point</span><select className="field" value={drop} onChange={(e) => setDrop(Number(e.target.value))}><option value="">Select</option>{m.dropping_points.map((p) => <option key={p.id} value={p.id}>{p.time ? `${tm(p.time)} · ` : ""}{p.name}</option>)}</select></label>
              </div>
              <ErrorNote error={err} />
              <button className="btn mt-8" disabled={busy || picked.length !== pax || !board || !drop} onClick={reserve}>{busy ? "Holding…" : `Hold ${pax} seat${pax > 1 ? "s" : ""}`}</button>
              {picked.length !== pax && <p className="mt-2 text-xs text-mute">Select {pax} seat{pax > 1 ? "s" : ""}, then choose both points.</p>}
            </>
          ) : (
            <>
              <HoldBar expiresAt={res.expires_at} onExpire={() => { setRes(null); setPicked([]); setErr(new ApiError(410, { detail: "Your hold expired. Please select again." })); }} />
              <div className="mt-8"><ErrorNote error={err} />
                <PassengerForm kind="BUS" labels={resSeats.map((s) => `Seat ${s.label}`)} submitLabel="Continue to checkout" busy={busy}
                  onSubmit={async (v) => { setBusy(true); setErr(null); try { const b = await api<Booking>("/buses/bookings", { body: { reservation_id: res.id, contact: v.contact, passengers: toApiPassengers(v, (i) => ({ seat_id: resSeats[i]?.id })), idempotency_key: `busb-${res.id}` } }); router.push(`/checkout?bookings=${b.id}`); } catch (e) { setErr(e as ApiError); setBusy(false); } }} /></div>
            </>
          )}
        </div>
        <aside className="h-fit bg-paper2 p-6"><h2 className="display mb-4 text-2xl">Fare summary</h2>
          {res ? (<><Row label="Base" value={inr(res.quote.base_total)} /><Row label="Taxes" value={inr(res.quote.tax_total)} /><Row label="Convenience fee" value={inr(res.quote.fee_total)} /><Row strong label="Total" value={inr(res.quote.total)} /></>)
            : chosen.length ? (<>{chosen.map((s) => <Row key={s.id} label={`Seat ${s.label}`} value={inr(s.fare)} />)}<Row strong label="Total (taxes & fees included)" value={inr(total)} /></>) : <p className="text-sm text-mute">Select seats to see the fare.</p>}
          <div className="mt-6"><SimNote>{m.disclaimer}</SimNote></div></aside>
      </div>
    </div>
  );
}
export const BusBook = () => <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
