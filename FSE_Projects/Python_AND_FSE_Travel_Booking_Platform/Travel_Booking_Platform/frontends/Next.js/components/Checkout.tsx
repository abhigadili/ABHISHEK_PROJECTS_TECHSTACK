"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { api, ApiError, newKey } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { inr } from "@/lib/format";
import type { Booking, Order } from "@/lib/types";
import { ErrorNote, Guard, Row, Spinner, Status } from "@/components/ui";
import { HoldBar } from "@/components/HoldBar";

type CouponPreview = { code: string; valid: boolean; message: string; discount_total: number; payable: number };
type Initiate = { payment: { id: number; amount: number }; simulated: boolean; notice: string | null; client_params: Record<string, unknown> };
type Result = { payment: { status: string }; order_status: string; booking_statuses: Record<string, string>; message: string };

function Inner() {
  const ids = (useSearchParams().get("bookings") ?? "").split(",").map(Number).filter(Boolean);
  const router = useRouter();
  const key = ids.join(",");
  const { data: bookings, error, loading } = useAsync(() => Promise.all(ids.map((i) => api<Booking>(`/bookings/${i}`))), [key], ids.length > 0);
  const [code, setCode] = useState("");
  const [preview, setPreview] = useState<CouponPreview | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [err, setErr] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Result | null>(null);

  if (!ids.length) return <ErrorNote error="No bookings to pay for." />;
  if (loading) return <Spinner label="Preparing checkout" />;
  if (error || !bookings) return <ErrorNote error={error} />;

  const subtotal = bookings.reduce((s, b) => s + b.total_amount, 0);
  const expires = bookings.map((b) => b.expires_at).filter(Boolean).sort()[0] ?? null;
  const unpaid = bookings.every((b) => ["INITIATED", "PENDING_PAYMENT", "PAYMENT_PROCESSING"].includes(b.status));

  const apply = async () => {
    setErr(null);
    try {
      setPreview(await api<CouponPreview>("/coupons/validate", { body: { code, booking_ids: ids } }));
    } catch (e) {
      setErr(e as ApiError);
    }
  };

  const pay = async (outcome: "success" | "failure") => {
    setBusy(true);
    setErr(null);
    try {
      let o = order;
      if (!o) {
        o = await api<Order>("/orders", { body: { booking_ids: ids, coupon_code: preview?.valid ? preview.code : undefined, idempotency_key: newKey(`ord-${key}`) } });
        setOrder(o);
      }
      const init = await api<Initiate>("/payments/initiate", { body: { order_id: o.id } });
      const gw = await api<{ outcome: string; provider_payment_id?: string; signature?: string; message?: string }>(`/payments/${init.payment.id}/mock-gateway`, { body: { outcome } });
      if (gw.outcome === "failure") {
        setDone({ payment: { status: "FAILED" }, order_status: "FAILED", booking_statuses: {}, message: gw.message ?? "Payment failed." });
      } else {
        const r = await api<Result>("/payments/verify", { body: { payment_id: init.payment.id, provider_payment_id: gw.provider_payment_id, signature: gw.signature } });
        setDone(r);
        window.dispatchEvent(new Event("tb-notif"));
        if (r.order_status === "CONFIRMED") setTimeout(() => router.replace(`/bookings/${ids[0]}?paid=1`), 1800);
      }
    } catch (e) {
      setErr(e as ApiError);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const ok = done.payment.status === "SUCCESS";
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <p className="kicker mb-3">{ok ? "Payment received" : "Payment unsuccessful"}</p>
        <h1 className="display text-5xl">{ok ? "Your journey is confirmed." : "We could not complete the payment."}</h1>
        <p className="mt-4 text-mute">{done.message} <em>(Simulated payment — no real money moved.)</em></p>
        <div className="mt-8 flex justify-center gap-4">
          {ok ? <Link className="btn" href={`/bookings/${ids[0]}?paid=1`}>View booking</Link> : <Link className="btn" href="/">Search again</Link>}
          <Link className="btn btn-ghost" href="/bookings">All journeys</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-0 md:grid-cols-[1.2fr_1fr]">
      <div className="space-y-8 px-6 py-14 md:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] md:pr-14">
        <div>
          <p className="kicker mb-3">Checkout</p>
          <h1 className="display text-4xl">Review your itinerary</h1>
        </div>
        {unpaid && expires && <HoldBar expiresAt={expires} />}
        {bookings.map((b) => (
          <article key={b.id} className="rule pt-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="kicker">{b.category} · {b.booking_ref}</p>
                <p className="display mt-1 text-2xl">{b.summary}</p>
              </div>
              <Status value={b.status} />
            </div>
            <ul className="mt-3 text-sm text-mute">{b.passengers.map((p) => <li key={p.id}>{p.full_name}{p.seat_label ? ` · ${p.seat_label}` : ""}</li>)}</ul>
            <p className="mt-2 text-right">{inr(b.total_amount)}</p>
          </article>
        ))}
        <div className="rule pt-6">
          <p className="kicker mb-3">Promo code</p>
          <div className="flex gap-3">
            <input className="field max-w-xs uppercase" placeholder="e.g. WELCOME10" value={code} onChange={(e) => setCode(e.target.value)} disabled={!!order} aria-label="Coupon code" />
            <button className="btn btn-ghost btn-sm" onClick={apply} disabled={!code || !!order}>Apply</button>
          </div>
          {preview && <p className={`mt-3 text-sm ${preview.valid ? "text-ok" : "text-bad"}`}>{preview.message}</p>}
        </div>
      </div>
      <aside className="bg-paper2 px-6 py-14 md:px-14">
        <h2 className="display mb-6 text-3xl">Payment</h2>
        <div className="mb-6 flex gap-3 border border-gold/50 bg-goldsoft/40 p-4 text-sm">
          <ShieldAlert className="h-5 w-5 shrink-0 text-gold" />
          <p><strong>Simulated payment.</strong> This demonstration uses a mock gateway. No card is needed and no real money is charged or refunded.</p>
        </div>
        <Row label="Fare, taxes and fees" value={inr(order?.subtotal != null ? order.subtotal + order.tax_total + order.fees_total : subtotal)} />
        {(order ? order.discount_total : preview?.valid ? preview.discount_total : 0) > 0 && <Row label={`Discount ${order?.coupon_code ?? preview?.code ?? ""}`} value={`− ${inr(order ? order.discount_total : preview!.discount_total)}`} />}
        <Row strong label="Total payable" value={inr(order ? order.total_amount : preview?.valid ? preview.payable : subtotal)} />
        <ErrorNote error={err} />
        <div className="mt-8 space-y-3">
          <button className="btn w-full" disabled={busy || !unpaid} onClick={() => pay("success")}>{busy ? "Processing…" : "Pay with simulated gateway"}</button>
          <button className="btn btn-ghost w-full" disabled={busy || !unpaid} onClick={() => pay("failure")}>Simulate a failed payment</button>
        </div>
        {!unpaid && <p className="mt-4 text-sm text-mute">These bookings can no longer be paid ({bookings.map((b) => b.status.toLowerCase()).join(", ")}).</p>}
      </aside>
    </div>
  );
}

export function Checkout() {
  return <Guard><Suspense fallback={<Spinner />}><Inner /></Suspense></Guard>;
}
