import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from './theme';
import { spacing } from './tokens';

export type ScreenProps = {
  children: ReactNode;
  /** Default true: content scrolls, so large text and long Armenian strings never get cut off. */
  scroll?: boolean;
  testID?: string;
};

/** Screen container: safe area, themed background, keyboard avoidance and scrolling. */
export function Screen({ children, scroll = true, testID }: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: colors.background }]} testID={testID}>
      <KeyboardAvoidingView
        style={styles.fill}
        // Padding on both platforms: Android apps are edge-to-edge, so the window no longer
        // resizes for the keyboard by itself.
        behavior="padding"
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            contentInsetAdjustmentBehavior="automatic"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, styles.content]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
});
