"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight } from "lucide-react";
import { api, qs } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dur, inr, isoDate, tm } from "@/lib/format";
import { Empty, ErrorNote, SimNote, Spinner } from "@/components/ui";
import { Lookup } from "@/components/Lookup";

type Cls = { class_code: string; class_name: string; available_seats: number; status: string; fare: number };
type Result = { train_id: number; number: string; name: string; train_type: string; from_station: { id: number; code: string; name: string }; to_station: { id: number; code: string; name: string }; departure_at: string; arrival_at: string; duration_minutes: number; distance_km: number; running_days: string[]; pantry_available: boolean; avg_rating: number; classes: Cls[] };
type Resp = { count: number; results: Result[]; disclaimer: string };

const stationMap = (s: { code: string; name: string; city: string }) => ({ value: s.code, label: `${s.name} (${s.city})` });

function Inner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [from, setFrom] = useState(sp.get("from") ?? "");
  const [to, setTo] = useState(sp.get("to") ?? "");
  const [date, setDate] = useState(sp.get("date") ?? isoDate(7));
  const [pax, setPax] = useState(sp.get("passengers") ?? "1");
  const [klass, setKlass] = useState(sp.get("class") ?? "");
  const [quota, setQuota] = useState(sp.get("quota") ?? "GENERAL");
  const [sort, setSort] = useState(sp.get("sort") ?? "departure");
  const [formErr, setFormErr] = useState("");
  const active = sp.get("from") && sp.get("to") && sp.get("date");
  const query = Object.fromEntries(sp.entries());
  const { data, error, loading, reload } = useAsync(() => api<Resp>("/trains/search", { query, auth: true }), [sp.toString()], !!active);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setFormErr("Choose both stations.");
    if (from.toUpperCase() === to.toUpperCase()) return setFormErr("From and To stations must differ.");
    setFormErr("");
    router.push(`/trains${qs({ from: from.toUpperCase(), to: to.toUpperCase(), date, passengers: pax, class: klass, quota, sort })}`);
  };

  return (
    <>
      <div className="pattern-b text-[#f3ecdd]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="kicker mb-3 !text-[#d2a64c]">By rail</p>
          <h1 className="display mb-10 text-5xl md:text-6xl">The long way round,<br />done beautifully.</h1>
          <form onSubmit={submit} className="grid gap-6 bg-paper p-6 text-ink md:grid-cols-6" aria-label="Train search">
            <div className="md:col-span-2"><Lookup label="From" path="/trains/stations" value={from} onChange={setFrom} map={stationMap as never} placeholder="NDLS" /></div>
            <div className="md:col-span-2"><Lookup label="To" path="/trains/stations" value={to} onChange={setTo} map={stationMap as never} placeholder="BCT" /></div>
            <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Date</span><input className="field" type="date" min={isoDate(0)} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
            <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Travellers</span><select className="field" value={pax} onChange={(e) => setPax(e.target.value)}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Class</span><select className="field" value={klass} onChange={(e) => setKlass(e.target.value)}><option value="">Any</option>{["SL", "3A", "2A", "1A", "CC", "2S"].map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="block"><span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">Quota</span><select className="field" value={quota} onChange={(e) => setQuota(e.target.value)}><option value="GENERAL">General</option><option value="TATKAL">Tatkal</option><option value="LADIES">Ladies</option><option value="SENIOR_CITIZEN">Senior citizen</option></select></label>
            <div className="flex items-end md:col-span-4 md:justify-end"><button className="btn">Search trains</button></div>
            {formErr && <p className="text-sm text-bad md:col-span-6" role="alert">{formErr}</p>}
          </form>
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-6 py-12">
        {!active && <Empty title="Where to?" hint="Enter stations and a date to see simulated timetables and fares." />}
        {active && loading && <Spinner label="Searching trains" />}
        <ErrorNote error={error} retry={reload} />
        {data && (
          <>
            <div className="mb-6 flex items-end justify-between">
              <p className="display text-3xl">{data.count} train{data.count === 1 ? "" : "s"}</p>
              <label className="text-sm">Sort <select className="ml-2 border-b border-line bg-transparent" value={sort} onChange={(e) => { setSort(e.target.value); router.push(`/trains${qs({ ...query, sort: e.target.value })}`); }}><option value="departure">Departure</option><option value="arrival">Arrival</option><option value="duration">Duration</option><option value="price">Price</option></select></label>
            </div>
            {data.count === 0 && <Empty title="No trains found" hint="Try another date, class or quota." />}
            <ul>
              {data.results.map((t) => (
                <li key={t.train_id} className="rule grid gap-6 py-8 md:grid-cols-[1.4fr_1fr_1.6fr]">
                  <div>
                    <p className="kicker">{t.train_type} · {t.number}</p>
                    <Link href={`/trains/${t.train_id}`} className="display text-2xl hover:text-gold">{t.name}</Link>
                    <p className="mt-1 text-xs text-mute">Runs {t.running_days.join(" ")} {t.pantry_available ? "· Pantry" : ""} · ★ {t.avg_rating.toFixed(1)}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div><p className="display text-2xl">{tm(t.departure_at)}</p><p className="text-xs text-mute">{t.from_station.code}</p></div>
                    <div className="text-center text-xs text-mute"><ArrowRight className="mx-auto h-4 w-4 text-gold" />{dur(t.duration_minutes)}<br />{t.distance_km} km</div>
                    <div><p className="display text-2xl">{tm(t.arrival_at)}</p><p className="text-xs text-mute">{t.to_station.code}</p></div>
                  </div>
                  <div className="flex flex-wrap gap-3 md:justify-end">
                    {t.classes.map((c) => (
                      <Link key={c.class_code} aria-disabled={c.status === "SOLD_OUT"} href={c.status === "SOLD_OUT" ? "#" : `/trains/book${qs({ train: t.train_id, name: `${t.number} ${t.name}`, from: t.from_station.id, to: t.to_station.id, fromCode: t.from_station.code, toCode: t.to_station.code, date: query.date, class: c.class_code, quota: query.quota ?? "GENERAL", pax: query.passengers ?? 1 })}`}
                        className={`min-w-[7.5rem] border border-line p-3 text-left transition hover:border-gold ${c.status === "SOLD_OUT" ? "pointer-events-none opacity-50" : ""}`}>
                        <span className="text-xs font-semibold tracking-widest">{c.class_code}</span>
                        <span className="display block text-xl">{inr(c.fare)}</span>
                        <span className={`text-xs ${c.status === "FEW_SEATS" ? "text-bad" : c.status === "SOLD_OUT" ? "text-bad" : "text-ok"}`}>{c.status === "SOLD_OUT" ? "Sold out" : `${c.available_seats} seats`}</span>
                      </Link>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8"><SimNote>{data.disclaimer}</SimNote></div>
          </>
        )}
      </section>
    </>
  );
}
export const TrainSearch = () => <Suspense fallback={<Spinner />}><Inner /></Suspense>;
