import {
  estimateMbHint,
  estimateTileCount,
  type LngLatBoundsTuple,
} from '@/features/maps/tile-estimate';

/** Free OpenStreetMap vector style — offline packs allowed within OpenFreeMap limits. */
export const OFFLINE_MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

/** Soft ceiling from OpenFreeMap mobile guidance (3 000 tiles / 50 MB per download). */
export const OPENFREEMAP_MAX_TILES = 3000;
export const OPENFREEMAP_MAX_MB = 50;

export type MapAreaPack = {
  id: string;
  name: string;
  country: string;
  /** [lng, lat] */
  center: [number, number];
  /** [west, south, east, north] */
  bounds: LngLatBoundsTuple;
  minZoom: number;
  maxZoom: number;
  defaultZoom: number;
  /** Precomputed tile estimate for UI + smoke tests */
  approxTiles: number;
  approxMb: number;
};

function pack(
  partial: Omit<MapAreaPack, 'approxTiles' | 'approxMb'>,
): MapAreaPack {
  const approxTiles = estimateTileCount(
    partial.bounds,
    partial.minZoom,
    partial.maxZoom,
  );
  return {
    ...partial,
    approxTiles,
    approxMb: estimateMbHint(approxTiles),
  };
}

/**
 * City cores sized for OpenFreeMap offline limits (Wi‑Fi download once).
 * Expand later with more cities — keep tile estimate under OPENFREEMAP_MAX_TILES.
 */
export const MAP_AREA_PACKS: MapAreaPack[] = [
  pack({
    id: 'jeddah',
    name: 'Jeddah',
    country: 'SA',
    center: [39.17, 21.54],
    bounds: [39.1, 21.48, 39.25, 21.62],
    minZoom: 11,
    maxZoom: 14,
    defaultZoom: 12.5,
  }),
  pack({
    id: 'riyadh',
    name: 'Riyadh',
    country: 'SA',
    center: [46.69, 24.72],
    bounds: [46.6, 24.65, 46.78, 24.8],
    minZoom: 11,
    maxZoom: 14,
    defaultZoom: 12.5,
  }),
  pack({
    id: 'makkah',
    name: 'Makkah',
    country: 'SA',
    center: [39.84, 21.43],
    bounds: [39.78, 21.38, 39.9, 21.48],
    minZoom: 11,
    maxZoom: 14,
    defaultZoom: 13,
  }),
  pack({
    id: 'karachi',
    name: 'Karachi',
    country: 'PK',
    center: [67.03, 24.88],
    bounds: [66.95, 24.82, 67.12, 24.95],
    minZoom: 11,
    maxZoom: 14,
    defaultZoom: 12.5,
  }),
];

export function getMapAreaById(id: string): MapAreaPack | undefined {
  return MAP_AREA_PACKS.find((p) => p.id === id);
}

export function assertPacksWithinOpenFreeMapLimits(): {
  ok: boolean;
  failures: { id: string; tiles: number; mb: number }[];
} {
  const failures = MAP_AREA_PACKS.filter(
    (p) => p.approxTiles > OPENFREEMAP_MAX_TILES || p.approxMb > OPENFREEMAP_MAX_MB,
  ).map((p) => ({ id: p.id, tiles: p.approxTiles, mb: p.approxMb }));
  return { ok: failures.length === 0, failures };
}
