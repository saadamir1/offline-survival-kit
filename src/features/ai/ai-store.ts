import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_MODEL_ID } from '@/features/ai/model-config';
import { StorageKeys } from '@/lib/storage-keys';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

type AiState = {
  selectedModelId: string;
  /** Which downloaded file Ask should load (one at a time). */
  activeModelId: string | null;
  /** true = use on-device model when available; false = guide extracts only */
  useNeuralChat: boolean;
  modelReady: boolean;
  sourceOk: boolean | null;
  lastError: string | null;
  hydrated: boolean;
  setSelectedModelId: (id: string) => void;
  setActiveModelId: (id: string | null) => void;
  setUseNeuralChat: (value: boolean) => void;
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
      selectedModelId: DEFAULT_MODEL_ID,
      activeModelId: null,
      useNeuralChat: true,
      modelReady: false,
      sourceOk: null,
      lastError: null,
      hydrated: false,
      setSelectedModelId: (selectedModelId) => set({ selectedModelId }),
      setActiveModelId: (activeModelId) => set({ activeModelId }),
      setUseNeuralChat: (useNeuralChat) => set({ useNeuralChat }),
      setModelReady: (modelReady) => set({ modelReady }),
      setSourceOk: (sourceOk) => set({ sourceOk }),
      setLastError: (lastError) => set({ lastError }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: StorageKeys.ai,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (state) => ({
        selectedModelId: state.selectedModelId,
        activeModelId: state.activeModelId,
        useNeuralChat: state.useNeuralChat,
        modelReady: state.modelReady,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
