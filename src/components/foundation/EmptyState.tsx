import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/foundation/Button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, body, actionLabel, onAction }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.mark, { backgroundColor: theme.primarySoft }]} />
      <ThemedText type="defaultSemiBold" style={styles.title}>
        {title}
      </ThemedText>
      {body ? (
        <ThemedText type="small" themeColor="textSecondary" style={styles.body}>
          {body}
        </ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} style={styles.btn} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: Spacing.six,
    gap: Spacing.two,
  },
  mark: {
    width: 44,
    height: 44,
    borderRadius: 14,
    marginBottom: Spacing.two,
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', maxWidth: 320 },
  btn: { marginTop: Spacing.three, minWidth: 140 },
});
