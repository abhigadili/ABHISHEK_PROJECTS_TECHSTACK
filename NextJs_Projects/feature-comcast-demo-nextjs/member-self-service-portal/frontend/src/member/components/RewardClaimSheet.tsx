import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Gift, Loader2, Timer, X, Zap } from 'lucide-react';
import type { Claim, Member } from '@/services/rcx/types';
import type { RewardItem } from '@/services/rcx/http/liveRewards';
import { fulfilmentLine } from '@/services/rcx/http/liveRewards';
import { memberClient } from '@/services/rcx';

type Phase = 'confirm' | 'working' | 'done' | 'error';

/**
 * The Claim step: the member confirms, the claim rule places the reward in
 * their wallet at no cost, and the sheet shows what happens next (voucher
 * code vs. partner activation). The claim chain re-checks eligibility on the
 * server, so a stale list ("sold out", "already in your wallet") comes back
 * as a display-ready reason rather than a silent success.
 */
export function RewardClaimSheet({ item, member, onClose, onClaimed }: {
  item: RewardItem | null;
  member: Member;
  onClose: () => void;
  onClaimed: () => void | Promise<void>;
}) {
  const [phase, setPhase] = useState<Phase>('confirm');
  const [claim, setClaim] = useState<Claim | null>(null);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (item) { setPhase('confirm'); setClaim(null); setErr(''); setCopied(false); }
  }, [item]);

  if (!item) return null;

  const confirm = async () => {
    setPhase('working');
    try {
      // Live: the policy code (RWD_...) is what the claim rule keys on.
      const c = await memberClient.claimBenefit(member.id, item.code ?? item.id);
      setClaim(c);
      setPhase('done');
      void onClaimed();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setErr(/not implemented/i.test(msg)
        ? "Claiming isn't switched on for this program yet. Once the claim rule is live, this will place the reward in your wallet at no cost."
        : msg);
      setPhase('error');
    }
  };

  const copy = () => {
    if (!claim?.code) return;
    navigator.clipboard?.writeText(claim.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const steps: string[] = [];
  steps.push(fulfilmentLine(item));
  if (item.delivery === 'event') steps.push('Happens as soon as you claim');
  if (item.delivery === 'batch') steps.push('Processed in the next fulfilment run, usually within a day');
  if (item.validDays != null) steps.push(`Use it within ${item.validDays} days`);
  if (item.kind === 'included' && item.minTier) steps.push(`Included for ${item.minTier} members and above - no cost`);

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={phase === 'working' ? undefined : onClose} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .32, ease: [.2, .7, .3, 1] }}
        className="relative w-full max-w-[480px] overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        {phase !== 'working' && (
          <button onClick={onClose} aria-label="Close"
            className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/80 text-grey-50 hover:bg-grey-10 hover:text-grey-90">
            <X size={16} />
          </button>
        )}

        <div className={`relative h-40 ${/\.svg(\?|$)/i.test(item.imageUrl ?? '') ? 'bg-purple-5' : 'bg-grey-10'}`}>
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.imageAlt}
              className={`h-full w-full ${/\.svg(\?|$)/i.test(item.imageUrl) ? 'object-contain p-8' : 'object-cover'}`} />
          )}
          {item.partner && (
            <span className="chip absolute left-4 top-4 bg-white/90 px-2 py-1 text-[10.5px] font-medium text-grey-70 backdrop-blur-sm">
              {item.partner}
            </span>
          )}
        </div>

        <div className="p-7">
          <div className="micro text-purple-60">{phase === 'done' ? 'Claimed' : 'Claim reward'}</div>
          <h3 className="t-h2 mt-1 text-grey-90" style={{ textWrap: 'balance' }}>{item.name}</h3>

          {phase === 'confirm' || phase === 'error' ? (
            <>
              <p className="t-sm mt-2 text-grey-50">{item.description}</p>

              <div className="mt-5 rounded-base bg-grey-5 p-4">
                <div className="micro mb-2 text-grey-50">How it works</div>
                <ul className="space-y-1.5">
                  {steps.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-[13px] text-grey-70">
                      {i === 0 ? <Gift size={13} className="mt-0.5 shrink-0 text-purple-60" />
                        : /within/.test(s) ? <Timer size={13} className="mt-0.5 shrink-0 text-purple-60" />
                        : <Zap size={13} className="mt-0.5 shrink-0 text-purple-60" />}
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {phase === 'error' && (
                <div className="mt-4 rounded-base border border-red-20 bg-red-5 px-4 py-3">
                  <div className="micro mb-1 text-red-60">Couldn't claim this</div>
                  <p className="text-[13px] leading-snug text-red-70">{err}</p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                <span className="text-[12.5px] text-grey-50">No cost - it's part of your membership.</span>
                <button onClick={confirm} className="btn btn-accent whitespace-nowrap">
                  {item.kind === 'included' ? 'Activate now' : 'Claim reward'}
                </button>
              </div>
            </>
          ) : phase === 'working' ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <Loader2 size={22} className="animate-spin text-purple-60" />
              <p className="t-sm text-grey-50">{item.kind === 'included' ? 'Activating on your account...' : 'Placing it in your wallet...'}</p>
            </div>
          ) : (
            <>
              <p className="t-sm mt-2 text-grey-50">
                {item.kind === 'included'
                  ? `${item.name} is now active on your account.`
                  : `It's in your wallet. ${fulfilmentLine(item)}.`}
              </p>
              {claim?.code && (
                <button onClick={copy}
                  className="group mt-5 flex w-full items-center justify-between gap-3 rounded-base border border-line bg-grey-5 px-4 py-3 text-left transition-colors hover:border-grey-30">
                  <span className="num font-mono text-[14px] tracking-[.1em] text-grey-90">{claim.code}</span>
                  {copied ? <Check size={15} className="shrink-0 text-purple-60" /> : <Copy size={14} className="shrink-0 text-grey-40 group-hover:text-grey-70" />}
                </button>
              )}
              <button onClick={onClose} className="btn btn-outline mt-6 w-full">Done</button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
