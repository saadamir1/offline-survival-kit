import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Button, Card } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import { isLlamaNativeAvailable, loadLlama, unloadLlama } from '@/features/ai/llama-engine';
import { getModelById, OFFLINE_MODELS } from '@/features/ai/model-config';
import {
  deleteOfflineModel,
  downloadOfflineModel,
  getOfflineModelInfo,
  listInstalledModels,
  probeModelSource,
} from '@/features/ai/model-download';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { canRunOnDeviceModel, deviceSummary, getDeviceTier } from '@/lib/device';
import { hapticLight } from '@/lib/haptics';
import { logger } from '@/lib/logger';

function formatMb(bytes: number | null | undefined): string {
  if (bytes == null || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
}

const tierRank = { low: 0, mid: 1, high: 2 } as const;

export function ModelManagerCard() {
  const copy = t().ai;
  const theme = useTheme();
  const selectedModelId = useAiStore((s) => s.selectedModelId);
  const setSelectedModelId = useAiStore((s) => s.setSelectedModelId);
  const setActiveModelId = useAiStore((s) => s.setActiveModelId);
  const setModelReady = useAiStore((s) => s.setModelReady);
  const setSourceOk = useAiStore((s) => s.setSourceOk);
  const setLastError = useAiStore((s) => s.setLastError);
  const modelReady = useAiStore((s) => s.modelReady);
  const sourceOk = useAiStore((s) => s.sourceOk);
  const activeModelId = useAiStore((s) => s.activeModelId);

  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [size, setSize] = useState<number | null>(null);
  const [installed, setInstalled] = useState<string[]>([]);
  const [statusLine, setStatusLine] = useState('');
  const native = isLlamaNativeAvailable();
  const device = deviceSummary();
  const tier = getDeviceTier();
  const selected = getModelById(selectedModelId);

  const refresh = useCallback(
    async (modelId: string = selectedModelId) => {
      const model = getModelById(modelId);
      const info = await getOfflineModelInfo(modelId);
      setSize(info.size);
      const ready = Boolean(info.exists && (info.size ?? 0) > 1_000_000);
      setModelReady(ready);
      if (ready) setActiveModelId(modelId);
      const list = await listInstalledModels();
      setInstalled(list.map((m) => m.modelId));
      const probe = await probeModelSource(model.url);
      setSourceOk(probe.ok);
      if (!probe.ok) setLastError(probe.error ?? `HTTP ${probe.status}`);
    },
    [selectedModelId, setActiveModelId, setLastError, setModelReady, setSourceOk],
  );

  useFocusEffect(
    useCallback(() => {
      void refresh(selectedModelId);
    }, [refresh, selectedModelId]),
  );

  const onDownload = async () => {
    setBusy(true);
    setLastError(null);
    setProgress(0);
    setStatusLine(copy.probing);
    try {
      const probe = await probeModelSource(selected.url);
      setSourceOk(probe.ok);
      if (!probe.ok && selected.fallbackUrl) {
        const fb = await probeModelSource(selected.fallbackUrl);
        setSourceOk(fb.ok);
        if (!fb.ok) throw new Error(copy.sourceDown);
      } else if (!probe.ok) {
        throw new Error(copy.sourceDown);
      }
      setStatusLine(copy.downloading);
      const path = await downloadOfflineModel(selectedModelId, (p) =>
        setProgress(p.progress),
      );
      setStatusLine(copy.loading);
      setActiveModelId(selectedModelId);
      if (native) {
        await loadLlama(path, selectedModelId);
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
      await deleteOfflineModel(selectedModelId);
      if (activeModelId === selectedModelId) setActiveModelId(null);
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
        {copy.pickModel}
      </ThemedText>

      <View style={styles.list}>
        {OFFLINE_MODELS.map((model) => {
          const active = selectedModelId === model.id;
          const onDisk = installed.includes(model.id);
          const heavy = tierRank[model.minTier] > tierRank[tier];
          return (
            <Pressable
              key={model.id}
              accessibilityRole="button"
              onPress={() => {
                void hapticLight();
                setSelectedModelId(model.id);
                void refresh(model.id);
              }}
              style={[
                styles.option,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}>
              <View style={styles.optionTop}>
                <ThemedText type="defaultSemiBold">{model.displayName}</ThemedText>
                <ThemedText type="smallBold" style={{ color: theme.primary }}>
                  {model.shortLabel}
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                {copy.storage}: ~{model.storageMb} MB · {copy.ram}: {model.ramGbApprox}
              </ThemedText>
              <ThemedText type="small" themeColor="textMuted">
                {model.fit}
                {onDisk ? ` · ${copy.installed}` : ''}
                {heavy ? ` · ${copy.heavyHint}` : ''}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      <Row label={copy.source} value={sourceOk == null ? '…' : sourceOk ? copy.sourceOk : copy.sourceBad} />
      <Row label={copy.onDevice} value={modelReady ? copy.yes : copy.no} />
      <Row label={copy.fileSize} value={formatMb(size)} />
      <Row
        label={copy.selectedStats}
        value={`${selected.storageMb} MB disk · ${selected.ramGbApprox} RAM`}
      />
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
  list: { gap: Spacing.two, marginVertical: Spacing.two },
  option: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 4,
  },
  optionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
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
