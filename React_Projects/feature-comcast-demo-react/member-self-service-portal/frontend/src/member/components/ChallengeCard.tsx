import { motion } from 'framer-motion';
import {
  ArrowRight, Check, Clock, Compass, CreditCard, Gift, Play, Smartphone, Star, Trophy, UserPlus,
} from 'lucide-react';
import type { Challenge, ChallengeStep, StepTarget } from '@/services/rcx/types';
import { ACCENT, daysLeft } from '@/lib/utils';
import { MARKS } from './brands';

type AccentSpec = { hex: string; ink: string; soft: string; text: string };
/** Default call to action per action, for steps that carry none of their own (mock mode). */
const STEP_CTA: Record<ChallengeStep['action'], { label: string; target: StepTarget }> = {
  visit_hub:        { label: 'Visit Rewards',          target: { page: 'rewards' } },
  redeem_benefit:   { label: 'Go to Rewards',          target: { page: 'rewards', tab: 'available' } },
  activate_peacock: { label: 'Activate on Rewards',    target: { page: 'rewards' } },
  stream_hours:     { label: 'Open the Shop',          target: { page: 'shop' } },
  add_line:         { label: 'Add a line in the Shop', target: { page: 'shop' } },
  setup_autopay:    { label: 'Go to billing',          target: { page: 'overview' } },
  refer_friend:     { label: 'Go to Rewards',          target: { page: 'rewards' } },
  take_quiz:        { label: 'Go to Rewards',          target: { page: 'rewards' } },
};
/** A step's own cta/target (from the goal's rule) wins; otherwise the per-action default. */
export const stepCta = (s: ChallengeStep): { label: string; target: StepTarget } =>
  s.cta && s.goTo ? { label: s.cta, target: s.goTo } : STEP_CTA[s.action] ?? { label: 'Go to Rewards', target: { page: 'rewards' } };

/** Icon per action, used when a step has no brand mark of its own. */
const ACTION_ICON: Record<ChallengeStep['action'], typeof Gift> = {
  visit_hub: Compass,
  redeem_benefit: Gift,
  activate_peacock: Play,
  stream_hours: Play,
  add_line: Smartphone,
  setup_autopay: CreditCard,
  refer_friend: UserPlus,
  take_quiz: Star,
};

/**
 * One challenge, full width: a brief on the left (what it is, what you get,
 * how long is left) and a checklist of its steps on the right. The
 * program's goals are not sequential - a member can do them in any order -
 * so each open step carries its own button, the one place to act on it,
 * and a finished step shows Done. In live mode the button's label and
 * destination come off the goal's own rule (Rewards for the hub visit, a
 * redeem and Peacock, the Shop for a product add); the per-action defaults
 * below only cover steps without one.
 */
