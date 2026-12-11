import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, Gift, Lock, Sparkles, Ticket, Timer, Wallet } from 'lucide-react';
import type { RewardItem } from '@/services/rcx/http/liveRewards';
import { fulfilmentLine } from '@/services/rcx/http/liveRewards';
import { TIER_STYLE } from '@/lib/utils';

/**
 * One item from the member's eligibility list. Reads as "what it is, who
 * fulfils it, how you get it" at a glance; the single action is Claim (or
 * Copy code for a coupon). Locked items - things a higher tier unlocks -
 * keep the same shape, muted, with the unlocking tier in place of a CTA.
 */
export function RewardCard({ item, index = 0, locked = false, featured = false, held, onClaim, onOpenWallet }: {
  item: RewardItem;
  index?: number;
  locked?: boolean;
  featured?: boolean;
  /** an unused copy is already in the wallet - show its code instead of Claim */
  held?: { code: string | null; expiresOn: string | null; count?: number };
  onClaim?: (item: RewardItem) => void;
  /** on a list of what can be claimed, a held reward points to the wallet instead of showing its code */
  onOpenWallet?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const isCoupon = item.kind === 'coupon';
  // A wallet code is what the member presents; the catalog UPC is not.
  const codeToCopy = held ? held.code : item.code;
  const kindLabel =
    item.kind === 'included' ? 'Included with your plan'
    : item.kind === 'exclusive' ? 'Member exclusive'
    : isCoupon ? 'Offer code'
    : null;
  const tierStyle = item.minTier ? TIER_STYLE[item.minTier] : null;
  // Partner logos come through as SVG icons; cropping them like a photo cuts
  // the mark in half. Show those contained on a soft ground instead.
  const isLogo = /\.svg(\?|$)/i.test(item.imageUrl ?? '');

  const copy = () => {
    if (!codeToCopy) return;
    navigator.clipboard?.writeText(codeToCopy).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .45, delay: Math.min(index, 8) * .05, ease: [.2, .7, .3, 1] }}
      className={`group flex flex-col overflow-hidden rounded-lg bg-white shadow-xfin transition-all hover:shadow-xfinLg ${
        locked ? 'opacity-90' : ''
      } ${featured ? 'sm:flex-row' : ''}`}
    >
      <div className={`relative overflow-hidden ${isLogo ? 'bg-purple-5' : 'bg-grey-10'} ${featured ? 'h-44 sm:h-auto sm:w-[46%] sm:shrink-0' : 'h-36'}`}>
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.imageAlt}
            loading="lazy"
            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
              isLogo ? 'object-contain p-8' : 'object-cover'
            } ${locked ? 'grayscale' : ''}`}
          />
        ) : (
          <div className="grid h-full place-items-center text-grey-30">
            {isCoupon ? <Ticket size={26} /> : <Gift size={26} />}
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {item.partner ? (
            <span className="chip min-w-0 bg-white/90 px-2 py-1 text-[10.5px] font-medium text-grey-70 backdrop-blur-sm" title={item.partner}>
              <span className="truncate">{item.partner}</span>
            </span>
          ) : <span />}
          {locked && tierStyle ? (
            <span className="chip shrink-0 gap-1 bg-grey-90/85 px-2 py-1 text-[10.5px] font-medium text-white backdrop-blur-sm">
              <Lock size={10} /> {item.minTier}
            </span>
          ) : held ? (
            // On the wallet tab every card is held, so the badge only earns
            // its place when it says something extra: more than one copy.
            (held.count ?? 1) > 1 ? (
              <span className="chip shrink-0 gap-1 bg-white/90 px-2 py-1 text-[10.5px] font-medium text-purple-60 backdrop-blur-sm">
                <Wallet size={10} /> ×{held.count} in your wallet
              </span>
            ) : null
          ) : item.featured ? (
            <span className="chip shrink-0 gap-1 bg-purple-60 px-2 py-1 text-[10.5px] font-medium text-white">
              <Sparkles size={10} /> Featured
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        {kindLabel && (
          <span className="micro" style={{ color: locked ? '#8b8b97' : '#481c94' }}>{kindLabel}</span>
        )}
        <h3 className={`${featured ? 't-h3' : 't-h4'} text-grey-90`} style={{ textWrap: 'balance' }}>{item.name}</h3>
        <p className={`t-sm text-grey-50 ${featured ? 'line-clamp-4' : 'line-clamp-3'}`}>{item.description}</p>

        <dl className="mt-1 space-y-1 text-[12px] text-grey-50">
          <div className="flex items-center gap-1.5">
            <Gift size={12} className="shrink-0 text-grey-40" />
            <dd className="truncate">{fulfilmentLine(item)}</dd>
          </div>
          {held?.expiresOn ? (
            <div className="flex items-center gap-1.5">
              <Timer size={12} className="shrink-0 text-grey-40" />
              <dd>Use by {new Date(held.expiresOn).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</dd>
            </div>
          ) : item.validDays != null && (
            <div className="flex items-center gap-1.5">
              <Timer size={12} className="shrink-0 text-grey-40" />
              <dd>Use within {item.validDays} days of claiming</dd>
            </div>
          )}
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {held && onOpenWallet ? (
            <>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium text-grey-50">
                <Check size={12} className="shrink-0" /> Claimed already
              </span>
              <button onClick={onOpenWallet} className="btn btn-sm btn-outline shrink-0 gap-1.5 whitespace-nowrap" title="Check in your wallet">
                <Wallet size={13} /> View in wallet
              </button>
            </>
          ) : held ? (
            <span className="min-w-0">
              <span className="block truncate font-mono text-[11px] tracking-wide text-grey-60" title="Your wallet code">
                {held.code ?? 'Ready to use'}
              </span>
              {(held.count ?? 1) > 1 && (
                <span className="block text-[10.5px] text-grey-40">{(held.count ?? 1) - 1} more code{(held.count ?? 1) > 2 ? 's' : ''} after this one</span>
              )}
            </span>
          ) : <span />}

          {held && onOpenWallet ? null : held ? (
            held.code ? (
              <button onClick={copy} className="btn btn-sm btn-outline gap-1.5">
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy code'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-purple-60">
                <Wallet size={12} /> Ready to use
              </span>
            )
          ) : locked ? (
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-grey-50">
              <Lock size={12} /> Unlocks at {item.minTier}
            </span>
          ) : isCoupon ? (
            <button onClick={copy} className="btn btn-sm btn-outline gap-1.5">
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied' : item.code ?? 'Copy code'}
            </button>
          ) : !item.claimable ? (
            // The ranker can list a reward that is issued automatically (a
            // promotion award); it is shown, but there is nothing to claim.
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-grey-50">
              <Gift size={12} /> Included
            </span>
          ) : (
            <button onClick={() => onClaim?.(item)} className="btn btn-sm btn-primary gap-1.5">
              {item.kind === 'included' ? 'Activate' : 'Claim'}
              <ArrowRight size={13} />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
