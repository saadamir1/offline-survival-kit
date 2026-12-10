import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { CATEGORY_LABEL, CATEGORY_ORDER } from '@/features/survival/categories';
import { GuideListCard } from '@/features/survival/components/GuideListCard';
import { SURVIVAL_GUIDES } from '@/features/survival/content/guides';
import type { GuideCategory } from '@/features/survival/content/types';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight } from '@/lib/haptics';

type Filter = 'all' | GuideCategory;

export default function GuidesScreen() {
  const copy = t().guides;
  const theme = useTheme();
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => {
    if (filter === 'all') return SURVIVAL_GUIDES;
    return SURVIVAL_GUIDES.filter((g) => g.category === filter);
  }, [filter]);

  return (
    <Screen>
      <ThemedText type="subtitle" style={styles.title}>
        {copy.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {copy.subtitle}
      </ThemedText>

      <View style={styles.chips}>
        <Chip
          label={copy.all}
          active={filter === 'all'}
          onPress={() => setFilter('all')}
          theme={theme}
        />
        {CATEGORY_ORDER.map((c) => (
          <Chip
            key={c}
            label={CATEGORY_LABEL[c]}
            active={filter === c}
            onPress={() => setFilter(c)}
            theme={theme}
          />
        ))}
      </View>

      {list.length === 0 ? (
        <EmptyState title={copy.empty} />
      ) : (
        list.map((g) => <GuideListCard key={g.id} guide={g} />)
      )}
    </Screen>
  );
}

function Chip({
  label,
  active,
  onPress,
  theme,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <Pressable
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={[
        styles.chip,
        { backgroundColor: theme.backgroundElement },
        active && {
          backgroundColor: theme.primarySoft,
          borderColor: theme.primary,
          borderWidth: 1,
        },
      ]}>
      <ThemedText
        type="smallBold"
        style={active ? { color: theme.primary } : undefined}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { letterSpacing: -0.4, marginTop: Spacing.two },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
  },
});
