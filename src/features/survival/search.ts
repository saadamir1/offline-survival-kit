import { SURVIVAL_GUIDES } from '@/features/survival/content/guides';
import type { SearchHit, SurvivalGuide } from '@/features/survival/content/types';

function tokenize(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-z0-9+]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

function guideBlob(g: SurvivalGuide): string {
  return [
    g.title,
    g.summary,
    g.category,
    ...g.tags,
    ...g.sections.flatMap((s) => [s.heading, s.body]),
  ]
    .join(' ')
    .toLowerCase();
}

function snippetFor(g: SurvivalGuide, tokens: string[]): string {
  const hay = `${g.summary} ${g.sections.map((s) => s.body).join(' ')}`;
  const lower = hay.toLowerCase();
  for (const t of tokens) {
    const i = lower.indexOf(t);
    if (i >= 0) {
      const start = Math.max(0, i - 40);
      const end = Math.min(hay.length, i + t.length + 80);
      const slice = hay.slice(start, end).trim();
      return (start > 0 ? '…' : '') + slice + (end < hay.length ? '…' : '');
    }
  }
  return g.summary;
}

/** Local full-text style search — no network. */
export function searchGuides(query: string, limit = 20): SearchHit[] {
  const tokens = tokenize(query);
  if (!tokens.length) return [];

  const hits: SearchHit[] = [];
  for (const guide of SURVIVAL_GUIDES) {
    const blob = guideBlob(guide);
    let score = 0;
    for (const t of tokens) {
      if (guide.title.toLowerCase().includes(t)) score += 8;
      if (guide.tags.some((tag) => tag.includes(t))) score += 5;
      if (guide.summary.toLowerCase().includes(t)) score += 3;
      if (blob.includes(t)) score += 1;
    }
    if (score > 0) {
      hits.push({ guide, score, snippet: snippetFor(guide, tokens) });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.guide.title.localeCompare(b.guide.title)).slice(0, limit);
}
