"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { dt, inr } from "@/lib/format";
import type { BookingItem, Page } from "@/lib/types";
import { Empty, ErrorNote, Guard, Pager, Section, Spinner, Status } from "@/components/ui";

const SCOPES = [["", "All"], ["upcoming", "Upcoming"], ["history", "Completed"], ["cancelled", "Cancelled & refunds"]];
function Inner() {
  const [scope, setScope] = useState("");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useAsync(() => api<Page<BookingItem>>("/bookings", { query: { scope, category: cat, q, page, page_size: 10 } }), [scope, cat, q, page]);
  return (
    <Section kicker="Your itineraries" title="My journeys">
      <div className="mb-8 flex flex-wrap items-end gap-8 text-sm">
        <div className="flex gap-5">{SCOPES.map(([v, l]) => <button key={v} className={`border-b-2 pb-1 ${scope === v ? "border-gold text-gold" : "border-transparent text-mute"}`} onClick={() => { setScope(v); setPage(1); }}>{l}</button>)}</div>
        <label>Type <select className="ml-2 border-b border-line bg-transparent" value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }}><option value="">All</option><option value="TRAIN">Train</option><option value="BUS">Bus</option><option value="FLIGHT">Flight</option><option value="HOTEL">Hotel</option></select></label>
        <input className="field max-w-52" placeholder="Search reference…" aria-label="Search bookings" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      {loading && <Spinner />}
      <ErrorNote error={error} retry={reload} />
      {data && data.items.length === 0 && <Empty title="Nothing here yet" hint="Your bookings will appear here once you have planned a journey." action={<Link className="btn" href="/">Start exploring</Link>} />}
      <ul>{data?.items.map((b) => (
        <li key={b.id} className="rule"><Link href={`/bookings/${b.id}`} className="grid gap-3 py-6 hover:bg-paper2 md:grid-cols-[0.7fr_2fr_1fr_0.8fr] md:items-center">
          <span className="kicker">{b.category}</span><span><span className="display text-xl">{b.summary}</span><span className="block text-xs text-mute">{b.booking_ref} · {b.passenger_count} traveller(s) · {dt(b.travel_start)}</span></span><Status value={b.status} /><span className="md:text-right">{inr(b.total_amount)}</span></Link></li>))}</ul>
      {data && <Pager page={data.page} pages={data.pages} onChange={setPage} />}
    </Section>
  );
}
export const Bookings = () => <Guard><Inner /></Guard>;
