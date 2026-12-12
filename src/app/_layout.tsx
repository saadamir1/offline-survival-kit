import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthGate } from '@/features/auth/AuthGate';
import { useTheme } from '@/hooks/use-theme';
import { AppProviders } from '@/providers/AppProviders';
import { useSettingsStore } from '@/store/settings-store';

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const theme = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.backgroundElevated },
        headerTintColor: theme.primary,
        headerTitleStyle: { color: theme.text, fontWeight: '600' },
        contentStyle: { backgroundColor: theme.background },
      }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="tools" options={{ title: 'Tools', presentation: 'card' }} />
      <Stack.Screen name="map" options={{ title: 'Map', presentation: 'card' }} />
      <Stack.Screen name="guide/[id]" options={{ title: 'Guide', presentation: 'card' }} />
      <Stack.Screen
        name="checklist/[id]"
        options={{ title: 'Checklist', presentation: 'card' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const hydrated = useSettingsStore((s) => s.hydrated);

  useEffect(() => {
    const t = setTimeout(() => {
      void SplashScreen.hideAsync();
    }, 800);
    if (hydrated) {
      void SplashScreen.hideAsync();
    }
    return () => clearTimeout(t);
  }, [hydrated]);

  return (
    <AppProviders>
      <AnimatedSplashOverlay />
      <AuthGate>
        <RootStack />
      </AuthGate>
    </AppProviders>
  );
}
