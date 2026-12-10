import { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Elevation, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hapticLight } from '@/lib/haptics';

type Props = {
  title: string;
  hint?: string;
  children?: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  accent?: boolean;
};

export function Card({ title, hint, children, onPress, style, accent }: Props) {
  const theme = useTheme();

  const content = (
    <View
      style={[
        styles.card,
        Elevation.card,
        {
          backgroundColor: theme.backgroundElevated,
          borderColor: theme.border,
        },
        accent && { borderColor: theme.primary, borderWidth: 1 },
        style,
      ]}>
      {accent ? <View style={[styles.rail, { backgroundColor: theme.primary }]} /> : null}
      <View style={styles.body}>
        <ThemedText type="defaultSemiBold">{title}</ThemedText>
        {hint ? (
          <ThemedText type="small" themeColor="textSecondary">
            {hint}
          </ThemedText>
        ) : null}
        {children ? <View style={styles.slot}>{children}</View> : null}
      </View>
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      accessibilityRole="button">
      {content}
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
  rail: {
    width: 3,
  },
  body: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.one,
  },
  slot: {
    marginTop: Spacing.two,
    gap: Spacing.two,
  },
});
