/**
 * Offline map catalog + style smoke — no phone needed.
 * Run: npx --yes tsx scripts/smoke-maps.ts
 */
import {
  assertPacksWithinOpenFreeMapLimits,
  MAP_AREA_PACKS,
  OFFLINE_MAP_STYLE,
  OPENFREEMAP_MAX_MB,
  OPENFREEMAP_MAX_TILES,
} from '../src/features/maps/map-catalog';
import {
  estimateTileCount,
  type LngLatBoundsTuple,
} from '../src/features/maps/tile-estimate';

let failed = 0;

function check(name: string, ok: boolean, detail = '') {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

// Tile math sanity
const box: LngLatBoundsTuple = [39.1, 21.48, 39.25, 21.62];
check('estimate > 0 for Jeddah box', estimateTileCount(box, 11, 14) > 0);
check('invalid bounds → 0', estimateTileCount([1, 1, 0, 0], 11, 14) === 0);

const limits = assertPacksWithinOpenFreeMapLimits();
check(
  'all packs under OpenFreeMap tile/MB caps',
  limits.ok,
  limits.failures.map((f) => `${f.id}:${f.tiles}t/${f.mb}MB`).join(', ') || 'ok',
);

check('catalog has ≥ 3 cities', MAP_AREA_PACKS.length >= 3);
check(
  `no pack exceeds ${OPENFREEMAP_MAX_TILES} tiles`,
  MAP_AREA_PACKS.every((p) => p.approxTiles <= OPENFREEMAP_MAX_TILES),
);
check(
  `no pack exceeds ~${OPENFREEMAP_MAX_MB} MB hint`,
  MAP_AREA_PACKS.every((p) => p.approxMb <= OPENFREEMAP_MAX_MB),
);

for (const p of MAP_AREA_PACKS) {
  const [w, s, e, n] = p.bounds;
  check(`${p.id} bounds ordered`, w < e && s < n);
  check(`${p.id} center inside bounds`, p.center[0] >= w && p.center[0] <= e && p.center[1] >= s && p.center[1] <= n);
  check(`${p.id} zoom range`, p.minZoom <= p.maxZoom && p.defaultZoom >= p.minZoom);
  console.log(`  · ${p.name}: ${p.approxTiles} tiles ≈ ${p.approxMb} MB`);
}

async function probeStyle() {
  try {
    const res = await fetch(OFFLINE_MAP_STYLE, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const text = await res.text();
    let hasSources = false;
    try {
      const json = JSON.parse(text) as { sources?: unknown; version?: number };
      hasSources = Boolean(json.sources) && typeof json.version === 'number';
    } catch {
      hasSources = false;
    }
    check(`OpenFreeMap style reachable (${res.status})`, res.ok && hasSources);
  } catch (err) {
    check('OpenFreeMap style reachable', false, err instanceof Error ? err.message : 'fetch failed');
  }
}

void probeStyle().then(() => {
  process.exit(failed ? 1 : 0);
});
