import { create } from 'zustand';

import { secureGet, secureRemove, secureSet } from '@/lib/secure-storage';
import { logger } from '@/lib/logger';

/**
 * Pluggable auth skeleton — NOT wired to a vendor.
 * Product forks implement login() against Supabase / Firebase / Nest, etc.
 * Survival-style apps can ignore this and leave session null.
 */

const TOKEN_KEY = 'mf.auth.accessToken';
const USER_KEY = 'mf.auth.userJson';

export type AuthUser = {
  id: string;
  email?: string;
  displayName?: string;
};

type AuthState = {
  user: AuthUser | null;
  accessToken: string | null;
  bootstrapped: boolean;
  /** Set true in a product that requires login before main tabs. */
  requireAuth: boolean;
  bootstrap: () => Promise<void>;
  setSession: (user: AuthUser, accessToken: string) => Promise<void>;
  clearSession: () => Promise<void>;
  setRequireAuth: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  bootstrapped: false,
  requireAuth: false,
  setRequireAuth: (requireAuth) => set({ requireAuth }),
  bootstrap: async () => {
    try {
      const [token, userRaw] = await Promise.all([secureGet(TOKEN_KEY), secureGet(USER_KEY)]);
      if (!token || !userRaw) {
        set({ user: null, accessToken: null, bootstrapped: true });
        return;
      }
      const user = JSON.parse(userRaw) as AuthUser;
      if (!user?.id) {
        await Promise.all([secureRemove(TOKEN_KEY), secureRemove(USER_KEY)]);
        set({ user: null, accessToken: null, bootstrapped: true });
        return;
      }
      set({ user, accessToken: token, bootstrapped: true });
    } catch (err) {
      logger.warn('auth bootstrap failed', err);
      set({ user: null, accessToken: null, bootstrapped: true });
    }
  },
  setSession: async (user, accessToken) => {
    await Promise.all([
      secureSet(TOKEN_KEY, accessToken),
      secureSet(USER_KEY, JSON.stringify(user)),
    ]);
    set({ user, accessToken });
  },
  clearSession: async () => {
    await Promise.all([secureRemove(TOKEN_KEY), secureRemove(USER_KEY)]);
    set({ user: null, accessToken: null });
  },
}));
