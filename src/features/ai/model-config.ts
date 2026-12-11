/**
 * Optional on-device GGUF catalog — downloaded into app storage (not in APK).
 * URLs probed HTTP 200 at ship time (public HF, no token).
 *
 * storageMb ≈ file on disk.
 * ramGbApprox ≈ rough peak while loaded (weights + context) — not exact; phones vary.
 */

export type OfflineModelOption = {
  id: string;
  displayName: string;
  shortLabel: string;
  fileName: string;
  url: string;
  fallbackUrl?: string;
  approxBytes: number;
  /** Disk use when downloaded */
  storageMb: number;
  /** Rough RAM while the model is loaded */
  ramGbApprox: string;
  /** One-line phone / download fit (our app guidance) */
  fit: string;
  /** Lab / company behind the weights */
  owner: string;
  /**
   * Short maker pitch from official model card / launch notes
   * (not our phone-fit line). Paraphrased for UI length.
   */
  companyPitch: string;
  minTier: 'low' | 'mid' | 'high';
  contextSize: number;
  maxTokens: number;
  /** Chat template for cleaner instruct output */
  promptStyle: 'chatml' | 'llama3' | 'plain';
};

export const OFFLINE_MODELS: OfflineModelOption[] = [
  {
    id: 'smollm2-135m-q4',
    displayName: 'SmolLM2 135M · Q4',
    shortLabel: 'Tiny',
    fileName: 'SmolLM2-135M-Instruct-Q4_K_M.gguf',
    url: 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q4_K_M.gguf',
    fallbackUrl:
      'https://huggingface.co/QuantFactory/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct.Q4_K_M.gguf',
    approxBytes: 105_454_432,
    storageMb: 101,
    ramGbApprox: '~0.5 GB',
    fit: 'Weak phones · fastest download',
    owner: 'Hugging Face',
    companyPitch: 'Compact on-device model for everyday tasks',
    minTier: 'low',
    // Leaner n_ctx = less KV-cache RAM while answering (edge practice)
    contextSize: 1024,
    maxTokens: 140,
    promptStyle: 'chatml',
  },
  {
    id: 'smollm2-135m-q8',
    displayName: 'SmolLM2 135M · Q8',
    shortLabel: 'Tiny+',
    fileName: 'SmolLM2-135M-Instruct-Q8_0.gguf',
    url: 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/resolve/main/SmolLM2-135M-Instruct-Q8_0.gguf',
    approxBytes: 144_808_000,
    storageMb: 138,
    ramGbApprox: '~0.6 GB',
    fit: 'Same size class, a bit sharper',
    owner: 'Hugging Face',
    companyPitch: 'Compact on-device model for everyday tasks',
    minTier: 'low',
    contextSize: 1024,
    maxTokens: 140,
    promptStyle: 'chatml',
  },
  {
    id: 'smollm2-360m-q4',
    displayName: 'SmolLM2 360M · Q4',
    shortLabel: 'Small',
    fileName: 'SmolLM2-360M-Instruct-Q4_K_M.gguf',
    url: 'https://huggingface.co/bartowski/SmolLM2-360M-Instruct-GGUF/resolve/main/SmolLM2-360M-Instruct-Q4_K_M.gguf',
    approxBytes: 270_600_000,
    storageMb: 258,
    ramGbApprox: '~1.0 GB',
    fit: 'Better answers · mid phones',
    owner: 'Hugging Face',
    companyPitch: 'Stronger small on-device model — instruction & knowledge',
    minTier: 'mid',
    contextSize: 1024,
    maxTokens: 150,
    promptStyle: 'chatml',
  },
  {
    id: 'qwen25-05b-q4',
    displayName: 'Qwen2.5 0.5B · Q4',
    shortLabel: 'Medium',
    fileName: 'Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
    url: 'https://huggingface.co/bartowski/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/Qwen2.5-0.5B-Instruct-Q4_K_M.gguf',
    approxBytes: 397_700_000,
    storageMb: 379,
    ramGbApprox: '~1.5 GB',
    fit: 'Stronger chat · needs free RAM',
    owner: 'Alibaba (Qwen)',
    companyPitch: 'More knowledge & instruction following · 29+ languages',
    minTier: 'mid',
    contextSize: 1024,
    maxTokens: 150,
    promptStyle: 'chatml',
  },
  {
    id: 'llama32-1b-q4',
    displayName: 'Llama 3.2 1B · Q4',
    shortLabel: 'Large',
    fileName: 'Llama-3.2-1B-Instruct-Q4_K_M.gguf',
    url: 'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf',
    approxBytes: 807_700_000,
    storageMb: 770,
    ramGbApprox: '~2.8 GB',
    fit: 'Best quality here · high-end only',
    owner: 'Meta',
    companyPitch: 'Edge/mobile — local summarize, rewrite, follow instructions',
    minTier: 'high',
    contextSize: 1536,
    maxTokens: 160,
    promptStyle: 'llama3',
  },
];

export const DEFAULT_MODEL_ID = OFFLINE_MODELS[0].id;

export function getModelById(id: string | null | undefined): OfflineModelOption {
  return OFFLINE_MODELS.find((m) => m.id === id) ?? OFFLINE_MODELS[0];
}

/** @deprecated use getModelById — kept for older call sites */
export const OFFLINE_MODEL = OFFLINE_MODELS[0];
