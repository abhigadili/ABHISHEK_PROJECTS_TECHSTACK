"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { api, qs } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dur, inr, isoDate, tm } from "@/lib/format";
import { Empty, ErrorNote, SimNote, Spinner } from "@/components/ui";
import { Lookup } from "@/components/Lookup";

type Fare = { fare_id: number; fare_type: string; refundable: boolean; cabin_baggage_kg: number; checkin_baggage_kg: number; meal_included: boolean; adult_fare: number; party_total: number };
type Cabin = { cabin_class: string; available_seats: number; status: string; fares: Fare[] };
type F = { flight_id: number; flight_number: string; airline: { code: string; name: string; brand_color: string; logo_url: string | null }; origin: { iata: string; city: string }; destination: { iata: string; city: string }; via: { iata: string } | null; stops: number; departure_at: string; arrival_at: string; duration_minutes: number; aircraft: string; flight_date: string; cabins: Cabin[]; cheapest_fare: number | null };
type Resp = { trip_type: string; count: number; results: F[]; return_count: number; return_results: F[]; disclaimer: string };
type Pick = { flight: F; cabin: string; fare: Fare };
const airport = (a: { iata: string; city: string; name: string }) => ({ value: a.iata, label: `${a.city} · ${a.name}` });
const lab = "text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute";

