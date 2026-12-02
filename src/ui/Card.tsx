import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from './theme';
import { elevation, radii, sizes, spacing, type SpacingToken } from './tokens';

export type CardProps = {
  children: ReactNode;
  padding?: SpacingToken;
  /** Layout only (margins, flex). */
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** A calm surface for grouped content. */
export function Card({ children, padding = 'md', style, testID }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: sizes.hairline,
          borderRadius: radii.lg,
          padding: spacing[padding],
        },
        elevation.low,
        style,
      ]}
    >
      {children}
    </View>
  );
}
