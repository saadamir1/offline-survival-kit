import { en, type Dictionary } from '@/i18n/locales/en';

let active: Dictionary = en;

/** Tiny i18n — add ar/ur locales later with the same shape. */
export function t(): Dictionary {
  return active;
}

export function setLocale(locale: 'en') {
  if (locale === 'en') active = en;
}

export type { Dictionary };
