import AsyncStorage from '@react-native-async-storage/async-storage';

import { logger } from '@/lib/logger';

/**
 * Tiny typed key-value storage (AsyncStorage).
 * Swap to MMKV in a fork if you need higher performance.
 */
export async function storageGet(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (err) {
    logger.warn('storageGet failed', { key, err });
    return null;
  }
}

export async function storageSet(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (err) {
    logger.warn('storageSet failed', { key, err });
  }
}

export async function storageRemove(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (err) {
    logger.warn('storageRemove failed', { key, err });
  }
}

export async function storageGetJson<T>(key: string): Promise<T | null> {
  const raw = await storageGet(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    logger.warn('storageGetJson parse failed', { key });
    return null;
  }
}

export async function storageSetJson(key: string, value: unknown): Promise<void> {
  await storageSet(key, JSON.stringify(value));
}
