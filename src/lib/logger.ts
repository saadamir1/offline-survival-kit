import { env } from '@/lib/env';

type Level = 'debug' | 'info' | 'warn' | 'error';

function emit(level: Level, message: string, meta?: unknown) {
  if (!env.isDev && level === 'debug') return;
  const prefix = `[${env.slug}] ${level.toUpperCase()}`;
  const args = meta === undefined ? [prefix, message] : [prefix, message, meta];
  console[level === 'debug' ? 'log' : level](...args);
}

/** Thin logger — swap for Sentry/Crashlytics in a product fork. */
export const logger = {
  debug: (message: string, meta?: unknown) => emit('debug', message, meta),
  info: (message: string, meta?: unknown) => emit('info', message, meta),
  warn: (message: string, meta?: unknown) => emit('warn', message, meta),
  error: (message: string, meta?: unknown) => emit('error', message, meta),
};
