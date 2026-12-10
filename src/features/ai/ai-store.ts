import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { StorageKeys } from '@/lib/storage-keys';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

type AiState = {
  modelReady: boolean;
  sourceOk: boolean | null;
  lastError: string | null;
  hydrated: boolean;
  setModelReady: (value: boolean) => void;
  setSourceOk: (value: boolean | null) => void;
  setLastError: (value: string | null) => void;
  setHydrated: (value: boolean) => void;
};

const asyncStorageAdapter = {
  getItem: async (name: string) => storageGet(name),
  setItem: async (name: string, value: string) => storageSet(name, value),
  removeItem: async (name: string) => storageRemove(name),
};

export const useAiStore = create<AiState>()(
  persist(
    (set) => ({
      modelReady: false,
      sourceOk: null,
      lastError: null,
      hydrated: false,
      setModelReady: (modelReady) => set({ modelReady }),
      setSourceOk: (sourceOk) => set({ sourceOk }),
      setLastError: (lastError) => set({ lastError }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: StorageKeys.ai,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (state) => ({ modelReady: state.modelReady }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
