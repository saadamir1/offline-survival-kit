import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/foundation/Button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { t } from '@/i18n';
import { logger } from '@/lib/logger';

type Props = {
  children: React.ReactNode;
  onReset?: () => void;
};

type State = {
  hasError: boolean;
  message?: string;
};

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    logger.error('ErrorBoundary caught', { error, info });
  }

  private reset = () => {
    this.setState({ hasError: false, message: undefined });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const copy = t().common;
    return (
      <ThemedView style={styles.wrap}>
        <View style={styles.card}>
          <ThemedText type="subtitle">{copy.errorTitle}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {copy.errorBody}
          </ThemedText>
          {__DEV__ && this.state.message ? (
            <ThemedText type="code" themeColor="textMuted" style={styles.dev}>
              {this.state.message}
            </ThemedText>
          ) : null}
          <Button label={copy.retry} onPress={this.reset} style={styles.btn} />
        </View>
      </ThemedView>
    );
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.five,
  },
  card: {
    gap: Spacing.three,
    borderRadius: Radius.lg,
  },
  dev: {
    marginTop: Spacing.one,
  },
  btn: {
    alignSelf: 'flex-start',
    marginTop: Spacing.two,
  },
});
