import type { ChatTurn } from '@/features/ai/chat-history';
import type { OfflineModelOption } from '@/features/ai/model-config';
import { searchGuideChunks, type RagHit } from '@/features/ai/rag/guide-index';

export type RetrievedChunk = {
  guideId: string;
  guideTitle: string;
  heading: string;
  text: string;
  score: number;
};

/**
 * Keep short — system tokens cost speed + answer room on tiny on-device models.
 * Grounded + relevance rules fix “Hi there” → random guide dumps.
 */
export const OFFLINE_SYSTEM_PROMPT =
  'You are a friendly offline preparedness coach. Answer the user\'s latest message. ' +
  'Use Earlier chat gist + recent turns for continuity. ' +
  'If they greet or chat casually, reply briefly and warmly — no guide dump. ' +
  'When Context is present, use only facts that clearly help the latest question. ' +
  'If Context is empty or unrelated, say you need a clearer preparedness question (water, first aid, heat, go-bag…). ' +
  'Warm plain English. Short. Prefer bullets for steps. No invented medical prescriptions.';

function toRetrieved(hits: RagHit[]): RetrievedChunk[] {
  return hits.map((h) => ({
    guideId: h.guideId,
    guideTitle: h.guideTitle,
    heading: h.heading,
    text: h.text,
    score: h.score,
  }));
}

/** Professional sparse RAG over bundled guides (BM25 + domain synonyms). */
export function retrieveGuideChunks(query: string, limit = 2): RetrievedChunk[] {
  return toRetrieved(searchGuideChunks(query, limit));
}

function trimChunk(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1).trim()}…`;
}

export function buildRagUserMessage(question: string, chunks: RetrievedChunk[]): string {
  if (!chunks.length) {
    return (
      `Context: (none — no matching guide sections)\n\n` +
      `Latest user message: ${question}\n\n` +
      `Respond helpfully. Do not invent a preparedness lecture.`
    );
  }

  const context = chunks
    .slice(0, 2)
    .map(
      (c, i) =>
        `[${i + 1}] ${c.guideTitle} — ${c.heading}\n${trimChunk(c.text, 320)}`,
    )
    .join('\n\n');

  return (
    `Context (use only if relevant to the latest message):\n${context}\n\n` +
    `Latest user message: ${question}\n\n` +
    `Answer the latest message only. Under 90 words. Bullets for steps. Skip Context that does not match.`
  );
}

function renderHistoryChatml(history: ChatTurn[]): string {
  if (!history.length) return '';
  return history
    .map((m) => {
      const role = m.role === 'user' ? 'user' : 'assistant';
      return `<|im_start|>${role}\n${m.text}<|im_end|>\n`;
    })
    .join('');
}

function renderHistoryLlama3(history: ChatTurn[]): string {
  if (!history.length) return '';
  return history
    .map((m) => {
      const role = m.role === 'user' ? 'user' : 'assistant';
      return `<|start_header_id|>${role}<|end_header_id|>\n\n${m.text}<|eot_id|>`;
    })
    .join('');
}

function renderHistoryPlain(history: ChatTurn[]): string {
  if (!history.length) return '';
  return (
    history
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
      .join('\n') + '\n\n'
  );
}

/** Full prompt: system (+ optional digest) + recent turns + latest user (fits n_ctx). */
export function buildRagPrompt(
  question: string,
  chunks: RetrievedChunk[],
  model?: OfflineModelOption,
  systemPrompt?: string,
  recentHistory: ChatTurn[] = [],
  sessionDigest: string = '',
): string {
  const base = (systemPrompt?.trim() || OFFLINE_SYSTEM_PROMPT).slice(0, 700);
  const digestLine = sessionDigest.trim()
    ? `\nEarlier chat gist: ${sessionDigest.trim().slice(0, 280)}`
    : '';
  const system = `${base}${digestLine}`.slice(0, 900);
  const user = buildRagUserMessage(question, chunks);
  const style = model?.promptStyle ?? 'plain';

  if (style === 'chatml') {
    return (
      `<|im_start|>system\n${system}<|im_end|>\n` +
      renderHistoryChatml(recentHistory) +
      `<|im_start|>user\n${user}<|im_end|>\n` +
      `<|im_start|>assistant\n`
    );
  }

  if (style === 'llama3') {
    return (
      `<|begin_of_text|><|start_header_id|>system<|end_header_id|>\n\n${system}<|eot_id|>` +
      renderHistoryLlama3(recentHistory) +
      `<|start_header_id|>user<|end_header_id|>\n\n${user}<|eot_id|>` +
      `<|start_header_id|>assistant<|end_header_id|>\n\n`
    );
  }

  return `${system}\n\n${renderHistoryPlain(recentHistory)}${user}\n\nAnswer:`;
}

/** Extractive fallback when llama.rn is unavailable. */
export function extractiveAnswer(question: string, chunks: RetrievedChunk[]): string {
  if (!chunks.length) {
    const q = question.trim().toLowerCase();
    if (/^(hi|hello|hey|thanks|thank you|ok|okay|bye)\b/.test(q)) {
      return 'Hi — ask about water, first aid, heat, shelter, or your go-bag whenever you’re ready.';
    }
    return 'I couldn’t find a close guide match. Try a clearer topic like water storage, bleeding, heat, or go-bag.';
  }
  const top = chunks.slice(0, 2);
  const body = top
    .map((c) => `• ${c.guideTitle} / ${c.heading}: ${trimChunk(c.text, 260)}`)
    .join('\n\n');
  return `From your offline guides:\n\n${body}`;
}
