/**
 * Compact recent-turn window for on-device chat.
 * Keeps peak model RAM almost unchanged: we stay inside existing n_ctx;
 * extra cost is a little KV-cache (~a few MB), not reloading weights.
 */

export type ChatTurn = {
  role: 'user' | 'assistant';
  text: string;
};

/** Last N messages, truncated — default 4 msgs ≈ 2 Q&A turns. */
export const HISTORY_MAX_MESSAGES = 4;
/** Soft cap per message so one long answer doesn’t eat the window. */
export const HISTORY_MAX_CHARS_PER_MSG = 160;
/** Soft cap for whole history blob. */
export const HISTORY_MAX_CHARS_TOTAL = 480;

export function stripUiExtras(text: string): string {
  // Drop “Sources: …” footer and mode noise before feeding the model
  return text.split(/\n\nSources:\s*/i)[0]?.trim() ?? text.trim();
}

function clip(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trim()}…`;
}

/**
 * Build a short recent window from UI messages (excludes welcome / empty).
 */
export function buildRecentHistory(
  messages: ChatTurn[],
  opts?: { maxMessages?: number; maxPerMsg?: number; maxTotal?: number },
): ChatTurn[] {
  const maxMessages = opts?.maxMessages ?? HISTORY_MAX_MESSAGES;
  const maxPerMsg = opts?.maxPerMsg ?? HISTORY_MAX_CHARS_PER_MSG;
  const maxTotal = opts?.maxTotal ?? HISTORY_MAX_CHARS_TOTAL;

  const cleaned = messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role,
      text: clip(stripUiExtras(m.text), maxPerMsg),
    }))
    .filter((m) => m.text.length > 0);

  const slice = cleaned.slice(-maxMessages);
  const out: ChatTurn[] = [];
  let used = 0;
  // Prefer newest: walk from end
  for (let i = slice.length - 1; i >= 0; i--) {
    const m = slice[i];
    if (used + m.text.length > maxTotal && out.length > 0) break;
    out.unshift(m);
    used += m.text.length;
  }
  return out;
}
