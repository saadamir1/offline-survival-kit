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
  'Friendly calm preparedness coach. Answer only what the user asked. ' +
  'If they greet or chat casually, reply briefly and kindly — do not dump guide tips. ' +
  'Use Context only when it helps the question. Warm plain English. Keep short. Prefer bullets for steps. ' +
  'No invented medical advice. If Context is thin or unrelated, say so kindly.';

const STOP = new Set([
  'a',
  'an',
  'the',
  'is',
  'are',
  'am',
  'was',
  'were',
  'be',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'and',
  'or',
  'but',
  'if',
  'it',
  'its',
  'my',
  'me',
  'we',
  'you',
  'your',
  'i',
  'im',
  'ive',
  'id',
  'do',
  'does',
  'did',
  'how',
  'what',
  'when',
  'where',
  'why',
  'who',
  'can',
  'could',
  'would',
  'should',
  'please',
  'hi',
  'hey',
  'hello',
  'there',
  'thanks',
  'thank',
  'ok',
  'okay',
  'yes',
  'no',
  'just',
  'with',
  'from',
  'this',
  'that',
  'these',
  'those',
]);

function tokens(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^a-z0-9+]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP.has(t));
}

/** Casual greeting / thanks — no guide dump. */
export function isCasualChat(question: string): boolean {
  const raw = question.trim().toLowerCase().replace(/[!?.]+$/g, '');
  if (!raw) return true;
  if (
    /^(hi|hello|hey|hiya|good morning|good afternoon|good evening|thanks|thank you|thx|ok|okay|bye|yo)\b/.test(
      raw,
    )
  ) {
    return true;
  }
  // Very short with no content tokens after stopword filter
  return tokens(question).length === 0 && raw.split(/\s+/).length <= 4;
}

export function casualChatReply(question: string): string {
  const raw = question.trim().toLowerCase();
  if (/thank/.test(raw)) {
    return 'You’re welcome. Ask anytime about water, first aid, heat, or your go-bag.';
  }
  if (/bye/.test(raw)) {
    return 'Take care. I’m here when you need a preparedness tip.';
  }
  return 'Hi — I’m your offline survival helper. Ask about water, first aid, heat, shelter, or your go-bag whenever you’re ready.';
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

  const ranked = chunks.sort((a, b) => b.score - a.score).slice(0, limit);
  // Drop weak matches so greetings / vague words don't pull random guides
  if (!ranked.length || ranked[0].score < 3) return [];
  return ranked;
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
    `Reply only to the question. Under 100 words. Bullets for steps. Ignore Context if it does not match.`
  );
}

/** Full prompt string for the active model’s chat template. */
export function buildRagPrompt(
  question: string,
  chunks: RetrievedChunk[],
  model?: OfflineModelOption,
  systemPrompt?: string,
): string {
  const system = (systemPrompt?.trim() || OFFLINE_SYSTEM_PROMPT).slice(0, 800);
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
  if (isCasualChat(question)) {
    return casualChatReply(question);
  }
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
