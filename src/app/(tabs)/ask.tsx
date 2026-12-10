import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';

import { Button, Card, Screen } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import { askOffline } from '@/features/ai/ask';
import { isLlamaNativeAvailable } from '@/features/ai/llama-engine';
import { offlineModelExists } from '@/features/ai/model-download';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';
import { logger } from '@/lib/logger';

type Message = {
  role: 'user' | 'assistant';
  text: string;
  mode?: 'llama' | 'extractive';
};

export default function AskScreen() {
  const copy = t().ai;
  const theme = useTheme();
  const modelReady = useAiStore((s) => s.modelReady);
  const setModelReady = useAiStore((s) => s.setModelReady);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: copy.welcome,
    },
  ]);

  const selectedModelId = useAiStore((s) => s.selectedModelId);
  const activeModelId = useAiStore((s) => s.activeModelId);

  useEffect(() => {
    const id = activeModelId ?? selectedModelId;
    void offlineModelExists(id).then(setModelReady);
  }, [activeModelId, selectedModelId, setModelReady]);

  const onAsk = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setBusy(true);
    try {
      const result = await askOffline(q);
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

      {!modelReady ? (
        <Card
          title={copy.needModelTitle}
          hint={copy.needModelBody}
          onPress={() => router.push('/settings')}
          accent
        />
      ) : (
        <Card
          title={
            isLlamaNativeAvailable() ? copy.modeNeuralTitle : copy.modeExtractiveTitle
          }
          hint={
            isLlamaNativeAvailable() ? copy.modeNeuralBody : copy.modeExtractiveBody
          }
        />
      )}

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
              {msg.mode === 'llama' ? copy.badgeNeural : copy.badgeExtractive}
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

const styles = StyleSheet.create({
  title: { letterSpacing: -0.4, marginTop: Spacing.two },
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
