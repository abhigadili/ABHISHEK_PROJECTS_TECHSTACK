"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, qs } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dur, inr, isoDate, tm } from "@/lib/format";
import { Empty, ErrorNote, SimNote, Spinner } from "@/components/ui";
import { Lookup } from "@/components/Lookup";

type Point = { id: number; name: string; time: string | null };
type R = { schedule_id: number; bus_name: string; operator: { name: string; avg_rating: number }; layout_name: string; is_ac: boolean; amenities: string[]; from_city: string; to_city: string; departure_at: string; arrival_at: string; duration_minutes: number; fare_from: number; available_seats: number; total_seats: number; boarding_points: Point[]; dropping_points: Point[] };
type Resp = { count: number; results: R[]; disclaimer: string };
const city = (c: { city: string; points: number }) => ({ value: c.city, label: `${c.points} boarding points` });

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [from, setFrom] = useState(sp.get("from") ?? "");
  const [to, setTo] = useState(sp.get("to") ?? "");
  const [date, setDate] = useState(sp.get("date") ?? isoDate(5));
  const [pax, setPax] = useState(sp.get("passengers") ?? "1");
  const [busType, setBusType] = useState(sp.get("bus_type") ?? "");
  const [sort, setSort] = useState(sp.get("sort") ?? "departure");
  const [window_, setWindow] = useState(sp.get("window") ?? "");
  const [err, setErr] = useState("");
  const active = sp.get("from") && sp.get("to") && sp.get("date");
  const q = Object.fromEntries(sp.entries());
  const apiQuery = { from: q.from, to: q.to, date: q.date, passengers: q.passengers, bus_type: q.bus_type, sort: q.sort, ...(q.window === "night" ? { departure_after: "18:00" } : q.window === "morning" ? { departure_before: "12:00" } : {}) };
  const { data, loading, error, reload } = useAsync(() => api<Resp>("/buses/search", { query: apiQuery }), [sp.toString()], !!active);
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setErr("Choose both cities.");
    if (from.toLowerCase() === to.toLowerCase()) return setErr("From and To must differ.");
    setErr("");
    router.push(`/buses${qs({ from, to, date, passengers: pax, bus_type: busType, sort, window: window_ })}`);
  };
  const lab = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute";
  return (
    <>
      <div className="pattern-c text-[#f3ecdd]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="kicker mb-3 !text-[#d2a64c]">By road</p>
          <h1 className="display mb-10 text-5xl md:text-6xl">Overnight, unhurried.</h1>
          <form onSubmit={go} className="grid gap-6 bg-paper p-6 text-ink md:grid-cols-6" aria-label="Bus search">
            <div className="md:col-span-2"><Lookup label="From" path="/buses/cities" value={from} onChange={setFrom} map={city as never} placeholder="Delhi" /></div>
            <div className="md:col-span-2"><Lookup label="To" path="/buses/cities" value={to} onChange={setTo} map={city as never} placeholder="Jaipur" /></div>
            <label className="block"><span className={lab}>Date</span><input className="field" type="date" min={isoDate(0)} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className="block"><span className={lab}>Seats</span><select className="field" value={pax} onChange={(e) => setPax(e.target.value)}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="block md:col-span-2"><span className={lab}>Coach type</span><select className="field" value={busType} onChange={(e) => setBusType(e.target.value)}><option value="">Any</option><option value="SEATER">Seater</option><option value="SEMI_SLEEPER">Semi-sleeper</option><option value="SLEEPER">Sleeper</option><option value="AC_SLEEPER">AC sleeper</option></select></label>
            <label className="block md:col-span-2"><span className={lab}>Departure</span><select className="field" value={window_} onChange={(e) => setWindow(e.target.value)}><option value="">Any time</option><option value="morning">Before noon</option><option value="night">After 6 pm</option></select></label>
            <div className="flex items-end justify-end md:col-span-2"><button className="btn">Search buses</button></div>
            {err && <p className="text-sm text-bad md:col-span-6" role="alert">{err}</p>}
          </form>
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-6 py-12">
        {!active && <Empty title="Choose your route" hint="Pick two cities and a date to see simulated coach services." />}
        {active && loading && <Spinner label="Searching buses" />}
        <ErrorNote error={error} retry={reload} />
        {data && (
          <>
            <div className="mb-6 flex items-end justify-between"><p className="display text-3xl">{data.count} service{data.count === 1 ? "" : "s"}</p>
              <label className="text-sm">Sort <select className="ml-2 border-b border-line bg-transparent" value={sort} onChange={(e) => { setSort(e.target.value); router.push(`/buses${qs({ ...q, sort: e.target.value })}`); }}><option value="departure">Departure</option><option value="price">Price</option><option value="duration">Duration</option><option value="rating">Rating</option></select></label></div>
            {data.count === 0 && <Empty title="No buses on this route" hint="Try another date or coach type." />}
            <ul>{data.results.map((b) => (
              <li key={b.schedule_id} className="rule grid gap-6 py-8 md:grid-cols-[1.4fr_1fr_1fr]">
                <div><p className="kicker">{b.layout_name}{b.is_ac ? " · AC" : ""}</p><p className="display text-2xl">{b.operator.name}</p><p className="text-xs text-mute">{b.bus_name} · ★ {b.operator.avg_rating.toFixed(1)}</p><p className="mt-2 text-xs text-mute">{b.amenities.slice(0, 5).join(" · ")}</p></div>
                <div><p className="display text-2xl">{tm(b.departure_at)} <span className="text-mute">→</span> {tm(b.arrival_at)}</p><p className="text-xs text-mute">{dur(b.duration_minutes)} · {b.boarding_points[0]?.name}</p></div>
                <div className="md:text-right"><p className="text-xs text-mute">from</p><p className="display text-3xl">{inr(b.fare_from)}</p><p className={`mb-3 text-xs ${b.available_seats < 6 ? "text-bad" : "text-ok"}`}>{b.available_seats} of {b.total_seats} seats</p>
                  <Link className={`btn btn-sm ${b.available_seats === 0 ? "pointer-events-none opacity-40" : ""}`} href={`/buses/book${qs({ schedule: b.schedule_id, date: q.date, pax: q.passengers ?? 1, name: `${b.operator.name} · ${b.from_city} to ${b.to_city}` })}`}>Select seats</Link></div>
              </li>))}</ul>
            <div className="mt-8"><SimNote>{data.disclaimer}</SimNote></div>
          </>
        )}
      </section>
    </>
  );
}
export const BusSearch = () => <Suspense fallback={<Spinner />}><Inner /></Suspense>;
