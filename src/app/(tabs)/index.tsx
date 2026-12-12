import { StyleSheet, View } from 'react-native';
import { router, type Href } from 'expo-router';

const TOOLS_HREF = '/tools' as Href;
const MAP_HREF = '/map' as Href;

import { Card, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { GuideListCard } from '@/features/survival/components/GuideListCard';
import { criticalGuides } from '@/features/survival/content/guides';
import { t } from '@/i18n';

export default function HomeScreen() {
  const copy = t().home;
  const critical = criticalGuides();

  return (
    <Screen>
      <View style={styles.hero}>
        <ThemedText type="subtitle" style={styles.title}>
          {copy.title}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {copy.subtitle}
        </ThemedText>
      </View>

      <Card
        title={copy.mapTitle}
        hint={copy.mapBody}
        accent
        onPress={() => router.push(MAP_HREF)}
      />
      <Card
        title={copy.toolsTitle}
        hint={copy.toolsBody}
        onPress={() => router.push(TOOLS_HREF)}
      />

      <ThemedText type="defaultSemiBold">{copy.criticalTitle}</ThemedText>

      {critical.map((g) => (
        <GuideListCard key={g.id} guide={g} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.one,
    paddingTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  title: { letterSpacing: -0.6 },
});
