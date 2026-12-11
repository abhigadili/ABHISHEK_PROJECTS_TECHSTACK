'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clearRefCache } from '@/services/rcx/http/refCache';
import type { Benefit, Claim, Interest, MemberView, OrderCoupon, OrderLine } from '@/services/rcx/types';
import { fetchRoster, listRewards, memberClient, RCX_MODE, type RewardItem } from '@/services/rcx';
import { useDemoStore } from '@/store/demoStore';
import { useRcxRevision } from '@/hooks/useRcx';
import { Shell, type Page } from './member/Shell';
import { Overview } from './member/pages/Overview';
import { Rewards, type RewardsTab } from './member/pages/Rewards';
import { Activity } from './member/pages/Activity';
import { Shop } from './member/pages/Shop';
import { ClaimFlow } from './member/components/ClaimFlow';
import { DemoControl } from './demo/DemoControl';
import { OverviewSkeleton } from './member/skeletons/OverviewSkeleton';
import { RewardsSkeleton } from './member/skeletons/RewardsSkeleton';
import { ShopSkeleton } from './member/skeletons/ShopSkeleton';
import { ActivitySkeleton } from './member/skeletons/ActivitySkeleton';

/** Minimum time a skeleton stays visible, so fast mock responses don't just flash. */
const MIN_SKELETON_MS = 500;

