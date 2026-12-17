"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiError, newKey } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { inr } from "@/lib/format";
import type { Booking, Reservation } from "@/lib/types";
import { ErrorNote, Guard, Row, SimNote, Spinner } from "@/components/ui";
import { PassengerForm, toApiPassengers } from "@/components/PassengerForm";
import { HoldBar } from "@/components/HoldBar";

type Seat = { id: number; seat_number: string; letter: string; seat_type: string; extra_legroom: boolean; addon_price: number; status: string };
type SeatMap = { letters: string[]; aisle_after: string[]; rows: { row_no: number; seats: Seat[] }[] };
type Leg = { key: "o" | "r"; flight: number; date: string; cabin: string; fare: string; label: string };

function SeatPicker({ leg, need, picked, setPicked }: { leg: Leg; need: number; picked: number[]; setPicked: (v: number[]) => void }) {
  const { data, loading, error } = useAsync(() => api<SeatMap>(`/flights/${leg.flight}/seats`, { query: { date: leg.date, cabin: leg.cabin } }), [leg.flight, leg.date]);
  if (loading) return <Spinner label="Loading cabin" />;
  if (error || !data) return <ErrorNote error={error} />;
  return (
    <div>
      <div className="inline-block border border-line p-4">
        <div className="mb-2 flex gap-1 pl-8 text-[0.65rem] text-mute">{data.letters.map((l) => <span key={l} className={`w-9 text-center ${data.aisle_after.includes(l) ? "mr-5" : ""}`}>{l}</span>)}</div>
        {data.rows.map((r) => (
          <div key={r.row_no} className="mb-1 flex items-center gap-1"><span className="w-7 text-[0.65rem] text-mute">{r.row_no}</span>
            {r.seats.map((s) => {
              const on = picked.includes(s.id), taken = s.status !== "AVAILABLE";
              return <button key={s.id} disabled={taken || (!on && picked.length >= need)} aria-pressed={on} title={`${s.seat_number}${s.extra_legroom ? " · extra legroom" : ""}${s.addon_price ? ` · +${inr(s.addon_price)}` : ""}`} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])}
                className={`h-9 w-9 border text-[0.65rem] ${data.aisle_after.includes(s.letter) ? "mr-5" : ""} ${taken ? "border-line bg-paper2 line-through" : on ? "border-gold bg-gold text-paper" : s.addon_price ? "border-gold/60 hover:bg-goldsoft" : "border-line hover:border-gold"}`}>{s.letter}</button>;
            })}
          </div>))}
      </div>
      <p className="mt-2 text-xs text-mute">Gold outline = paid seat (extra legroom / preferred). Select {need} seat(s) or leave empty to be assigned automatically ({picked.length}/{need} chosen).</p>
    </div>
  );
}

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const adults = Number(sp.get("adults") ?? 1), children = Number(sp.get("children") ?? 0), infants = Number(sp.get("infants") ?? 0);
  const legs: Leg[] = [{ key: "o", flight: Number(sp.get("flight")), date: sp.get("date") ?? "", cabin: sp.get("cabin") ?? "ECONOMY", fare: sp.get("fare") ?? "SAVER", label: sp.get("label") ?? "Outbound" }];
  if (sp.get("rflight")) legs.push({ key: "r", flight: Number(sp.get("rflight")), date: sp.get("rdate") ?? "", cabin: sp.get("rcabin") ?? "ECONOMY", fare: sp.get("rfare") ?? "SAVER", label: sp.get("rlabel") ?? "Return" });
  const seatsNeeded = adults + children;
  const [picked, setPicked] = useState<Record<string, number[]>>({ o: [], r: [] });
  const [res, setRes] = useState<Record<string, Reservation> | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  const reserveAll = async () => {
    setBusy(true);
    setErr(null);
    const made: Record<string, Reservation> = {};
    try {
      for (const l of legs) {
        const seats = picked[l.key];
        made[l.key] = await api<Reservation>("/flights/reservations", { body: { flight_id: l.flight, flight_date: l.date, cabin_class: l.cabin, fare_type: l.fare, adults, children, infants, ...(seats.length ? { seat_ids: seats } : {}), trip_leg: l.key === "o" ? "ONWARD" : "RETURN", idempotency_key: newKey(`fl-${l.flight}-${l.date}`) } });
      }
      setRes(made);
    } catch (e) {
      for (const r of Object.values(made)) await api(`/reservations/${r.id}`, { method: "DELETE" }).catch(() => {});
      setErr(e as ApiError);
    } finally {
      setBusy(false);
    }
  };

  const labels = [...Array(adults)].map((_, i) => `Adult ${i + 1}`).concat([...Array(children)].map((_, i) => `Child ${i + 1}`), [...Array(infants)].map((_, i) => `Infant ${i + 1} (on lap)`));
  const ages = [...Array(adults)].map(() => 30).concat([...Array(children)].map(() => 8), [...Array(infants)].map(() => 1));
  const total = res ? Object.values(res).reduce((a, r) => a + r.quote.total, 0) : 0;
  const exp = res ? Object.values(res).map((r) => r.expires_at).sort()[0] : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="kicker mb-3">{res ? "Step 2 of 2 · Travellers" : "Step 1 of 2 · Seats"}</p>
      <h1 className="display text-4xl md:text-5xl">{legs.map((l) => l.label).join("  ·  ")}</h1>
      <p className="mt-2 text-mute">{adults} adult{adults > 1 ? "s" : ""}{children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}{infants ? `, ${infants} infant${infants > 1 ? "s" : ""}` : ""}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <div>
          {!res ? (
            <>
              {legs.map((l) => (<div key={l.key} className="mb-10"><h2 className="display mb-4 text-2xl">{l.label} · {l.date} · {l.cabin.replace("_", " ")} {l.fare}</h2><SeatPicker leg={l} need={seatsNeeded} picked={picked[l.key]} setPicked={(v) => setPicked({ ...picked, [l.key]: v })} /></div>))}
              <ErrorNote error={err} />
              <button className="btn" disabled={busy || legs.some((l) => picked[l.key].length !== 0 && picked[l.key].length !== seatsNeeded)} onClick={reserveAll}>{busy ? "Holding…" : "Hold fares & continue"}</button>
            </>
          ) : (
            <>
              <HoldBar expiresAt={exp!} onExpire={() => { setRes(null); setErr(new ApiError(410, { detail: "Your hold expired. Please select again." })); }} />
              <div className="mt-8"><ErrorNote error={err} />
                <PassengerForm kind="FLIGHT" labels={labels} defaultAges={ages} submitLabel="Continue to checkout" busy={busy}
                  onSubmit={async (v) => {
                    setBusy(true); setErr(null);
                    const ids: number[] = [];
                    try {
                      for (const l of legs) {
                        const r = res[l.key];
                        const seats = ((r.selection as { seats?: { id: number }[] }).seats ?? []);
                        const b = await api<Booking>("/flights/bookings", { body: { reservation_id: r.id, contact: v.contact, passengers: toApiPassengers(v, (i) => (seats[i] && i < seatsNeeded ? { seat_id: seats[i].id } : {})), idempotency_key: `flb-${r.id}` } });
                        ids.push(b.id);
                      }
                      router.push(`/checkout?bookings=${ids.join(",")}`);
                    } catch (e) { setErr(e as ApiError); setBusy(false); }
                  }} /></div>
            </>
          )}
        </div>
        <aside className="h-fit bg-paper2 p-6"><h2 className="display mb-4 text-2xl">Fare summary</h2>
          {res ? (<>{legs.map((l) => <Row key={l.key} label={l.label} value={inr(res[l.key].quote.total)} />)}<Row strong label="Total (before extras)" value={inr(total)} /><p className="mt-2 text-xs text-mute">Extra baggage and paid meals are priced by the airline rules and added when you continue.</p></>) : <p className="text-sm text-mute">Fares are confirmed when your selection is held. Seat add-on prices appear on the seat map.</p>}
          <div className="mt-6"><SimNote>Flights, seats and fares are simulated demonstration data.</SimNote></div></aside>
      </div>
    </div>
  );
}
export const FlightBook = () => <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
