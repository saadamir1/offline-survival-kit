import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { Button, Card, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import { askOffline } from '@/features/ai/ask';
import { isLlamaNativeAvailable } from '@/features/ai/llama-engine';
import { getModelById } from '@/features/ai/model-config';
import { listInstalledModels, offlineModelExists } from '@/features/ai/model-download';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { hapticLight } from '@/lib/haptics';
import { logger } from '@/lib/logger';

type Message = {
  role: 'user' | 'assistant';
  text: string;
  mode?: 'llama' | 'extractive';
  modelLabel?: string | null;
};

export default function AskScreen() {
  const copy = t().ai;
  const theme = useTheme();
  const modelReady = useAiStore((s) => s.modelReady);
  const setModelReady = useAiStore((s) => s.setModelReady);
  const selectedModelId = useAiStore((s) => s.selectedModelId);
  const activeModelId = useAiStore((s) => s.activeModelId);
  const useNeuralChat = useAiStore((s) => s.useNeuralChat);
  const setUseNeuralChat = useAiStore((s) => s.setUseNeuralChat);
  const setActiveModelId = useAiStore((s) => s.setActiveModelId);

  const [installed, setInstalled] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: copy.welcome,
    },
  ]);

  const active = activeModelId ? getModelById(activeModelId) : null;
  const hasAnyModel = installed.length > 0 || modelReady;
  const native = isLlamaNativeAvailable();
  const neuralOn = useNeuralChat && hasAnyModel && Boolean(active);

  useEffect(() => {
    const id = activeModelId ?? selectedModelId;
    void offlineModelExists(id).then(setModelReady);
    void listInstalledModels().then((list) => {
      const ids = list.map((m) => m.modelId);
      setInstalled(ids);
      if (!activeModelId && ids.length) setActiveModelId(ids[0]);
    });
  }, [activeModelId, selectedModelId, setActiveModelId, setModelReady]);

  const onAsk = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    // Prior turns only (welcome excluded) — compact history for the model
    const priorMessages = messages
      .filter((m) => m.text !== copy.welcome)
      .map((m) => ({ role: m.role, text: m.text }));
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    try {
      const result = await askOffline(q, { priorMessages });
      const sourceLine =
        result.sources.length > 0
          ? `\n\n${copy.sources}: ${result.sources
              .map((s) => s.title)
              .filter((v, i, a) => a.indexOf(v) === i)
              .slice(0, 3)
              .join(' · ')}`
          : '';
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: `${result.answer}${sourceLine}`,
          mode: result.mode,
          modelLabel: result.modelLabel,
        },
      ]);
    } catch (err) {
      logger.warn('ask failed', err);
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: err instanceof Error ? err.message : copy.askFailed,
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle" style={styles.title}>
        {copy.askTitle}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {copy.askSubtitle}
      </ThemedText>

      <View
        style={[
          styles.statusCard,
          { backgroundColor: theme.backgroundElevated, borderColor: theme.border },
        ]}>
        <ThemedText type="smallBold">
          {neuralOn
            ? copy.usingModel.replace('{name}', active?.displayName ?? '—')
            : copy.usingGuides}
        </ThemedText>
        {neuralOn && active ? (
          <>
            <ThemedText type="small" themeColor="textSecondary">
              {copy.byOwner.replace('{owner}', active.owner)} · {active.companyPitch}
            </ThemedText>
            <ThemedText type="small" themeColor="textMuted">
              {copy.ourFit}: {active.fit}
            </ThemedText>
          </>
        ) : null}
        <ThemedText type="small" themeColor="textMuted">
          {neuralOn
            ? native
              ? copy.modeNeuralHint
              : copy.modeExtractiveBody
            : copy.modeGuidesHint}
        </ThemedText>

        {hasAnyModel ? (
          <View style={styles.modeRow}>
            <ModeChip
              label={copy.modeChipModel}
              active={useNeuralChat}
              onPress={() => {
                void hapticLight();
                setUseNeuralChat(true);
              }}
            />
            <ModeChip
              label={copy.modeChipGuides}
              active={!useNeuralChat}
              onPress={() => {
                void hapticLight();
                setUseNeuralChat(false);
              }}
            />
          </View>
        ) : (
          <Card
            title={copy.needModelTitle}
            hint={copy.needModelBody}
            onPress={() => router.push('/settings')}
            accent
          />
        )}

        {installed.length > 1 ? (
          <View style={styles.modelPick}>
            <ThemedText type="small" themeColor="textMuted">
              {copy.switchModel}
            </ThemedText>
            <View style={styles.modeRow}>
              {installed.map((id) => {
                const m = getModelById(id);
                const on = activeModelId === id;
                return (
                  <ModeChip
                    key={id}
                    label={m.shortLabel}
                    active={on}
                    onPress={() => {
                      void hapticLight();
                      setActiveModelId(id);
                      setUseNeuralChat(true);
                    }}
                  />
                );
              })}
            </View>
          </View>
        ) : null}
      </View>

      {messages.map((msg, i) => (
        <View
          key={`${i}-${msg.role}`}
          style={[
            styles.bubble,
            {
              backgroundColor:
                msg.role === 'user' ? theme.primarySoft : theme.backgroundElevated,
              borderColor: theme.border,
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            },
          ]}>
          <ThemedText type="small">{msg.text}</ThemedText>
          {msg.mode ? (
            <ThemedText type="small" themeColor="textMuted" style={styles.mode}>
              {msg.mode === 'llama'
                ? copy.badgeNeuralNamed.replace(
                    '{name}',
                    msg.modelLabel ?? active?.displayName ?? '',
                  )
                : copy.badgeExtractive}
            </ThemedText>
          ) : null}
        </View>
      ))}

      {busy ? <ActivityIndicator color={theme.primary} /> : null}

      <View
        style={[
          styles.composer,
          { backgroundColor: theme.backgroundElevated, borderColor: theme.border },
        ]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={copy.placeholder}
          placeholderTextColor={theme.textMuted}
          multiline
          style={[styles.input, { color: theme.text }]}
          editable={!busy}
        />
        <Button label={copy.send} onPress={() => void onAsk()} disabled={busy || !input.trim()} />
      </View>
    </Screen>
  );
}

function ModeChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? theme.primarySoft : theme.backgroundElement,
          borderColor: active ? theme.primary : theme.border,
        },
      ]}>
      <ThemedText type="smallBold" style={{ color: active ? theme.primary : theme.textSecondary }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { letterSpacing: -0.4, marginTop: Spacing.two },
  statusCard: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  modeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  modelPick: { gap: Spacing.one, marginTop: Spacing.one },
  chip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one + 2,
  },
  bubble: {
    maxWidth: '100%',
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  mode: { marginTop: 2 },
  composer: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    minHeight: 48,
    maxHeight: 120,
    fontSize: 16,
    lineHeight: 22,
  },
});
