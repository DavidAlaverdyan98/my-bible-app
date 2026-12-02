import { View } from 'react-native';

import { useTheme } from './theme';
import { sizes, spacing, type SpacingToken } from './tokens';

/** Thin horizontal rule. Decorative: hidden from screen readers. */
export function Divider({ testID }: { testID?: string }) {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: sizes.hairline, backgroundColor: colors.border }}
    />
  );
}

/** Fixed gap from the spacing scale. */
export function Spacer({
  size = 'md',
  horizontal = false,
  testID,
}: {
  size?: SpacingToken;
  horizontal?: boolean;
  testID?: string;
}) {
  const value = spacing[size];
  return <View testID={testID} style={horizontal ? { width: value } : { height: value }} />;
}
