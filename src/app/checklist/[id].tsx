import { Pressable, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { EmptyState, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { getChecklistById } from '@/features/survival/content/checklists';
import { useKitStore } from '@/features/survival/kit-store';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight } from '@/lib/haptics';

export default function ChecklistDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const list = typeof id === 'string' ? getChecklistById(id) : undefined;
  const theme = useTheme();
  const copy = t().kit;
  const toggle = useKitStore((s) => s.toggleChecklistItem);
  const isDone = useKitStore((s) => s.isChecklistItemDone);
  const progress = useKitStore((s) => s.checklistProgress);

  if (!list) {
    return (
      <Screen tabSafe={false}>
        <EmptyState title={t().common.errorTitle} />
      </Screen>
    );
  }

  const { done, total } = progress(list.id, list.items.length);

  return (
    <>
      <Stack.Screen options={{ title: list.title }} />
      <Screen tabSafe={false} showOfflineBanner={false}>
        <ThemedText type="small" themeColor="textSecondary">
          {list.summary}
        </ThemedText>
        <ThemedText type="small" themeColor="textMuted">
          {copy.progress.replace('{done}', String(done)).replace('{total}', String(total))}
        </ThemedText>

        {list.items.map((item) => {
          const checked = isDone(list.id, item.id);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() => {
                void hapticLight();
                toggle(list.id, item.id);
              }}
              style={[
                styles.row,
                {
                  backgroundColor: theme.backgroundElevated,
                  borderColor: checked ? theme.primary : theme.border,
                },
              ]}>
              <View
                style={[
                  styles.box,
                  {
                    borderColor: checked ? theme.primary : theme.textMuted,
                    backgroundColor: checked ? theme.primarySoft : 'transparent',
                  },
                ]}>
                {checked ? (
                  <ThemedText type="smallBold" style={{ color: theme.primary }}>
                    ✓
                  </ThemedText>
                ) : null}
              </View>
              <ThemedText
                type="small"
                style={[styles.label, checked && styles.done]}
                themeColor={checked ? 'textSecondary' : 'text'}>
                {item.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.three,
    padding: Spacing.four,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  label: { flex: 1, lineHeight: 20 },
  done: { textDecorationLine: 'line-through' },
});
