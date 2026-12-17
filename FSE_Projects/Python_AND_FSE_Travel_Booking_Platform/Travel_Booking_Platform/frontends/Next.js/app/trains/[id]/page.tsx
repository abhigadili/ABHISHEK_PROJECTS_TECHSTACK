import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apiServer } from "@/lib/api";
import { SimNote } from "@/components/ui";
import { inr } from "@/lib/format";

type Detail = { id: number; number: string; name: string; train_type: string; source: { name: string }; destination: { name: string }; departure_time: string; running_days: string[]; pantry_available: boolean; avg_rating: number; rating_count: number;
  classes: { class_code: string; class_name: string; base_fare: number; coaches: number; seats_per_coach: number }[]; stops: { sequence: number; station: { name: string; code: string }; arrival_time: string | null; departure_time: string | null; day: number; halt_minutes: number; distance_km: number }[] };

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const d = await apiServer<Detail>(`/trains/${(await params).id}`);
  return { title: d ? `${d.number} ${d.name}` : "Train" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const d = await apiServer<Detail>(`/trains/${(await params).id}`);
  if (!d) notFound();
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="kicker mb-3">{d.train_type} · {d.number}</p>
      <h1 className="display text-5xl">{d.name}</h1>
      <p className="mt-3 text-mute">{d.source.name} → {d.destination.name} · departs {d.departure_time} · runs {d.running_days.join(", ")} · ★ {d.avg_rating.toFixed(1)} ({d.rating_count})</p>
      <h2 className="display mb-4 mt-12 text-3xl">Classes</h2>
      <ul>{d.classes.map((c) => <li key={c.class_code} className="rule flex justify-between py-3"><span>{c.class_code} · {c.class_name}</span><span className="text-mute">{c.coaches} coaches × {c.seats_per_coach} · base {inr(c.base_fare)}</span></li>)}</ul>
      <h2 className="display mb-4 mt-12 text-3xl">Timetable</h2>
      <table className="w-full text-left text-sm"><thead className="text-xs uppercase tracking-widest text-mute"><tr><th className="py-2">#</th><th>Station</th><th>Arr</th><th>Dep</th><th>Day</th><th>Km</th></tr></thead>
        <tbody>{d.stops.map((s) => <tr key={s.sequence} className="rule"><td className="py-3">{s.sequence}</td><td>{s.station.name} ({s.station.code})</td><td>{s.arrival_time ?? "—"}</td><td>{s.departure_time ?? "—"}</td><td>{s.day}</td><td>{s.distance_km}</td></tr>)}</tbody></table>
      <div className="mt-10 flex items-center gap-6"><Link className="btn" href="/trains">Search this train</Link><SimNote>Schedule and fares are simulated.</SimNote></div>
    </div>
  );
}