function Leg({ title, flights, cabin, onPick, picked }: { title: string; flights: F[]; cabin: string; onPick: (p: Pick) => void; picked?: Pick | null }) {
  return (
    <div className="mb-14">
      <h2 className="display mb-2 text-3xl">{title}</h2>
      {flights.length === 0 && <Empty title="No flights" hint="Try other dates or cabin." />}
      <ul>{flights.map((f) => {
        const cabins = f.cabins.filter((c) => !cabin || c.cabin_class === cabin);
        return (
          <li key={f.flight_id} className={`rule py-7 ${picked?.flight.flight_id === f.flight_id ? "bg-goldsoft/30" : ""}`}>
            <div className="grid gap-4 md:grid-cols-[1.2fr_1.2fr_2fr]">
              <div><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: f.airline.brand_color }} /><span className="display text-xl">{f.airline.name}</span><p className="text-xs text-mute">{f.flight_number} · {f.aircraft}</p></div>
              <div><p className="display text-2xl">{tm(f.departure_at)} <span className="text-mute">→</span> {tm(f.arrival_at)}</p><p className="text-xs text-mute">{f.origin.iata} → {f.destination.iata} · {dur(f.duration_minutes)} · {f.stops === 0 ? "Non-stop" : `${f.stops} stop${f.via ? ` via ${f.via.iata}` : ""}`}</p></div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                {cabins.flatMap((c) => c.fares.map((fr) => (
                  <button key={`${c.cabin_class}${fr.fare_id}`} disabled={c.status === "SOLD_OUT"} onClick={() => onPick({ flight: f, cabin: c.cabin_class, fare: fr })}
                    className={`min-w-[9.5rem] border p-3 text-left hover:border-gold ${picked?.fare.fare_id === fr.fare_id ? "border-gold" : "border-line"} disabled:opacity-40`}>
                    <span className="text-[0.65rem] font-semibold uppercase tracking-widest">{c.cabin_class.replace("_", " ")} · {fr.fare_type}</span>
                    <span className="display block text-xl">{inr(fr.party_total)}</span>
                    <span className="block text-[0.7rem] text-mute">{fr.refundable ? "Refundable" : "Non-refundable"} · {fr.checkin_baggage_kg}kg{fr.meal_included ? " · meal" : ""}</span>
                  </button>)))}
              </div>
            </div>
          </li>
        );
      })}</ul>
    </div>
  );
}

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [trip, setTrip] = useState(sp.get("return_date") ? "RT" : "OW");
  const [from, setFrom] = useState(sp.get("from") ?? "");
  const [to, setTo] = useState(sp.get("to") ?? "");
  const [date, setDate] = useState(sp.get("date") ?? isoDate(10));
  const [ret, setRet] = useState(sp.get("return_date") ?? isoDate(14));
  const [cabin, setCabin] = useState(sp.get("cabin") ?? "");
  const [adults, setAdults] = useState(sp.get("adults") ?? "1");
  const [children, setChildren] = useState(sp.get("children") ?? "0");
  const [infants, setInfants] = useState(sp.get("infants") ?? "0");
  const [err, setErr] = useState("");
  const [out, setOut] = useState<Pick | null>(null);
  const [back, setBack] = useState<Pick | null>(null);
  const active = sp.get("from") && sp.get("to") && sp.get("date");
  const q = Object.fromEntries(sp.entries());
  const { data, loading, error, reload } = useAsync(() => api<Resp>("/flights/search", { query: q }), [sp.toString()], !!active);
  const rt = !!q.return_date;

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setErr("Choose both airports.");
    if (from.toUpperCase() === to.toUpperCase()) return setErr("Origin and destination must differ.");
    if (+infants > +adults) return setErr("Each infant needs an adult: infants cannot outnumber adults.");
    if (+adults + +children + +infants > 9) return setErr("A booking carries at most 9 travellers.");
    if (trip === "RT" && ret < date) return setErr("Return date must be on or after the departure date.");
    setErr("");
    setOut(null);
    setBack(null);
    router.push(`/flights${qs({ from: from.toUpperCase(), to: to.toUpperCase(), date, return_date: trip === "RT" ? ret : "", cabin, adults, children, infants })}`);
  };
  const proceed = () => {
    if (!out) return;
    router.push(`/flights/book${qs({ flight: out.flight.flight_id, date: out.flight.flight_date, cabin: out.cabin, fare: out.fare.fare_type, label: `${out.flight.origin.iata}-${out.flight.destination.iata} ${out.flight.flight_number}`, ...(back ? { rflight: back.flight.flight_id, rdate: back.flight.flight_date, rcabin: back.cabin, rfare: back.fare.fare_type, rlabel: `${back.flight.origin.iata}-${back.flight.destination.iata} ${back.flight.flight_number}` } : {}), adults: q.adults ?? 1, children: q.children ?? 0, infants: q.infants ?? 0 })}`);
  };
  const ready = out && (!rt || back);
  return (
    <>
      <div className="pattern-d text-[#f3ecdd]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="kicker mb-3 !text-[#d2a64c]">By air</p>
          <h1 className="display mb-10 text-5xl md:text-6xl">Altitude is a point of view.</h1>
          <form onSubmit={go} className="grid gap-6 bg-paper p-6 text-ink md:grid-cols-6" aria-label="Flight search">
            <div className="flex gap-6 md:col-span-6">{[["OW", "One way"], ["RT", "Round trip"]].map(([v, l]) => <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="trip" checked={trip === v} onChange={() => setTrip(v)} /> {l}</label>)}</div>
            <div className="md:col-span-2"><Lookup label="From" path="/flights/airports" value={from} onChange={setFrom} map={airport as never} placeholder="DEL" /></div>
            <div className="md:col-span-2"><Lookup label="To" path="/flights/airports" value={to} onChange={setTo} map={airport as never} placeholder="BOM" /></div>
            <label className="block"><span className={lab}>Depart</span><input className="field" type="date" min={isoDate(0)} value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label className={`block ${trip === "OW" ? "opacity-40" : ""}`}><span className={lab}>Return</span><input className="field" type="date" min={date} value={ret} disabled={trip === "OW"} onChange={(e) => setRet(e.target.value)} /></label>
            <label className="block"><span className={lab}>Cabin</span><select className="field" value={cabin} onChange={(e) => setCabin(e.target.value)}><option value="">Any</option><option value="ECONOMY">Economy</option><option value="PREMIUM_ECONOMY">Premium economy</option><option value="BUSINESS">Business</option></select></label>
            {[["Adults", adults, setAdults, 1, 9], ["Children (2–11)", children, setChildren, 0, 8], ["Infants (<2)", infants, setInfants, 0, 4]].map(([l, v, s, min, max]) => (
              <label key={l as string} className="block"><span className={lab}>{l as string}</span><select className="field" value={v as string} onChange={(e) => (s as (x: string) => void)(e.target.value)}>{Array.from({ length: (max as number) - (min as number) + 1 }, (_, i) => i + (min as number)).map((n) => <option key={n}>{n}</option>)}</select></label>
            ))}
            <div className="flex items-end justify-end md:col-span-2"><button className="btn">Search flights</button></div>
            {err && <p className="text-sm text-bad md:col-span-6" role="alert">{err}</p>}
          </form>
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-6 py-12">
        {!active && <Empty title="Where next?" hint="Choose airports and dates to see simulated schedules and fares." />}
        {active && loading && <Spinner label="Searching flights" />}
        <ErrorNote error={error} retry={reload} />
        {data && (
          <>
            <Leg title={`Outbound · ${data.count} flight${data.count === 1 ? "" : "s"}`} flights={data.results} cabin={q.cabin ?? ""} onPick={setOut} picked={out} />
            {rt && <Leg title={`Return · ${data.return_count} flight${data.return_count === 1 ? "" : "s"}`} flights={data.return_results} cabin={q.cabin ?? ""} onPick={setBack} picked={back} />}
            <SimNote>{data.disclaimer}</SimNote>
            {out && (
              <div className="sticky bottom-0 mt-8 flex items-center justify-between gap-6 border border-line bg-paper p-4 shadow-xl">
                <p className="text-sm"><strong>{out.flight.flight_number}</strong> {out.cabin.replace("_", " ")} {out.fare.fare_type} · {inr(out.fare.party_total)}{rt && (back ? <> + <strong>{back.flight.flight_number}</strong> · {inr(back.fare.party_total)}</> : " — now choose a return flight")}</p>
                <button className="btn" disabled={!ready} onClick={proceed}>Continue</button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
export const FlightSearch = () => <Suspense fallback={<Spinner />}><Inner /></Suspense>;