const PAGES: Page[] = ['overview', 'shop', 'rewards', 'activity'];
const pageFromHash = (hash: string): Page => {
  const h = hash.replace(/^#/, '') as Page;
  return PAGES.includes(h) ? h : 'overview';
};

export default function App() {
  const memberId = useDemoStore((s) => s.activeMemberId);
  const rev = useRcxRevision();
  // The tab is mirrored into the URL hash (#shop, #rewards, ...) with a
  // history entry per change, so the browser's Back and Forward move
  // between tabs and a reload lands on the tab that was open.
  const [page, setPageState] = useState<Page>(() => pageFromHash(window.location.hash));
  // The push is a side effect, so it lives outside the state updater
  // (React runs updaters twice in development, which would double the entry).
  const pageRef = useRef(page);
  pageRef.current = page;
  const setPage = useCallback((p: Page) => {
    if (p !== pageRef.current) window.history.pushState({ page: p }, '', `#${p}`);
    setPageState(p);
  }, []);
  useEffect(() => {
    window.history.replaceState({ page }, '', `#${page}`);
    const onPop = (e: PopStateEvent) => setPageState((e.state?.page as Page | undefined) ?? pageFromHash(window.location.hash));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Every tab is one long page and the window is the scroll container, so a
  // tab change starts at the top instead of wherever the last tab was left.
  useLayoutEffect(() => { window.scrollTo({ top: 0 }); }, [page]);
  // Selecting a tab, or finishing an action on it (a claim, a purchase, an
  // interests change), re-reads that tab's data from the API behind its
  // skeleton - nothing is shown from a cache. The first paint is covered by
  // the member load below.
  const [pageLoading, setPageLoading] = useState(false);
  const firstPage = useRef(true);
  const [rewardsTab, setRewardsTab] = useState<RewardsTab>('available');
  const goRewards = useCallback((tab?: RewardsTab) => { setRewardsTab(tab ?? 'available'); setPage('rewards'); }, []);
  const [view, setView] = useState<MemberView | null>(null);
  const [switching, setSwitching] = useState(true);
  const [claiming, setClaiming] = useState<Benefit | null>(null);
  // The reward catalog isn't member-specific (eligibility is applied per
  // member on read), so it loads once and is shared by Overview and Rewards.
  const [rewards, setRewards] = useState<RewardItem[] | null>(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const lastRev = useRef(rev);
  // One in-flight member load per id: React's dev StrictMode runs effects
  // twice, which otherwise doubles a ten-call load against the tenant.
  const inflight = useRef<Map<string, Promise<MemberView>>>(new Map());
  const loadView = useCallback((id: string) => {
    const existing = inflight.current.get(id);
    if (existing) return existing;
    const p = memberClient.getMemberView(id)
      .finally(() => { inflight.current.delete(id); });
    inflight.current.set(id, p);
    return p;
  }, []);
  // Activity history is slow and not needed to paint the dashboard - fetched
  // once the view is up and merged in when it lands.
  const loadLedger = useCallback(async (id: string) => {
    setLedgerLoading(true);
    try {
      const ledger = await memberClient.getLedger(id);
      setView((v) => (!v || v.member.id !== id ? v : { ...v, ledger }));
    } catch (err) {
      console.warn('Failed to load activity history:', err);
    } finally {
      setLedgerLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    listRewards()
      .then((r) => { if (!cancelled) setRewards(r); })
      .catch((err) => { console.warn('Failed to load the reward catalog:', err); if (!cancelled) setRewards([]); });
    return () => { cancelled = true; };
  }, []);

  /**
   * Per-page refresh buttons. Each re-reads only what its page shows, for
   * the member on screen, behind that page's own skeleton. Nothing else
   * on the app is touched.
   */
  const refreshRewards = useCallback(async () => {
    setRewards(null); // the Rewards page shows its skeleton while items are null
    try {
      const [catalog, slice] = await Promise.all([listRewards(true), memberClient.getRewardsSlice(memberId)]);
      setRewards(catalog);
      setView((v) => (v && v.member.id === memberId ? { ...v, presentment: slice.presentment, earnedRewards: slice.earnedRewards, earnedOffers: slice.earnedOffers } : v));
    } catch (err) {
      console.warn('Rewards refresh failed:', err);
      setRewards([]);
    }
  }, [memberId]);
  const refreshActivity = useCallback(async () => {
    setView((v) => (v && v.member.id === memberId ? { ...v, ledger: [] } : v)); // empty + loading = the page's skeleton
    await loadLedger(memberId);
  }, [memberId, loadLedger]);

  /** Silent, in-place refresh after a mutation - no skeleton, view swaps directly. */
  const refresh = useCallback(async () => {
    setView(await loadView(memberId));
    void loadLedger(memberId);
  }, [memberId, loadView, loadLedger]);

  /**
   * Re-read the given tab (default: the one on screen) behind its skeleton.
   * Rewards and Activity draw their own skeletons and stay mounted, so a
   * claim sheet open on Rewards survives the reload; Overview and Shop are
   * swapped for the page skeleton.
   */
  const reloadPage = useCallback(async (p: Page = page) => {
    clearRefCache();
    try {
      if (p === 'rewards') {
        const [, v] = await Promise.all([refreshRewards(), loadView(memberId)]);
        setView(v);
      } else if (p === 'activity') {
        await refreshActivity();
      } else {
        setPageLoading(true);
        if (p === 'overview') {
          const [v] = await Promise.all([loadView(memberId), refreshRewards()]);
          setView(v);
        } else {
          // Shop: the member view for ownership; the page re-reads its own catalog on mount.
          setView(await loadView(memberId));
        }
      }
    } catch (err) {
      console.warn('Tab refresh failed:', err);
    } finally {
      setPageLoading(false);
    }
  }, [page, memberId, loadView, refreshRewards, refreshActivity]);

  useEffect(() => {
    if (firstPage.current) { firstPage.current = false; return; }
    if (switching || !view) return;
    void reloadPage(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // Initial boot + persona switch: the page skeleton until the live read
  // lands, floored at MIN_SKELETON_MS so it reads as an intentional load,
  // not a flicker. Every load is a live read of RCX - a reload, a persona
  // switch - nothing is painted from a cache.
  useEffect(() => {
    let cancelled = false;
    setSwitching(true);
    const t0 = performance.now();
    (async () => {
      let v: MemberView | null = null;
      try {
        v = await loadView(memberId);
      } catch (err) {
        console.warn('Failed to load the member:', err);
      }
      if (!v || cancelled) return;
      const remain = MIN_SKELETON_MS - (performance.now() - t0);
      if (remain > 0) await new Promise((r) => setTimeout(r, remain));
      if (cancelled) return;
      setView(v);
      setSwitching(false);
      void loadLedger(memberId);
      // The account switcher's member list, read once the dashboard is up so
      // the menu opens instantly; a reload re-reads it (new Nexus members).
      if (RCX_MODE === 'http') setTimeout(() => { fetchRoster('', 10, memberId).catch(() => {}); }, 1500);
    })();
    return () => { cancelled = true; };
  }, [memberId, loadView, loadLedger]);

  // Live background patch when the mock backend mutates (new notification, tier
  // change, etc.) - deliberately skips the skeleton so it doesn't interrupt.
  useEffect(() => {
    if (rev === lastRev.current) return;
    lastRev.current = rev;
    if (switching) return;
    void refresh();
  }, [rev, switching, refresh]);

  // Opening the Rewards page is the program's hub visit: once per member per
  // session, then a silent re-read so the challenge card reflects it.
  const hubVisited = useRef(new Set<string>());
  useEffect(() => {
    if (page !== 'rewards' || !view || switching || RCX_MODE !== 'http') return;
    if (hubVisited.current.has(memberId)) return;
    hubVisited.current.add(memberId);
    memberClient.visitHub(memberId).then(() => refresh()).catch((err) => console.warn('HUB_VISIT not recorded:', err));
  }, [page, view, switching, memberId, refresh]);

  // Every action reloads the tab it was taken on, behind that tab's skeleton.
  const confirmClaim = async (b: Benefit): Promise<Claim> => {
    const c = await memberClient.claimBenefit(memberId, b.id);
    await reloadPage();
    return c;
  };
  const redeem = async (c: Claim) => { await memberClient.redeemClaim(c.id); await reloadPage(); };
  const setInterests = async (i: Interest[]) => { await memberClient.setInterests(memberId, i); await reloadPage(); };
  const advance = async (stepId: string) => { await memberClient.advanceChallenge(memberId, stepId); await reloadPage(); };
  const checkout = async (lines: OrderLine[], coupons: OrderCoupon[] = []) => {
    await memberClient.placeOrder(memberId, lines, coupons);
    // The order dialog stays up with its confirmation, so the view reloads
    // silently behind it; the Shop re-reads its catalog behind the grid
    // skeleton when the dialog is dismissed (onDone).
    clearRefCache();
    await refresh();
  };

  const pageSkeleton = page === 'overview' ? <OverviewSkeleton />
    : page === 'rewards' ? <RewardsSkeleton />
    : page === 'activity' ? <ActivitySkeleton />
    : <ShopSkeleton />;

  return (
    <>
      <Shell page={page} onNavigate={(p) => { if (p === 'rewards') setRewardsTab('available'); setPage(p); }} member={view?.member ?? null} loading={switching || !view}>
        {switching || !view || pageLoading ? (
          pageSkeleton
        ) : page === 'overview' ? (
          <Overview
            view={view}
            rewards={rewards}
            onInterests={setInterests}
            onAdvance={advance}
            onClaim={setClaiming}
            onRedeem={redeem}
            onRefresh={refresh}
            onReload={() => reloadPage('overview')}
            onGoRewards={goRewards}
            onGoShop={() => setPage('shop')}
          />
        ) : page === 'rewards' ? (
          <Rewards view={view} items={rewards} initialTab={rewardsTab} onTabChange={setRewardsTab} onRefresh={() => reloadPage('rewards')} onReload={refreshRewards} />
        ) : page === 'activity' ? (
          <Activity view={view} loading={ledgerLoading} onReload={refreshActivity} />
        ) : (
          <Shop view={view} onCheckout={checkout} />
        )}
      </Shell>

      <ClaimFlow
        benefit={claiming}
        onClose={() => { setClaiming(null); setPage('rewards'); }}
        onConfirm={confirmClaim}
      />

      <DemoControl />
    </>
  );
}
