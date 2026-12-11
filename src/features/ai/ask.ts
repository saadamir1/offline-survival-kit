import { useAiStore } from '@/features/ai/ai-store';
import {
  completeLlama,
  getLoadedModelId,
  isLlamaLoaded,
  isLlamaNativeAvailable,
  loadLlama,
} from '@/features/ai/llama-engine';
import { getModelById } from '@/features/ai/model-config';
import { getOfflineModelPath, offlineModelExists } from '@/features/ai/model-download';
import {
  buildRagPrompt,
  casualChatReply,
  extractiveAnswer,
  isCasualChat,
  retrieveGuideChunks,
} from '@/features/ai/retrieve';

export type AskResult = {
  answer: string;
  mode: 'llama' | 'extractive';
  modelId: string | null;
  modelLabel: string | null;
  sources: { guideId: string; title: string; heading: string }[];
};

/**
 * Offline ask: retrieve guide chunks → llama.rn if user chose neural + native+model,
 * otherwise extractive answer from the same chunks.
 */
export async function askOffline(question: string): Promise<AskResult> {
  const { activeModelId, selectedModelId, useNeuralChat, customSystemPrompt } =
    useAiStore.getState();
  const modelId = activeModelId ?? selectedModelId;
  const model = getModelById(modelId);
  const hasFile = await offlineModelExists(modelId);
  const native = isLlamaNativeAvailable();

  if (isCasualChat(question)) {
    return {
      answer: casualChatReply(question),
      mode: 'extractive',
      modelId: hasFile ? model.id : null,
      modelLabel: hasFile ? model.displayName : null,
      sources: [],
    };
  }

  const chunks = retrieveGuideChunks(question, 4);
  const sources = chunks.map((c) => ({
    guideId: c.guideId,
    title: c.guideTitle,
    heading: c.heading,
  }));

  if (useNeuralChat && hasFile && native) {
    const path = getOfflineModelPath(modelId);
    if (!isLlamaLoaded() || getLoadedModelId() !== modelId) {
      await loadLlama(path, modelId);
    }
    const prompt = buildRagPrompt(
      question,
      chunks,
      model,
      customSystemPrompt || undefined,
    );
    const text = await completeLlama(prompt);
    return {
      answer: text || extractiveAnswer(question, chunks),
      mode: 'llama',
      modelId: model.id,
      modelLabel: model.displayName,
      sources,
    };
  }

  return {
    answer: extractiveAnswer(question, chunks),
    mode: 'extractive',
    modelId: hasFile ? model.id : null,
    modelLabel: hasFile ? model.displayName : null,
    sources,
  };
}
