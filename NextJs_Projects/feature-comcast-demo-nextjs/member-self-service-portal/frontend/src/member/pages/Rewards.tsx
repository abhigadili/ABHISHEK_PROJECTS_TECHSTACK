import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Sparkles, Wallet, LayoutGrid, Ticket } from 'lucide-react';
import type { EarnedReward, MemberView } from '@/services/rcx/types';
import { RCX_MODE } from '@/services/rcx';
import { presentFor, type RewardItem } from '@/services/rcx/http/liveRewards';
import { TIER_STYLE } from '@/lib/utils';
import { RewardCard } from '../components/RewardCard';
import { RewardClaimSheet } from '../components/RewardClaimSheet';
import { EarnedRewardCard } from '../components/EarnedRewardCard';
import { FilterChips } from '../components/FilterChips';
import { PageTabs } from '../components/PageTabs';
import { RewardListSkeleton } from '../skeletons/RewardsSkeleton';
import { RefreshButton } from '../components/RefreshButton';
import { useAppBarHeight, useScrolled } from '@/hooks/useStickyBar';

// Display order for the tenant's categories; anything new sorts to the end.
// The tenant split Entertainment into Movies / Streaming / Gaming on
// 2026-09-03 while keeping Entertainment for the cross-partner items.
export type RewardsTab = 'available' | 'wallet' | 'offers';

const CATEGORY_ORDER = ['Entertainment', 'Movies', 'Streaming', 'Gaming', 'Connectivity', 'Sports', 'Support', 'Coupons'];
const CATEGORY_SUB: Record<string, string> = {
  Entertainment: 'Experiences and passes from our partners',
  Movies: 'Movie nights and rentals',
  Streaming: 'Streaming credits and included services',
  Gaming: 'Game passes and gaming perks',
  Connectivity: 'Credits and upgrades on your Xfinity services',
  Sports: 'Game-day experiences',
  Support: 'Priority help when you need it',
  Coupons: 'Codes you can use today',
};

/**
 * One list: everything this member is eligible for right now - rewards,
 * included benefits and offers together, featured first, then by category -
 * and, below it, what the next tiers unlock. Eligibility is the reward's own
 * tier/claimability config (see liveRewards.isEligible); claiming opens the
 * claim sheet.
 */
