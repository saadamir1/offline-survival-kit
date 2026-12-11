/**
 * App-level download job — survives Settings unmount / tab switches.
 * Continues while the JS process is alive (app in memory / recent apps).
 * OS may still pause network when the app is fully killed.
 */

import {
  downloadOfflineModel,
  type DownloadProgress,
} from '@/features/ai/model-download';
import { logger } from '@/lib/logger';

export type DownloadJobState = {
  modelId: string | null;
  progress: number;
  status: 'idle' | 'running' | 'done' | 'error';
  message: string;
};

type Listener = (state: DownloadJobState) => void;

let state: DownloadJobState = {
  modelId: null,
  progress: 0,
  status: 'idle',
  message: '',
};

const listeners = new Set<Listener>();
let inFlight: Promise<string> | null = null;

function emit(next: Partial<DownloadJobState>) {
  state = { ...state, ...next };
  for (const l of listeners) l(state);
}

export function getDownloadJobState(): DownloadJobState {
  return state;
}

export function subscribeDownloadJob(listener: Listener): () => void {
  listeners.add(listener);
  listener(state);
  return () => {
    listeners.delete(listener);
  };
}

export function isDownloadRunning(): boolean {
  return state.status === 'running';
}

/**
 * Start (or no-op if same model already downloading).
 * Safe to call from UI then navigate away — job keeps running.
 */
export async function startModelDownload(
  modelId: string,
  labels?: { probing?: string; downloading?: string },
): Promise<string> {
  if (state.status === 'running' && state.modelId === modelId && inFlight) {
    return inFlight;
  }
  if (state.status === 'running' && state.modelId !== modelId) {
    throw new Error('Another model is still downloading. Wait for it to finish.');
  }

  emit({
    modelId,
    progress: 0,
    status: 'running',
    message: labels?.probing ?? 'Checking download source…',
  });

  inFlight = (async () => {
    try {
      emit({ message: labels?.downloading ?? 'Downloading…' });
      const path = await downloadOfflineModel(modelId, (p: DownloadProgress) => {
        emit({
          progress: p.progress,
          status: 'running',
          message: labels?.downloading ?? 'Downloading…',
        });
      });
      emit({
        progress: 1,
        status: 'done',
        message: 'Download complete',
      });
      return path;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Download failed';
      logger.warn('background model download failed', err);
      emit({ status: 'error', message });
      throw err;
    } finally {
      inFlight = null;
    }
  })();

  return inFlight;
}

export function clearDownloadJobMessage(): void {
  if (state.status === 'done' || state.status === 'error') {
    emit({ status: 'idle', message: '', progress: 0, modelId: null });
  }
}
