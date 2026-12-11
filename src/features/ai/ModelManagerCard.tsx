import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Button, Card } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import {
  clearDownloadJobMessage,
  getDownloadJobState,
  startModelDownload,
  subscribeDownloadJob,
} from '@/features/ai/download-job';
import { isLlamaNativeAvailable, loadLlama, unloadLlama } from '@/features/ai/llama-engine';
import { getModelById, OFFLINE_MODELS } from '@/features/ai/model-config';
import {
  deleteOfflineModel,
  getOfflineModelInfo,
  listInstalledModels,
  offlineModelExists,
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
  const setUseNeuralChat = useAiStore((s) => s.setUseNeuralChat);
  const setModelReady = useAiStore((s) => s.setModelReady);
  const setSourceOk = useAiStore((s) => s.setSourceOk);
  const setLastError = useAiStore((s) => s.setLastError);
  const modelReady = useAiStore((s) => s.modelReady);
  const sourceOk = useAiStore((s) => s.sourceOk);
  const activeModelId = useAiStore((s) => s.activeModelId);

  const [localBusy, setLocalBusy] = useState(false);
  const [size, setSize] = useState<number | null>(null);
  const [installed, setInstalled] = useState<string[]>([]);
  const [statusLine, setStatusLine] = useState('');
  const [jobProgress, setJobProgress] = useState(0);
  const [jobRunning, setJobRunning] = useState(false);
  const [jobModelId, setJobModelId] = useState<string | null>(null);

  const native = isLlamaNativeAvailable();
  const device = deviceSummary();
  const tier = getDeviceTier();
  const selected = getModelById(selectedModelId);
  const active = activeModelId ? getModelById(activeModelId) : null;
  const selectedIsActive = Boolean(activeModelId && activeModelId === selectedModelId);
  const selectedOnDisk = installed.includes(selectedModelId);
  const busy = localBusy || jobRunning;

  useEffect(() => {
    return subscribeDownloadJob((job) => {
      setJobProgress(job.progress);
      setJobRunning(job.status === 'running');
      setJobModelId(job.modelId);
      if (job.message) setStatusLine(job.message);
      if (job.status === 'done' && job.modelId) {
        const doneId = job.modelId;
        void (async () => {
          setActiveModelId(doneId);
          setUseNeuralChat(true);
          setSelectedModelId(doneId);
          if (native) {
            try {
              setStatusLine(copy.loading);
              await loadLlama((await getOfflineModelInfo(doneId)).uri, doneId);
            } catch (err) {
              logger.warn('post-download load failed', err);
            }
          }
          setStatusLine(
            copy.activeNow.replace('{name}', getModelById(doneId).displayName),
          );
          setModelReady(true);
          const list = await listInstalledModels();
          setInstalled(list.map((m) => m.modelId));
        })();
      }
      if (job.status === 'error') {
        setLastError(job.message);
      }
    });
  }, [
    copy.activeNow,
    copy.loading,
    native,
    setActiveModelId,
    setLastError,
    setModelReady,
    setSelectedModelId,
    setUseNeuralChat,
  ]);

  const refresh = useCallback(
    async (modelId: string = selectedModelId) => {
      const info = await getOfflineModelInfo(modelId);
      setSize(info.size);
      const ready = Boolean(info.exists && (info.size ?? 0) > 1_000_000);
      setModelReady(ready);
      const list = await listInstalledModels();
      const ids = list.map((m) => m.modelId);
      setInstalled(ids);

      const currentActive = useAiStore.getState().activeModelId;
      if (currentActive && !ids.includes(currentActive)) {
        setActiveModelId(ids[0] ?? null);
      } else if (!currentActive && ready) {
        setActiveModelId(modelId);
      }

      const job = getDownloadJobState();
      if (job.status === 'running') {
        setStatusLine(job.message || copy.downloadingBg);
      }

      const probe = await probeModelSource(getModelById(modelId).url);
      setSourceOk(probe.ok);
      if (!probe.ok) setLastError(probe.error ?? `HTTP ${probe.status}`);
    },
    [
      copy.downloadingBg,
      selectedModelId,
      setActiveModelId,
      setLastError,
      setModelReady,
      setSourceOk,
    ],
  );

  useFocusEffect(
    useCallback(() => {
      void refresh(selectedModelId);
    }, [refresh, selectedModelId]),
  );

  const activateModel = async (modelId: string) => {
    setLocalBusy(true);
    setLastError(null);
    try {
      const exists = await offlineModelExists(modelId);
      if (!exists) throw new Error(copy.downloadFailed);
      const info = await getOfflineModelInfo(modelId);
      setSelectedModelId(modelId);
      setActiveModelId(modelId);
      setUseNeuralChat(true);
      if (native) {
        setStatusLine(copy.loading);
        await loadLlama(info.uri, modelId);
      }
      setStatusLine(copy.activeNow.replace('{name}', getModelById(modelId).displayName));
      await refresh(modelId);
    } catch (err) {
      logger.warn('activate model failed', err);
      const msg = err instanceof Error ? err.message : copy.downloadFailed;
      setLastError(msg);
      setStatusLine(msg);
    } finally {
      setLocalBusy(false);
    }
  };

  const onDownload = async () => {
    setLastError(null);
    clearDownloadJobMessage();
    setStatusLine(copy.downloadingBg);
    try {
      await startModelDownload(selectedModelId, {
        probing: copy.probing,
        downloading: copy.downloadingBg,
      });
    } catch (err) {
      logger.warn('model download failed', err);
      const msg = err instanceof Error ? err.message : copy.downloadFailed;
      setLastError(msg);
      setStatusLine(msg);
    }
  };

  const onRemove = async () => {
    setLocalBusy(true);
    try {
      await unloadLlama();
      await deleteOfflineModel(selectedModelId);
      if (activeModelId === selectedModelId) {
        const rest = installed.filter((id) => id !== selectedModelId);
        setActiveModelId(rest[0] ?? null);
      }
      setStatusLine(copy.removed);
      await refresh();
    } catch (err) {
      setLastError(err instanceof Error ? err.message : copy.downloadFailed);
    } finally {
      setLocalBusy(false);
    }
  };

  return (
    <Card title={copy.cardTitle} hint={copy.cardHint} accent>
      {active ? (
        <View
          style={[
            styles.activeBanner,
            { backgroundColor: theme.primarySoft, borderColor: theme.primary },
          ]}>
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            {copy.activeBadge}
          </ThemedText>
          <ThemedText type="small">{active.displayName}</ThemedText>
        </View>
      ) : (
        <ThemedText type="small" themeColor="textSecondary">
          {copy.noneActive}
        </ThemedText>
      )}

      <ThemedText type="small" themeColor="textSecondary">
        {copy.pickModel}
      </ThemedText>
      <ThemedText type="small" themeColor="textMuted">
        {copy.selectHint}
      </ThemedText>

      <View style={styles.list}>
        {OFFLINE_MODELS.map((model) => {
          const isSelected = selectedModelId === model.id;
          const isActive = activeModelId === model.id;
          const onDisk = installed.includes(model.id);
          const heavy = tierRank[model.minTier] > tierRank[tier];
          const downloadingThis = jobRunning && jobModelId === model.id;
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
                  backgroundColor: isSelected
                    ? theme.backgroundSelected
                    : theme.backgroundElement,
                  borderColor: isActive
                    ? theme.primary
                    : isSelected
                      ? theme.warning
                      : theme.border,
                  borderWidth: isActive || isSelected ? 2 : 1,
                },
              ]}>
              <View style={styles.optionTop}>
                <ThemedText type="defaultSemiBold">{model.displayName}</ThemedText>
                <View style={styles.chips}>
                  {isSelected && !isActive ? (
                    <ThemedText type="smallBold" style={{ color: theme.warning }}>
                      {copy.selectedBadge}
                    </ThemedText>
                  ) : null}
                  {isActive ? (
                    <ThemedText type="smallBold" style={{ color: theme.primary }}>
                      {copy.activeBadge}
                    </ThemedText>
                  ) : null}
                  <ThemedText type="smallBold" style={{ color: theme.primary }}>
                    {model.shortLabel}
                  </ThemedText>
                </View>
              </View>
              <ThemedText type="small" themeColor="textSecondary">
                {copy.byOwner.replace('{owner}', model.owner)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {copy.makerSays}: {model.companyPitch}
              </ThemedText>
              <ThemedText type="small" themeColor="textMuted">
                {copy.ourFit}: {model.fit}
              </ThemedText>
              <ThemedText type="small" themeColor="textMuted">
                {copy.storage}: ~{model.storageMb} MB · {copy.ram}: {model.ramGbApprox}
                {onDisk ? ` · ${copy.installed}` : ''}
                {heavy ? ` · ${copy.heavyHint}` : ''}
                {downloadingThis ? ` · ${copy.downloadingShort}` : ''}
              </ThemedText>
              {onDisk && !isActive ? (
                <Button
                  label={copy.useForChat}
                  variant="secondary"
                  onPress={() => void activateModel(model.id)}
                  disabled={busy}
                />
              ) : null}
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

      {jobRunning || statusLine ? (
        <View style={styles.progressWrap}>
          {jobRunning ? (
            <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: theme.primary,
                    width: `${Math.round(jobProgress * 100)}%`,
                  },
                ]}
              />
            </View>
          ) : null}
          <ThemedText type="small" themeColor="textMuted">
            {jobRunning
              ? `${Math.round(jobProgress * 100)}% · ${statusLine || copy.working}`
              : statusLine}
          </ThemedText>
          {jobRunning ? (
            <ThemedText type="small" themeColor="textSecondary">
              {copy.downloadingCanLeave}
            </ThemedText>
          ) : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          label={modelReady ? copy.redownload : copy.download}
          onPress={() => void onDownload()}
          disabled={busy}
        />
        {selectedOnDisk && !selectedIsActive ? (
          <Button
            label={copy.useForChat}
            variant="secondary"
            onPress={() => void activateModel(selectedModelId)}
            disabled={busy}
          />
        ) : null}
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
  activeBanner: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 4,
    marginBottom: Spacing.two,
  },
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
  chips: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap' },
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
