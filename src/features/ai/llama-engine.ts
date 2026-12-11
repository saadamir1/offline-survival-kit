import { AppState, type AppStateStatus, Platform } from 'react-native';

import { getModelById, type OfflineModelOption } from '@/features/ai/model-config';
import { logger } from '@/lib/logger';

type LlamaContextLike = {
  completion: (
    params: {
      prompt: string;
      n_predict?: number;
      temperature?: number;
      stop?: string[];
    },
    callback?: (data: { completed: boolean; token?: string }) => void,
  ) => Promise<{ text: string }>;
  release?: () => Promise<void>;
};

let context: LlamaContextLike | null = null;
let loadedPath: string | null = null;
let loadedModel: OfflineModelOption | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
let appStateSub: { remove: () => void } | null = null;

/** Unload after idle to free RAM / ease battery (industry edge practice). */
const IDLE_UNLOAD_MS = 90_000;

function clearIdleTimer() {
  if (idleTimer) {
    clearTimeout(idleTimer);
    idleTimer = null;
  }
}

function scheduleIdleUnload() {
  clearIdleTimer();
  idleTimer = setTimeout(() => {
    void unloadLlama();
  }, IDLE_UNLOAD_MS);
}

function ensureAppStateWatch() {
  if (appStateSub || Platform.OS === 'web') return;
  appStateSub = AppState.addEventListener('change', (next: AppStateStatus) => {
    if (next === 'background' || next === 'inactive') {
      // Free RAM when user leaves the app — reload on next Ask
      void unloadLlama();
    }
  });
}

export function isLlamaNativeAvailable(): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('llama.rn');
    return typeof mod?.initLlama === 'function';
  } catch {
    return false;
  }
}

export async function unloadLlama(): Promise<void> {
  clearIdleTimer();
  if (context?.release) {
    try {
      await context.release();
    } catch (err) {
      logger.warn('llama release failed', err);
    }
  }
  context = null;
  loadedPath = null;
  loadedModel = null;
}

function threadCount(): number {
  // Keep CPU modest for battery/thermal — quality unchanged for our tiny prompts
  return Platform.OS === 'android' ? 2 : 2;
}

export async function loadLlama(
  modelPath: string,
  modelId?: string,
): Promise<void> {
  ensureAppStateWatch();
  if (context && loadedPath === modelPath) {
    scheduleIdleUnload();
    return;
  }

  await unloadLlama();
  const model = getModelById(modelId);

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { initLlama } = require('llama.rn') as {
    initLlama: (opts: Record<string, unknown>) => Promise<LlamaContextLike>;
  };

  context = await initLlama({
    model: modelPath,
    use_mlock: true,
    n_ctx: model.contextSize,
    n_gpu_layers: 0,
    n_threads: threadCount(),
  });
  loadedPath = modelPath;
  loadedModel = model;
  scheduleIdleUnload();
}

function stopTokensFor(model: OfflineModelOption | null): string[] {
  const style = model?.promptStyle ?? 'plain';
  if (style === 'chatml') {
    return ['<|im_end|>', '<|im_start|>', '</s>'];
  }
  if (style === 'llama3') {
    return ['<|eot_id|>', '<|end_of_text|>'];
  }
  return ['</s>', '<|im_end|>', 'Question:', 'User:'];
}

export async function completeLlama(prompt: string): Promise<string> {
  if (!context) throw new Error('Model not loaded');
  scheduleIdleUnload();
  const maxTokens = loadedModel?.maxTokens ?? 140;
  const result = await context.completion({
    prompt,
    n_predict: maxTokens,
    temperature: 0.2,
    stop: stopTokensFor(loadedModel),
  });
  scheduleIdleUnload();
  return cleanupAnswer((result.text ?? '').trim());
}

/** Strip leftover role tags / runaway echo from small instruct models. */
function cleanupAnswer(text: string): string {
  let out = text
    .replace(/<\|im_end\|>/g, '')
    .replace(/<\|im_start\|>/g, '')
    .replace(/<\|eot_id\|>/g, '')
    .replace(/^(assistant|Answer)\s*:\s*/i, '')
    .trim();

  const cut = out.search(/\n(?:User|Question|Human)\s*:/i);
  if (cut > 40) out = out.slice(0, cut).trim();

  return out;
}

export function isLlamaLoaded(): boolean {
  return context != null;
}

export function getLoadedModelId(): string | null {
  return loadedModel?.id ?? null;
}
