import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { useSettingsStore } from '@/store/settings-store';

/** Resolved palette — respects Settings theme preference over system. */
export function useTheme() {
  const system = useColorScheme();
  const preference = useSettingsStore((s) => s.themePreference);
  const scheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
  return Colors[scheme];
}

export function useResolvedColorScheme(): 'light' | 'dark' {
  const system = useColorScheme();
  const preference = useSettingsStore((s) => s.themePreference);
  if (preference === 'system') return system === 'dark' ? 'dark' : 'light';
  return preference;
}
