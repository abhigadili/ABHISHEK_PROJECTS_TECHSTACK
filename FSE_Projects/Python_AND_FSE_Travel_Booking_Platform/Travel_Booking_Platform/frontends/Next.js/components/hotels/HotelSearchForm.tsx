"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { qs } from "@/lib/api";
import { isoDate } from "@/lib/format";
import { Lookup } from "@/components/Lookup";

const lab = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute";
export function HotelSearchForm({ initial }: { initial: Record<string, string | undefined> }) {
  const router = useRouter();
  const [city, setCity] = useState(initial.city ?? "");
  const [ci, setCi] = useState(initial.check_in ?? isoDate(14));
  const [co, setCo] = useState(initial.check_out ?? isoDate(16));
  const [rooms, setRooms] = useState(initial.rooms ?? "1");
  const [adults, setAdults] = useState(initial.adults ?? "2");
  const [children, setChildren] = useState(initial.children ?? "0");
  const [err, setErr] = useState("");
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) return setErr("Choose a destination.");
    if (co <= ci) return setErr("Check-out must be after check-in.");
    if (+adults < +rooms) return setErr("At least one adult is needed per room.");
    setErr("");
    router.push(`/hotels${qs({ city, check_in: ci, check_out: co, rooms, adults, children, stars: initial.stars, sort: initial.sort, free_cancellation: initial.free_cancellation })}`);
  };
  return (
    <form onSubmit={go} className="grid gap-6 bg-paper p-6 text-ink md:grid-cols-6" aria-label="Hotel search">
      <div className="md:col-span-2"><Lookup label="Destination" path="/hotels/destinations" value={city} onChange={setCity} map={((d: { city: string; hotel_count: number }) => ({ value: d.city, label: `${d.hotel_count} hotels`})) as never} placeholder="Goa" /></div>
      <label className="block"><span className={lab}>Check-in</span><input className="field" type="date" min={isoDate(0)} value={ci} onChange={(e) => setCi(e.target.value)} /></label>
      <label className="block"><span className={lab}>Check-out</span><input className="field" type="date" min={ci} value={co} onChange={(e) => setCo(e.target.value)} /></label>
      {[["Rooms", rooms, setRooms, 1, 5], ["Adults", adults, setAdults, 1, 12], ["Children", children, setChildren, 0, 6]].map(([l, v, s, a, b]) => (
        <label key={l as string} className="block"><span className={lab}>{l as string}</span><select className="field" value={v as string} onChange={(e) => (s as (x: string) => void)(e.target.value)}>{Array.from({ length: (b as number) - (a as number) + 1 }, (_, i) => i + (a as number)).map((n) => <option key={n}>{n}</option>)}</select></label>
      ))}
      <div className="flex items-end justify-end md:col-span-6"><button className="btn">Find stays</button></div>
      {err && <p className="text-sm text-bad md:col-span-6" role="alert">{err}</p>}
    </form>
  );
}
