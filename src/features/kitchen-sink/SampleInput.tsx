import { StyleSheet, TextInput } from 'react-native';

import { tokens, useTheme } from '@/ui';

/** Plain themed input, only to check on a phone that Screen keeps fields above the keyboard. */
export function SampleInput({ placeholder }: { placeholder: string }) {
  const { colors } = useTheme();
  return (
    <TextInput
      accessibilityLabel={placeholder}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      style={[
        styles.input,
        { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: tokens.sizes.minTouchTarget,
    borderWidth: tokens.sizes.hairline,
    borderRadius: tokens.radii.md,
    paddingHorizontal: tokens.spacing.sm,
    fontFamily: tokens.fontFamilies.regular,
    fontSize: tokens.typeScale.body.fontSize,
  },
});
