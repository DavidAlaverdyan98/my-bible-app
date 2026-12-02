import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { radii, sizes } from './tokens';
import { pressHaptic, usePressFeedback } from './usePressFeedback';

export type IconButtonProps = {
  icon: ReactNode;
  /** Required: an icon alone means nothing to a screen reader. Pass a translated string. */
  accessibilityLabel: string;
  onPress: () => void;
  accessibilityHint?: string;
  disabled?: boolean;
  testID?: string;
};

/** Icon-only button with a 48 × 48 dp touch target and a required accessibility label. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  accessibilityHint,
  disabled = false,
  testID,
}: IconButtonProps) {
  const { animatedStyle, onPressIn, onPressOut } = usePressFeedback();
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => {
          pressHaptic();
          onPress();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        testID={testID}
        style={[styles.base, disabled && styles.disabled]}
      >
        {icon}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: sizes.minTouchTarget,
    height: sizes.minTouchTarget,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: sizes.disabledOpacity },
});
