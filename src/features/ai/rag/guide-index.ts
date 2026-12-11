import { Bm25Index } from '@/features/ai/rag/bm25';
import { expandQueryTokens } from '@/features/ai/rag/synonyms';
import { SURVIVAL_GUIDES } from '@/features/survival/content/guides';

export type GuideChunk = {
  id: string;
  guideId: string;
  guideTitle: string;
  heading: string;
  text: string;
  category: string;
  priority: string;
};

const STOP = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'to', 'of', 'in', 'on', 'at',
  'for', 'and', 'or', 'but', 'if', 'it', 'its', 'my', 'me', 'we', 'you', 'your', 'i',
  'im', 'ive', 'id', 'do', 'does', 'did', 'how', 'what', 'when', 'where', 'why', 'who',
  'can', 'could', 'would', 'should', 'please', 'hi', 'hey', 'hello', 'there', 'thanks',
  'thank', 'ok', 'okay', 'yes', 'no', 'just', 'with', 'from', 'this', 'that', 'these',
  'those', 'about', 'into', 'also', 'very', 'much', 'more', 'some', 'any', 'have', 'has',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9+]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

function buildChunks(): GuideChunk[] {
  const chunks: GuideChunk[] = [];
  for (const guide of SURVIVAL_GUIDES) {
    for (let i = 0; i < guide.sections.length; i++) {
      const section = guide.sections[i];
      chunks.push({
        id: `${guide.id}::${i}`,
        guideId: guide.id,
        guideTitle: guide.title,
        heading: section.heading,
        text: section.body,
        category: guide.category,
        priority: guide.priority,
      });
    }
  }
  return chunks;
}

type IndexBundle = {
  chunks: GuideChunk[];
  byId: Map<string, GuideChunk>;
  /** Body-weighted BM25 */
  body: Bm25Index;
  /** Title/heading/tags BM25 (stronger intent signal) */
  meta: Bm25Index;
};

let cached: IndexBundle | null = null;

function getIndex(): IndexBundle {
  if (cached) return cached;
  const chunks = buildChunks();
  const byId = new Map(chunks.map((c) => [c.id, c]));

  const bodyDocs = chunks.map((c) => ({
    id: c.id,
    tokens: tokenize(`${c.heading} ${c.text}`),
  }));

  const metaDocs = chunks.map((c) => {
    const guide = SURVIVAL_GUIDES.find((g) => g.id === c.guideId);
    const tags = guide?.tags?.join(' ') ?? '';
    const priorityBoost =
      c.priority === 'critical' ? 'critical urgent emergency' : c.priority === 'high' ? 'important' : '';
    // Repeat title/heading so BM25 weights structure (field boost without a vector DB)
    const meta = `${c.guideTitle} ${c.guideTitle} ${c.heading} ${c.heading} ${c.category} ${tags} ${priorityBoost}`;
    return { id: c.id, tokens: tokenize(meta) };
  });

  cached = {
    chunks,
    byId,
    body: new Bm25Index(bodyDocs),
    meta: new Bm25Index(metaDocs),
  };
  return cached;
}

export type RagHit = GuideChunk & { score: number };

/**
 * Hybrid sparse RAG: synonym-expanded BM25 on meta + body.
 * Industry default for offline/edge when dense embeddings are too heavy.
 */
export function searchGuideChunks(query: string, limit = 3): RagHit[] {
  const base = tokenize(query);
  if (!base.length) return [];

  const expanded = expandQueryTokens(base);
  const { body, meta, byId } = getIndex();

  const bodyHits = body.search(expanded, limit * 4);
  const metaHits = meta.search(expanded, limit * 4);

  const fused = new Map<string, number>();
  // Reciprocal rank fusion-ish weights: meta (intent) heavier than body
  metaHits.forEach((h, i) => {
    fused.set(h.id, (fused.get(h.id) ?? 0) + h.score * 1.6 + (metaHits.length - i) * 0.05);
  });
  bodyHits.forEach((h, i) => {
    fused.set(h.id, (fused.get(h.id) ?? 0) + h.score * 1.0 + (bodyHits.length - i) * 0.02);
  });

  const ranked = [...fused.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return [];

  // Relative threshold — drop weak keyword noise (fixes “Hi there” → random guides)
  const top = ranked[0].score;
  const minScore = Math.max(1.2, top * 0.35);

  const out: RagHit[] = [];
  const seenGuides = new Set<string>();
  for (const row of ranked) {
    if (row.score < minScore) break;
    const chunk = byId.get(row.id);
    if (!chunk) continue;
    // Light diversity: prefer different guides when scores are close
    if (seenGuides.has(chunk.guideId) && out.length >= 1 && row.score < top * 0.85) {
      continue;
    }
    seenGuides.add(chunk.guideId);
    out.push({ ...chunk, score: row.score });
    if (out.length >= limit) break;
  }
  return out;
}

export function warmGuideIndex(): number {
  return getIndex().chunks.length;
}
