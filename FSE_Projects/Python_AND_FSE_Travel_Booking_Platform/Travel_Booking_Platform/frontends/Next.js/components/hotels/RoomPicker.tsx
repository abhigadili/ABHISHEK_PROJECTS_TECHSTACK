"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError, qs, newKey } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { inr, isoDate } from "@/lib/format";
import { ErrorNote } from "@/components/ui";

export type Room = { id: number; name: string; description: string | null; bed_type: string; size_sqm: number | null; max_adults: number; max_children: number; breakfast_included: boolean; refundable: boolean; features: string[]; base_price: number; available_rooms: number | null; sold_out: boolean; avg_nightly_rate: number | null; total_price: number | null; price_lines: { label: string; total: number }[]; fits_party: boolean; cancellation_summary: string | null };
const lab = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute";

export function RoomPicker({ hotelId, rooms, initial }: { hotelId: number; rooms: Room[]; initial: Record<string, string | undefined> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [ci, setCi] = useState(initial.check_in ?? "");
  const [co, setCo] = useState(initial.check_out ?? "");
  const [n, setN] = useState(initial.rooms ?? "1");
  const [adults, setAdults] = useState(initial.adults ?? "2");
  const [children, setChildren] = useState(initial.children ?? "0");
  const [err, setErr] = useState<ApiError | string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const dated = !!(initial.check_in && initial.check_out);

  const update = () => {
    if (!ci || !co || co <= ci) return setErr("Choose check-out after check-in.");
    setErr(null);
    router.push(`/hotels/${hotelId}${qs({ check_in: ci, check_out: co, rooms: n, adults, children })}`);
  };
  const reserve = async (room: Room) => {
    if (!user) return router.push(`/login?next=${encodeURIComponent(`/hotels/${hotelId}${qs(initial)}`)}`);
    setBusy(room.id);
    setErr(null);
    try {
      const r = await api<{ id: number }>("/hotels/reservations", { body: { hotel_id: hotelId, room_id: room.id, check_in: initial.check_in, check_out: initial.check_out, rooms: Number(initial.rooms ?? 1), adults: Number(initial.adults ?? 2), children: Number(initial.children ?? 0), idempotency_key: newKey(`ht-${room.id}-${initial.check_in}`) } });
      router.push(`/hotels/book?reservation=${r.id}`);
    } catch (e) {
      setErr(e as ApiError);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 border border-line p-4">
        <label className="block"><span className={lab}>Check-in</span><input className="field" type="date" min={isoDate(0)} value={ci} onChange={(e) => setCi(e.target.value)} /></label>
        <label className="block"><span className={lab}>Check-out</span><input className="field" type="date" min={ci} value={co} onChange={(e) => setCo(e.target.value)} /></label>
        <label className="block"><span className={lab}>Rooms</span><select className="field" value={n} onChange={(e) => setN(e.target.value)}>{[1, 2, 3, 4].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="block"><span className={lab}>Adults</span><select className="field" value={adults} onChange={(e) => setAdults(e.target.value)}>{[1, 2, 3, 4, 5, 6, 8].map((x) => <option key={x}>{x}</option>)}</select></label>
        <label className="block"><span className={lab}>Children</span><select className="field" value={children} onChange={(e) => setChildren(e.target.value)}>{[0, 1, 2, 3, 4].map((x) => <option key={x}>{x}</option>)}</select></label>
        <div className="flex items-end"><button className="btn btn-sm w-full" onClick={update}>Check rates</button></div>
      </div>
      <ErrorNote error={err} />
      <ul className="mt-6">
        {rooms.map((r) => (
          <li key={r.id} className="rule py-5">
            <p className="display text-2xl">{r.name}</p>
            <p className="text-xs text-mute">{r.bed_type} bed{r.size_sqm ? ` · ${r.size_sqm} m²` : ""} · up to {r.max_adults} adults, {r.max_children} children{r.breakfast_included ? " · breakfast included" : ""}</p>
            <p className="mt-1 text-xs">{r.refundable ? <span className="text-ok">Refundable rate</span> : <span className="text-bad">Non-refundable rate</span>}{r.cancellation_summary ? ` · ${r.cancellation_summary}` : ""}</p>
            {r.features.length > 0 && <p className="mt-1 text-xs text-mute">{r.features.join(" · ")}</p>}
            <div className="mt-3 flex items-end justify-between gap-4">
              {dated ? (r.sold_out ? <p className="text-bad">Sold out for these dates</p> : !r.fits_party ? <p className="text-sm text-bad">Does not fit your party</p> : (
                <div><p className="display text-2xl">{inr(r.total_price)}</p><p className="text-xs text-mute">{inr(r.avg_nightly_rate)} avg / night · taxes & fees included{r.available_rooms != null && r.available_rooms < 4 ? ` · ${r.available_rooms} left` : ""}</p>
                  <button className="mt-1 text-xs underline" onClick={() => setOpen(open === r.id ? null : r.id)}>{open === r.id ? "Hide" : "Show"} price breakdown</button></div>
              )) : <p className="text-sm text-mute">From {inr(r.base_price)} / night — choose dates for exact pricing</p>}
              <button className="btn btn-sm" disabled={!dated || r.sold_out || !r.fits_party || busy === r.id} onClick={() => reserve(r)}>{busy === r.id ? "Holding…" : "Reserve"}</button>
            </div>
            {open === r.id && <ul className="mt-3 text-xs text-mute">{r.price_lines.map((l, i) => <li key={i} className="flex justify-between py-0.5"><span>{l.label}</span><span>{inr(l.total)}</span></li>)}</ul>}
          </li>))}
      </ul>
    </div>
  );
}
