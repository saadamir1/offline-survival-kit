import { useAiStore } from '@/features/ai/ai-store';
import {
  completeLlama,
  isLlamaLoaded,
  isLlamaNativeAvailable,
  loadLlama,
} from '@/features/ai/llama-engine';
import { getOfflineModelPath, offlineModelExists } from '@/features/ai/model-download';
import {
  buildRagPrompt,
  extractiveAnswer,
  retrieveGuideChunks,
} from '@/features/ai/retrieve';

export type AskResult = {
  answer: string;
  mode: 'llama' | 'extractive';
  sources: { guideId: string; title: string; heading: string }[];
};

/**
 * Offline ask: retrieve guide chunks → llama.rn if native+model ready,
 * otherwise extractive answer from the same chunks (still useful in Expo Go).
 */
export async function askOffline(question: string): Promise<AskResult> {
  const chunks = retrieveGuideChunks(question, 4);
  const sources = chunks.map((c) => ({
    guideId: c.guideId,
    title: c.guideTitle,
    heading: c.heading,
  }));

  const { activeModelId, selectedModelId } = useAiStore.getState();
  const modelId = activeModelId ?? selectedModelId;
  const hasFile = await offlineModelExists(modelId);
  const native = isLlamaNativeAvailable();

  if (hasFile && native) {
    const path = getOfflineModelPath(modelId);
    if (!isLlamaLoaded()) {
      await loadLlama(path, modelId);
    }
    const prompt = buildRagPrompt(question, chunks);
    const text = await completeLlama(prompt);
    return {
      answer: text || extractiveAnswer(question, chunks),
      mode: 'llama',
      sources,
    };
  }

  return {
    answer: extractiveAnswer(question, chunks),
    mode: 'extractive',
    sources,
  };
}
