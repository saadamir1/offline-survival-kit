import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import * as Brightness from 'expo-brightness';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Stack } from 'expo-router';

import { Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Elevation, Radius, Spacing } from '@/constants/theme';
import { headingLabel, useCompassHeading } from '@/features/tools/useCompassHeading';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight, hapticSuccess } from '@/lib/haptics';

type ToolMode = 'idle' | 'light' | 'sos';

export default function ToolsScreen() {
  const copy = t().tools;
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const dialSize = Math.min(width - 56, 268);
  const { heading, available } = useCompassHeading();
  const rotation = useSharedValue(0);
  const [mode, setMode] = useState<ToolMode>('idle');
  const [sosOn, setSosOn] = useState(true);
  const prevBrightness = useRef<number | null>(null);

  useEffect(() => {
    if (heading == null) return;
    rotation.value = withTiming(-heading, {
      duration: 140,
      easing: Easing.out(Easing.cubic),
    });
  }, [heading, rotation]);

  const dialStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  useEffect(() => {
    let flash: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const startBright = async () => {
      try {
        const { status } = await Brightness.requestPermissionsAsync();
        if (status !== 'granted' || cancelled) return;
        if (prevBrightness.current == null) {
          prevBrightness.current = await Brightness.getBrightnessAsync();
        }
        await Brightness.setBrightnessAsync(1);
        await activateKeepAwakeAsync('tools-light');
      } catch {
        /* overlay still works without system brightness */
      }
    };

    const stopBright = async () => {
      try {
        deactivateKeepAwake('tools-light');
        if (prevBrightness.current != null) {
          await Brightness.setBrightnessAsync(prevBrightness.current);
          prevBrightness.current = null;
        }
      } catch {
        /* ignore */
      }
    };

    if (mode === 'light') {
      void startBright();
      return () => {
        cancelled = true;
        void stopBright();
      };
    }

    if (mode === 'sos') {
      void startBright();
      flash = setInterval(() => {
        setSosOn((v) => !v);
        void hapticLight();
      }, 380);
      return () => {
        cancelled = true;
        if (flash) clearInterval(flash);
        setSosOn(true);
        void stopBright();
      };
    }

    return () => {
      cancelled = true;
      void stopBright();
    };
  }, [mode]);

  const setToolMode = (next: ToolMode) => {
    void hapticSuccess();
    setMode((m) => (m === next ? 'idle' : next));
  };

  const overlayActive = mode === 'light' || (mode === 'sos' && sosOn);
  const deg = heading == null ? null : Math.round(heading);

  return (
    <>
      <Stack.Screen options={{ title: copy.title }} />
      <Screen>
        <View
          style={[
            styles.panel,
            Elevation.card,
            {
              backgroundColor: theme.backgroundElevated,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.panelHead}>
            <ThemedText type="defaultSemiBold">{copy.compassTitle}</ThemedText>
            <ThemedText type="small" themeColor="textMuted">
              {copy.compassHint}
            </ThemedText>
          </View>

          {!available ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.gap}>
              {copy.compassUnavailable}
            </ThemedText>
          ) : (
            <View style={[styles.dialWrap, { width: dialSize, height: dialSize }]}>
              {/* Fixed device needle (points “ahead” on phone) */}
              <View style={styles.needleLayer} pointerEvents="none">
                <View style={[styles.needleShaft, { backgroundColor: theme.danger }]} />
                <View
                  style={[
                    styles.needleTip,
                    {
                      borderBottomColor: theme.danger,
                    },
                  ]}
                />
              </View>

              <Animated.View
                style={[
                  styles.dial,
                  dialStyle,
                  {
                    width: dialSize,
                    height: dialSize,
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                  },
                ]}>
                <View
                  style={[
                    styles.dialRing,
                    { borderColor: theme.primary, width: dialSize - 18, height: dialSize - 18 },
                  ]}
                />
                {Array.from({ length: 72 }).map((_, i) => {
                  const major = i % 18 === 0;
                  const mid = i % 6 === 0;
                  return (
                    <View
                      key={`t-${i}`}
                      style={[
                        styles.tick,
                        {
                          height: major ? 14 : mid ? 9 : 5,
                          backgroundColor: major ? theme.primary : theme.textMuted,
                          opacity: major ? 1 : mid ? 0.55 : 0.28,
                          transform: [
                            { rotate: `${i * 5}deg` },
                            { translateY: -(dialSize / 2 - 14) },
                          ],
                        },
                      ]}
                    />
                  );
                })}
                {([
                  { label: 'N', deg: 0, color: theme.danger },
                  { label: 'E', deg: 90, color: theme.textSecondary },
                  { label: 'S', deg: 180, color: theme.textSecondary },
                  { label: 'W', deg: 270, color: theme.textSecondary },
                ] as const).map((c) => (
                  <View
                    key={c.label}
                    style={[
                      styles.cardinalSlot,
                      {
                        transform: [
                          { rotate: `${c.deg}deg` },
                          { translateY: -(dialSize / 2 - 36) },
                        ],
                      },
                    ]}>
                    <ThemedText
                      type="smallBold"
                      style={{
                        color: c.color,
                        transform: [{ rotate: `${-c.deg}deg` }],
                        letterSpacing: 1,
                      }}>
                      {c.label}
                    </ThemedText>
                  </View>
                ))}
                <View style={[styles.hubOuter, { borderColor: theme.primary }]}>
                  <View style={[styles.hub, { backgroundColor: theme.primary }]} />
                </View>
              </Animated.View>
            </View>
          )}

          <View style={styles.readout}>
            <ThemedText
              type="subtitle"
              style={{ color: theme.primary, letterSpacing: -1, lineHeight: 40 }}>
              {deg == null ? '—' : `${deg}°`}
            </ThemedText>
            <View style={[styles.dirPill, { backgroundColor: theme.primarySoft }]}>
              <ThemedText type="smallBold" style={{ color: theme.primary }}>
                {deg == null ? '···' : headingLabel(deg)}
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.row}>
          <ToolToggle
            label={copy.lightTitle}
            hint={copy.lightHint}
            active={mode === 'light'}
            accent={theme.warning}
            soft="rgba(227, 165, 58, 0.14)"
            border={theme.border}
            bg={theme.backgroundElevated}
            onLabel={copy.on}
            offLabel={copy.off}
            onPress={() => setToolMode('light')}
          />
          <ToolToggle
            label={copy.sosTitle}
            hint={copy.sosHint}
            active={mode === 'sos'}
            accent={theme.danger}
            soft="rgba(240, 113, 103, 0.14)"
            border={theme.border}
            bg={theme.backgroundElevated}
            onLabel={copy.on}
            offLabel={copy.off}
            onPress={() => setToolMode('sos')}
          />
        </View>

        <ThemedText type="small" themeColor="textMuted">
          {copy.batteryNote}
        </ThemedText>
      </Screen>

      {overlayActive ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copy.tapToDim}
          onPress={() => setMode('idle')}
          style={[
            styles.flood,
            { backgroundColor: mode === 'sos' ? '#FFFFFF' : '#FFF8E7' },
          ]}>
          <View style={styles.floodCaption}>
            <ThemedText type="smallBold" style={{ color: '#1A1A1A' }}>
              {mode === 'sos' ? copy.sosActive : copy.lightActive}
            </ThemedText>
            <ThemedText type="small" style={{ color: '#555' }}>
              {copy.tapToDim}
            </ThemedText>
          </View>
        </Pressable>
      ) : null}
    </>
  );
}

