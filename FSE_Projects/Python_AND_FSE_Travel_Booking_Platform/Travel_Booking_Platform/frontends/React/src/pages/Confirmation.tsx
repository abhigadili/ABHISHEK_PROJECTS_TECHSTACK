import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle2, Download, FileText, Ticket } from 'lucide-react'
import { downloadBlob, get } from '../lib/api'
import { ErrorBox, SimulatedBanner, SkeletonList, useToast, Badge } from '../components/ui'
import { TicketPreview } from '../components/TicketPreview'
import { moneyExact } from '../lib/format'
import { errMsg } from '../lib/api'

function Extra({ id }: { id: string }) {
  const toast = useToast(); const q = useQuery({ queryKey: ['booking', id], queryFn: () => get(`/bookings/${id}`) })
  if (!q.data) return null
  return <div className="mt-5 space-y-3"><TicketPreview booking={q.data} />{q.data.ticket_available && <button className="btn-ghost" onClick={() => downloadBlob(`/bookings/${id}/ticket`, `ticket-${q.data.booking_ref}.pdf`).catch((e) => toast('err', errMsg(e)))}><Download className="h-4 w-4" />Download return ticket</button>}</div>
}

export default function Confirmation() {
  const { bookingId } = useParams(); const loc = useLocation() as any; const [sp] = useSearchParams(); const also = (sp.get('also') ?? '').split(',').filter(Boolean); const toast = useToast()
  const q = useQuery({ queryKey: ['booking', bookingId], queryFn: () => get(`/bookings/${bookingId}`) })
  if (q.isLoading) return <div className="mx-auto max-w-4xl px-4 py-8"><SkeletonList /></div>
  if (q.error) return <div className="mx-auto max-w-4xl px-4 py-8"><ErrorBox error={q.error} /></div>
  const b = q.data; const ok = b.status === 'CONFIRMED'
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-6 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" /><h1 className="mt-2 text-3xl font-extrabold">{ok ? 'Booking confirmed!' : 'Booking status'}</h1><p className="mt-1 text-slate-500">{loc.state?.message ?? 'Your tickets are ready.'}</p>
        <div className="mt-2 flex items-center justify-center gap-2"><Badge status={b.status} /><span className="text-sm">Total paid {moneyExact(b.total_amount)}</span></div>
      </motion.div>
      {b.simulated_payment && <div className="mb-4"><SimulatedBanner>This booking was paid through the SIMULATED gateway. No real money was charged and the ticket is for demonstration only.</SimulatedBanner></div>}
      <TicketPreview booking={b} />
      {also.map((id) => <Extra key={id} id={id} />)}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {b.ticket_available && <button className="btn-accent" onClick={() => downloadBlob(`/bookings/${b.id}/ticket`, `ticket-${b.booking_ref}.pdf`).catch((e) => toast('err', errMsg(e)))}><Download className="h-4 w-4" />Download ticket (PDF)</button>}
        {b.order_id && <button className="btn-ghost" onClick={() => downloadBlob(`/orders/${b.order_id}/invoice`, `invoice-${b.order_number}.pdf`).catch((e) => toast('err', errMsg(e)))}><FileText className="h-4 w-4" />Invoice</button>}
        <Link to={`/account/bookings/${b.id}`} className="btn-ghost"><Ticket className="h-4 w-4" />Manage booking</Link>
      </div>
    </div>
  )
}
