import {
  getMapAreaById,
  OFFLINE_MAP_STYLE,
  type MapAreaPack,
} from '@/features/maps/map-catalog';
import { isOfflineMapNativeAvailable } from '@/features/maps/map-native';
import { useMapStore } from '@/features/maps/map-store';
import { logger } from '@/lib/logger';

type ProgressCb = (pct: number) => void;

/**
 * Download an OpenFreeMap offline pack for a catalog city.
 * Needs Wi‑Fi once; then the pack is used with no signal.
 */
export async function downloadAreaPack(
  areaId: string,
  onProgress?: ProgressCb,
): Promise<void> {
  const area = getMapAreaById(areaId);
  if (!area) throw new Error('Unknown map area');
  if (!isOfflineMapNativeAvailable()) {
    throw new Error('Offline maps need the phone APK (not web / Expo Go).');
  }

  const { OfflineManager } = await import('@maplibre/maplibre-react-native');
  const store = useMapStore.getState();
  store.setPackRuntime(areaId, {
    state: 'active',
    progress: 0,
    error: null,
  });

  // Remove prior pack for this area if we still know its id
  const prior = store.packs[areaId]?.nativeId;
  if (prior) {
    try {
      await OfflineManager.deletePack(prior);
    } catch {
      /* may already be gone */
    }
  }

  const pack = await OfflineManager.createPack(
    {
      mapStyle: OFFLINE_MAP_STYLE,
      bounds: area.bounds,
      minZoom: area.minZoom,
      maxZoom: area.maxZoom,
      metadata: {
        name: area.id,
        label: area.name,
        country: area.country,
      },
    },
    (_p, status) => {
      const pct = Math.min(1, Math.max(0, (status.percentage ?? 0) / 100));
      onProgress?.(pct);
      useMapStore.getState().setPackRuntime(areaId, {
        nativeId: status.id,
        state: status.state === 'complete' ? 'complete' : 'active',
        progress: status.state === 'complete' ? 1 : pct,
        error: null,
      });
    },
    (_p, err) => {
      logger.warn('offline pack error', err);
      useMapStore.getState().setPackRuntime(areaId, {
        state: 'error',
        error: err.message || 'Download failed',
      });
    },
  );

  useMapStore.getState().setPackRuntime(areaId, {
    nativeId: pack.id,
    state: 'active',
    progress: 0,
    error: null,
  });
}

export async function deleteAreaPack(areaId: string): Promise<void> {
  if (!isOfflineMapNativeAvailable()) {
    useMapStore.getState().clearPackRuntime(areaId);
    return;
  }
  const { OfflineManager } = await import('@maplibre/maplibre-react-native');
  const nativeId = useMapStore.getState().packs[areaId]?.nativeId;
  if (nativeId) {
    try {
      await OfflineManager.deletePack(nativeId);
    } catch (err) {
      logger.warn('delete pack failed', err);
    }
  }
  useMapStore.getState().clearPackRuntime(areaId);
}

/** Reconcile persisted nativeIds with OfflineManager.getPacks(). */
export async function syncPackStatusesFromNative(): Promise<void> {
  if (!isOfflineMapNativeAvailable()) return;
  try {
    const { OfflineManager } = await import('@maplibre/maplibre-react-native');
    const packs = await OfflineManager.getPacks();
    const byName = new Map<string, string>();
    for (const p of packs) {
      const name = typeof p.metadata?.name === 'string' ? p.metadata.name : null;
      if (name) byName.set(name, p.id);
    }
    const store = useMapStore.getState();
    for (const [areaId, runtime] of Object.entries(store.packs)) {
      const nativeId = byName.get(areaId) ?? runtime.nativeId;
      if (nativeId && byName.has(areaId)) {
        store.setPackRuntime(areaId, {
          nativeId,
          state: 'complete',
          progress: 1,
          error: null,
        });
      } else if (runtime.state === 'complete' && !byName.has(areaId)) {
        store.clearPackRuntime(areaId);
      }
    }
  } catch (err) {
    logger.warn('sync packs failed', err);
  }
}

export function packSizeLabel(area: MapAreaPack): string {
  return `~${area.approxMb} MB · ${area.approxTiles} tiles`;
}
