import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { StorageKeys } from '@/lib/storage-keys';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

export type PackDownloadState = 'idle' | 'active' | 'complete' | 'error';

export type PackRuntime = {
  /** Native OfflineManager pack UUID */
  nativeId: string | null;
  state: PackDownloadState;
  progress: number;
  error: string | null;
};

type MapState = {
  activeAreaId: string;
  /** areaId → runtime status (nativeId persisted for resume/delete) */
  packs: Record<string, PackRuntime>;
  hydrated: boolean;
  setActiveAreaId: (id: string) => void;
  setPackRuntime: (areaId: string, patch: Partial<PackRuntime>) => void;
  clearPackRuntime: (areaId: string) => void;
  setHydrated: (value: boolean) => void;
};

const asyncStorageAdapter = {
  getItem: async (name: string) => storageGet(name),
  setItem: async (name: string, value: string) => storageSet(name, value),
  removeItem: async (name: string) => storageRemove(name),
};

const emptyPack = (): PackRuntime => ({
  nativeId: null,
  state: 'idle',
  progress: 0,
  error: null,
});

export const useMapStore = create<MapState>()(
  persist(
    (set) => ({
      activeAreaId: 'jeddah',
      packs: {},
      hydrated: false,
      setActiveAreaId: (id) => set({ activeAreaId: id }),
      setPackRuntime: (areaId, patch) =>
        set((s) => ({
          packs: {
            ...s.packs,
            [areaId]: { ...(s.packs[areaId] ?? emptyPack()), ...patch },
          },
        })),
      clearPackRuntime: (areaId) =>
        set((s) => {
          const next = { ...s.packs };
          delete next[areaId];
          return { packs: next };
        }),
      setHydrated: (value) => set({ hydrated: value }),
    }),
    {
      name: StorageKeys.maps,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({
        activeAreaId: s.activeAreaId,
        packs: Object.fromEntries(
          Object.entries(s.packs).map(([id, p]) => [
            id,
            {
              nativeId: p.nativeId,
              state: p.state === 'active' ? 'idle' : p.state,
              progress: p.state === 'complete' ? 1 : 0,
              error: null,
            } satisfies PackRuntime,
          ]),
        ),
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

export function getPackRuntime(
  packs: Record<string, PackRuntime>,
  areaId: string,
): PackRuntime {
  return packs[areaId] ?? emptyPack();
}
