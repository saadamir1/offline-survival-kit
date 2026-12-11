/**
 * Chat memory for on-device Ask:
 * - Recent buffer: last ~2 turns (verbatim, clipped)
 * - Session digest: extractive gist of older turns (no second LLM call)
 *
 * Industry pattern = ConversationSummaryBufferMemory.
 * On tiny phones we use extractive digest instead of LLM summarize
 * so we don’t double inference / battery cost.
 */

export type ChatTurn = {
  role: 'user' | 'assistant';
  text: string;
};

export type ChatMemory = {
  recent: ChatTurn[];
  /** Short gist of older turns — empty if chat is still short */
  digest: string;
};

/** Last N messages, truncated — default 4 msgs ≈ 2 Q&A turns. */
export const HISTORY_MAX_MESSAGES = 4;
export const HISTORY_MAX_CHARS_PER_MSG = 160;
export const HISTORY_MAX_CHARS_TOTAL = 480;
/** Extractive digest of everything before the recent window */
export const DIGEST_MAX_CHARS = 280;

export function stripUiExtras(text: string): string {
  return text.split(/\n\nSources:\s*/i)[0]?.trim() ?? text.trim();
}

function clip(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trim()}…`;
}

function cleanMessages(messages: ChatTurn[]): ChatTurn[] {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role,
      text: clip(stripUiExtras(m.text), HISTORY_MAX_CHARS_PER_MSG),
    }))
    .filter((m) => m.text.length > 0);
}

/**
 * Build a short recent window from UI messages.
 */
export function buildRecentHistory(
  messages: ChatTurn[],
  opts?: { maxMessages?: number; maxPerMsg?: number; maxTotal?: number },
): ChatTurn[] {
  const maxMessages = opts?.maxMessages ?? HISTORY_MAX_MESSAGES;
  const maxTotal = opts?.maxTotal ?? HISTORY_MAX_CHARS_TOTAL;

  const cleaned = cleanMessages(messages);
  const slice = cleaned.slice(-maxMessages);
  const out: ChatTurn[] = [];
  let used = 0;
  for (let i = slice.length - 1; i >= 0; i--) {
    const m = slice[i];
    if (used + m.text.length > maxTotal && out.length > 0) break;
    out.unshift(m);
    used += m.text.length;
  }
  return out;
}

/**
 * Compress older turns into a short digest without calling the LLM.
 * Prefers user questions (intent) + brief assistant notes.
 */
export function buildExtractiveDigest(
  older: ChatTurn[],
  maxChars: number = DIGEST_MAX_CHARS,
): string {
  if (!older.length) return '';
  const bits: string[] = [];
  for (const m of older) {
    const t = clip(stripUiExtras(m.text), 72);
    if (!t) continue;
    bits.push(m.role === 'user' ? `Asked: ${t}` : `Reply: ${t}`);
  }
  return clip(bits.join(' · '), maxChars);
}

/** Recent buffer + overall-chat digest (extractive). */
export function buildChatMemory(messages: ChatTurn[]): ChatMemory {
  const cleaned = cleanMessages(messages);
  const recent = buildRecentHistory(cleaned);
  const older = cleaned.slice(0, Math.max(0, cleaned.length - HISTORY_MAX_MESSAGES));
  return {
    recent,
    digest: buildExtractiveDigest(older),
  };
}
