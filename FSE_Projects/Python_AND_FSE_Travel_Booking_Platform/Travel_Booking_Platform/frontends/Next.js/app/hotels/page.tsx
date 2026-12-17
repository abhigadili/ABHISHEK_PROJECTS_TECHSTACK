import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { apiServer, qs } from "@/lib/api";
import { inr } from "@/lib/format";
import { Empty, SimNote } from "@/components/ui";
import { HotelSearchForm } from "@/components/hotels/HotelSearchForm";
import { Filters } from "@/components/hotels/Filters";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Hotels", description: "Discover simulated hotels, resorts and villas with per-night pricing." };

type H = { id: number; name: string; city: string; area: string | null; star_rating: number; property_type: string; avg_rating: number; rating_count: number; primary_image: string | null; amenities: string[]; free_cancellation: boolean; from_price: number | null; total_price: number | null; rooms_left: number | null; sold_out: boolean };
type Resp = { check_in: string | null; check_out: string | null; nights: number | null; total: number; page: number; pages: number; results: H[]; disclaimer: string };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const data = sp.city ? await apiServer<Resp>("/hotels/search", { ...sp, stars: sp.stars ? [sp.stars] : undefined, page_size: 12 }) : null;
  const dests = await apiServer<{ city: string; hotel_count: number; from_price: number | null }[]>("/hotels/destinations");
  const detailQ = qs({ check_in: sp.check_in, check_out: sp.check_out, rooms: sp.rooms, adults: sp.adults, children: sp.children });
  return (
    <>
      <div className="pattern-a text-[#f3ecdd]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="kicker mb-3 !text-[#d2a64c]">Stay</p>
          <h1 className="display mb-10 text-5xl md:text-6xl">Rooms worth<br />the journey.</h1>
          <HotelSearchForm initial={sp} />
        </div>
      </div>
      <section className="mx-auto max-w-6xl px-6 py-12">
        {!sp.city && (
          <>
            <p className="kicker mb-4">Destinations</p>
            <ul className="grid gap-px bg-line md:grid-cols-3">{(dests ?? []).map((d, i) => (
              <li key={d.city} className="bg-paper"><Link href={`/hotels${qs({ city: d.city })}`} className={`group block p-8 ${["pattern-a", "pattern-b", "pattern-c", "pattern-d"][i % 4]} text-[#f3ecdd]`}><span className="display text-3xl group-hover:text-[#d2a64c]">{d.city}</span><span className="mt-6 block text-xs uppercase tracking-widest opacity-80">{d.hotel_count} stays · from {inr(d.from_price)}</span></Link></li>))}</ul>
            {!dests && <Empty title="Destinations unavailable" hint="The server could not be reached. Please try again shortly." />}
          </>
        )}
        {sp.city && !data && <Empty title="No result" hint="We could not load stays for that search. Check the destination and dates." />}
        {data && (
          <>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-6"><p className="display text-3xl">{data.total} stay{data.total === 1 ? "" : "s"} in {sp.city}</p><Suspense><Filters /></Suspense></div>
            {data.results.length === 0 && <Empty title="No stays match" hint="Relax a filter or change your dates." />}
            <ul className="space-y-0">{data.results.map((h, i) => (
              <li key={h.id} className="rule grid gap-6 py-8 md:grid-cols-[1.1fr_1.4fr_0.7fr]">
                <Link href={`/hotels/${h.id}${detailQ}`} className={`block overflow-hidden ${i % 2 ? "md:order-3" : ""}`}>{h.primary_image ? <img src={h.primary_image} alt={h.name} className="aspect-[4/3] w-full object-cover" loading="lazy" /> : <div className="pattern-c aspect-[4/3]" />}</Link>
                <div className={i % 2 ? "md:order-1" : ""}>
                  <p className="kicker">{h.property_type.toLowerCase()} · {h.area ?? h.city}</p>
                  <Link href={`/hotels/${h.id}${detailQ}`} className="display text-3xl hover:text-gold">{h.name}</Link>
                  <p className="mt-2 flex items-center gap-1 text-sm">{Array.from({ length: h.star_rating }).map((_, k) => <Star key={k} className="h-3.5 w-3.5 fill-gold text-gold" />)}<span className="ml-2 text-mute">{h.avg_rating.toFixed(1)} · {h.rating_count} reviews</span></p>
                  <p className="mt-3 text-sm text-mute">{h.amenities.slice(0, 6).join(" · ")}</p>
                  {h.free_cancellation && <p className="mt-2 text-xs text-ok">Free cancellation available</p>}
                </div>
                <div className={`md:text-right ${i % 2 ? "md:order-2" : ""}`}>
                  {h.sold_out ? <p className="display text-2xl text-bad">Sold out</p> : (<><p className="text-xs text-mute">from / night</p><p className="display text-3xl">{inr(h.from_price)}</p>{h.total_price && <p className="text-xs text-mute">{inr(h.total_price)} total incl. taxes</p>}{h.rooms_left != null && h.rooms_left < 4 && <p className="text-xs text-bad">Only {h.rooms_left} left</p>}</>)}
                  <Link className="btn btn-sm mt-4" href={`/hotels/${h.id}${detailQ}`}>View</Link>
                </div>
              </li>))}</ul>
            <div className="mt-6 flex justify-center gap-6 text-sm">{data.page > 1 && <Link className="btn btn-ghost btn-sm" href={`/hotels${qs({ ...sp, page: data.page - 1 })}`}>Previous</Link>}{data.page < data.pages && <Link className="btn btn-ghost btn-sm" href={`/hotels${qs({ ...sp, page: data.page + 1 })}`}>Next</Link>}</div>
            <div className="mt-8"><SimNote>{data.disclaimer}</SimNote></div>
          </>
        )}
      </section>
    </>
  );
}
