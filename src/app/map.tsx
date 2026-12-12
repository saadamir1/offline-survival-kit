import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Elevation, Radius, Spacing } from '@/constants/theme';
import { MAP_AREA_PACKS } from '@/features/maps/map-catalog';
import { OfflineMapCanvas } from '@/features/maps/OfflineMapCanvas';
import { isOfflineMapNativeAvailable } from '@/features/maps/map-native';
import {
  deleteAreaPack,
  downloadAreaPack,
  packSizeLabel,
  syncPackStatusesFromNative,
} from '@/features/maps/offline-packs';
import {
  getPackRuntime,
  useMapStore,
} from '@/features/maps/map-store';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight, hapticSuccess } from '@/lib/haptics';

export default function MapScreen() {
  const copy = t().maps;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const native = isOfflineMapNativeAvailable();
  const activeAreaId = useMapStore((s) => s.activeAreaId);
  const packs = useMapStore((s) => s.packs);
  const setActiveAreaId = useMapStore((s) => s.setActiveAreaId);
  const [busyId, setBusyId] = useState<string | null>(null);

  const area =
    MAP_AREA_PACKS.find((p) => p.id === activeAreaId) ?? MAP_AREA_PACKS[0];
  const runtime = getPackRuntime(packs, area.id);
  const ready = runtime.state === 'complete';
  const downloading = runtime.state === 'active' || busyId === area.id;

  useEffect(() => {
    void syncPackStatusesFromNative();
  }, []);

  const onSelect = (id: string) => {
    void hapticLight();
    setActiveAreaId(id);
  };

  const onDownload = async () => {
    if (!native || downloading) return;
    void hapticSuccess();
    setBusyId(area.id);
    try {
      await downloadAreaPack(area.id);
    } catch (err) {
      useMapStore.getState().setPackRuntime(area.id, {
        state: 'error',
        error: err instanceof Error ? err.message : copy.downloadFailed,
      });
    } finally {
      setBusyId(null);
    }
  };

  const onRemove = async () => {
    if (!native) return;
    void hapticLight();
    setBusyId(area.id);
    try {
      await deleteAreaPack(area.id);
    } finally {
      setBusyId(null);
    }
  };

  const statusLabel = (() => {
    if (!native) return copy.statusPreview;
    if (runtime.state === 'complete') return copy.statusReady;
    if (runtime.state === 'active' || downloading) {
      const pct = Math.round((runtime.progress || 0) * 100);
      return copy.statusDownloading.replace('{n}', String(pct));
    }
    if (runtime.state === 'error') return runtime.error ?? copy.downloadFailed;
    return copy.statusNeedDownload;
  })();

  return (
    <>
      <Stack.Screen options={{ title: copy.title, headerTransparent: false }} />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        {/* City strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}>
          {MAP_AREA_PACKS.map((p) => {
            const on = p.id === area.id;
            const done = getPackRuntime(packs, p.id).state === 'complete';
            return (
              <Pressable
                key={p.id}
                onPress={() => onSelect(p.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: on ? theme.primarySoft : theme.backgroundElevated,
                    borderColor: on ? theme.primary : theme.border,
                  },
                ]}>
                <ThemedText
                  type="smallBold"
                  style={{ color: on ? theme.primary : theme.text }}>
                  {p.name}
                </ThemedText>
                {done ? (
                  <View style={[styles.dot, { backgroundColor: theme.success }]} />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Map stage */}
        <View
          style={[
            styles.stage,
            Elevation.card,
            {
              backgroundColor: theme.backgroundElevated,
              borderColor: theme.border,
            },
          ]}>
          <OfflineMapCanvas area={area} />

          {/* Floating status pill */}
          <View
            style={[
              styles.floatPill,
              {
                backgroundColor: theme.backgroundElevated,
                borderColor: theme.border,
              },
            ]}>
            <ThemedText type="smallBold">{area.name}</ThemedText>
            <ThemedText type="small" themeColor="textMuted">
              {statusLabel}
            </ThemedText>
          </View>
        </View>

        {/* Bottom dock */}
        <View
          style={[
            styles.dock,
            {
              backgroundColor: theme.backgroundElevated,
              borderColor: theme.border,
              paddingBottom: Math.max(insets.bottom, Spacing.three),
            },
          ]}>
          <View style={styles.dockText}>
            <ThemedText type="defaultSemiBold">{copy.packTitle}</ThemedText>
            <ThemedText type="small" themeColor="textMuted">
              {packSizeLabel(area)} · {copy.wifiHint}
            </ThemedText>
          </View>

          {downloading ? (
            <View style={styles.progressBlock}>
              <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
                <View
                  style={[
                    styles.fill,
                    {
                      backgroundColor: theme.primary,
                      width: `${Math.round((runtime.progress || 0.05) * 100)}%`,
                    },
                  ]}
                />
              </View>
              <ActivityIndicator color={theme.primary} />
            </View>
          ) : (
            <View style={styles.actions}>
              {!ready ? (
                <Pressable
                  accessibilityRole="button"
                  disabled={!native}
                  onPress={() => void onDownload()}
                  style={[
                    styles.primaryBtn,
                    {
                      backgroundColor: native ? theme.primary : theme.backgroundElement,
                      opacity: native ? 1 : 0.7,
                    },
                  ]}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={{ color: native ? theme.primaryText : theme.textMuted }}>
                    {copy.download}
                  </ThemedText>
                </Pressable>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void onRemove()}
                  style={[
                    styles.ghostBtn,
                    { borderColor: theme.border },
                  ]}>
                  <ThemedText type="defaultSemiBold" themeColor="textSecondary">
                    {copy.remove}
                  </ThemedText>
                </Pressable>
              )}
            </View>
          )}

          <ThemedText type="small" themeColor="textMuted" style={styles.credit}>
            {copy.attribution}
          </ThemedText>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    gap: Spacing.three,
    paddingTop: Spacing.two,
  },
  chipScroll: { flexGrow: 0 },
  chipRow: {
    paddingHorizontal: Spacing.five,
    gap: Spacing.two,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stage: {
    flex: 1,
    marginHorizontal: Spacing.five,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    minHeight: 320,
  },
  floatPill: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
    right: Spacing.three,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: 2,
  },
  dock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.four,
    gap: Spacing.three,
  },
  dockText: { gap: 2 },
  actions: { flexDirection: 'row', gap: Spacing.two },
  primaryBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
  },
  ghostBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  progressBlock: {
    gap: Spacing.two,
    alignItems: 'center',
  },
  track: {
    alignSelf: 'stretch',
    height: 8,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  credit: {
    textAlign: 'center',
  },
});
