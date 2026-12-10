import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

export type HttpErrorKind = 'timeout' | 'network' | 'http' | 'unknown';

export class HttpError extends Error {
  kind: HttpErrorKind;
  status?: number;

  constructor(kind: HttpErrorKind, message: string, status?: number) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  /** Absolute URL overrides env.apiUrl + path */
  url?: string;
};

/**
 * Small fetch wrapper: timeout + typed errors.
 * Product forks attach auth headers here.
 */
export async function httpJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    headers = {},
    body,
    timeoutMs = 12_000,
    url,
  } = options;

  const base = env.apiUrl.replace(/\/$/, '');
  const target = url ?? (base ? `${base}${path.startsWith('/') ? path : `/${path}`}` : path);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(target, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new HttpError('http', `HTTP ${res.status}`, res.status);
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new HttpError('timeout', 'Request timed out');
    }
    logger.warn('httpJson failed', { target, err });
    throw new HttpError('network', 'Network request failed');
  } finally {
    clearTimeout(timer);
  }
}
