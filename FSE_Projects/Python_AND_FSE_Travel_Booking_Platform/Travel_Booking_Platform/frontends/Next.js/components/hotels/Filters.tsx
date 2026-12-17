"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { qs } from "@/lib/api";

export function Filters() {
  const sp = useSearchParams();
  const router = useRouter();
  const cur = Object.fromEntries(sp.entries());
  const set = (k: string, v: string) => router.push(`/hotels${qs({ ...cur, [k]: v, page: "" })}`);
  return (
    <div className="flex flex-wrap items-end gap-8 text-sm">
      <label>Sort <select className="ml-2 border-b border-line bg-transparent" value={cur.sort ?? "recommended"} onChange={(e) => set("sort", e.target.value)}><option value="recommended">Recommended</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="rating">Guest rating</option><option value="stars">Star rating</option><option value="distance">Distance</option></select></label>
      <label>Stars <select className="ml-2 border-b border-line bg-transparent" value={cur.stars ?? ""} onChange={(e) => set("stars", e.target.value)}><option value="">Any</option><option value="5">5 only</option><option value="4">4 only</option><option value="3">3 only</option></select></label>
      <label>Type <select className="ml-2 border-b border-line bg-transparent" value={cur.property_type ?? ""} onChange={(e) => set("property_type", e.target.value)}><option value="">Any</option><option value="HOTEL">Hotel</option><option value="RESORT">Resort</option><option value="APARTMENT">Apartment</option><option value="HOMESTAY">Homestay</option><option value="VILLA">Villa</option></select></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={cur.free_cancellation === "true"} onChange={(e) => set("free_cancellation", e.target.checked ? "true" : "")} /> Free cancellation</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={cur.available_only === "true"} onChange={(e) => set("available_only", e.target.checked ? "true" : "")} /> Available only</label>
    </div>
  );
}
