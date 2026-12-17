"use client";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { AlertTriangle, Info, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { humanStatus } from "@/lib/format";

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-16 text-mute" role="status">
      <Loader2 className="h-4 w-4 animate-spin" /> <span className="text-sm tracking-wide">{label}…</span>
    </div>
  );
}

export function ErrorNote({ error, retry }: { error: ApiError | string | null; retry?: () => void }) {
  if (!error) return null;
  const msg = typeof error === "string" ? error : error.message;
  const fields = typeof error === "string" ? [] : error.fields;
  return (
    <div className="my-4 flex gap-3 border border-bad/40 bg-bad/5 p-4 text-sm" role="alert">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-bad" />
      <div>
        <p>{msg}</p>
        {fields.length > 0 && (
          <ul className="mt-1 list-disc pl-4 text-mute">
            {fields.map((f, i) => (
              <li key={i}>
                {f.field}: {f.message}
              </li>
            ))}
          </ul>
        )}
        {retry && (
          <button className="mt-2 underline" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="rule py-20 text-center">
      <p className="display text-2xl">{title}</p>
      {hint && <p className="mx-auto mt-2 max-w-md text-sm text-mute">{hint}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SimNote({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-xs text-mute">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
      <span>{children ?? "Availability and fares are simulated demonstration data."}</span>
    </p>
  );
}

const TONE: Record<string, string> = { CONFIRMED: "text-ok border-ok/50", SUCCESS: "text-ok border-ok/50", PAID: "text-ok border-ok/50", REFUNDED: "text-ok border-ok/50", FAILED: "text-bad border-bad/50", EXPIRED: "text-bad border-bad/50", CANCELLED: "text-bad border-bad/50" };
export function Status({ value }: { value: string }) {
  return <span className={`inline-block border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-widest ${TONE[value] ?? "text-gold border-gold/50"}`}>{humanStatus(value)}</span>;
}

export function Section({ kicker, title, children, aside }: { kicker?: string; title: string; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-14">
      <header className="mb-10 flex items-end justify-between gap-6">
        <div>
          {kicker && <p className="kicker mb-3">{kicker}</p>}
          <h1 className="display text-4xl md:text-5xl">{title}</h1>
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function Guard({ children, staff }: { children: ReactNode; staff?: boolean }) {
  const { user, ready, isStaff } = useAuth();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [ready, user, router, path]);
  if (!ready || !user) return <Spinner label="Checking your session" />;
  if (staff && !isStaff)
    return (
      <Empty title="Restricted area" hint="Your account does not have access to the staff area." action={<Link className="btn" href="/">Return home</Link>} />
    );
  return <>{children}</>;
}

export function Field({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-mute">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-mute">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-bad">{error}</span>}
    </label>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-6 text-sm">
      <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      <span className="text-mute">Page {page} of {pages}</span>
      <button className="btn btn-ghost btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}

export function Row({ label, value, strong }: { label: string; value: ReactNode; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-6 py-2 text-sm ${strong ? "rule display text-xl" : ""}`}>
      <span className={strong ? "" : "text-mute"}>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}

export function Hero({ pattern = "pattern-a", kicker, title, sub }: { pattern?: string; kicker: string; title: string; sub?: string }) {
  return (
    <div className={`${pattern} text-[#f3ecdd]`}>
      <div className="mx-auto max-w-6xl px-6 pb-16 pt-20 md:pb-24 md:pt-28">
        <p className="kicker mb-4 !text-[#d2a64c]">{kicker}</p>
        <h1 className="display max-w-3xl text-5xl leading-[1.05] md:text-7xl">{title}</h1>
        {sub && <p className="mt-5 max-w-xl text-[#f3ecddcc]">{sub}</p>}
      </div>
    </div>
  );
}
