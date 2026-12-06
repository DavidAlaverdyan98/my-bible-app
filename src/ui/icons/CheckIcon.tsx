import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { sizes } from '../tokens';

/** "✓" drawn as a rotated corner, so it needs no icon font. Decorative: pair it with text. */
export function CheckIcon({ color }: { color?: string }) {
  const { colors } = useTheme();
  const stroke = color ?? colors.textPrimary;
  return (
    <View
      style={styles.box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="check-icon"
    >
      <View style={[styles.mark, { borderColor: stroke }]} />
    </View>
  );
}

// A box with only its bottom and right borders, rotated 45°, is a tick. Its proportions are part of
// the drawing, not layout, so they live here.
const TICK_WIDTH = sizes.icon * 0.4;
const TICK_HEIGHT = sizes.icon * 0.7;

const styles = StyleSheet.create({
  box: { width: sizes.icon, height: sizes.icon, alignItems: 'center', justifyContent: 'center' },
  mark: {
    width: TICK_WIDTH,
    height: TICK_HEIGHT,
    borderBottomWidth: sizes.iconStroke,
    borderRightWidth: sizes.iconStroke,
    transform: [{ translateY: -sizes.iconStroke }, { rotate: '45deg' }],
  },
});
