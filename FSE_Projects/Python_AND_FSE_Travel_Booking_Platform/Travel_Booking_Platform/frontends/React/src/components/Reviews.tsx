import { useQuery } from '@tanstack/react-query'
import { get } from '../lib/api'
import { dateOnly } from '../lib/format'
import { Empty, Rating } from './ui'
import { Star } from 'lucide-react'

export function ReviewsBlock({ type, id }: { type: 'TRAIN' | 'BUS_OPERATOR' | 'AIRLINE' | 'HOTEL'; id: number }) {
  const sum = useQuery({ queryKey: ['rev-sum', type, id], queryFn: () => get(`/reviews/${type}/${id}/summary`) })
  const list = useQuery({ queryKey: ['rev', type, id], queryFn: () => get<any[]>(`/reviews/${type}/${id}`) })
  return (
    <section className="mt-8"><h2 className="mb-3 text-xl font-extrabold">Traveller reviews</h2>
      {!list.data?.length ? <Empty title="No reviews yet" hint="Reviews appear after travellers complete their trips." icon={<Star className="h-7 w-7" />} /> : (
        <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
          <div className="card h-fit p-5 text-center"><p className="text-4xl font-extrabold">{sum.data?.average?.toFixed(1)}</p><p className="text-sm text-slate-500">{sum.data?.count} reviews</p>
            <div className="mt-3 space-y-1 text-xs">{Object.entries(sum.data?.distribution ?? {}).sort((a, b) => Number(b[0]) - Number(a[0])).map(([k, v]: any) => <div key={k} className="flex items-center gap-2"><span className="w-3">{k}</span><div className="h-1.5 flex-1 rounded bg-slate-100 dark:bg-slate-800"><div className="h-full rounded bg-sun-500" style={{ width: `${sum.data.count ? (v / sum.data.count) * 100 : 0}%` }} /></div><span className="w-4 text-right">{v}</span></div>)}</div></div>
          <ul className="space-y-3">{list.data.map((r) => <li key={r.id} className="card p-4"><div className="flex items-center justify-between"><p className="font-bold">{r.author}</p><Rating value={r.rating} count={1} /></div>{r.title && <p className="mt-1 font-semibold">{r.title}</p>}<p className="text-sm text-slate-600 dark:text-slate-300">{r.comment}</p><p className="mt-1 text-xs text-slate-400">{dateOnly(r.created_at)}</p></li>)}</ul>
        </div>
      )}
    </section>
  )
}
