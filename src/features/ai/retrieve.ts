import { SURVIVAL_GUIDES } from '@/features/survival/content/guides';

export type RetrievedChunk = {
  guideId: string;
  guideTitle: string;
  heading: string;
  text: string;
  score: number;
};

function tokens(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-z0-9+]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/** Keyword RAG over bundled guides — no embeddings, fully offline. */
export function retrieveGuideChunks(query: string, limit = 4): RetrievedChunk[] {
  const ts = tokens(query);
  if (!ts.length) return [];

  const chunks: RetrievedChunk[] = [];
  for (const guide of SURVIVAL_GUIDES) {
    for (const section of guide.sections) {
      const blob = `${guide.title} ${guide.tags.join(' ')} ${section.heading} ${section.body}`.toLowerCase();
      let score = 0;
      for (const t of ts) {
        if (guide.title.toLowerCase().includes(t)) score += 4;
        if (section.heading.toLowerCase().includes(t)) score += 3;
        if (guide.tags.some((tag) => tag.includes(t))) score += 2;
        if (blob.includes(t)) score += 1;
      }
      if (score > 0) {
        chunks.push({
          guideId: guide.id,
          guideTitle: guide.title,
          heading: section.heading,
          text: section.body,
          score,
        });
      }
    }
  }

  return chunks.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function buildRagPrompt(question: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map(
      (c, i) =>
        `[${i + 1}] ${c.guideTitle} — ${c.heading}\n${c.text}`,
    )
    .join('\n\n');

  return (
    `You are a calm preparedness assistant. Answer ONLY using the context below. ` +
    `If the context is not enough, say what is missing. Keep under 120 words. ` +
    `Do not invent medical prescriptions.\n\n` +
    `Context:\n${context || '(no matching guides)'}\n\n` +
    `Question: ${question}\n\nAnswer:`
  );
}

/** Extractive fallback when llama.rn native module is unavailable (e.g. Expo Go). */
export function extractiveAnswer(question: string, chunks: RetrievedChunk[]): string {
  if (!chunks.length) {
    return (
      'No matching guide sections found on this device. Try words like water, bleeding, heat, or go-bag — or open Guides.'
    );
  }
  const top = chunks.slice(0, 2);
  const body = top
    .map((c) => `• ${c.guideTitle} / ${c.heading}: ${c.text}`)
    .join('\n\n');
  return (
    `From your offline guides (extractive — full neural model needs a native build):\n\n${body}`
  );
}
