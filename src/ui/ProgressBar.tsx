import { StyleSheet, View } from 'react-native';

import { useTheme } from './theme';
import { radii, sizes } from './tokens';

export type ProgressBarProps = {
  /** 0 to 1. Values outside are clamped. */
  value: number;
  /** What is progressing, e.g. "Today's goal". Pass a translated string. */
  accessibilityLabel: string;
  testID?: string;
};

/** Horizontal progress bar that screen readers announce as a percentage. */
export function ProgressBar({ value, accessibilityLabel, testID }: ProgressBarProps) {
  const { colors } = useTheme();
  const fraction = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  const percent = Math.round(fraction * 100);
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.track, { backgroundColor: colors.surfaceAlt }]}
    >
      <View style={[styles.fill, { width: `${percent}%`, backgroundColor: colors.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: sizes.progressHeight, borderRadius: radii.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radii.pill },
});
