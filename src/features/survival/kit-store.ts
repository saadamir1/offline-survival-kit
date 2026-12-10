import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { StorageKeys } from '@/lib/storage-keys';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

const MAX_RECENT = 12;

type KitState = {
  bookmarks: string[];
  recent: string[];
  /** checklistId → checked item ids */
  checklistChecked: Record<string, string[]>;
  hydrated: boolean;
  toggleBookmark: (guideId: string) => void;
  isBookmarked: (guideId: string) => boolean;
  markRecent: (guideId: string) => void;
  toggleChecklistItem: (checklistId: string, itemId: string) => void;
  isChecklistItemDone: (checklistId: string, itemId: string) => boolean;
  checklistProgress: (checklistId: string, total: number) => { done: number; total: number };
  setHydrated: (value: boolean) => void;
};

const asyncStorageAdapter = {
  getItem: async (name: string) => storageGet(name),
  setItem: async (name: string, value: string) => storageSet(name, value),
  removeItem: async (name: string) => storageRemove(name),
};

export const useKitStore = create<KitState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      recent: [],
      checklistChecked: {},
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      toggleBookmark: (guideId) => {
        const cur = get().bookmarks;
        const next = cur.includes(guideId)
          ? cur.filter((id) => id !== guideId)
          : [guideId, ...cur];
        set({ bookmarks: next });
      },
      isBookmarked: (guideId) => get().bookmarks.includes(guideId),
      markRecent: (guideId) => {
        const next = [guideId, ...get().recent.filter((id) => id !== guideId)].slice(
          0,
          MAX_RECENT,
        );
        set({ recent: next });
      },
      toggleChecklistItem: (checklistId, itemId) => {
        const map = { ...get().checklistChecked };
        const cur = map[checklistId] ?? [];
        map[checklistId] = cur.includes(itemId)
          ? cur.filter((id) => id !== itemId)
          : [...cur, itemId];
        set({ checklistChecked: map });
      },
      isChecklistItemDone: (checklistId, itemId) =>
        (get().checklistChecked[checklistId] ?? []).includes(itemId),
      checklistProgress: (checklistId, total) => {
        const done = (get().checklistChecked[checklistId] ?? []).length;
        return { done, total };
      },
    }),
    {
      name: StorageKeys.kit,
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (state) => ({
        bookmarks: state.bookmarks,
        recent: state.recent,
        checklistChecked: state.checklistChecked,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