export function Rewards({ view, items, initialTab = 'available', onTabChange, onRefresh, onReload }: {
  view: MemberView;
  /** the catalog, loaded once by App and shared with Overview; null while loading */
  items: RewardItem[] | null;
  /** which tab to open on - the dashboard's wallet tile links straight to the wallet */
  initialTab?: RewardsTab;
  /** the member switched tabs - App mirrors it into the URL so a reload lands on the same tab */
  onTabChange?: (tab: RewardsTab) => void;
  onRefresh: () => void | Promise<void>;
  /** the page's refresh button: catalog, ranked list and wallet again, behind the skeleton */
  onReload?: () => void | Promise<void>;
}) {
  const { member } = view;
  const [claiming, setClaiming] = useState<RewardItem | null>(null);
  const [category, setCategory] = useState('all');
  const [tab, setTab] = useState<RewardsTab>(initialTab);
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  // A held reward on the Available tab sends the member to its wallet copy.
  const openWallet = () => { setTab('wallet'); onTabChange?.('wallet'); };
  const scrolled = useScrolled();
  const appBarHeight = useAppBarHeight();

  // The wallet tab is every unused reward instance the program holds for the
  // member - claimed here, issued by a challenge or a promotion alike -
  // grouped by policy so nine copies of one reward read as one card with
  // a count, not nine cards. Each group shows its soonest-expiring code.
  const wallet = useMemo(() => {
    const groups = new Map<string, { rewards: EarnedReward[]; item: RewardItem | null }>();
    for (const er of view.earnedRewards) {
      const item = (items ?? []).find((r) => (er.policyId && r.id === er.policyId) || (er.upc && r.code === er.upc)) ?? null;
      const key = item?.id ?? er.policyId ?? er.upc ?? er.name;
      const g = groups.get(key) ?? { rewards: [], item };
      g.rewards.push(er);
      groups.set(key, g);
    }
    const byExpiry = (a: EarnedReward, b: EarnedReward) =>
      (a.expiresOn ? new Date(a.expiresOn).getTime() : Infinity) - (b.expiresOn ? new Date(b.expiresOn).getTime() : Infinity);
    return [...groups.values()]
      .map((g) => ({ ...g, rewards: g.rewards.sort(byExpiry) }))
      .sort((a, b) => (a.item?.name ?? a.rewards[0].name).localeCompare(b.item?.name ?? b.rewards[0].name));
  }, [view.earnedRewards, items]);
  // The tab counts what the member sees - one card per reward, however
  // many copies of it the program holds.
  const walletCount = wallet.length;

  const { featured, groups, eligible, eligibleCount, offers, offersLabel, heldOffers, heldById } = useMemo(() => {
    const all = items ?? [];
    const pz = view.presentment;
    // Available to you is exactly what Get Benefits returned for the
    // "All Benefits" surface, in its order: no claimable filter, no tier
    // check, no catalog scan (Emil, 2026-09-09). A reward the member
    // already holds stays in the list carrying its wallet code, and one
    // issued automatically shows without a Claim button. Only without a
    // ranker answer (mock mode) does the local check apply.
    const couponPolicies = all.filter((i) => i.kind === 'coupon');
    const now = new Date();
    // Wallet instances by policy, so a held reward's card shows its code and expiry.
    const heldById = new Map<string, { code: string | null; expiresOn: string | null; count: number }>();
    for (const er of view.earnedRewards) {
      if (er.usesLeft <= 0 || (er.expiresOn && new Date(er.expiresOn) < now)) continue;
      const item = all.find((r) => (er.policyId && r.id === er.policyId) || (er.upc && r.code === er.upc));
      if (!item) continue;
      const cur = heldById.get(item.id);
      if (cur) cur.count += 1; else heldById.set(item.id, { code: er.code ?? null, expiresOn: er.expiresOn ?? null, count: 1 });
    }
    const eligible = pz
      ? all.filter((r) => r.kind !== 'coupon' && !!pz.byId[r.id]).sort((a, b) => pz.byId[a.id].rank - pz.byId[b.id].rank)
      : presentFor(all, member.tier).eligible.filter((i) => i.kind !== 'coupon');
    const featured = eligible.filter((i) => i.featured);
    const rest = eligible.filter((i) => !i.featured);
    const byCategory = new Map<string, RewardItem[]>();
    for (const i of rest) byCategory.set(i.category, [...(byCategory.get(i.category) ?? []), i]);
    const groups = [...byCategory.entries()]
      .map(([category, list]) => ({ category, list }))
      .sort((a, b) => {
        const ai = CATEGORY_ORDER.indexOf(a.category), bi = CATEGORY_ORDER.indexOf(b.category);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });
    // The tab is named after the policies' own subtype ("Coupon" -> "Coupons").
    const offersLabel = `${couponPolicies[0]?.subType ?? 'Coupon'}s`;
    // Offer instances issued to this member, grouped by policy like the wallet.
    const heldOffers = new Map<string, { code: string | null; expiresOn: string | null; count: number }>();
    for (const eo of view.earnedOffers ?? []) {
      if (eo.usesLeft <= 0 || (eo.expiresOn && new Date(eo.expiresOn) < now)) continue;
      const item = couponPolicies.find((r) => (eo.policyId && r.id === eo.policyId) || (eo.upc && r.code === eo.upc));
      if (!item) continue;
      const cur = heldOffers.get(item.id);
      if (cur) cur.count += 1; else heldOffers.set(item.id, { code: eo.code ?? null, expiresOn: eo.expiresOn ?? null, count: 1 });
    }
    const offers = couponPolicies.filter((i) => heldOffers.has(i.id));
    return { featured, groups, eligible, eligibleCount: eligible.length, offers, offersLabel, heldOffers, heldById };
  }, [items, member.tier, view.presentment, view.earnedRewards, view.earnedOffers]);

  const t = TIER_STYLE[member.tier];

  // Category chips: only categories with something claimable now, in the
  // tenant's category order - a chip that would open an empty section is
  // noise. Locked items still show under "Unlock more" on All.
  const byOrder = (a: string, b: string) => {
    const ai = CATEGORY_ORDER.indexOf(a), bi = CATEGORY_ORDER.indexOf(b);
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  };
  const allCategories = [...new Set(eligible.map((i) => i.category))].sort(byOrder);
  const filterOptions = [
    { id: 'all', label: 'All', count: eligibleCount },
    ...allCategories.map((c) => ({ id: c, label: c, count: eligible.filter((i) => i.category === c).length })),
  ];
  // With a category picked, its featured items lead its own section.
  const inCat = <T extends RewardItem>(list: T[]) => list.filter((i) => i.category === category);
  const showAll = category === 'all';
  const shownFeatured = showAll ? featured : [];
  const shownGroups = showAll
    ? groups
    : inCat(eligible).length > 0 ? [{ category, list: inCat(eligible) }] : [];

  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-9 pt-5">
      {/* sticky page header with the category filter, pinned under the (measured) app bar */}
      <div
        style={{ top: appBarHeight }}
        className={`sticky z-20 -mx-6 mb-8 border-b bg-grey-5/95 px-6 backdrop-blur-sm transition-colors ${
          scrolled ? 'border-line' : 'border-transparent'
        }`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4 pt-4 pb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="t-h1 text-grey-90">Rewards</h1>
              {onReload && <RefreshButton busy={items === null} onClick={() => void onReload()} label="Refresh rewards" />}
            </div>
            <p className="t-body mt-1 text-grey-50">
              Everything you're eligible for as a{' '}
              <span className="font-medium" style={{ color: t.ink }}>{member.tier}</span> member.
            </p>
          </div>
          {items && items.length > 0 && (
            <span className="chip px-3 py-1.5 text-[12.5px]" style={{ background: t.alt, color: t.ink }}>
              {eligibleCount} available to you
            </span>
          )}
        </div>
        <PageTabs
          label="Rewards sections"
          layoutId="rewards-tab-underline"
          value={tab}
          onChange={(t) => { setTab(t); onTabChange?.(t); }}
          tabs={[
            { id: 'available', label: 'Available to you', count: eligibleCount, Icon: LayoutGrid },
            { id: 'wallet', label: 'In your wallet', count: walletCount, Icon: Wallet },
            { id: 'offers', label: offersLabel, count: offers.length, Icon: Ticket },
          ]}
        />
        {tab === 'available' && allCategories.length > 1 && (
          <div className="pt-3 pb-3">
            <FilterChips options={filterOptions} value={category} onChange={setCategory} label="Reward categories" />
          </div>
        )}
      </div>

      {tab === 'offers' ? (
        items === null ? (
          <RewardListSkeleton />
        ) : offers.length === 0 ? (
          <Empty>No {offersLabel.toLowerCase()} for your account right now.</Empty>
        ) : (
          <section>
            <SectionHeader
              icon={<Ticket size={15} className="text-purple-60" />}
              title={offersLabel}
              sub={CATEGORY_SUB[offersLabel] ?? 'Codes you can use today'}
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((item, i) => (
                <RewardCard key={item.id} item={item} index={i} held={heldOffers.get(item.id)} />
              ))}
            </div>
          </section>
        )
      ) : tab === 'wallet' ? (
        items === null ? (
          <RewardListSkeleton />
        ) : wallet.length === 0 ? (
          <Empty>Nothing in your wallet yet. Claim a reward from the list and it will show up here with its code.</Empty>
        ) : (
          <section>
            <SectionHeader
              icon={<Wallet size={15} className="text-purple-60" />}
              title="Ready to use"
              sub="Claimed, earned or given to you - each with its own code"
            />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {wallet.map((g, i) => g.item ? (
                <RewardCard key={g.item.id} item={g.item} index={i}
                  held={{ code: g.rewards[0].code, expiresOn: g.rewards[0].expiresOn, count: g.rewards.length }} />
              ) : (
                <EarnedRewardCard key={g.rewards[0].id} reward={g.rewards[0]} index={i} />
              ))}
            </div>
          </section>
        )
      ) : items === null ? (
        <RewardListSkeleton />
      ) : items.length === 0 ? (
        <Empty>
          {RCX_MODE === 'http'
            ? "Couldn't load rewards from RCX right now."
            : 'Rewards load from RCX live - switch to live mode to see them.'}
        </Empty>
      ) : (
        <div className="space-y-10">
          {shownFeatured.length > 0 && (
            <section>
              <SectionHeader
                icon={<Sparkles size={15} className="text-purple-60" />}
                title="Featured for you"
                sub="Picked for your tier and services"
              />
              <div className="grid gap-5 lg:grid-cols-2">
                {shownFeatured.map((item, i) => (
                  <RewardCard key={item.id} item={item} index={i} featured onClaim={setClaiming} held={heldById.get(item.id)} onOpenWallet={openWallet} />
                ))}
              </div>
            </section>
          )}

          {shownGroups.map(({ category, list }) => (
            <section key={category}>
              <SectionHeader title={category} sub={CATEGORY_SUB[category] ?? ''} />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((item, i) => (
                  <RewardCard key={item.id} item={item} index={i} onClaim={setClaiming} held={heldById.get(item.id)} onOpenWallet={openWallet} />
                ))}
              </div>
            </section>
          ))}

          {eligibleCount === 0 && showAll && (
            <Empty>Nothing is open to you right now.</Empty>
          )}
          {!showAll && shownGroups.length === 0 && (
            <Empty>Nothing in {category} is open to you right now.</Empty>
          )}

        </div>
      )}

      <AnimatePresence>
        {claiming && (
          <RewardClaimSheet
            item={claiming}
            member={member}
            onClose={() => setClaiming(null)}
            // A claim reloads this tab behind its skeleton (catalog, wallet
            // and the member view together) - see App.reloadPage.
            onClaimed={onRefresh}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const SectionHeader = ({ title, sub, icon }: { title: string; sub: string; icon?: React.ReactNode }) => (
  <div className="mb-3.5">
    <h2 className="t-h3 flex items-center gap-2 text-grey-90">{icon}{title}</h2>
    {sub && <p className="t-xs mt-0.5 text-grey-50">{sub}</p>}
  </div>
);

const Empty = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-lg border border-dashed border-line px-6 py-16 text-center">
    <p className="t-sm text-grey-50">{children}</p>
  </div>
);
