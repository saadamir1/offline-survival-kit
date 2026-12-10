import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { EmptyState, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { GuideListCard } from '@/features/survival/components/GuideListCard';
import { searchGuides } from '@/features/survival/search';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

export default function SearchScreen() {
  const copy = t().search;
  const theme = useTheme();
  const [query, setQuery] = useState('');

  const hits = useMemo(() => searchGuides(query), [query]);
  const trimmed = query.trim();

  return (
    <Screen>
      <ThemedText type="subtitle" style={styles.title}>
        {copy.title}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {copy.hint}
      </ThemedText>

      <View
        style={[
          styles.field,
          {
            backgroundColor: theme.backgroundElevated,
            borderColor: theme.border,
          },
        ]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={copy.placeholder}
          placeholderTextColor={theme.textMuted}
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
          style={[styles.input, { color: theme.text }]}
          accessibilityLabel={copy.title}
        />
      </View>

      {!trimmed ? (
        <EmptyState title={copy.empty} />
      ) : hits.length === 0 ? (
        <EmptyState title={copy.noHits} />
      ) : (
        hits.map((h) => (
          <GuideListCard key={h.guide.id} guide={h.guide} snippet={h.snippet} />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { letterSpacing: -0.4, marginTop: Spacing.two },
  field: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  input: {
    fontSize: 16,
    lineHeight: 22,
    paddingVertical: Spacing.two,
  },
});
