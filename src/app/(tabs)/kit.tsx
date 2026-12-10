import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Card, EmptyState, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { GuideListCard } from '@/features/survival/components/GuideListCard';
import { PREP_CHECKLISTS } from '@/features/survival/content/checklists';
import { getGuideById } from '@/features/survival/content/guides';
import { useKitStore } from '@/features/survival/kit-store';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight } from '@/lib/haptics';

export default function KitScreen() {
  const copy = t().kit;
  const theme = useTheme();
  const bookmarks = useKitStore((s) => s.bookmarks);
  const recent = useKitStore((s) => s.recent);
  const progress = useKitStore((s) => s.checklistProgress);

  const saved = bookmarks.map((id) => getGuideById(id)).filter(Boolean);
  const recentGuides = recent.map((id) => getGuideById(id)).filter(Boolean);

  return (
    <Screen>
      <ThemedText type="subtitle" style={styles.title}>
        {copy.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {copy.subtitle}
      </ThemedText>

      <ThemedText type="defaultSemiBold">{copy.checklists}</ThemedText>
      {PREP_CHECKLISTS.map((list) => {
        const { done, total } = progress(list.id, list.items.length);
        return (
          <Pressable
            key={list.id}
            onPress={() => {
              void hapticLight();
              router.push({ pathname: '/checklist/[id]', params: { id: list.id } });
            }}
            style={[
              styles.listCard,
              {
                backgroundColor: theme.backgroundElevated,
                borderColor: theme.border,
              },
            ]}>
            <ThemedText type="defaultSemiBold">{list.title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
              {list.summary}
            </ThemedText>
            <View style={[styles.barTrack, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${total ? Math.round((done / total) * 100) : 0}%`,
                  },
                ]}
              />
            </View>
            <ThemedText type="small" themeColor="textMuted">
              {copy.progress
                .replace('{done}', String(done))
                .replace('{total}', String(total))}
            </ThemedText>
          </Pressable>
        );
      })}

      <ThemedText type="defaultSemiBold">{copy.saved}</ThemedText>
      {saved.length === 0 ? (
        <EmptyState title={copy.savedEmpty} body={copy.savedEmptyBody} />
      ) : (
        saved.map((g) => (g ? <GuideListCard key={g.id} guide={g} /> : null))
      )}

      <ThemedText type="defaultSemiBold">{copy.recent}</ThemedText>
      {recentGuides.length === 0 ? (
        <Card title={copy.recentEmpty} hint={copy.recentEmptyBody} />
      ) : (
        recentGuides.map((g) => (g ? <GuideListCard key={g.id} guide={g} /> : null))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { letterSpacing: -0.4, marginTop: Spacing.two },
  listCard: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  barTrack: {
    height: 6,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginTop: Spacing.two,
  },
  barFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
});
