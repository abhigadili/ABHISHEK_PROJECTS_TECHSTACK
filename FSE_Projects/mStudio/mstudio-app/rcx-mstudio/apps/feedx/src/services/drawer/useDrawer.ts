import { create } from 'zustand';

interface DrawerStore {
  isDrawerOpen: boolean;
  setDrawerState: (isOpen: boolean) => void;
  getDrawerState: () => boolean;
}

export const useDrawerStore = create<DrawerStore>((set, get) => ({
  isDrawerOpen: false,
  setDrawerState: (isOpen: boolean) => set({ isDrawerOpen: isOpen }),
  getDrawerState: () => get().isDrawerOpen,
}));

export const useDrawer = () => {
  const { isDrawerOpen, setDrawerState, getDrawerState } = useDrawerStore();

  return {
    isDrawerOpen,
    setDrawerState,
    getDrawerState,
  };
};
