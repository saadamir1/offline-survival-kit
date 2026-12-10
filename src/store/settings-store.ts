import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { StorageKeys } from '@/lib/storage-keys';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

export type ThemePreference = 'system' | 'light' | 'dark';

type SettingsState = {
  themePreference: ThemePreference;
  hydrated: boolean;
  setThemePreference: (value: ThemePreference) => void;
  setHydrated: (value: boolean) => void;
};

const asyncStorageAdapter = {
  getItem: async (name: string) => storageGet(name),
  setItem: async (name: string, value: string) => storageSet(name, value),
  removeItem: async (name: string) => storageRemove(name),
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themePreference: 'system',
      hydrated: false,
      setThemePreference: (themePreference) => set({ themePreference }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: StorageKeys.settings,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (state) => ({ themePreference: state.themePreference }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
