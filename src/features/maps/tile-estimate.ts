/** Mercator tile helpers — keep OpenFreeMap packs under ~3 000 tiles / 50 MB. */

export type LngLatBoundsTuple = [west: number, south: number, east: number, north: number];

export function lon2tile(lon: number, z: number): number {
  return Math.floor(((lon + 180) / 360) * 2 ** z);
}

export function lat2tile(lat: number, z: number): number {
  const rad = (lat * Math.PI) / 180;
  return Math.floor(
    ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * 2 ** z,
  );
}

/** Approximate number of map tiles covering bounds for zoom range (inclusive). */
export function estimateTileCount(
  bounds: LngLatBoundsTuple,
  minZoom: number,
  maxZoom: number,
): number {
  const [west, south, east, north] = bounds;
  if (!(west < east && south < north)) return 0;
  if (minZoom > maxZoom || minZoom < 0 || maxZoom > 22) return 0;

  let total = 0;
  for (let z = minZoom; z <= maxZoom; z += 1) {
    const x0 = lon2tile(west, z);
    const x1 = lon2tile(east, z);
    const y0 = lat2tile(north, z);
    const y1 = lat2tile(south, z);
    total += (Math.abs(x1 - x0) + 1) * (Math.abs(y1 - y0) + 1);
  }
  return total;
}

/** Rough MB hint from tile count (vector tiles vary; OpenFreeMap ~2–8 KB avg). */
export function estimateMbHint(tileCount: number, bytesPerTile = 4500): number {
  if (tileCount <= 0) return 0;
  return Math.max(1, Math.round((tileCount * bytesPerTile) / (1024 * 1024)));
}
