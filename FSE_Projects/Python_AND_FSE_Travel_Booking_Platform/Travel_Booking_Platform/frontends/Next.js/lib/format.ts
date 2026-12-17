export const inr = (v: number | null | undefined) => (v == null ? "—" : new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(v));
export const dt = (s?: string | null) => (s ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(s)) : "—");
export const dOnly = (s?: string | null) => (s ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(s)) : "—");
export const tm = (s?: string | null) => {
  if (!s) return "—";
  const m = s.match(/T(\d{2}:\d{2})/);
  return m ? m[1] : new Intl.DateTimeFormat("en-IN", { timeStyle: "short", hour12: false }).format(new Date(s));
};
export const dur = (min: number) => `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, "0")}m`;
export const isoDate = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const humanStatus = (s: string) => s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
export const ageFrom = (dob: string) => Math.max(0, Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000));
