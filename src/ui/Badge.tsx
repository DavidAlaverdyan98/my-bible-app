import { StyleSheet, View } from 'react-native';

import { Text, type TextTone } from './Text';
import { useTheme } from './theme';
import { radii, spacing } from './tokens';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error';

export type BadgeProps = {
  /** Always a word, never colour alone. Pass a translated string. */
  label: string;
  tone?: BadgeTone;
  testID?: string;
};

const toneToText: Record<BadgeTone, TextTone> = {
  neutral: 'secondary',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
};

/** Small status label (e.g. DRAFT, Done). */
export function Badge({ label, tone = 'neutral', testID }: BadgeProps) {
  const { colors } = useTheme();
  return (
    <View testID={testID} style={[styles.base, { backgroundColor: colors.surfaceAlt }]}>
      <Text variant="caption" weight="semibold" tone={toneToText[tone]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xxs,
  },
});
