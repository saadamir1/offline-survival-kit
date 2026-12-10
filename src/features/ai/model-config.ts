/**
 * On-device model — downloaded into app document storage (not bundled in APK).
 * Source verified reachable (HTTP 200) at ship time: bartowski SmolLM2-135M Q4_K_M ~100MB.
 */
export const OFFLINE_MODEL = {
  id: 'smollm2-135m-instruct-q4_k_m',
  displayName: 'SmolLM2 135M (Q4)',
  fileName: 'SmolLM2-135M-Instruct-Q4_K_M.gguf',
  /** Primary CDN — public GGUF, no HF token required */
  url: 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q4_K_M.gguf',
  /** Fallback mirror */
  fallbackUrl:
    'https://huggingface.co/QuantFactory/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct.Q4_K_M.gguf',
  approxBytes: 105_454_432,
  contextSize: 2048,
  /** Keep generation short on phones */
  maxTokens: 256,
} as const;

export type OfflineModelId = typeof OFFLINE_MODEL.id;
