import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion } from './tokens';

/** Light haptic tick on press. Haptics are a nicety: unsupported devices just stay silent. */
export function pressHaptic(): void {
  Haptics.selectionAsync().catch(() => {
    // Expected on devices/simulators without a haptic engine; nothing for the user to do.
  });
}

/** Gentle scale-down while pressed (on the UI thread). Off when the system asks for reduced motion. */
export function usePressFeedback() {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const onPressIn = useCallback(() => {
    if (!reducedMotion) scale.set(withTiming(motion.pressScale, { duration: motion.fast }));
  }, [reducedMotion, scale]);

  const onPressOut = useCallback(() => {
    scale.set(reducedMotion ? 1 : withTiming(1, { duration: motion.fast }));
  }, [reducedMotion, scale]);

  return { animatedStyle, onPressIn, onPressOut };
}
