import { create } from 'zustand';

interface AppState {
  isOnline: boolean;
  setOnline: (online: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  setOnline: (isOnline) => set({ isOnline }),
}));
