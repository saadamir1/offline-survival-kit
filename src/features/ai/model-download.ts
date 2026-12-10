import * as FileSystem from 'expo-file-system/legacy';

import { OFFLINE_MODEL } from '@/features/ai/model-config';
import { logger } from '@/lib/logger';

export type DownloadProgress = {
  progress: number;
  totalBytes: number | null;
  writtenBytes: number;
};

function modelPath(): string {
  const base = FileSystem.documentDirectory;
  if (!base) throw new Error('Document directory unavailable');
  return `${base}${OFFLINE_MODEL.fileName}`;
}

export function getOfflineModelPath(): string {
  return modelPath();
}

export async function offlineModelExists(): Promise<boolean> {
  const info = await FileSystem.getInfoAsync(modelPath());
  return Boolean(info.exists && !info.isDirectory && (info.size ?? 0) > 1_000_000);
}

export async function getOfflineModelInfo(): Promise<{
  exists: boolean;
  size: number | null;
  uri: string;
}> {
  const uri = modelPath();
  const info = await FileSystem.getInfoAsync(uri);
  return {
    exists: Boolean(info.exists && !info.isDirectory),
    size: info.exists && !info.isDirectory ? (info.size ?? null) : null,
    uri,
  };
}

/** HEAD check — confirm mirror is alive before starting a long download. */
export async function probeModelSource(
  url: string = OFFLINE_MODEL.url,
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

export async function deleteOfflineModel(): Promise<void> {
  const uri = modelPath();
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}

/**
 * Download GGUF into document storage with progress.
 * Tries primary URL, then fallback mirror.
 */
export async function downloadOfflineModel(
  onProgress?: (p: DownloadProgress) => void,
): Promise<string> {
  const dest = modelPath();
  const existing = await FileSystem.getInfoAsync(dest);
  if (existing.exists && !existing.isDirectory && (existing.size ?? 0) > 1_000_000) {
    onProgress?.({
      progress: 1,
      totalBytes: existing.size ?? OFFLINE_MODEL.approxBytes,
      writtenBytes: existing.size ?? OFFLINE_MODEL.approxBytes,
    });
    return dest;
  }

  const urls = [OFFLINE_MODEL.url, OFFLINE_MODEL.fallbackUrl];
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
            total > 0 ? Math.min(1, written / total) : Math.min(0.95, written / OFFLINE_MODEL.approxBytes);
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
