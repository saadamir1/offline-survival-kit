import * as Device from 'expo-device';
import { Platform } from 'react-native';

/**
 * Device capability helpers for adaptive features
 * (e.g. search-only vs on-device AI in product forks).
 */
export type DeviceTier = 'low' | 'mid' | 'high';

export function getDeviceTier(): DeviceTier {
  const totalMemory = Device.totalMemory ?? 0;
  const gb = totalMemory / (1024 * 1024 * 1024);

  if (!Device.isDevice) return 'mid';
  if (gb > 0 && gb < 4) return 'low';
  if (gb >= 6) return 'high';
  if (gb >= 4) return 'mid';

  // Unknown memory — be conservative on Android low-end.
  if (Platform.OS === 'android') return 'low';
  return 'mid';
}

export function canRunOnDeviceModel(): boolean {
  return getDeviceTier() !== 'low' && Device.isDevice;
}

export function deviceSummary() {
  return {
    brand: Device.brand,
    modelName: Device.modelName,
    osName: Device.osName,
    osVersion: Device.osVersion,
    isDevice: Device.isDevice,
    totalMemoryGb:
      Device.totalMemory != null
        ? Math.round((Device.totalMemory / (1024 * 1024 * 1024)) * 10) / 10
        : null,
    tier: getDeviceTier(),
    canRunOnDeviceModel: canRunOnDeviceModel(),
  };
}
