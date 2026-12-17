"use client";
import { useState } from "react";
import { Heart } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";

export function WishlistButton({ hotelId, label, city }: { hotelId: number; label: string; city: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <button className="flex items-center gap-2 text-sm hover:text-gold" aria-pressed={on} onClick={async () => {
      if (!user) return router.push(`/login?next=/hotels/${hotelId}`);
      try { await api("/users/me/wishlist", { body: { item_type: "HOTEL", ref_key: String(hotelId), label, meta: { city } } }); setOn(true); setMsg("Saved"); } catch { setMsg("Could not save"); }
    }}><Heart className={`h-4 w-4 ${on ? "fill-gold text-gold" : ""}`} /> {msg || "Save to wishlist"}</button>
  );
}
