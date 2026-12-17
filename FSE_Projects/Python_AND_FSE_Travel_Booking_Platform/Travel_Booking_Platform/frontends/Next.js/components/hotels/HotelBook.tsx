"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { inr } from "@/lib/format";
import type { Booking, Reservation } from "@/lib/types";
import { ErrorNote, Guard, Row, SimNote, Spinner } from "@/components/ui";
import { PassengerForm, toApiPassengers } from "@/components/PassengerForm";
import { HoldBar } from "@/components/HoldBar";

function Inner() {
  const id = Number(useSearchParams().get("reservation"));
  const router = useRouter();
  const { data: res, loading, error } = useAsync(() => api<Reservation>(`/reservations/${id}`), [id]);
  const [special, setSpecial] = useState("");
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  if (loading) return <Spinner />;
  if (error || !res) return <ErrorNote error={error} />;
  const s = res.selection as { hotel_name: string; room_name: string; check_in: string; check_out: string; nights: number; rooms: number; adults: number; children: number; cancellation_policy: string; checkin_time: string; checkout_time: string; breakfast_included: boolean };
  const guests = s.adults + s.children;
  const labels = Array.from({ length: guests }, (_, i) => (i < s.adults ? `Adult ${i + 1}` : `Child ${i - s.adults + 1}`));
  const ages = labels.map((_, i) => (i < s.adults ? 30 : 8));
  const roomFor = (i: number) => (i < s.adults ? (i % s.rooms) + 1 : (i % s.rooms) + 1);
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="kicker mb-3">Guest details</p>
      <h1 className="display text-4xl md:text-5xl">{s.hotel_name}</h1>
      <p className="mt-2 text-mute">{s.room_name} · {s.check_in} → {s.check_out} · {s.nights} night{s.nights > 1 ? "s" : ""} · {s.rooms} room{s.rooms > 1 ? "s" : ""}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1.6fr_1fr]">
        <div>
          <HoldBar expiresAt={res.expires_at} />
          <div className="mt-8"><ErrorNote error={err} />
            <label className="mb-10 block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Special requests (optional)</span><textarea className="field" rows={2} maxLength={500} value={special} onChange={(e) => setSpecial(e.target.value)} /></label>
            <PassengerForm kind="HOTEL" labels={labels} defaultAges={ages} submitLabel="Continue to checkout" busy={busy}
              onSubmit={async (v) => { setBusy(true); setErr(null); try { const b = await api<Booking>("/hotels/bookings", { body: { reservation_id: res.id, contact: v.contact, guests: toApiPassengers(v, (i) => ({ room_index: roomFor(i) })), special_requests: special || undefined, idempotency_key: `htb-${res.id}` } }); router.push(`/checkout?bookings=${b.id}`); } catch (e) { setErr(e as ApiError); setBusy(false); } }} />
            {s.rooms > 1 && <p className="mt-3 text-xs text-mute">Guests are distributed across your {s.rooms} rooms in order (each room keeps at least one adult).</p>}
          </div>
        </div>
        <aside className="h-fit bg-paper2 p-6"><h2 className="display mb-4 text-2xl">Stay summary</h2>
          {res.quote.lines.map((l, i) => <Row key={i} label={l.label} value={inr(l.total)} />)}
          <Row strong label="Total (taxes & fees included)" value={inr(res.quote.total)} />
          <p className="mt-4 text-xs text-mute">Check-in {s.checkin_time} · Check-out {s.checkout_time}{s.breakfast_included ? " · Breakfast included" : ""}</p>
          <p className="mt-2 text-xs text-mute">{s.cancellation_policy}</p>
          <div className="mt-6"><SimNote>Rooms, rates and photos are simulated demonstration data.</SimNote></div></aside>
      </div>
    </div>
  );
}
export const HotelBook = () => <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
