import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Button, Card } from '@/components/foundation';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useAiStore } from '@/features/ai/ai-store';
import { OFFLINE_SYSTEM_PROMPT } from '@/features/ai/retrieve';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/i18n';

export function DeveloperOptionsCard() {
  const copy = t().ai;
  const theme = useTheme();
  const customSystemPrompt = useAiStore((s) => s.customSystemPrompt);
  const setCustomSystemPrompt = useAiStore((s) => s.setCustomSystemPrompt);
  const resetSystemPrompt = useAiStore((s) => s.resetSystemPrompt);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(customSystemPrompt || OFFLINE_SYSTEM_PROMPT);

  const onOpen = () => {
    setDraft(customSystemPrompt.trim() || OFFLINE_SYSTEM_PROMPT);
    setOpen(true);
  };

  const onSave = () => {
    const next = draft.trim();
    if (!next || next === OFFLINE_SYSTEM_PROMPT) {
      resetSystemPrompt();
    } else {
      setCustomSystemPrompt(next.slice(0, 800));
    }
    setOpen(false);
  };

  return (
    <Card title={copy.devTitle} hint={copy.devHint}>
      {!open ? (
        <View style={styles.closed}>
          <ThemedText type="small" themeColor="textSecondary">
            {customSystemPrompt.trim() ? copy.devCustomOn : copy.devDefaultOn}
          </ThemedText>
          <Button label={copy.devEdit} variant="secondary" onPress={onOpen} />
        </View>
      ) : (
        <View style={styles.open}>
          <ThemedText type="small" themeColor="textMuted">
            {copy.devPromptLabel}
          </ThemedText>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.backgroundElement,
                borderColor: theme.border,
              },
            ]}
            placeholderTextColor={theme.textMuted}
          />
          <View style={styles.actions}>
            <Button label={copy.devSave} onPress={onSave} />
            <Button
              label={copy.devReset}
              variant="secondary"
              onPress={() => {
                setDraft(OFFLINE_SYSTEM_PROMPT);
                resetSystemPrompt();
              }}
            />
            <Button label={copy.devCancel} variant="ghost" onPress={() => setOpen(false)} />
          </View>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  closed: { gap: Spacing.two },
  open: { gap: Spacing.two },
  input: {
    minHeight: 120,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.md,
    padding: Spacing.three,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  actions: { gap: Spacing.two },
});
