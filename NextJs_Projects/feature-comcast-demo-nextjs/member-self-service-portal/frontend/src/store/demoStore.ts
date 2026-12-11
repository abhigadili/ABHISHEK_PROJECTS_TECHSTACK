import { create } from 'zustand';
import { CAST } from '@/services/rcx/mock/seed';

// In live mode activeMemberId is a real crud loyaltyId (the roster comes from the program via /api/member/roster
// in services/rcx/index.ts) rather than a mock member _id - default to
// whichever loyaltyId the dev server was started with.
const isLive = process.env.NEXT_PUBLIC_RCX_MODE === 'http';
// The selected member survives a page reload: whoever the demo switched to
// stays on screen instead of snapping back to the default account.
const ACTIVE_KEY = 'rcx.activeMember';
const remembered = (): string | null => { try { return localStorage.getItem(ACTIVE_KEY); } catch { return null; } };
const remember = (id: string) => { try { localStorage.setItem(ACTIVE_KEY, id); } catch { /* private mode */ } };
const initialMemberId = isLive
  ? remembered() || (process.env.NEXT_PUBLIC_RCX_LOYALTY_ID as string) || '1234'
  : CAST.eligible.id;

interface DemoState {
  activeMemberId: string;
  setActiveMember: (id: string) => void;
  controlOpen: boolean;
  toggleControl: () => void;
  /** side-by-side comparison mode for UC4 */
  compareMemberId: string | null;
  setCompareMember: (id: string | null) => void;
}

export const useDemoStore = create<DemoState>((set) => ({
  activeMemberId: initialMemberId,
  setActiveMember: (activeMemberId) => { if (isLive) remember(activeMemberId); set({ activeMemberId }); },
  controlOpen: false,
  toggleControl: () => set((s) => ({ controlOpen: !s.controlOpen })),
  compareMemberId: null,
  setCompareMember: (compareMemberId) => set({ compareMemberId }),
}));
