import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import {
  OFFLINE_MAP_STYLE,
  type MapAreaPack,
} from '@/features/maps/map-catalog';
import { isOfflineMapNativeAvailable } from '@/features/maps/map-native';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

type Props = {
  area: MapAreaPack;
};

/**
 * Full-bleed MapLibre map. Native APK only — sleek placeholder on web/Expo Go.
 */
export function OfflineMapCanvas({ area }: Props) {
  const theme = useTheme();
  const copy = t().maps;
  const native = isOfflineMapNativeAvailable();

  if (!native) {
    return (
      <View
        style={[
          styles.fallback,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}>
        <View style={[styles.fallbackMark, { backgroundColor: theme.primarySoft }]} />
        <ThemedText type="defaultSemiBold">{copy.nativeOnlyTitle}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.fallbackBody}>
          {copy.nativeOnlyBody}
        </ThemedText>
        <View style={[styles.fakeGrid, { borderColor: theme.border }]}>
          <View style={[styles.fakeCrossH, { backgroundColor: theme.border }]} />
          <View style={[styles.fakeCrossV, { backgroundColor: theme.border }]} />
          <View style={[styles.pin, { backgroundColor: theme.primary }]} />
        </View>
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          {area.name}
        </ThemedText>
      </View>
    );
  }

  // Dynamic require keeps web bundle from hard-failing on missing native views.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ML = require('@maplibre/maplibre-react-native') as typeof import('@maplibre/maplibre-react-native');
  const { Map, Camera } = ML;

  return (
    <View style={styles.mapShell}>
      <Map
        style={StyleSheet.absoluteFill}
        mapStyle={OFFLINE_MAP_STYLE}
        attribution
        logo={false}
        compass
        scaleBar={false}
        attributionPosition={{ bottom: 8, right: 8 }}
        compassPosition={{ top: 56, right: 12 }}>
        <Camera
          initialViewState={{
            center: area.center,
            zoom: area.defaultZoom,
          }}
          minZoom={area.minZoom}
          maxZoom={Math.max(area.maxZoom + 1, 16)}
          maxBounds={area.bounds}
        />
      </Map>
    </View>
  );
}

const styles = StyleSheet.create({
  mapShell: {
    flex: 1,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    minHeight: 360,
  },
  fallback: {
    flex: 1,
    minHeight: 360,
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.five,
    gap: Spacing.two,
  },
  fallbackMark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    marginBottom: Spacing.two,
  },
  fallbackBody: {
    textAlign: 'center',
    maxWidth: 280,
  },
  fakeGrid: {
    width: '100%',
    maxWidth: 280,
    height: 140,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginVertical: Spacing.three,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fakeCrossH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  fakeCrossV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: StyleSheet.hairlineWidth,
  },
  pin: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
