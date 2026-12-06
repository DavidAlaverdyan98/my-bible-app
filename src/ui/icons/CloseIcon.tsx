import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { radii, sizes } from '../tokens';

/** "×" drawn with two bars, so it needs no icon font. Decorative: label the button instead. */
export function CloseIcon({ color }: { color?: string } = {}) {
  const { colors } = useTheme();
  const bar = [styles.bar, { backgroundColor: color ?? colors.textPrimary }];
  return (
    <View
      style={styles.box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="close-icon"
    >
      <View style={[bar, styles.forward]} />
      <View style={[bar, styles.back]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: sizes.icon, height: sizes.icon, alignItems: 'center', justifyContent: 'center' },
  bar: {
    position: 'absolute',
    width: sizes.icon,
    height: sizes.iconStroke,
    borderRadius: radii.sm,
  },
  forward: { transform: [{ rotate: '45deg' }] },
  back: { transform: [{ rotate: '-45deg' }] },
});
