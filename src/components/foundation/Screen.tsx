import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/foundation/OfflineBanner';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  tabSafe?: boolean;
  showOfflineBanner?: boolean;
};

/** Standard screen shell — safe area + optional scroll + max width. */
export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
  tabSafe = true,
  showOfflineBanner = true,
}: Props) {
  const theme = useTheme();
  const padBottom = (tabSafe ? BottomTabInset : 0) + Spacing.four;
  const body = (
    <View style={[styles.inner, { paddingBottom: padBottom }, contentStyle]}>
      {showOfflineBanner ? <OfflineBanner /> : null}
      {children}
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }, style]}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {body}
          </ScrollView>
        ) : (
          body
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.five,
    gap: Spacing.four,
  },
});
