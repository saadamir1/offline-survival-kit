import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Survival Kit',
  slug: 'offline-survival-kit',
  version: config.version ?? '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'survivalkit',
  userInterfaceStyle: 'automatic',
  extra: {
    ...(config.extra ?? {}),
    appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? 'f163b29a-3433-4fd0-9b5b-afa8e87e4403',
    },
  },
  ios: {
    ...(config.ios ?? {}),
    supportsTablet: true,
    bundleIdentifier: process.env.IOS_BUNDLE_ID ?? 'com.saadamir1.survivalkit',
    infoPlist: {
      ...(config.ios?.infoPlist ?? {}),
      NSMotionUsageDescription:
        'Survival Kit uses motion sensors for the offline compass.',
      NSLocationWhenInUseUsageDescription:
        'Survival Kit can show your position on the offline map.',
    },
  },
  android: {
    ...(config.android ?? {}),
    adaptiveIcon: {
      backgroundColor: '#1F6B5A',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    package: process.env.ANDROID_PACKAGE ?? 'com.saadamir1.survivalkit',
    permissions: [
      'android.permission.HIGH_SAMPLING_RATE_SENSORS',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
  },
  web: {
    ...(config.web ?? {}),
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-dev-client',
    'expo-brightness',
    '@maplibre/maplibre-react-native',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#1F6B5A',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
