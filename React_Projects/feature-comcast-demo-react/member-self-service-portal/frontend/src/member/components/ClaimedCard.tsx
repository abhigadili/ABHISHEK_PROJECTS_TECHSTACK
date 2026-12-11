import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, CircleCheck, CalendarDays } from 'lucide-react';
import type { Claim, Benefit } from '@/services/rcx/types';
import { MARKS } from './brands';
import { ACCENT, fmtDateLong, daysLeft, cn } from '@/lib/utils';

interface Props {
  claim: Claim & { benefit: Benefit };
  onRedeem?: (c: Claim) => void;
  index?: number;
  compact?: boolean;
}

export function ClaimedCard({ claim: c, onRedeem, index = 0, compact = false }: Props) {
  const b = c.benefit;
  const a = ACCENT[b.accent];
  const [copied, setCopied] = useState(false);
  const left = daysLeft(c.expiresAt);
  const pct = Math.max(0, Math.min(1, left / b.durationDays));
  const done = c.status === 'redeemed';
  const Mark = MARKS[b.id];

  const copy = () => {
    navigator.clipboard?.writeText(c.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: .98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: .5, delay: index * .07, ease: [.2, .7, .3, 1] }}
      className="card relative flex flex-col overflow-hidden"
    >
      {/* top band */}
      <div className="relative px-6 pt-6 pb-5" style={{ background: a.soft }}>
        <div
          className="absolute inset-0"
          style={{ background: `radial-gradient(110% 130% at 8% 0%, ${a.hex}44 0%, transparent 60%)` }}
        />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            {Mark ? <Mark className="mb-2.5 h-8 w-auto max-w-[104px]" />
                  : <div className="micro mb-2" style={{ color: a.ink }}>XFINITY REWARDS</div>}
            <h3 className="t-h4 text-grey-90">{b.name}</h3>
          </div>
          <span
            className={cn('micro shrink-0 rounded-sm px-2 py-1', done ? 'bg-grey-10 text-grey-50' : '')}
            style={done ? undefined : { background: a.hex, color: a.text }}
          >
            {done ? 'Redeemed' : 'Active'}
          </span>
        </div>
      </div>

      {/* perforation */}
      <div className="relative h-0">
        <div className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-grey-5" />
        <div className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-grey-5" />
        <div className="mx-6 border-t border-dashed border-line" />
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5">
        {/* the code */}
        <div>
          <div className="micro mb-2 text-grey-50">Redemption code</div>
          <button
            onClick={copy}
            disabled={done}
            className={cn(
              'group flex w-full items-center justify-between gap-3 rounded-base border border-line bg-grey-5 px-4 py-3.5 text-left transition-colors',
              !done && 'hover:border-grey-30',
            )}
          >
            <span className={cn('font-mono text-[17px] tracking-[.14em] num', done ? 'text-grey-40 line-through' : 'text-grey-90')}>
              {c.code}
            </span>
            {!done && (copied
              ? <Check size={16} style={{ color: a.hex }} />
              : <Copy size={15} className="text-grey-40 group-hover:text-grey-70" />)}
          </button>
        </div>

        {/* dates */}
        {!compact && <div className="grid grid-cols-2 gap-3">
          <div className="rounded-base border border-line bg-grey-5 px-4 py-3">
            <div className="micro mb-1.5 text-grey-50">Claimed</div>
            <div className="t-sm text-grey-80 num">{fmtDateLong(c.claimedAt)}</div>
          </div>
          <div className="rounded-base border border-line bg-grey-5 px-4 py-3">
            <div className="micro mb-1.5 text-grey-50">Expires</div>
            <div className="t-sm text-grey-80 num">{fmtDateLong(c.expiresAt)}</div>
          </div>
        </div>}

        {/* countdown */}
        {!done && (
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="micro text-grey-50">
                <CalendarDays size={11} className="mr-1 inline align-[-1px]" />
                {b.durationDays}-day window
              </span>
              <span className="t-sm num" style={{ color: a.ink }}>
                {left} {left === 1 ? 'day' : 'days'} left
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-pill bg-grey-10">
              <motion.div
                className="h-full rounded-full"
                style={{ background: a.hex }}
                initial={{ width: 0 }}
                animate={{ width: `${pct * 100}%` }}
                transition={{ duration: .9, ease: [.2, .7, .3, 1] }}
              />
            </div>
          </div>
        )}

        {done ? (
          <div className="flex items-center gap-2.5 rounded-base border border-line bg-grey-5 px-4 py-3">
            <CircleCheck size={15} className="shrink-0 text-grey-50" />
            <div className="text-[12.5px] leading-snug text-grey-50">
              Redeemed {fmtDateLong(c.redeemedAt!)}
              {c.fulfilmentRef && <> · ref <span className="font-mono text-grey-80">{c.fulfilmentRef}</span></>}
            </div>
          </div>
        ) : (
          <button
            onClick={() => onRedeem?.(c)}
            className="btn w-full border-transparent transition-transform active:scale-[.98]"
            style={{ background: a.hex, color: a.text }}
          >
            Redeem now
          </button>
        )}
      </div>
    </motion.div>
  );
}
