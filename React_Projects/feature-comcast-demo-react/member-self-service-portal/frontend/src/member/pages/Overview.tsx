import { useMemo, useState, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowRight, Lock, Flag } from 'lucide-react';
import type { RewardsTab } from './Rewards';
import type { Benefit, Claim, Interest, MemberView } from '@/services/rcx/types';
import { RCX_MODE } from '@/services/rcx';
import { interestFit, presentFor, rankForMember, type RewardItem } from '@/services/rcx/http/liveRewards';
import { ProfileColumn } from '../components/ProfileColumn';
import { InterestsModal } from '../components/InterestsModal';
import { TierWidget, BillingWidget, WalletWidget } from '../components/TopWidgets';
import { ChallengeCard } from '../components/ChallengeCard';
import { BenefitCard } from '../components/BenefitCard';
import { ClaimedCard } from '../components/ClaimedCard';
import { RewardCard } from '../components/RewardCard';
import { RewardClaimSheet } from '../components/RewardClaimSheet';
import { RewardSkeleton } from '../skeletons/OverviewSkeleton';
import { INTEREST_LABEL } from '@/lib/utils';

/** How many catalog items the dashboard shows before "See all". */
const TOP_N = 4;

export function Overview({ view, rewards, onInterests, onAdvance, onClaim, onRedeem, onRefresh, onReload, onGoRewards, onGoShop }: {
  view: MemberView;
  /** the live reward catalog (shared with the Rewards page); null while loading, [] in mock mode */
  rewards: RewardItem[] | null;
  onInterests: (i: Interest[]) => void;
  onAdvance: (stepId: string) => Promise<void>;
  onClaim: (b: Benefit) => void;
  onRedeem: (c: Claim) => void;
  onRefresh: () => void | Promise<void>;
  /** reload this page behind its skeleton - run once a claim sheet is dismissed after a successful claim */
  onReload?: () => void | Promise<void>;
  onGoRewards: (tab?: RewardsTab) => void;
  onGoShop: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [claiming, setClaiming] = useState<RewardItem | null>(null);
  // A claim refreshes the view silently while its sheet shows the code;
  // closing the sheet then reloads the dashboard behind its skeleton.
  const claimed = useRef(false);

  // Mock mode keeps its own claimable-benefit model; live mode reads the
  // single eligibility list (Presentment), ranked for this member.
  const live = RCX_MODE === 'http';
  const active = view.claims.filter((c) => c.status === 'active').slice(0, 2);
  const ready = view.available.slice(0, TOP_N - active.length);

  const { top, eligibleCount, matched, heldById } = useMemo(() => {
    if (!rewards) return { top: [], eligibleCount: 0, matched: [] as Interest[], heldById: new Map<string, { code: string | null; expiresOn: string | null; count: number }>() };
    const m = view.member;
    // The dashboard shows everything the member is eligible for, held or
    // not (the Rewards page is where held ones move to the wallet tab), so
    // the wallet is not passed in here; a held one just carries its code.
    // Live mode: exactly what Get Benefits returned, in its order and
    // nothing else, so the count here matches the ranker's list (a ranked
    // reward the member cannot claim is still shown, without a Claim
    // button). Without a ranker answer (mock mode) the local tier check applies.
    const pz = view.homePresentment;
    const ranked = pz
      ? rewards.filter((r) => !!pz.byId[r.id]).sort((a, b) => pz.byId[a.id].rank - pz.byId[b.id].rank)
      : rankForMember(rewards, m, view.homePresentment);
    const now = new Date();
    const heldById = new Map<string, { code: string | null; expiresOn: string | null; count: number }>();
    for (const er of view.earnedRewards) {
      if (er.usesLeft <= 0 || (er.expiresOn && new Date(er.expiresOn) < now)) continue;
      const item = rewards.find((r) => (er.policyId && r.id === er.policyId) || (er.upc && r.code === er.upc));
      if (!item) continue;
      const cur = heldById.get(item.id);
      if (cur) cur.count += 1; else heldById.set(item.id, { code: er.code ?? null, expiresOn: er.expiresOn ?? null, count: 1 });
    }
    // Which declared interests a shown item actually names - for the subtitle.
    // Every card the Home Page slate returned, wrapping onto more rows; the
    // profile's size for that surface is the only cap.
    const matched = (m.interests ?? []).filter((i) => ranked.some((r) => interestFit(r, i) >= 2));
    return { top: ranked, eligibleCount: ranked.length, matched, heldById };
  }, [rewards, view.member, view.homePresentment, view.earnedRewards]);

  // The tiles are the ranker's Home Page slate (its top few); the number a
  // member cares about is the All Benefits count, the same figure the
  // Rewards tab shows, so both are said.
  const totalAvailable = view.presentment
    ? (rewards ?? []).filter((r) => r.kind !== 'coupon' && !!view.presentment!.byId[r.id]).length
    : eligibleCount;
  const rewardsSub = rewards === null
    ? 'Loading what you can claim'
    : totalAvailable === 0
      ? 'Nothing to claim right now'
      : [
          eligibleCount < totalAvailable ? `Top ${eligibleCount} for you` : `${eligibleCount} for you`,
          `${totalAvailable} available`,
          matched.length > 0 ? `picked for ${matched.map((i) => INTEREST_LABEL[i]).join(' and ')}` : null,
        ].filter(Boolean).join(' · ');

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-7">
      <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">
        {/* ---------- left 25% ---------- */}
        <div className="lg:sticky lg:top-[84px]">
          <ProfileColumn view={view} onEditInterests={() => setEditing(true)} />
        </div>

        {/* ---------- right 75% ---------- */}
        <div className="space-y-6">
          {/* row 1 - three widgets */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <TierWidget view={view} />
            <BillingWidget view={view} />
            <WalletWidget view={view} onOpen={() => onGoRewards('wallet')} />
          </div>

          {/* row 2 - challenges, each full width (the program runs one at a time).
              The section stays even with none, so the member knows where a
              challenge will appear rather than wondering if it's missing. */}
          {(() => {
            const n = view.challenges.length;
            const done = view.challenges.reduce((t, c) => t + c.steps.filter((s) => s.complete).length, 0);
            const total = view.challenges.reduce((t, c) => t + c.steps.length, 0);
            return (
              <section className="py-2.5">
                <Header
                  title={n <= 1 ? 'Your challenge' : 'Challenges'}
                  sub={n === 0 ? 'No challenge is running for you right now' : `${done} of ${total} steps done${n > 1 ? ` across ${n} challenges` : ''}`}
                />
                {n === 0 ? (
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line bg-white/60 px-6 py-10 text-center">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-purple-5 text-purple-60">
                      <Flag size={18} />
                    </span>
                    <div>
                      <div className="t-h4 text-grey-90">No active challenge</div>
                      <p className="t-sm mx-auto mt-1 max-w-md text-grey-50">
                        Challenges start from things you do on your account, like visiting the Rewards Hub. When one starts, its steps and reward show up here.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {view.challenges.map((ch, i) => (
                      <ChallengeCard key={ch.id} challenge={ch} index={i}
                        onAct={(_c, _s, target) => {
                          if (target.page === 'shop') onGoShop();
                          else if (target.page === 'rewards') onGoRewards(target.tab);
                          else window.scrollTo({ top: 0, behavior: 'smooth' });
                        }} />
                    ))}
                  </div>
                )}
              </section>
            );
          })()}

          {/* row 3 - what the member can claim today. Live: the top of the
              single eligibility list, ranked by tier fit and interests. */}
          {live ? (
            <section>
              <Header
                title="Rewards & benefits"
                sub={rewardsSub}
                action={<button onClick={() => onGoRewards()} className="inline-flex items-center gap-1 text-[13.5px] font-medium text-blue-60 hover:underline">
                  See all <ArrowRight size={14} />
                </button>}
              />
              {rewards === null ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[0, 1, 2].map((i) => <RewardSkeleton key={i} />)}
                </div>
              ) : top.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {top.map((item, i) => (
                    <RewardCard key={item.id} item={item} index={i} onClaim={setClaiming} held={heldById.get(item.id)} onOpenWallet={() => onGoRewards('wallet')} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line px-6 py-10 text-center">
                  <Lock size={18} className="text-grey-30" />
                  <p className="t-sm max-w-md text-grey-50">
                    {rewards.length === 0
                      ? "Couldn't load rewards from RCX right now."
                      : 'Nothing to claim right now - check back soon.'}
                  </p>
                </div>
              )}
            </section>
          ) : (
            <section>
              <Header
                title="Benefits"
                sub={`${view.available.length} available · ${active.length} active`}
                action={<button onClick={() => onGoRewards()} className="inline-flex items-center gap-1 text-[13.5px] font-medium text-blue-60 hover:underline">
                  See all <ArrowRight size={14} />
                </button>}
              />
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {active.map((c, i) => <ClaimedCard key={c.id} claim={c} index={i} compact onRedeem={onRedeem} />)}
                {ready.map((b, i) => (
                  <BenefitCard key={b.id} benefit={b} index={active.length + i}
                    onClaim={onClaim} reason={view.reasons[b.id]} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <AnimatePresence>
        {editing && (
          <InterestsModal member={view.member} onClose={() => setEditing(false)} onSave={onInterests} />
        )}
        {claiming && (
          <RewardClaimSheet
            item={claiming}
            member={view.member}
            onClose={() => { setClaiming(null); if (claimed.current) { claimed.current = false; void onReload?.(); } }}
            onClaimed={() => { claimed.current = true; return onRefresh(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const Header = ({ title, sub, action }: { title: string; sub: string; action?: React.ReactNode }) => (
  <div className="mb-3.5 flex flex-wrap items-end justify-between gap-2">
    <div>
      <h2 className="t-h3 text-grey-90">{title}</h2>
      <p className="t-xs mt-0.5 text-grey-50">{sub}</p>
    </div>
    {action}
  </div>
);
