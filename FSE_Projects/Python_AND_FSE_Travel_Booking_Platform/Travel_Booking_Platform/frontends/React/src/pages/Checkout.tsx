import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, CreditCard, Landmark, Smartphone, Tag, Wallet, XCircle } from 'lucide-react'
import { get, post, apiError } from '../lib/api'
import { Countdown, ErrorBox, Row, SimulatedBanner, SkeletonList, Spinner, Steps, useToast, Confirm } from '../components/ui'
import { moneyExact, clsx } from '../lib/format'
import { TicketPreview } from '../components/TicketPreview'

const METHODS = [['UPI', 'UPI', Smartphone], ['CARD', 'Credit / debit card', CreditCard], ['NETBANKING', 'Net banking', Landmark], ['WALLET', 'Wallet', Wallet]] as const

function AlsoTicket({ id }: { id: number }) { const q = useQuery({ queryKey: ['booking', String(id)], queryFn: () => get(`/bookings/${id}`) }); return q.data ? <TicketPreview booking={q.data} /> : null }

export default function Checkout() {
  const { bookingId } = useParams(); const [sp] = useSearchParams(); const also = (sp.get('also') ?? '').split(',').filter(Boolean).map(Number); const allIds = [Number(bookingId), ...also]; const nav = useNavigate(); const qc = useQueryClient(); const toast = useToast()
  const [code, setCode] = useState(''); const [preview, setPreview] = useState<any>(null); const [method, setMethod] = useState<(typeof METHODS)[number][0]>('UPI')
  const [payment, setPayment] = useState<any>(null); const [failed, setFailed] = useState<string | null>(null); const [discard, setDiscard] = useState(false)
  const booking = useQuery({ queryKey: ['booking', bookingId], queryFn: () => get(`/bookings/${bookingId}`) })
  const b = booking.data
  const order = useQuery({ queryKey: ['order', b?.order_id], queryFn: () => get(`/orders/${b.order_id}`), enabled: !!b?.order_id })
  useEffect(() => { if (b && ['CONFIRMED'].includes(b.status)) nav(`/confirmation/${b.id}${sp.get('also') ? `?also=${sp.get('also')}` : ''}`, { replace: true }) }, [b, nav])

  const validate = useMutation({ mutationFn: () => post('/coupons/validate', { code, booking_ids: allIds }), onSuccess: setPreview })
  const createOrder = useMutation({ mutationFn: () => post('/orders', { booking_ids: allIds, ...(preview?.valid ? { coupon_code: preview.code } : {}), idempotency_key: `ord-${allIds.join('-')}-${preview?.code ?? 'none'}` }), onSuccess: () => { void booking.refetch(); toast('ok', 'Order created. Complete payment to confirm.') } })
  const initiate = useMutation({ mutationFn: () => post('/payments/initiate', { order_id: b.order_id, method }), onSuccess: (r) => { setPayment(r); setFailed(null) } })
  const pay = useMutation({
    mutationFn: async (outcome: 'success' | 'failure') => {
      const p = payment ?? (await initiate.mutateAsync())
      const gw = await post(`/payments/${p.payment.id}/mock-gateway`, { outcome })
      if (outcome === 'failure') return { failed: true as const, message: gw.message as string }
      const res = await post('/payments/verify', { payment_id: p.payment.id, provider_payment_id: gw.provider_payment_id, signature: gw.signature })
      return { failed: false as const, res }
    },
    onSuccess: (r) => { if (r.failed) { setFailed(r.message); setPayment(null); void booking.refetch() } else { void qc.invalidateQueries(); nav(`/confirmation/${bookingId}${sp.get('also') ? `?also=${sp.get('also')}` : ''}`, { replace: true, state: { message: r.res.message } }) } },
  })
  const discardOrder = useMutation({ mutationFn: () => post(`/orders/${b.order_id}/discard`), onSuccess: () => { toast('info', 'Order discarded and seats released.'); nav('/') } })

  if (booking.isLoading) return <div className="mx-auto max-w-5xl px-4 py-8"><SkeletonList /></div>
  if (booking.error) return <div className="mx-auto max-w-5xl px-4 py-8"><ErrorBox error={booking.error} /></div>
  const dead = ['FAILED', 'EXPIRED', 'CANCELLED'].includes(b.status)
  const o = order.data
  const hasOrder = !!b.order_id
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">Review & pay</h1><Steps steps={['Select', 'Traveller details', 'Payment']} current={2} /></div>
      {dead ? (
        <div className="card mx-auto max-w-lg p-8 text-center"><XCircle className="mx-auto h-14 w-14 text-rose-500" /><h2 className="mt-3 text-xl font-extrabold">{b.status === 'EXPIRED' ? 'Your reservation expired' : 'This booking could not be completed'}</h2><p className="mt-1 text-slate-500">{failed ?? 'The held seats were released. Please search again to start a new booking.'}</p><Link to="/" className="btn-primary mt-5">Search again</Link></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
          <div className="space-y-5">
            <TicketPreview booking={b} />
            {also.map((id) => <AlsoTicket key={id} id={id} />)}
            {!hasOrder ? (
              <section className="card p-5"><h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><Tag className="h-5 w-5 text-sun-500" />Have a coupon?</h2>
                <div className="flex gap-2"><input className="input uppercase" placeholder="Enter code e.g. WELCOME10" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setPreview(null) }} aria-label="Coupon code" /><button className="btn-ghost" disabled={!code || validate.isPending} onClick={() => validate.mutate()}>{validate.isPending ? <Spinner /> : 'Apply'}</button></div>
                {validate.error ? <div className="mt-3"><ErrorBox error={validate.error} /></div> : null}
                {preview && <p role="status" className={clsx('mt-3 rounded-xl px-3 py-2 text-sm font-semibold', preview.valid ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-rose-50 text-rose-700 dark:bg-rose-900/30')}>{preview.message}</p>}
              </section>
            ) : (
              <section className="card p-5"><h2 className="mb-3 text-lg font-extrabold">Payment method</h2><SimulatedBanner>SIMULATED PAYMENT. This demo gateway charges nothing and no card details are collected. Choose an outcome below to see how the booking behaves.</SimulatedBanner>
                <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">{METHODS.map(([v, l, I]) => <button key={v} role="radio" aria-checked={method === v} onClick={() => setMethod(v)} className={clsx('flex items-center gap-3 rounded-2xl border-2 p-4 text-left font-semibold', method === v ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/30' : 'border-slate-200 dark:border-slate-700')}><I className="h-5 w-5 text-brand-600" />{l}</button>)}</div>
                {(pay.error || initiate.error) ? <div className="mt-4"><ErrorBox error={pay.error ?? initiate.error} /></div> : null}
                {failed && <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">{failed}</p>}
              </section>
            )}
          </div>
          <aside className="card sticky top-24 h-fit p-5" aria-label="Order summary">
            <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-extrabold">Order summary</h2>{b.expires_at && <Countdown until={b.expires_at} label="Hold" onExpire={() => void booking.refetch()} />}</div>
            <Row label="Base fare" value={moneyExact(o?.subtotal ?? b.base_amount)} /><Row label="Taxes" value={moneyExact(o?.tax_total ?? b.tax_amount)} /><Row label="Convenience fee" value={moneyExact(o?.fees_total ?? b.fee_amount)} />
            {(o?.discount_total || preview?.valid) ? <Row label={`Coupon ${o?.coupon_code ?? preview.code}`} value={<span className="font-semibold text-emerald-600">− {moneyExact(o?.discount_total ?? preview.discount_total)}</span>} /> : null}
            <Row bold label="Payable" value={moneyExact(o?.total_amount ?? (preview?.valid ? preview.payable : b.total_amount))} />
            {!hasOrder ? (
              <>{createOrder.error ? <div className="mt-3"><ErrorBox error={createOrder.error} /></div> : null}<button className="btn-accent mt-4 w-full py-3" disabled={createOrder.isPending} onClick={() => createOrder.mutate()}>{createOrder.isPending ? <Spinner /> : 'Continue to payment'}</button></>
            ) : (
              <div className="mt-4 space-y-2">
                <button className="btn-primary w-full py-3" disabled={pay.isPending} onClick={() => pay.mutate('success')}>{pay.isPending ? <Spinner /> : <><BadgeCheck className="h-4 w-4" />Pay {moneyExact(o?.total_amount)} (simulate success)</>}</button>
                <button className="btn-ghost w-full" disabled={pay.isPending} onClick={() => pay.mutate('failure')}>Simulate payment failure</button>
                <button className="w-full text-xs font-semibold text-slate-500 underline" onClick={() => setDiscard(true)}>Discard order & release seats</button>
              </div>
            )}
            <p className="mt-3 text-center text-[11px] text-slate-400">The convenience fee is non-refundable. Cancellation charges apply as shown before you cancel.</p>
          </aside>
        </div>
      )}
      <Confirm open={discard} title="Discard this order?" text="Your held seats will be released immediately." yesLabel="Discard" danger onNo={() => setDiscard(false)} onYes={() => discardOrder.mutate()} />
    </div>
  )
}
