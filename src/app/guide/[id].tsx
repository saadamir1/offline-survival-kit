import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { Button, EmptyState, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { CATEGORY_LABEL } from '@/features/survival/categories';
import { PriorityPill } from '@/features/survival/components/PriorityPill';
import { getGuideById } from '@/features/survival/content/guides';
import { useKitStore } from '@/features/survival/kit-store';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

export default function GuideDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const guide = typeof id === 'string' ? getGuideById(id) : undefined;
  const theme = useTheme();
  const copy = t().guide;
  const common = t().common;
  const markRecent = useKitStore((s) => s.markRecent);
  const toggleBookmark = useKitStore((s) => s.toggleBookmark);
  const bookmarked = useKitStore((s) =>
    guide ? s.bookmarks.includes(guide.id) : false,
  );

  useEffect(() => {
    if (guide) markRecent(guide.id);
  }, [guide, markRecent]);

  if (!guide) {
    return (
      <Screen tabSafe={false}>
        <EmptyState title={common.errorTitle} body={copy.notFound} />
      </Screen>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: guide.title }} />
      <Screen tabSafe={false} showOfflineBanner={false}>
        <View style={styles.meta}>
          <ThemedText type="small" themeColor="textMuted">
            {CATEGORY_LABEL[guide.category]}
          </ThemedText>
          <PriorityPill priority={guide.priority} />
        </View>

        <ThemedText type="subtitle" style={styles.title}>
          {guide.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {guide.summary}
        </ThemedText>
        <ThemedText type="small" themeColor="textMuted">
          {copy.minutes.replace('{n}', String(guide.readMinutes))}
        </ThemedText>

        <Button
          label={bookmarked ? copy.saved : copy.save}
          variant={bookmarked ? 'secondary' : 'primary'}
          onPress={() => toggleBookmark(guide.id)}
          style={styles.saveBtn}
        />

        <ThemedText type="defaultSemiBold" style={styles.sectionLabel}>
          {copy.sections}
        </ThemedText>

        {guide.sections.map((section, i) => (
          <View
            key={`${guide.id}-${i}`}
            style={[
              styles.block,
              {
                backgroundColor: theme.backgroundElevated,
                borderColor: theme.border,
              },
            ]}>
            <View style={styles.blockHead}>
              <View style={[styles.num, { backgroundColor: theme.primarySoft }]}>
                <ThemedText type="smallBold" style={{ color: theme.primary }}>
                  {i + 1}
                </ThemedText>
              </View>
              <ThemedText type="defaultSemiBold" style={styles.heading}>
                {section.heading}
              </ThemedText>
            </View>
            <ThemedText type="small" themeColor="textSecondary" style={styles.body}>
              {section.body}
            </ThemedText>
          </View>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.two,
  },
  title: { letterSpacing: -0.5 },
  saveBtn: { alignSelf: 'flex-start', minWidth: 120 },
  sectionLabel: { marginTop: Spacing.two },
  block: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  blockHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { flex: 1 },
  body: { lineHeight: 22 },
});
