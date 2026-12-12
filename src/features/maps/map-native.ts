import { Platform } from 'react-native';

/** MapLibre native map + offline packs need a dev/preview APK — not web / Expo Go. */
export function isOfflineMapNativeAvailable(): boolean {
  if (Platform.OS === 'web') return false;
  try {
    // Soft probe — module may throw if native binary missing (Expo Go).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('@maplibre/maplibre-react-native');
    return true;
  } catch {
    return false;
  }
}
