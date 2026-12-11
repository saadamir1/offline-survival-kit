import type { OfflineModelOption } from '@/features/ai/model-config';
import { SURVIVAL_GUIDES } from '@/features/survival/content/guides';

export type RetrievedChunk = {
  guideId: string;
  guideTitle: string;
  heading: string;
  text: string;
  score: number;
};

/**
 * Keep short — every system token costs speed and room for the answer
 * on small on-device models. Longer prompts do slow generation a bit.
 */
export const OFFLINE_SYSTEM_PROMPT =
  'Friendly calm preparedness coach. Use only Context. Warm plain English. ' +
  'Keep it short. Prefer bullets. No fluff or invented medical advice. If Context is thin, say so kindly.';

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

function trimChunk(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1).trim()}…`;
}

export function buildRagUserMessage(question: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .slice(0, 3)
    .map(
      (c, i) =>
        `[${i + 1}] ${c.guideTitle} — ${c.heading}\n${trimChunk(c.text, 420)}`,
    )
    .join('\n\n');

  return (
    `Context:\n${context || '(no matching guides)'}\n\n` +
    `Question: ${question}\n\n` +
    `Reply in under 100 words. Use bullets when listing steps.`
  );
}

/** Full prompt string for the active model’s chat template. */
export function buildRagPrompt(
  question: string,
  chunks: RetrievedChunk[],
  model?: OfflineModelOption,
): string {
  const system = OFFLINE_SYSTEM_PROMPT;
  const user = buildRagUserMessage(question, chunks);
  const style = model?.promptStyle ?? 'plain';

  if (style === 'chatml') {
    return (
      `<|im_start|>system\n${system}<|im_end|>\n` +
      `<|im_start|>user\n${user}<|im_end|>\n` +
      `<|im_start|>assistant\n`
    );
  }

  if (style === 'llama3') {
    return (
      `<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\n${system}<|eot_id|>` +
      `<|start_header_id|>user<|end_header_id|>\n\n${user}<|eot_id|>` +
      `<|start_header_id|>assistant<|end_header_id|>\n\n`
    );
  }

  return `${system}\n\n${user}\n\nAnswer:`;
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
    .map((c) => `• ${c.guideTitle} / ${c.heading}: ${trimChunk(c.text, 280)}`)
    .join('\n\n');
  return `From your offline guides:\n\n${body}`;
}
