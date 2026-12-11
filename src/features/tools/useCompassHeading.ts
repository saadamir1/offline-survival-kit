import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { Magnetometer } from 'expo-sensors';

/** Smooth magnetic heading in degrees (0 = North). */
export function useCompassHeading() {
  const [heading, setHeading] = useState<number | null>(null);
  const [available, setAvailable] = useState(true);
  const [smoothed, setSmoothed] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setAvailable(false);
      return;
    }

    let sub: { remove: () => void } | null = null;
    let last = 0;

    void (async () => {
      const ok = await Magnetometer.isAvailableAsync();
      if (!ok) {
        setAvailable(false);
        return;
      }
      Magnetometer.setUpdateInterval(100);
      sub = Magnetometer.addListener(({ x, y }) => {
        // atan2(-x, y) ≈ device heading when phone is flat (portrait)
        let deg = (Math.atan2(-x, y) * 180) / Math.PI;
        if (deg < 0) deg += 360;
        setHeading(deg);
        // Short circular lerp for less jitter
        const diff = ((deg - last + 540) % 360) - 180;
        last = (last + diff * 0.18 + 360) % 360;
        setSmoothed(last);
      });
    })();

    return () => {
      sub?.remove();
    };
  }, []);

  return {
    heading: heading == null ? null : smoothed,
    available,
  };
}

export function headingLabel(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
  const i = Math.round(deg / 45) % 8;
  return dirs[i];
}
