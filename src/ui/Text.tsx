import {
  Text as RNText,
  type StyleProp,
  type TextProps as RNTextProps,
  type TextStyle,
} from 'react-native';

import { useTheme } from './theme';
import { fontFamilies, typeScale, type FontWeightToken, type TextVariant } from './tokens';

export type TextTone =
  'primary' | 'secondary' | 'accent' | 'success' | 'error' | 'warning' | 'onAccent';

export type TextProps = Omit<RNTextProps, 'style' | 'allowFontScaling'> & {
  variant?: TextVariant;
  tone?: TextTone;
  /** Overrides the variant's default weight. */
  weight?: FontWeightToken;
  align?: TextStyle['textAlign'];
  /** Layout only (margins, flex). Colours and sizes come from variant/tone. */
  style?: StyleProp<TextStyle>;
};

const toneToColor = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  accent: 'accent',
  success: 'success',
  error: 'error',
  warning: 'warning',
  onAccent: 'onAccent',
} as const;

/**
 * App text. Always scales with the system font size (allowFontScaling can't be turned off);
 * pass `maxFontSizeMultiplier` only where the layout truly can't grow. Titles are headers for
 * screen readers by default.
 */
export function Text({
  variant = 'body',
  tone = 'primary',
  weight,
  align,
  style,
  accessibilityRole,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const step = typeScale[variant];
  const isHeading = variant === 'display' || variant === 'title';
  return (
    <RNText
      allowFontScaling
      accessibilityRole={accessibilityRole ?? (isHeading ? 'header' : undefined)}
      style={[
        {
          fontFamily: fontFamilies[weight ?? step.weight],
          fontSize: step.fontSize,
          lineHeight: step.lineHeight,
          color: colors[toneToColor[tone]],
          textAlign: align,
        },
        style,
      ]}
      {...rest}
    />
  );
}
