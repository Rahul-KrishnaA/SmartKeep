// store/uiStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ColorScheme = 'light' | 'dark' | 'system';

interface UIState {
  colorScheme: ColorScheme;
  _hasHydrated: boolean;
  setColorScheme: (scheme: ColorScheme) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      colorScheme: 'system',
      _hasHydrated: false,
      setColorScheme: (colorScheme) => set({ colorScheme }),
      setHasHydrated: (value) => set({ _hasHydrated: value }),
    }),
    {
      name: 'ui-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
