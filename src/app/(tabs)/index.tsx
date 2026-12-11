import { StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

const TOOLS_HREF = '/tools' as Href;

import { Button, Card, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { GuideListCard } from '@/features/survival/components/GuideListCard';
import { criticalGuides, SURVIVAL_GUIDES } from '@/features/survival/content/guides';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

export default function HomeScreen() {
  const copy = t().home;
  const theme = useTheme();
  const critical = criticalGuides();

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            {copy.badge}
          </ThemedText>
        </View>
        <ThemedText type="subtitle" style={styles.title}>
          {copy.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {copy.subtitle}
        </ThemedText>
        <ThemedText type="small" themeColor="textMuted">
          {copy.guideCount.replace('{n}', String(SURVIVAL_GUIDES.length))}
        </ThemedText>
      </View>

      <Card
        title={copy.toolsTitle}
        hint={copy.toolsBody}
        accent
        onPress={() => router.push(TOOLS_HREF)}
      />

      <Card title={copy.storageTitle} hint={copy.storageBody} />

      <View style={styles.actions}>
        <Button label={copy.searchCta} onPress={() => router.push('/search')} />
        <Button
          label={copy.toolsCta}
          variant="secondary"
          onPress={() => router.push(TOOLS_HREF)}
        />
        <Button
          label={copy.browseAll}
          variant="ghost"
          onPress={() => router.push('/guides')}
        />
        <Button
          label={copy.kitCta}
          variant="ghost"
          onPress={() => router.push('/kit')}
        />
        <Button
          label={copy.askCta}
          variant="ghost"
          onPress={() => router.push('/ask')}
        />
      </View>

      <ThemedText type="defaultSemiBold">{copy.criticalTitle}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
        {copy.criticalHint}
      </ThemedText>

      {critical.map((g) => (
        <GuideListCard key={g.id} guide={g} />
      ))}

      <Card title={copy.disclaimer} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.two,
    paddingTop: Spacing.two,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  title: { letterSpacing: -0.6 },
  actions: { gap: Spacing.two },
  hint: { marginTop: -Spacing.two, marginBottom: Spacing.one },
});