export function ChallengeCard({ challenge: ch, onAct, index = 0 }: {
  challenge: Challenge;
  onAct: (ch: Challenge, step: ChallengeStep, target: StepTarget) => void;
  index?: number;
}) {
  const a = ACCENT[ch.accent];
  const steps = ch.steps;
  const total = steps.length;
  const stepsComplete = steps.filter((s) => s.complete).length;
  const complete = total > 0 && stepsComplete === total;
  const left = daysLeft(ch.endsAt);

  // Weight each step by its own target so a repeating goal's partial
  // progress counts (see the earlier "0/1 while the step says 1/4" fix).
  const unitsTotal = steps.reduce((n, s) => n + (s.target ?? 1), 0);
  const unitsDone = steps.reduce((n, s) => n + (s.complete ? (s.target ?? 1) : (s.progress ?? 0)), 0);
  const pct = unitsTotal > 0 ? unitsDone / unitsTotal : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .45, delay: index * .06, ease: [.2, .7, .3, 1] }}
      className="card overflow-hidden"
    >
      <div className="grid lg:grid-cols-[minmax(280px,360px)_1fr]">
        {/* ---------- brief ---------- */}
        <div className="relative flex flex-col gap-5 p-6 lg:p-7" style={{ background: a.soft }}>
          <div className="pointer-events-none absolute inset-0" style={{
            background: `radial-gradient(120% 90% at 0% 0%, ${a.hex}24 0%, transparent 60%)`,
          }} />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="micro" style={{ color: a.ink }}>Challenge</span>
              <span className="chip bg-white/80 px-2 py-0.5 text-[11px] text-grey-70">
                <Clock size={11} />
                {complete ? 'Completed' : `${left} day${left === 1 ? '' : 's'} left`}
              </span>
            </div>
            <h3 className="t-h2 mt-3 text-grey-90" style={{ textWrap: 'balance' }}>{ch.name}</h3>
            <p className="t-sm mt-2 text-grey-60">{ch.description}</p>
          </div>

          <div className="relative mt-auto rounded-md bg-white/85 p-4 ring-1 ring-white">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full" style={{ background: a.hex }}>
                <Trophy size={18} color={a.text} />
              </span>
              <div className="min-w-0">
                <div className="micro text-grey-50">Your reward</div>
                <div className="t-h4 truncate text-grey-90">{ch.rewardLabel}</div>
              </div>
            </div>
            <p className="t-xs mt-2.5 text-grey-50">
              {complete
                ? 'Unlocked. It has been issued to your account.'
                : `Finish all ${total} steps within ${ch.windowDays} days to unlock it.`}
            </p>
          </div>
        </div>

        {/* ---------- steps ---------- */}
        <div className="flex flex-col p-6 lg:p-7">
          <div className="flex items-baseline justify-between gap-3">
            <span className="micro text-grey-50">
              {complete ? 'All steps complete' : `${stepsComplete} of ${total} done · any order`}
            </span>
            <span className="t-sm num font-semibold" style={{ color: complete ? a.ink : '#141417' }}>
              {unitsDone}<span className="text-grey-40">/{unitsTotal}</span>
            </span>
          </div>
          <div className="track mt-2 h-2">
            <motion.div className="h-full rounded-pill" style={{ background: a.hex }}
              initial={{ width: 0 }} animate={{ width: `${pct * 100}%` }}
              transition={{ duration: .7, ease: [.2, .7, .3, 1] }} />
          </div>

          {/* one row per step: status, what to do, and the one place to do it */}
          <ol className="mt-5 divide-y divide-line">
            {steps.map((s) => (
              <StepRow key={s.id} step={s} accent={a} onAct={() => !s.complete && onAct(ch, s, stepCta(s).target)} />
            ))}
          </ol>

          {complete && (
            <div className="mt-5 flex items-center gap-3 rounded-md px-4 py-3 text-white"
              style={{ background: `linear-gradient(90deg, ${a.hex}, ${a.ink})` }}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20">
                <Trophy size={16} />
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold">{ch.rewardLabel} is ready</div>
                <div className="text-[12px] opacity-85">Issued to your account and ready to use.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function StepRow({ step: s, accent: a, onAct }: {
  step: ChallengeStep;
  accent: AccentSpec;
  onAct: () => void;
}) {
  const Mark = s.brand ? MARKS[s.brand] : null;
  const Icon = ACTION_ICON[s.action] ?? Gift;
  const measurable = s.target != null;
  const done = s.complete;
  const cta = stepCta(s);

  return (
    <li className="flex items-center gap-4 py-3.5 first:pt-1 last:pb-0">
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full"
        style={{
          background: done ? a.hex : '#fff',
          boxShadow: done ? 'none' : `inset 0 0 0 2px ${a.hex}`,
          color: done ? a.text : a.ink,
        }}
      >
        {done
          ? <Check size={16} strokeWidth={2.5} />
          : Mark
            ? <Mark className="h-5 w-5" />
            : <Icon size={16} />}
      </span>

      <div className="min-w-0 flex-1">
        <div className={`text-[13.5px] font-semibold leading-snug ${done ? 'text-grey-40 line-through' : 'text-grey-90'}`}>
          {s.label}
        </div>
        {!done && <div className="mt-0.5 text-[12px] leading-snug text-grey-60">{s.hint}</div>}
        {!done && measurable && (
          <div className="mt-2 flex items-center gap-1.5">
            <span className="track h-1 w-24 bg-grey-10">
              <span className="block h-full rounded-pill"
                style={{ width: `${((s.progress ?? 0) / s.target!) * 100}%`, background: a.hex }} />
            </span>
            <span className="text-[10.5px] text-grey-40 num">{s.progress ?? 0}/{s.target}</span>
          </div>
        )}
      </div>

      {done ? (
        <span className="chip shrink-0 px-2.5 py-1 text-[11.5px] font-medium" style={{ background: a.soft, color: a.ink }}>
          Done
        </span>
      ) : (
        <button type="button" onClick={onAct}
          className="btn btn-sm shrink-0 whitespace-nowrap text-white" style={{ background: a.hex }}>
          {cta.label}
          <ArrowRight size={14} />
        </button>
      )}
    </li>
  );
}
