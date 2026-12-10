/**
 * Design tokens — survival kit craft palette (slate + field teal).
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#12181F',
    textSecondary: '#5A6573',
    textMuted: '#8A94A3',
    background: '#F2F4F1',
    backgroundElevated: '#FFFFFF',
    backgroundElement: '#E4E9E3',
    backgroundSelected: '#D5DDD4',
    border: 'rgba(18, 24, 31, 0.08)',
    primary: '#1F6B5A',
    primarySoft: 'rgba(31, 107, 90, 0.12)',
    primaryText: '#FFFFFF',
    success: '#1B7F5A',
    warning: '#B86E00',
    danger: '#B33A2B',
    overlay: 'rgba(18, 24, 31, 0.45)',
  },
  dark: {
    text: '#F1F4F2',
    textSecondary: '#A7B2AD',
    textMuted: '#7A8680',
    background: '#0C1210',
    backgroundElevated: '#151C19',
    backgroundElement: '#1C2622',
    backgroundSelected: '#24312C',
    border: 'rgba(255, 255, 255, 0.08)',
    primary: '#4DB89A',
    primarySoft: 'rgba(77, 184, 154, 0.16)',
    primaryText: '#04140F',
    success: '#3DCF9A',
    warning: '#E3A53A',
    danger: '#F07167',
    overlay: 'rgba(0, 0, 0, 0.55)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
  seven: 48,
  eight: 64,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const Elevation = {
  card: Platform.select({
    ios: {
      shadowColor: '#12181F',
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 2 },
    default: {},
  }),
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 720;
