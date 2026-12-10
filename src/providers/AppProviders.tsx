import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorBoundary } from '@/components/foundation';
import { useAuthStore } from '@/features/auth/auth-store';
import { useResolvedColorScheme } from '@/hooks/use-theme';
import { createQueryClient, wireQueryLifecycle } from '@/lib/query-client';

type Props = {
  children: ReactNode;
};

/**
 * Root providers for every screen.
 * Auth bootstraps here; AuthGate is opt-in via requireAuth (default off).
 */
export function AppProviders({ children }: Props) {
  const [queryClient] = useState(createQueryClient);
  const scheme = useResolvedColorScheme();
  const bootstrapAuth = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    void bootstrapAuth();
  }, [bootstrapAuth]);

  useEffect(() => wireQueryLifecycle(), []);

  const navTheme = useMemo(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: scheme === 'dark' ? '#4DB89A' : '#1F6B5A',
        background: scheme === 'dark' ? '#0C1210' : '#F2F4F1',
        card: scheme === 'dark' ? '#151C19' : '#FFFFFF',
        text: scheme === 'dark' ? '#F1F4F2' : '#12181F',
        border: scheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(18,24,31,0.08)',
      },
    };
  }, [scheme]);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider value={navTheme}>
          <ErrorBoundary>{children}</ErrorBoundary>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
