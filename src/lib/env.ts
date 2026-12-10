import Constants from 'expo-constants';

/**
 * Typed app config. Prefer EXPO_PUBLIC_* for client-visible values.
 * Never put secrets in the mobile bundle for production.
 */
type Extra = {
  appEnv?: string;
  apiUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const env = {
  appEnv: extra.appEnv ?? process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
  apiUrl: extra.apiUrl ?? process.env.EXPO_PUBLIC_API_URL ?? '',
  isDev: __DEV__,
  appName: Constants.expoConfig?.name ?? 'Mobile Foundation',
  appVersion: Constants.expoConfig?.version ?? '1.0.0',
  slug: Constants.expoConfig?.slug ?? 'mobile-foundation',
} as const;

export type AppEnv = typeof env;
