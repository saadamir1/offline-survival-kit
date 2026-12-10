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

export async function loadLlama(
  modelPath: string,
  modelId?: string,
): Promise<void> {
  if (context && loadedPath === modelPath) return;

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
  });
  loadedPath = modelPath;
  loadedModel = model;
}

export async function completeLlama(prompt: string): Promise<string> {
  if (!context) throw new Error('Model not loaded');
  const maxTokens = loadedModel?.maxTokens ?? 192;
  const result = await context.completion({
    prompt,
    n_predict: maxTokens,
    temperature: 0.2,
    stop: ['</s>', '<|im_end|>', 'Question:', 'User:'],
  });
  return (result.text ?? '').trim();
}

export function isLlamaLoaded(): boolean {
  return context != null;
}
