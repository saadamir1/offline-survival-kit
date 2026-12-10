import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { logger } from '@/lib/logger';
import { storageGet, storageRemove, storageSet } from '@/lib/storage';

/**
 * Secure key-value for tokens/secrets.
 * Native → SecureStore. Web → AsyncStorage fallback (not encrypted — document in forks).
 */
export async function secureGet(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') return storageGet(key);
    return await SecureStore.getItemAsync(key);
  } catch (err) {
    logger.warn('secureGet failed', { key, err });
    return null;
  }
}

export async function secureSet(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await storageSet(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch (err) {
    logger.warn('secureSet failed', { key, err });
  }
}

export async function secureRemove(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await storageRemove(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch (err) {
    logger.warn('secureRemove failed', { key, err });
  }
}
