import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Button, Card } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import { isLlamaNativeAvailable, loadLlama, unloadLlama } from '@/features/ai/llama-engine';
import { OFFLINE_MODEL } from '@/features/ai/model-config';
import {
  deleteOfflineModel,
  downloadOfflineModel,
  getOfflineModelInfo,
  probeModelSource,
} from '@/features/ai/model-download';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { canRunOnDeviceModel, deviceSummary } from '@/lib/device';
import { logger } from '@/lib/logger';

function formatMb(bytes: number | null | undefined): string {
  if (bytes == null || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

export function ModelManagerCard() {
  const copy = t().ai;
  const theme = useTheme();
  const setModelReady = useAiStore((s) => s.setModelReady);
  const setSourceOk = useAiStore((s) => s.setSourceOk);
  const setLastError = useAiStore((s) => s.setLastError);
  const modelReady = useAiStore((s) => s.modelReady);
  const sourceOk = useAiStore((s) => s.sourceOk);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [size, setSize] = useState<number | null>(null);
  const [statusLine, setStatusLine] = useState('');
  const native = isLlamaNativeAvailable();
  const device = deviceSummary();

  const refresh = useCallback(async () => {
    const info = await getOfflineModelInfo();
    setSize(info.size);
    setModelReady(Boolean(info.exists && (info.size ?? 0) > 1_000_000));
    const probe = await probeModelSource();
    setSourceOk(probe.ok);
    if (!probe.ok) setLastError(probe.error ?? `HTTP ${probe.status}`);
  }, [setLastError, setModelReady, setSourceOk]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const onDownload = async () => {
    setBusy(true);
    setLastError(null);
    setProgress(0);
    setStatusLine(copy.probing);
    try {
      const probe = await probeModelSource();
      setSourceOk(probe.ok);
      if (!probe.ok) {
        const fb = await probeModelSource(OFFLINE_MODEL.fallbackUrl);
        setSourceOk(fb.ok);
        if (!fb.ok) throw new Error(copy.sourceDown);
      }
      setStatusLine(copy.downloading);
      const path = await downloadOfflineModel((p) => setProgress(p.progress));
      setStatusLine(copy.loading);
      if (native) {
        await loadLlama(path);
        setStatusLine(copy.readyNeural);
      } else {
        setStatusLine(copy.readyExtractive);
      }
      await refresh();
    } catch (err) {
      logger.warn('model download/load failed', err);
      const msg = err instanceof Error ? err.message : copy.downloadFailed;
      setLastError(msg);
      setStatusLine(msg);
    } finally {
      setBusy(false);
    }
  };

  const onRemove = async () => {
    setBusy(true);
    try {
      await unloadLlama();
      await deleteOfflineModel();
      setProgress(0);
      setStatusLine(copy.removed);
      await refresh();
    } catch (err) {
      setLastError(err instanceof Error ? err.message : copy.downloadFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card title={copy.cardTitle} hint={copy.cardHint} accent>
      <ThemedText type="small" themeColor="textSecondary">
        {OFFLINE_MODEL.displayName} · ~{formatMb(OFFLINE_MODEL.approxBytes)}
      </ThemedText>
      <Row label={copy.source} value={sourceOk == null ? '…' : sourceOk ? copy.sourceOk : copy.sourceBad} />
      <Row label={copy.onDevice} value={modelReady ? copy.yes : copy.no} />
      <Row label={copy.fileSize} value={formatMb(size)} />
      <Row label={copy.engine} value={native ? copy.engineNative : copy.engineExpoGo} />
      <Row
        label={copy.deviceGate}
        value={
          canRunOnDeviceModel()
            ? `${device.tier} · ${copy.gateOk}`
            : `${device.tier} · ${copy.gateWeak}`
        }
      />

      {busy ? (
        <View style={styles.progressWrap}>
          <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
            <View
              style={[
                styles.fill,
                { backgroundColor: theme.primary, width: `${Math.round(progress * 100)}%` },
              ]}
            />
          </View>
          <ThemedText type="small" themeColor="textMuted">
            {Math.round(progress * 100)}% · {statusLine || copy.working}
          </ThemedText>
        </View>
      ) : statusLine ? (
        <ThemedText type="small" themeColor="textSecondary">
          {statusLine}
        </ThemedText>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={modelReady ? copy.redownload : copy.download}
          onPress={() => void onDownload()}
          disabled={busy}
        />
        {modelReady ? (
          <Button
            label={copy.remove}
            variant="secondary"
            onPress={() => void onRemove()}
            disabled={busy}
          />
        ) : null}
      </View>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <ThemedText type="small" themeColor="textMuted">
        {label}
      </ThemedText>
      <ThemedText type="small" style={styles.value}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: 2,
  },
  value: { flexShrink: 1, textAlign: 'right' },
  progressWrap: { gap: Spacing.one, marginTop: Spacing.one },
  track: { height: 8, borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.pill },
  actions: { gap: Spacing.two, marginTop: Spacing.two },
});
