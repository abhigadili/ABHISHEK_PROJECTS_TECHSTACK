import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Check } from 'lucide-react';
import type { Benefit, Claim } from '@/services/rcx/types';
import { MARKS } from './brands';
import { ACCENT, fmtDateLong } from '@/lib/utils';

type Phase = 'confirm' | 'issuing' | 'issued' | 'error';

interface Props {
  benefit: Benefit | null;
  onClose: () => void;
  onConfirm: (b: Benefit) => Promise<Claim>;
}

const STEPS = [
  'Checking eligibility',
  'Reserving inventory',
  'Issuing your code',
];

export function ClaimFlow({ benefit: b, onClose, onConfirm }: Props) {
  const [phase, setPhase] = useState<Phase>('confirm');
  const [step, setStep] = useState(0);
  const [claim, setClaim] = useState<Claim | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (b) { setPhase('confirm'); setStep(0); setClaim(null); setErr(''); }
  }, [b]);

  useEffect(() => {
    if (phase !== 'issuing') return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 240);
    return () => clearInterval(t);
  }, [phase]);

  if (!b) return null;
  const a = ACCENT[b.accent];

  const go = async () => {
    setPhase('issuing');
    try {
      const c = await onConfirm(b);
      setClaim(c);
      setPhase('issued');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not claim this benefit');
      setPhase('error');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 grid place-items-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={onClose} />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: .97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: .38, ease: [.2, .7, .3, 1] }}
          className="relative w-full max-w-[440px] overflow-hidden rounded-xl items-center justify-between bg-white"
        >
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-grey-50 transition-colors hover:bg-grey-10 hover:text-grey-90"
          >
            <X size={16} />
          </button>

          <div className="relative px-7 pt-7 pb-6" style={{ background: a.soft }}>
            <div className="absolute inset-0" style={{ background: `radial-gradient(110% 130% at 10% 0%, ${a.hex}44 0%, transparent 60%)` }} />
            <div className="relative">
              {MARKS[b.id] ? (() => { const M = MARKS[b.id]; return <M className="mb-3 h-9 w-auto max-w-[128px]" />; })()
                           : <div className="micro mb-2" style={{ color: a.ink }}>XFINITY REWARDS</div>}
              <h2 className="t-h2 text-grey-90">{b.name}</h2>
            </div>
          </div>

          <div className="p-7">
            {phase === 'confirm' && (
              <div className="space-y-5">
                <p className="t-sm text-grey-70">{b.description}</p>
                <dl className="space-y-2.5 rounded-base border border-line bg-grey-5 p-4">
                  <Row k="Duration" v={`${b.durationDays} days from claim`} />
                  <Row k="Limit" v={`${b.guardrails.redemptionsPerMember ?? 1} per member`} />
                  <Row k="Expires" v={fmtDateLong(new Date(Date.now() + b.durationDays * 86400000).toISOString())} />
                </dl>
                <button onClick={go} className="btn w-full border-transparent" style={{ background: a.hex, color: a.text }}>
                  Confirm and claim
                </button>
              </div>
            )}

            {phase === 'issuing' && (
              <div className="space-y-3 py-2">
                {STEPS.map((s, i) => (
                  <div key={s} className="flex items-center gap-3">
                    <div className="grid h-5 w-5 place-items-center">
                      {i < step ? <Check size={14} style={{ color: a.ink }} />
                        : i === step ? <Loader2 size={14} className="animate-spin text-grey-50" />
                        : <div className="h-1.5 w-1.5 rounded-full bg-gray-30" />}
                    </div>
                    <span className={i <= step ? 't-sm text-grey-90' : 't-sm text-grey-50'}>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {phase === 'issued' && claim && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full" style={{ background: a.hex }}>
                  <Check size={22} style={{ color: a.text }} />
                </div>
                <div>
                  <h3 className="t-h3 text-grey-90">You're all set</h3>
                  <p className="t-sm mt-1 text-grey-50">Your code is active for {b.durationDays} days.</p>
                </div>
                <div className="rounded-base border border-grey-30 bg-grey-5 px-4 py-4">
                  <div className="font-mono text-[19px] tracking-[.14em] text-grey-90 num">{claim.code}</div>
                </div>
                <button onClick={onClose} className="btn-ghost w-full">View in my benefits</button>
              </motion.div>
            )}

            {phase === 'error' && (
              <div className="space-y-5">
                <div className="rounded-base border px-4 py-3.5" style={{ borderColor: '#EB0C3955', background: '#EB0C390D' }}>
                  <div className="micro mb-1.5" style={{ color: '#EB0C39' }}>Could not claim</div>
                  <p className="t-sm text-grey-80">{err}</p>
                </div>
                <button onClick={onClose} className="btn-ghost w-full">Close</button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex items-baseline justify-between gap-4">
    <dt className="micro text-grey-50">{k}</dt>
    <dd className="t-sm text-grey-80">{v}</dd>
  </div>
);
