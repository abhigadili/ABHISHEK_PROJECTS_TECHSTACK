import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Zustand: lightweight UI preferences (sidebar, expanded groups, dashboard layout). */
interface UiState {
  collapsed: boolean;
  mobileOpen: boolean;
  openGroups: Record<string, boolean>;
  toggleCollapsed: () => void;
  setMobileOpen: (v: boolean) => void;
  toggleGroup: (id: string, v?: boolean) => void;
}
export const useUi = create<UiState>()(
  persist(
    (set) => ({
      collapsed: false,
      mobileOpen: false,
      openGroups: { mySpace: true },
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setMobileOpen: (v) => set({ mobileOpen: v }),
      toggleGroup: (id, v) => set((s) => ({ openGroups: { ...s.openGroups, [id]: v ?? !s.openGroups[id] } })),
    }),
    { name: 'hrp.ui', partialize: (s) => ({ collapsed: s.collapsed, openGroups: s.openGroups }) }
  )
);
