import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { getNetworkSnapshot } from '@/lib/network';

/** Subtle offline strip — polls lightly; products can swap for NetInfo listener. */
export function OfflineBanner() {
  const theme = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const snap = await getNetworkSnapshot();
      if (!alive) return;
      const down =
        snap.isConnected === false || snap.isInternetReachable === false;
      setOffline(down);
    };
    void tick();
    const id = setInterval(tick, 12_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  if (!offline) return null;

  return (
    <View style={[styles.banner, { backgroundColor: theme.warning }]}>
      <ThemedText type="smallBold" style={styles.text}>
        {t().common.offline}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: Radius.md,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  text: {
    color: '#1A1200',
    textAlign: 'center',
  },
});
