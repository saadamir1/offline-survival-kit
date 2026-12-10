import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/foundation/Button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { useAuthStore } from '@/features/auth/auth-store';

type Props = {
  children: ReactNode;
  /**
   * Demo sign-in for the stub. Product forks replace this with real OAuth / email.
   * Only shown when requireAuth=true and no session.
   */
  onDemoSignIn?: () => void;
};

/**
 * Optional shell gate.
 * Default requireAuth=false → children always render (offline / docs apps).
 * Flip requireAuth in a product that needs login before tabs.
 */
export function AuthGate({ children, onDemoSignIn }: Props) {
  const theme = useTheme();
  const bootstrapped = useAuthStore((s) => s.bootstrapped);
  const requireAuth = useAuthStore((s) => s.requireAuth);
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const copy = t().auth;

  if (!bootstrapped) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  if (!requireAuth || user) {
    return <>{children}</>;
  }

  return (
    <View style={[styles.center, { backgroundColor: theme.background }]}>
      <View style={styles.panel}>
        <ThemedText type="subtitle">{copy.signInTitle}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {copy.signInBody}
        </ThemedText>
        <Button
          label={copy.demoSignIn}
          onPress={() => {
            if (onDemoSignIn) {
              onDemoSignIn();
              return;
            }
            void setSession(
              { id: 'demo-user', displayName: 'Demo', email: 'demo@example.com' },
              'demo-access-token',
            );
          }}
          style={styles.btn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.five,
  },
  panel: {
    width: '100%',
    maxWidth: 360,
    gap: Spacing.three,
  },
  btn: {
    marginTop: Spacing.two,
  },
});
