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

type Seat = { id: number; coach: string; seat_number: number; berth_type: string; status: string };
type Av = { coaches: { coach: string; seats: Seat[] }[]; classes: { class_code: string; fare: number; available_seats: number }[]; disclaimer: string };
const BERTHS = ["NO_PREFERENCE", "LOWER", "MIDDLE", "UPPER", "SIDE_LOWER", "SIDE_UPPER", "WINDOW", "AISLE"];

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const train = Number(sp.get("train")), from = Number(sp.get("from")), to = Number(sp.get("to"));
  const date = sp.get("date") ?? "", klass = sp.get("class") ?? "", quota = sp.get("quota") ?? "GENERAL", pax = Number(sp.get("pax") ?? 1);
  const { data: av, error, loading } = useAsync(() => api<Av>(`/trains/${train}/availability`, { query: { date, from: sp.get("fromCode"), to: sp.get("toCode"), class_code: klass, quota } }), [train, date, klass]);
  const [mode, setMode] = useState<"auto" | "pick">("auto");
  const [picked, setPicked] = useState<number[]>([]);
  const [berth, setBerth] = useState("NO_PREFERENCE");
  const [coach, setCoach] = useState(0);
  const [res, setRes] = useState<Reservation | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  const reserve = async () => {
    setBusy(true);
    setErr(null);
    try {
      const body = { train_id: train, journey_date: date, from_station_id: from, to_station_id: to, class_code: klass, quota, berth_preference: berth === "NO_PREFERENCE" ? undefined : berth, ...(mode === "pick" ? { seat_ids: picked } : { passenger_count: pax }), idempotency_key: newKey(`tr-${train}-${date}`) };
      setRes(await api<Reservation>("/trains/reservations", { body }));
    } catch (e) {
      setErr(e as ApiError);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner label="Loading coaches" />;
  if (error || !av) return <ErrorNote error={error} />;
  const sel = res?.selection as { seats?: { id: number; label: string }[] } | undefined;
  const seats = sel?.seats ?? [];
  const cls = av.classes.find((c) => c.class_code === klass);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="kicker mb-3">{res ? "Step 2 of 2 · Travellers" : "Step 1 of 2 · Seats"}</p>
      <h1 className="display text-4xl md:text-5xl">{sp.get("name")}</h1>
      <p className="mt-2 text-mute">{sp.get("fromCode")} → {sp.get("toCode")} · {date} · {klass} · {quota.replace("_", " ")} · {cls ? `${inr(cls.fare)} per traveller` : ""}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <div>
          {!res ? (
            <>
              <div className="mb-6 flex gap-4 text-sm">
                {(["auto", "pick"] as const).map((m) => <button key={m} onClick={() => { setMode(m); setPicked([]); }} className={`border-b-2 pb-1 ${mode === m ? "border-gold text-gold" : "border-transparent text-mute"}`}>{m === "auto" ? "Allocate seats for me" : "Choose my seats"}</button>)}
              </div>
              <label className="mb-8 block max-w-xs"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Berth preference</span>
                <select className="field" value={berth} onChange={(e) => setBerth(e.target.value)}>{BERTHS.map((b) => <option key={b} value={b}>{b.replace("_", " ").toLowerCase()}</option>)}</select></label>
              {mode === "pick" && (
                <div>
                  <div className="mb-4 flex flex-wrap gap-2" role="tablist">{av.coaches.map((c, i) => <button key={c.coach} role="tab" aria-selected={coach === i} onClick={() => setCoach(i)} className={`btn btn-sm ${coach === i ? "" : "btn-ghost"}`}>{c.coach}</button>)}</div>
                  <div className="grid grid-cols-6 gap-2 sm:grid-cols-8" aria-label="Seat map">
                    {av.coaches[coach]?.seats.map((s) => {
                      const on = picked.includes(s.id), taken = s.status !== "AVAILABLE";
                      return (
                        <button key={s.id} disabled={taken || (!on && picked.length >= pax)} aria-pressed={on} title={`${s.coach}-${s.seat_number} ${s.berth_type}`}
                          onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])}
                          className={`border p-2 text-xs ${taken ? "border-line bg-paper2 text-mute line-through" : on ? "border-gold bg-gold text-paper" : "border-line hover:border-gold"}`}>
                          {s.seat_number}<span className="block text-[0.6rem] opacity-70">{s.berth_type}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-xs text-mute">Select {pax} seat{pax > 1 ? "s" : ""} ({picked.length} chosen). Berths: LB lower · MB middle · UB upper · SL/SU side · WS window · AS aisle.</p>
                </div>
              )}
              <ErrorNote error={err} />
              <button className="btn mt-8" disabled={busy || (mode === "pick" && picked.length !== pax)} onClick={reserve}>{busy ? "Holding…" : `Hold ${pax} seat${pax > 1 ? "s" : ""}`}</button>
            </>
          ) : (
            <>
              <HoldBar expiresAt={res.expires_at} onExpire={() => { setRes(null); setErr(new ApiError(410, { detail: "Your hold expired. Please select again." })); }} />
              <div className="mt-8">
                <ErrorNote error={err} />
                <PassengerForm kind="TRAIN" labels={seats.map((s) => `Seat ${s.label}`)} submitLabel="Continue to checkout" busy={busy}
                  onSubmit={async (v) => {
                    setBusy(true);
                    setErr(null);
                    try {
                      const b = await api<Booking>("/trains/bookings", { body: { reservation_id: res.id, contact: v.contact, passengers: toApiPassengers(v, (i) => ({ seat_id: seats[i]?.id })), idempotency_key: `trb-${res.id}` } });
                      router.push(`/checkout?bookings=${b.id}`);
                    } catch (e) {
                      setErr(e as ApiError);
                      setBusy(false);
                    }
                  }} />
              </div>
            </>
          )}
        </div>
        <aside className="h-fit bg-paper2 p-6">
          <h2 className="display mb-4 text-2xl">Fare summary</h2>
          {res ? (<>
            {seats.map((s) => <Row key={s.id} label={`Seat ${s.label}`} value="" />)}
            <Row label="Base" value={inr(res.quote.base_total)} /><Row label="Taxes" value={inr(res.quote.tax_total)} /><Row label="Convenience fee" value={inr(res.quote.fee_total)} /><Row strong label="Total" value={inr(res.quote.total)} />
          </>) : <p className="text-sm text-mute">{cls ? `${inr(cls.fare)} × ${pax} traveller(s) = ${inr(cls.fare * pax)} (indicative; final price confirmed when seats are held).` : ""}</p>}
          <div className="mt-6"><SimNote>{av.disclaimer}</SimNote></div>
        </aside>
      </div>
    </div>
  );
}
export const TrainBook = () => <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
