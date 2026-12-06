import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, StyleSheet, View, type HostInstance } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Button, CheckIcon, CloseIcon, Text, tokens, useTheme } from '@/ui';

export type FeedbackSheetProps = {
  correct: boolean;
  /** Why, from the lesson's `explain`. */
  explain: string;
  onContinue: () => void;
  /** The right answer's text. Pass it only when the answer should be shown (see D26). */
  rightAnswer?: string;
  /** D26: the exercise comes back at the end of this lesson. */
  willRepeat?: boolean;
  /** Extra bottom padding, e.g. the safe-area inset when the caller pins the sheet to the bottom
   * of the screen (so Continue stays above the iPhone home indicator). */
  bottomInset?: number;
};

/**
 * R16: the result of a checked answer. Right/wrong shows as icon + words + colour (never colour
 * alone), plus a gentle haptic. Screen-reader focus moves to Continue, whose hint reads the result;
 * swiping back reads the result as one block.
 */
export function FeedbackSheet({
  correct,
  explain,
  onContinue,
  rightAnswer,
  willRepeat = false,
  bottomInset = 0,
}: FeedbackSheetProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const continueRef = useRef<HostInstance>(null);
  const started = useRef(false);
  const offset = useSharedValue(reducedMotion ? 0 : tokens.sizes.sheetSlideDistance);
  const slideStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const title = correct ? t('exercise.correct') : t('exercise.notQuite');
  const tone = correct ? 'success' : 'error';

  const summary = `${title}. ${explain}`;

  // Once per sheet: a language or reduced-motion change while it is open must not replay these.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    offset.set(reducedMotion ? 0 : withTiming(0, { duration: tokens.motion.normal }));
    Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning,
    ).catch(() => {
      // Devices without a haptic engine stay silent; the icon and text still show the result.
    });
  }, [correct, offset, reducedMotion]);

  // Moving focus right on mount is often lost (the view isn't laid out yet, and on iOS it cuts
  // off any announcement), so it waits a moment. Continue's hint then reads the result.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (continueRef.current)
        AccessibilityInfo.sendAccessibilityEvent(continueRef.current, 'focus');
    }, tokens.motion.accessibilityFocusDelay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      testID="feedback-sheet"
      style={[
        styles.sheet,
        tokens.elevation.medium,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors[tone],
          paddingBottom: tokens.spacing.lg + bottomInset,
        },
        slideStyle,
      ]}
    >
      <View accessible accessibilityLabel={summary} style={styles.summary}>
        <View style={styles.titleRow}>
          {correct ? <CheckIcon color={colors.success} /> : <CloseIcon color={colors.error} />}
          <Text variant="title" tone={tone} style={styles.titleText}>
            {title}
          </Text>
        </View>
        <Text>{explain}</Text>
      </View>
      {rightAnswer !== undefined ? (
        <View
          style={[
            styles.answer,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.success },
          ]}
        >
          <Text variant="caption" tone="secondary">
            {t('exercise.rightAnswer')}
          </Text>
          <Text weight="semibold">{rightAnswer}</Text>
        </View>
      ) : null}
      {willRepeat ? (
        <Text variant="caption" tone="secondary">
          {t('exercise.comesBack')}
        </Text>
      ) : null}
      <Button
        ref={continueRef}
        label={t('common.continue')}
        accessibilityHint={summary}
        onPress={onContinue}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    gap: tokens.spacing.sm,
    padding: tokens.spacing.lg,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    borderTopWidth: tokens.sizes.selectedBorder,
  },
  summary: { gap: tokens.spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.xs },
  // Long Armenian titles at the largest font wrap instead of running off the screen.
  titleText: { flex: 1, flexShrink: 1 },
  answer: {
    gap: tokens.spacing.xxs,
    padding: tokens.spacing.sm,
    borderRadius: tokens.radii.md,
    borderWidth: tokens.sizes.selectedBorder,
  },
});