function ToolToggle({
  label,
  hint,
  active,
  accent,
  soft,
  border,
  bg,
  onLabel,
  offLabel,
  onPress,
}: {
  label: string;
  hint: string;
  active: boolean;
  accent: string;
  soft: string;
  border: string;
  bg: string;
  onLabel: string;
  offLabel: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.toggle,
        Elevation.card,
        {
          backgroundColor: active ? soft : bg,
          borderColor: active ? accent : border,
        },
      ]}>
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <ThemedText type="defaultSemiBold">{label}</ThemedText>
      <ThemedText type="small" themeColor="textMuted" numberOfLines={1}>
        {hint}
      </ThemedText>
      <View style={[styles.statusChip, { backgroundColor: soft, borderColor: accent }]}>
        <ThemedText type="smallBold" style={{ color: accent }}>
          {active ? onLabel : offLabel}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.five,
    gap: Spacing.three,
    alignItems: 'center',
  },
  panelHead: {
    width: '100%',
    gap: Spacing.one,
  },
  gap: { marginTop: Spacing.two },
  dialWrap: {
    marginTop: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dial: {
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dialRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    opacity: 0.55,
  },
  tick: {
    position: 'absolute',
    width: 2,
    borderRadius: 1,
  },
  cardinalSlot: {
    position: 'absolute',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  hub: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  needleLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleShaft: {
    position: 'absolute',
    width: 3,
    height: 52,
    borderRadius: 2,
    top: '50%',
    marginTop: -56,
  },
  needleTip: {
    position: 'absolute',
    top: '50%',
    marginTop: -72,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  readout: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  dirPill: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  toggle: {
    flex: 1,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    padding: Spacing.four,
    gap: Spacing.two,
    minHeight: 148,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  statusChip: {
    alignSelf: 'flex-start',
    marginTop: 'auto',
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  flood: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    justifyContent: 'flex-end',
  },
  floodCaption: {
    paddingBottom: 72,
    alignItems: 'center',
    gap: Spacing.one,
  },
});
