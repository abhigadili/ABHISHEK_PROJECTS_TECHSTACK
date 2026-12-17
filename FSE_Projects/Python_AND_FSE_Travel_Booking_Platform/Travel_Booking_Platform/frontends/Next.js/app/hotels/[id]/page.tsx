import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { apiServer } from "@/lib/api";
import { SimNote } from "@/components/ui";
import { RoomPicker, type Room } from "@/components/hotels/RoomPicker";
import { WishlistButton } from "@/components/hotels/WishlistButton";

type Detail = { id: number; name: string; city: string; area: string | null; address: string; star_rating: number; property_type: string; description: string; checkin_time: string; checkout_time: string; policies: string | null; nearby_attractions: string[];
  images: { url: string; caption: string | null }[]; amenities: { code: string; name: string }[]; rooms: Room[]; reviews: { avg_rating: number; rating_count: number; distribution: Record<string, number> }; cancellation_policy: string | null; cancellation_rules: string[]; disclaimer: string };
type SP = Record<string, string | undefined>;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const d = await apiServer<Detail>(`/hotels/${(await params).id}`);
  return { title: d ? `${d.name}, ${d.city}` : "Hotel", description: d?.description.slice(0, 150) };
}

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const { id } = await params;
  const sp = await searchParams;
  const d = await apiServer<Detail>(`/hotels/${id}`, { check_in: sp.check_in, check_out: sp.check_out, rooms: sp.rooms, adults: sp.adults, children: sp.children });
  if (!d) notFound();
  const [hero, ...rest] = d.images;
  return (
    <article>
      <div className="relative">
        {hero ? <img src={hero.url} alt={hero.caption ?? d.name} className="h-[60vh] w-full object-cover" /> : <div className="pattern-a h-[60vh]" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-6xl px-6 pb-10 text-[#f3ecdd]">
          <p className="kicker !text-[#d2a64c]">{d.property_type.toLowerCase()} · {d.area ?? d.city}</p>
          <h1 className="display text-5xl md:text-7xl">{d.name}</h1>
          <p className="mt-2 flex items-center gap-1">{Array.from({ length: d.star_rating }).map((_, k) => <Star key={k} className="h-4 w-4 fill-[#d2a64c] text-[#d2a64c]" />)}<span className="ml-3 text-sm">{d.reviews.avg_rating.toFixed(1)} · {d.reviews.rating_count} reviews</span></p>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-16 px-6 py-14 md:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="mb-8 flex items-center justify-between"><p className="text-sm text-mute">{d.address}</p><WishlistButton hotelId={d.id} label={d.name} city={d.city} /></div>
          <p className="display text-2xl leading-relaxed">{d.description}</p>
          {rest.length > 0 && <div className="mt-10 grid grid-cols-2 gap-3">{rest.map((im) => <img key={im.url} src={im.url} alt={im.caption ?? d.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />)}</div>}
          <h2 className="display mb-4 mt-14 text-3xl">Amenities</h2>
          <ul className="grid grid-cols-2 gap-x-8 text-sm md:grid-cols-3">{d.amenities.map((a) => <li key={a.code} className="rule py-2">{a.name}</li>)}</ul>
          <h2 className="display mb-4 mt-14 text-3xl">Good to know</h2>
          <p className="text-sm text-mute">Check-in from {d.checkin_time} · Check-out by {d.checkout_time}</p>
          {d.policies && <p className="mt-2 text-sm text-mute">{d.policies}</p>}
          {d.nearby_attractions.length > 0 && <p className="mt-2 text-sm text-mute">Nearby: {d.nearby_attractions.join(", ")}</p>}
          {d.cancellation_rules.length > 0 && <ul className="mt-4 list-disc pl-5 text-sm text-mute">{d.cancellation_rules.map((r) => <li key={r}>{r}</li>)}</ul>}
        </div>
        <aside><p className="kicker mb-2">Reserve</p><RoomPicker hotelId={d.id} rooms={d.rooms} initial={sp} /><div className="mt-6"><SimNote>{d.disclaimer}</SimNote></div></aside>
      </div>
    </article>
  );
}
