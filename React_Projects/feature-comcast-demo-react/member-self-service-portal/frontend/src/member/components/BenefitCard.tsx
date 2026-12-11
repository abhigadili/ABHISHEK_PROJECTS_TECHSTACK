import { motion } from 'framer-motion';
import { Lock, ArrowRight, Clock } from 'lucide-react';
import type { Benefit, PersonalisationReason } from '@/services/rcx/types';
import { MARKS } from './brands';
import { ACCENT, cn } from '@/lib/utils';
import { WhyThis } from './WhyThis';

interface Props {
  benefit: Benefit;
  onClaim?: (b: Benefit) => void;
  blockedReason?: string;
  reason?: PersonalisationReason;
  index?: number;
}

export function BenefitCard({ benefit: b, onClaim, blockedReason, reason, index = 0 }: Props) {
  const a = ACCENT[b.accent];
  const locked = Boolean(blockedReason);
  const left = b.guardrails.totalInventory != null
    ? b.guardrails.totalInventory - b.guardrails.inventoryUsed
    : null;
  const Mark = MARKS[b.id];
  const scarce = left != null && left > 0 && left < (b.guardrails.totalInventory ?? 1) * 0.15;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .45, delay: index * .06, ease: [.2, .7, .3, 1] }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg bg-white transition-all',
        locked ? 'ring-1 ring-line' : 'shadow-xfin hover:shadow-xfinLg',
      )}
    >
      {/* artwork band */}
      <div className="relative h-28 overflow-hidden" style={{ background: a.soft }}>
        <div
          className="absolute inset-0 opacity-70"
          style={{ background: `radial-gradient(120% 90% at 15% 0%, ${a.hex}55 0%, transparent 62%)` }}
        />
        <div className="absolute left-5 top-4">
          {Mark ? <Mark className="h-8 w-auto max-w-[108px]" />
                : <div className="micro" style={{ color: a.ink }}>XFINITY REWARDS</div>}
        </div>
        <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
          <span className="micro text-grey-50">{b.durationDays} days</span>
          {scarce && (
            <span className="micro rounded-sm px-1.5 py-0.5" style={{ background: a.hex, color: a.text }}>
              {left!.toLocaleString()} left
            </span>
          )}
        </div>
        {locked && (
          <div className="absolute inset-0 grid place-items-center bg-white/75 backdrop-blur-[2px]">
            <Lock size={17} className="text-grey-40" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="t-h4 text-grey-90">{b.name}</h3>
        <p className="t-sm text-grey-50 line-clamp-2">{b.description}</p>

        <div className="mt-auto pt-4">
          {locked ? (
            <div className="flex items-start gap-2 rounded-base bg-grey-5 px-3 py-2.5">
              <Clock size={13} className="mt-0.5 shrink-0 text-grey-40" />
              <p className="text-[12.5px] leading-snug text-grey-50">{blockedReason}</p>
            </div>
          ) : (
            <button
              onClick={() => onClaim?.(b)}
              className="btn btn-sm w-full whitespace-nowrap font-semibold"
              style={{ background: a.hex, color: a.text }}
            >
              Claim benefit
              <ArrowRight size={15} />
            </button>
          )}
          {reason && <WhyThis reason={reason} ink={a.ink} />}
        </div>
      </div>
    </motion.div>
  );
}
