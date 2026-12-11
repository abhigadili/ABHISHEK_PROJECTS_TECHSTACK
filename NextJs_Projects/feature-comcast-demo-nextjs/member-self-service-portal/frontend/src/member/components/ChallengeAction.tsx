import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Check, Play, Star, UserPlus, CreditCard, Smartphone, Gift, Sparkles } from 'lucide-react';
import type { Challenge, ChallengeStep } from '@/services/rcx/types';
import { ACCENT } from '@/lib/utils';
import { MARKS, PeacockMark } from './brands';

const COPY: Record<ChallengeStep['action'], { title: string; body: string; cta: string; Icon: typeof Play }> = {
  visit_hub:        { title: 'Explore your rewards hub', body: "Take a look around - we'll mark this done as soon as you've browsed your rewards.", cta: 'Browse rewards', Icon: Sparkles },
  redeem_benefit:   { title: 'Redeem any benefit',       body: 'Claim a reward and redeem the code. Any benefit in your list counts.', cta: 'Go to rewards', Icon: Gift },
  activate_peacock: { title: 'Activate Peacock Premium', body: 'Link Peacock to your Xfinity account and start streaming. Included with your plan.', cta: 'Activate Peacock', Icon: Play },
  stream_hours:     { title: 'Keep streaming',           body: 'Watch on Peacock to fill the bar. Progress updates as you go.', cta: 'Open Peacock', Icon: Play },
  add_line:         { title: 'Add a mobile line',        body: 'Unlimited from $25 a month. Add a line and this step completes automatically.', cta: 'Add a line', Icon: Smartphone },
  setup_autopay:    { title: 'Turn on autopay',          body: 'Never miss a bill and save $10 a month while you are at it.', cta: 'Set up autopay', Icon: CreditCard },
  refer_friend:     { title: 'Refer a friend',           body: 'Send your link. When they join, you both get a reward.', cta: 'Send invite', Icon: UserPlus },
  take_quiz:        { title: 'Rate what you watched',    body: 'One quick rating helps us tune what we recommend next.', cta: 'Submit rating', Icon: Star },
};

export function ChallengeAction({ challenge, step, onClose, onComplete }: {
  challenge: Challenge;
  step: ChallengeStep;
  onClose: () => void;
  onComplete: (stepId: string) => Promise<void>;
}) {
  const a = ACCENT[challenge.accent];
  const c = COPY[step.action];
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const Mark = step.brand ? MARKS[step.brand] : null;

  const go = async () => {
    setBusy(true);
    setError('');
    try {
      await onComplete(step.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete this step');
      setBusy(false);
    }
  };

  return (
    <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-grey-90/45 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 18, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .34, ease: [.2, .7, .3, 1] }}
        className="relative w-full max-w-[460px] overflow-hidden rounded-xl bg-white shadow-xfinLg"
      >
        <button onClick={onClose} aria-label="Close"
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full text-grey-50 hover:bg-grey-10 hover:text-grey-90">
          <X size={16} />
        </button>

        <div className="px-7 pb-6 pt-7" style={{ background: a.soft }}>
          <div className="micro mb-2" style={{ color: a.ink }}>{challenge.name}</div>
          <div className="flex items-center gap-3">
            {Mark ? <Mark className="h-9 w-9 shrink-0" /> : (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md" style={{ background: a.hex }}>
                <c.Icon size={17} color={a.text} />
              </div>
            )}
            <h3 className="t-h3 text-grey-90">{c.title}</h3>
          </div>
        </div>

        <div className="space-y-5 p-7">
          <p className="t-sm text-grey-50">{c.body}</p>

          {step.action === 'stream_hours' && step.target != null && (
            <div className="rounded-lg bg-grey-5 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="t-sm font-medium text-grey-90">{step.progress ?? 0} of {step.target} hours</span>
                <PeacockMark className="h-6 w-6" />
              </div>
              <div className="track h-2">
                <motion.div className="h-full rounded-pill" style={{ background: a.hex }}
                  initial={{ width: 0 }} animate={{ width: `${((step.progress ?? 0) / step.target) * 100}%` }}
                  transition={{ duration: .7 }} />
              </div>
            </div>
          )}

          {step.action === 'take_quiz' && (
            <div className="rounded-lg bg-grey-5 p-4">
              <div className="micro mb-2.5 text-grey-50">How was it?</div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}
                    className="transition-transform hover:scale-110">
                    <Star size={26} fill={n <= rating ? a.hex : 'none'} stroke={n <= rating ? a.hex : '#b1b1bd'} strokeWidth={1.6} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step.action === 'refer_friend' && (
            <div className="rounded-lg bg-grey-5 p-4">
              <div className="micro mb-2 text-grey-50">Your invite link</div>
              <div className="rounded-base bg-white px-3 py-2.5 font-mono text-[13px] text-grey-70 ring-1 ring-line">
                xfinity.com/r/DENISE-4KQ2
              </div>
            </div>
          )}

          {step.action === 'add_line' && (
            <div className="flex items-center justify-between rounded-lg bg-grey-5 p-4">
              <div>
                <div className="t-sm font-medium text-grey-90">Unlimited line</div>
                <div className="t-xs text-grey-50">Nationwide 5G · no contract</div>
              </div>
              <div className="t-h3 num text-grey-90">$25<span className="t-xs text-grey-50">/mo</span></div>
            </div>
          )}

          {error && (
            <div className="rounded-base border px-4 py-3.5" style={{ borderColor: '#EB0C3955', background: '#EB0C390D' }}>
              <div className="micro mb-1.5" style={{ color: '#EB0C39' }}>Could not complete this step</div>
              <p className="t-sm text-grey-80">{error}</p>
            </div>
          )}

          <button onClick={go} disabled={busy || (step.action === 'take_quiz' && rating === 0)}
            className="btn w-full text-white disabled:opacity-40"
            style={{ background: a.hex }}>
            {busy ? 'Working…' : <><c.Icon size={16} />{c.cta}</>}
          </button>

          <p className="text-center text-[12px] text-grey-40">
            Completing this counts toward {challenge.name}.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
