import { useAiStore } from '@/features/ai/ai-store';
import {
  buildChatMemory,
  type ChatTurn,
} from '@/features/ai/chat-history';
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
  extractiveAnswer,
  retrieveGuideChunks,
} from '@/features/ai/retrieve';

export type AskResult = {
  answer: string;
  mode: 'llama' | 'extractive';
  modelId: string | null;
  modelLabel: string | null;
  sources: { guideId: string; title: string; heading: string }[];
};

export type AskOptions = {
  /** Prior UI messages (before the new user turn). Compacted for the model. */
  priorMessages?: ChatTurn[];
};

/**
 * Offline ask: BM25+synonym RAG → llama.rn when neural+native+model,
 * else extractive from the same high-quality chunks.
 */
export async function askOffline(
  question: string,
  options: AskOptions = {},
): Promise<AskResult> {
  const { activeModelId, selectedModelId, useNeuralChat, customSystemPrompt } =
    useAiStore.getState();
  const modelId = activeModelId ?? selectedModelId;
  const model = getModelById(modelId);
  const hasFile = await offlineModelExists(modelId);
  const native = isLlamaNativeAvailable();

  // Recent turns + extractive digest of older chat (no extra LLM summarize call)
  const memory = buildChatMemory(options.priorMessages ?? []);
  const lastUser =
    [...memory.recent].reverse().find((m) => m.role === 'user')?.text ?? '';
  const retrievalQuery =
    question.trim().split(/\s+/).length <= 4 && lastUser
      ? `${lastUser} ${question}`
      : question;

  const chunks = retrieveGuideChunks(retrievalQuery, 2);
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
      memory.recent,
      memory.digest,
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
