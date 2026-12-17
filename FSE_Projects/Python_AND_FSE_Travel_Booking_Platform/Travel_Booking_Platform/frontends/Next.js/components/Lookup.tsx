"use client";
import { useEffect, useId, useState } from "react";
import { api } from "@/lib/api";

/** Text input with server-backed suggestions (datalist). `value` is what the API receives (code or city). */
export function Lookup({ label, path, params, value, onChange, map, placeholder }: {
  label: string; path: string; params?: Record<string, string>; value: string; onChange: (v: string) => void;
  map: (item: never) => { value: string; label: string }; placeholder?: string;
}) {
  const id = useId();
  const [opts, setOpts] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    const t = setTimeout(() => {
      const q = new URLSearchParams({ ...(params ?? {}), q: value.length < 20 ? value : "" }).toString();
      api<never[]>(`${path}?${q}`, { auth: false }).then((r) => setOpts(r.map(map))).catch(() => {});
    }, 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, path]);
  return (
    <label className="block">
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">{label}</span>
      <input className="field" list={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" />
      <datalist id={id}>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</datalist>
    </label>
  );
}
