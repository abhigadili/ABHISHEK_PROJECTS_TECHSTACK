import type { Metadata } from "next";
import Link from "next/link";
import { apiServer } from "@/lib/api";
import { Empty } from "@/components/ui";
import type { Offer } from "@/lib/types";

export const metadata: Metadata = { title: "Offers", description: "Current promotions and coupon codes." };
const HREF: Record<string, string> = { TRAIN: "/trains", BUS: "/buses", FLIGHT: "/flights", HOTEL: "/hotels" };
const PAT = ["pattern-a", "pattern-b", "pattern-c", "pattern-d"];

export default async function Page() {
  const offers = await apiServer<Offer[]>("/offers");
  return (
    <section className="mx-auto max-w-6xl px-6 py-14">
      <p className="kicker mb-3">Privileges</p><h1 className="display mb-10 text-5xl">Offers & coupons</h1>
      {!offers?.length && <Empty title="No offers right now" hint="Check back soon." />}
      <ul className="grid gap-px bg-line md:grid-cols-2">{offers?.map((o, i) => (
        <li key={o.id} className={`${PAT[i % 4]} p-10 text-[#f3ecdd]`}><p className="kicker !text-[#d2a64c]">{o.category ?? "All journeys"}</p><h2 className="display mt-2 text-4xl">{o.title}</h2><p className="mt-2 opacity-80">{o.subtitle}</p>
          {o.coupon_code && <p className="mt-6 inline-block border border-dashed border-[#d2a64c] px-4 py-2 font-mono tracking-widest">{o.coupon_code}</p>}
          <p className="mt-6"><Link className="text-sm underline" href={o.category ? HREF[o.category] : "/"}>Book now →</Link></p></li>))}</ul>
      <p className="mt-6 text-xs text-mute">Apply a code at checkout. Terms such as minimum amount and usage limits are enforced by the server.</p>
    </section>
  );
}
