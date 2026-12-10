import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import type { SurvivalGuide } from '@/features/survival/content/types';

export function PriorityPill({ priority }: { priority: SurvivalGuide['priority'] }) {
  const theme = useTheme();
  const copy = t().survival;
  const label =
    priority === 'critical'
      ? copy.priorityCritical
      : priority === 'high'
        ? copy.priorityHigh
        : copy.priorityStandard;
  const bg =
    priority === 'critical'
      ? 'rgba(192, 57, 43, 0.14)'
      : priority === 'high'
        ? 'rgba(184, 110, 0, 0.14)'
        : theme.backgroundElement;
  const fg =
    priority === 'critical' ? theme.danger : priority === 'high' ? theme.warning : theme.textSecondary;

  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <ThemedText type="smallBold" style={{ color: fg }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
});
