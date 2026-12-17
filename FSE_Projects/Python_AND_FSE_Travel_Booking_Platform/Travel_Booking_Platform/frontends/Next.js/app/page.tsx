import Link from "next/link";
import { ArrowUpRight, Building2, Bus, Plane, TrainFront } from "lucide-react";
import { apiServer, qs } from "@/lib/api";
import { inr, isoDate } from "@/lib/format";
import type { Offer } from "@/lib/types";

const CATS = [
  { href: "/trains", title: "Trains", note: "Classes, quotas and berth maps", icon: TrainFront, pat: "pattern-b" },
  { href: "/buses", title: "Buses", note: "Sleeper layouts & ladies seats", icon: Bus, pat: "pattern-c" },
  { href: "/flights", title: "Flights", note: "One-way, round trip, cabins", icon: Plane, pat: "pattern-d" },
  { href: "/hotels", title: "Stays", note: "Rooms with nightly pricing", icon: Building2, pat: "pattern-a" },
];
const PAT = ["pattern-a", "pattern-b", "pattern-c", "pattern-d"];

export default async function Home() {
  const [dests, offers] = await Promise.all([apiServer<{ city: string; hotel_count: number; from_price: number | null }[]>("/hotels/destinations"), apiServer<Offer[]>("/offers")]);
  return (
    <>
      <section className="pattern-a text-[#f3ecdd]">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-24 pt-24 md:grid-cols-[1.4fr_1fr] md:pt-36">
          <div>
            <p className="kicker mb-6 !text-[#d2a64c]">Meridian · Travel, curated</p>
            <h1 className="display text-6xl leading-[0.98] md:text-8xl">Every journey,<br /><em className="text-[#d2a64c]">composed.</em></h1>
            <p className="mt-8 max-w-md text-lg text-[#f3ecddcc]">Rail, road, air and stay — planned in one quiet, considered place.</p>
            <div className="mt-10 flex gap-4"><Link href="/flights" className="btn !bg-[#d2a64c] !border-[#d2a64c] !text-[#15130f]">Plan a flight</Link><Link href="/hotels" className="btn btn-ghost !border-[#f3ecdd66] !text-[#f3ecdd]">Find a stay</Link></div>
          </div>
          <div className="hidden self-end md:block"><p className="display border-l border-[#d2a64c] pl-6 text-2xl italic text-[#f3ecddcc]">&ldquo;Not all those who wander are lost — but the well-booked rarely are.&rdquo;</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="kicker mb-3">Begin</p><h2 className="display mb-10 text-4xl md:text-5xl">Choose how you travel</h2>
        <ul className="grid gap-px bg-line md:grid-cols-4">{CATS.map((c) => (
          <li key={c.href} className="bg-paper"><Link href={c.href} className={`group flex h-72 flex-col justify-between p-7 text-[#f3ecdd] ${c.pat}`}><c.icon className="h-7 w-7 text-[#d2a64c]" /><span><span className="display flex items-center justify-between text-4xl">{c.title}<ArrowUpRight className="h-5 w-5 opacity-0 transition group-hover:opacity-100" /></span><span className="mt-2 block text-sm opacity-75">{c.note}</span></span></Link></li>))}</ul>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-10 flex items-end justify-between"><div><p className="kicker mb-3">Inspiration</p><h2 className="display text-4xl md:text-5xl">Destinations of the season</h2></div><Link href="/hotels" className="text-sm underline">All stays</Link></div>
        <div className="grid gap-6 md:grid-cols-12">{(dests ?? []).slice(0, 5).map((d, i) => (
          <Link key={d.city} href={`/hotels${qs({ city: d.city, check_in: isoDate(14), check_out: isoDate(16) })}`} className={`${PAT[i % 4]} group flex flex-col justify-end p-8 text-[#f3ecdd] ${i === 0 ? "min-h-[26rem] md:col-span-7 md:row-span-2" : i === 1 ? "min-h-[12rem] md:col-span-5" : i === 2 ? "min-h-[12rem] md:col-span-5" : "min-h-[12rem] md:col-span-6"}`}>
            <span className="display text-4xl md:text-5xl group-hover:text-[#d2a64c]">{d.city}</span><span className="mt-1 text-xs uppercase tracking-widest opacity-80">{d.hotel_count} stays · from {inr(d.from_price)}</span></Link>))}
        </div>
        {!dests && <p className="text-sm text-mute">Destinations are unavailable while the service is unreachable.</p>}
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="kicker mb-3">Privileges</p><h2 className="display mb-10 text-4xl md:text-5xl">Current offers</h2>
        <ul className="grid gap-px bg-line md:grid-cols-3">{(offers ?? []).slice(0, 3).map((o) => (
          <li key={o.id} className="bg-paper p-8"><p className="kicker">{o.category ?? "All journeys"}</p><p className="display mt-2 text-3xl">{o.title}</p><p className="mt-2 text-sm text-mute">{o.subtitle}</p>{o.coupon_code && <p className="mt-5 inline-block border border-dashed border-gold px-3 py-1 font-mono text-sm tracking-widest text-gold">{o.coupon_code}</p>}</li>))}</ul>
        <p className="mt-6 text-sm"><Link href="/offers" className="underline">See all offers</Link></p>
      </section>

      <section className="border-y border-line"><div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-3">{[["Honest by design", "Inventory and payments in this edition are simulated and labelled as such at every step."], ["Held while you decide", "Seats and rooms are held for a few minutes while you complete your booking."], ["Cancel with clarity", "See exactly what you will be refunded before you confirm a cancellation."]].map(([t, b]) => <div key={t}><h3 className="display text-2xl">{t}</h3><p className="mt-2 text-sm text-mute">{b}</p></div>)}</div></section>
    </>
  );
}
