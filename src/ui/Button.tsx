import type { Ref } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type HostInstance } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text, type TextTone } from './Text';
import { useTheme } from './theme';
import { radii, sizes, spacing, type Palette } from './tokens';
import { pressHaptic, usePressFeedback } from './usePressFeedback';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export type ButtonProps = {
  /** Visible text, also read by screen readers. Pass a translated string. */
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  /** Shows a spinner, blocks presses and announces "busy". */
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
  testID?: string;
  /** The pressable view, e.g. to move screen-reader focus to this button. */
  ref?: Ref<HostInstance>;
};

function variantColors(variant: ButtonVariant, colors: Palette) {
  switch (variant) {
    case 'primary':
      return { background: colors.accent, border: colors.accent, text: 'onAccent' as TextTone };
    case 'secondary':
      return { background: colors.surface, border: colors.accent, text: 'accent' as TextTone };
    case 'ghost':
      return { background: 'transparent', border: 'transparent', text: 'accent' as TextTone };
  }
}

/** Primary/secondary/ghost button: ≥ 48 dp, haptic + gentle scale on press, accessible states. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  accessibilityHint,
  testID,
  ref,
}: ButtonProps) {
  const { colors } = useTheme();
  const { animatedStyle, onPressIn, onPressOut } = usePressFeedback();
  const inactive = disabled || loading;
  const look = variantColors(variant, colors);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: inactive, busy: loading }}
        disabled={inactive}
        onPress={() => {
          pressHaptic();
          onPress();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        testID={testID}
        ref={ref}
        style={[
          styles.base,
          { backgroundColor: look.background, borderColor: look.border },
          inactive && styles.inactive,
        ]}
      >
        <View style={styles.content}>
          {loading ? (
            <ActivityIndicator
              color={look.text === 'onAccent' ? colors.onAccent : colors.accent}
              style={styles.spinner}
            />
          ) : null}
          <Text tone={look.text} weight="semibold" align="center">
            {label}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.minTouchTarget,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    borderWidth: sizes.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  spinner: { marginRight: spacing.xs },
  inactive: { opacity: sizes.disabledOpacity },
});
