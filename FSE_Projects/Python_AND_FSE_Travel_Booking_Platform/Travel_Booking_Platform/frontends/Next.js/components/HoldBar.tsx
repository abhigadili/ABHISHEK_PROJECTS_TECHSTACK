"use client";
import { Clock } from "lucide-react";
import { useCountdown } from "@/lib/hooks";

export function HoldBar({ expiresAt, onExpire }: { expiresAt: string; onExpire?: () => void }) {
  const left = useCountdown(expiresAt);
  if (left === 0) onExpire?.();
  if (left === null) return null;
  const m = Math.floor(left / 60), s = left % 60;
  return (
    <div className={`flex items-center gap-3 border px-4 py-3 text-sm ${left < 120 ? "border-bad/50 text-bad" : "border-gold/50"}`} role="timer">
      <Clock className="h-4 w-4" />
      {left > 0 ? <span>Your selection is held for <strong>{m}:{String(s).padStart(2, "0")}</strong>. Complete payment before it is released.</span> : <span>Your hold has expired. Please select again.</span>}
    </div>
  );
}
