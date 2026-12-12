import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';

import {
  getModelById,
  type OfflineModelOption,
  OFFLINE_MODELS,
} from '@/features/ai/model-config';
import { logger } from '@/lib/logger';

export type DownloadProgress = {
  progress: number;
  totalBytes: number | null;
  writtenBytes: number;
};

/** Native document dir only — web preview has no GGUF storage. */
function docsBase(): string | null {
  if (Platform.OS === 'web') return null;
  return FileSystem.documentDirectory ?? null;
}

function modelPathFor(model: OfflineModelOption): string {
  const base = docsBase();
  if (!base) throw new Error('Document directory unavailable');
  return `${base}${model.fileName}`;
}

export function getOfflineModelPath(modelId?: string): string {
  return modelPathFor(getModelById(modelId));
}

export async function offlineModelExists(modelId?: string): Promise<boolean> {
  if (!docsBase()) return false;
  const info = await FileSystem.getInfoAsync(modelPathFor(getModelById(modelId)));
  return Boolean(info.exists && !info.isDirectory && (info.size ?? 0) > 1_000_000);
}

export async function getOfflineModelInfo(modelId?: string): Promise<{
  exists: boolean;
  size: number | null;
  uri: string;
  modelId: string;
}> {
  const model = getModelById(modelId);
  if (!docsBase()) {
    return { exists: false, size: null, uri: '', modelId: model.id };
  }
  const uri = modelPathFor(model);
  const info = await FileSystem.getInfoAsync(uri);
  return {
    exists: Boolean(info.exists && !info.isDirectory),
    size: info.exists && !info.isDirectory ? (info.size ?? null) : null,
    uri,
    modelId: model.id,
  };
}

export async function listInstalledModels(): Promise<
  { modelId: string; size: number | null }[]
> {
  if (!docsBase()) return [];
  const out: { modelId: string; size: number | null }[] = [];
  for (const model of OFFLINE_MODELS) {
    const info = await FileSystem.getInfoAsync(modelPathFor(model));
    if (info.exists && !info.isDirectory && (info.size ?? 0) > 1_000_000) {
      out.push({ modelId: model.id, size: info.size ?? null });
    }
  }
  return out;
}

/** HEAD check — confirm mirror is alive before starting a long download. */
export async function probeModelSource(
  url: string,
): Promise<{ ok: boolean; status?: number; bytes?: number; error?: string }> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const len = res.headers.get('content-length');
    return {
      ok: res.ok,
      status: res.status,
      bytes: len ? Number(len) : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Probe failed',
    };
  }
}

export async function deleteOfflineModel(modelId?: string): Promise<void> {
  if (!docsBase()) return;
  const uri = modelPathFor(getModelById(modelId));
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}

/**
 * Download selected GGUF into document storage with progress.
 * Tries primary URL, then optional fallback.
 */
export async function downloadOfflineModel(
  modelId: string,
  onProgress?: (p: DownloadProgress) => void,
): Promise<string> {
  if (!docsBase()) {
    throw new Error('Model download needs a phone/native build — not available in web preview.');
  }
  const model = getModelById(modelId);
  const dest = modelPathFor(model);
  const existing = await FileSystem.getInfoAsync(dest);
  if (existing.exists && !existing.isDirectory && (existing.size ?? 0) > 1_000_000) {
    onProgress?.({
      progress: 1,
      totalBytes: existing.size ?? model.approxBytes,
      writtenBytes: existing.size ?? model.approxBytes,
    });
    return dest;
  }

  const urls = [model.url, model.fallbackUrl].filter(Boolean) as string[];
  let lastError: unknown;

  for (const url of urls) {
    const probe = await probeModelSource(url);
    if (!probe.ok) {
      logger.warn('model probe failed', { url, probe });
      lastError = new Error(probe.error ?? `Source unavailable (${probe.status})`);
      continue;
    }

    try {
      if (existing.exists) {
        await FileSystem.deleteAsync(dest, { idempotent: true });
      }

      const resumable = FileSystem.createDownloadResumable(
        url,
        dest,
        { cache: false },
        (data) => {
          const total = data.totalBytesExpectedToWrite;
          const written = data.totalBytesWritten;
          const progress =
            total > 0
              ? Math.min(1, written / total)
              : Math.min(0.95, written / model.approxBytes);
          onProgress?.({
            progress,
            totalBytes: total > 0 ? total : null,
            writtenBytes: written,
          });
        },
      );

      const result = await resumable.downloadAsync();
      if (!result?.uri) throw new Error('Download returned no file');

      const info = await FileSystem.getInfoAsync(result.uri);
      if (!info.exists || (info.size ?? 0) < 1_000_000) {
        throw new Error('Downloaded file looks incomplete');
      }

      onProgress?.({
        progress: 1,
        totalBytes: info.size ?? null,
        writtenBytes: info.size ?? 0,
      });
      return result.uri;
    } catch (err) {
      logger.warn('model download attempt failed', { url, err });
      lastError = err;
      await FileSystem.deleteAsync(dest, { idempotent: true }).catch(() => undefined);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Model download failed');
}
