import { useQuery } from '@tanstack/react-query'
import { Copy, Tag } from 'lucide-react'
import { get } from '../lib/api'
import { dateOnly, money } from '../lib/format'
import { Empty, ErrorBox, PageHeader, SkeletonList, useToast } from '../components/ui'
import { useAuth } from '../lib/auth'

export default function Offers() {
  const { user } = useAuth(); const toast = useToast()
  const offers = useQuery({ queryKey: ['offers'], queryFn: () => get<any[]>('/offers') })
  const coupons = useQuery({ queryKey: ['coupons'], queryFn: () => get<any[]>('/coupons'), enabled: !!user })
  const copy = (c: string) => { void navigator.clipboard?.writeText(c); toast('ok', `Code ${c} copied. Apply it at checkout.`) }
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader title="Offers & coupons" subtitle="Apply a code on the checkout page. Discounts are calculated by the server." />
      {offers.isLoading ? <SkeletonList /> : offers.error ? <ErrorBox error={offers.error} /> : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.data!.map((o) => (
            <div key={o.id} style={{ background: `linear-gradient(135deg, ${o.banner_color}, ${o.banner_color}aa)` }} className="rounded-3xl p-6 text-white shadow-lg">
              <p className="text-xs font-bold uppercase tracking-wider opacity-80">{o.category ?? 'All travel'}</p><h3 className="mt-1 text-2xl font-extrabold">{o.title}</h3><p className="mt-1 opacity-90">{o.subtitle}</p><p className="mt-2 text-sm opacity-80">{o.description}</p>
              <div className="mt-5 flex items-center justify-between"><span className="text-xs opacity-80">Valid till {dateOnly(o.valid_to)}</span>{o.coupon_code && <button onClick={() => copy(o.coupon_code)} className="flex items-center gap-2 rounded-xl border border-dashed border-white/80 px-3 py-1.5 text-sm font-bold tracking-widest hover:bg-white/15"><Copy className="h-4 w-4" />{o.coupon_code}</button>}</div>
            </div>
          ))}
        </div>
      )}
      {user && (
        <section className="mt-10"><h2 className="mb-3 text-xl font-extrabold">Coupons you can use</h2>
          {coupons.isLoading ? <SkeletonList n={2} h="h-20" /> : !coupons.data?.length ? <Empty title="No coupons right now" icon={<Tag className="h-7 w-7" />} /> : (
            <div className="grid gap-3 md:grid-cols-2">{coupons.data.map((c) => <div key={c.id} className="card flex items-center justify-between gap-3 p-4"><div><p className="font-mono text-lg font-extrabold tracking-widest text-brand-700 dark:text-brand-300">{c.code}</p><p className="text-sm text-slate-500">{c.description}</p><p className="text-xs text-slate-400">Min. booking {money(c.min_booking_amount)} · valid till {dateOnly(c.valid_to)}</p></div><button className="btn-ghost" onClick={() => copy(c.code)}><Copy className="h-4 w-4" />Copy</button></div>)}</div>
          )}
        </section>
      )}
    </div>
  )
}
