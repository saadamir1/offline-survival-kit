import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { AppState, type AppStateStatus, Platform } from 'react-native';

import { getNetworkSnapshot } from '@/lib/network';

/**
 * One QueryClient for the whole app (industry default).
 * Focus + online managers so refetch works like native apps expect.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 30_000,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

/** Call once at app boot (from AppProviders). */
export function wireQueryLifecycle() {
  if (Platform.OS !== 'web') {
    const onChange = (status: AppStateStatus) => {
      focusManager.setFocused(status === 'active');
    };
    const sub = AppState.addEventListener('change', onChange);
    onChange(AppState.currentState as AppStateStatus);

    onlineManager.setEventListener((setOnline) => {
      let cancelled = false;
      const push = async () => {
        const snap = await getNetworkSnapshot();
        if (cancelled) return;
        const online =
          snap.isConnected !== false && snap.isInternetReachable !== false;
        setOnline(online);
      };
      void push();
      const id = setInterval(push, 10_000);
      return () => {
        cancelled = true;
        clearInterval(id);
      };
    });

    return () => sub.remove();
  }

  return () => undefined;
}
