import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Elevation, Radius, Spacing } from '@/constants/theme';
import { CATEGORY_LABEL } from '@/features/survival/categories';
import { PriorityPill } from '@/features/survival/components/PriorityPill';
import type { SurvivalGuide } from '@/features/survival/content/types';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight } from '@/lib/haptics';

type Props = {
  guide: SurvivalGuide;
  snippet?: string;
};

export function GuideListCard({ guide, snippet }: Props) {
  const theme = useTheme();
  const copy = t().survival;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void hapticLight();
        router.push(`/guide/${guide.id}`);
      }}
      style={({ pressed }) => [
        styles.card,
        Elevation.card,
        {
          backgroundColor: theme.backgroundElevated,
          borderColor: theme.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View style={[styles.rail, { backgroundColor: theme.primary }]} />
      <View style={styles.body}>
        <View style={styles.top}>
          <ThemedText type="small" themeColor="textMuted">
            {CATEGORY_LABEL[guide.category]}
          </ThemedText>
          <PriorityPill priority={guide.priority} />
        </View>
        <ThemedText type="defaultSemiBold" numberOfLines={2}>
          {guide.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
          {snippet ?? guide.summary}
        </ThemedText>
        <ThemedText type="small" themeColor="textMuted">
          {copy.readMinutes.replace('{n}', String(guide.readMinutes))}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  rail: { width: 3 },
  body: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: 2,
  },
});
