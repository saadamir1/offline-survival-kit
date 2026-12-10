import * as Network from 'expo-network';

import { logger } from '@/lib/logger';

export async function getNetworkSnapshot() {
  try {
    const state = await Network.getNetworkStateAsync();
    return {
      isConnected: Boolean(state.isConnected),
      isInternetReachable: state.isInternetReachable,
      type: state.type,
    };
  } catch (err) {
    logger.warn('getNetworkSnapshot failed', err);
    return {
      isConnected: true,
      isInternetReachable: null as boolean | null,
      type: null as string | null,
    };
  }
}
