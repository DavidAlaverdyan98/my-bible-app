import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text, tokens, useTheme } from '@/ui';
import { pressHaptic, usePressFeedback } from '@/ui/usePressFeedback';

export type OptionListProps = {
  /** Option texts, already translated or from the lesson. */
  labels: readonly string[];
  selected: number | null;
  onSelect: (index: number) => void;
  /** What the group answers, read by screen readers (the question). */
  accessibilityLabel: string;
  disabled?: boolean;
};

/** Answer options as a radio group: full-width cards, one selectable at a time. */
export function OptionList({
  labels,
  selected,
  onSelect,
  accessibilityLabel,
  disabled = false,
}: OptionListProps) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={styles.list}
      testID="option-group"
    >
      {labels.map((label, index) => (
        <Option
          key={`${index}-${label}`}
          label={label}
          position={index + 1}
          total={labels.length}
          checked={selected === index}
          disabled={disabled}
          onPress={() => onSelect(index)}
        />
      ))}
    </View>
  );
}

type OptionProps = {
  label: string;
  position: number;
  total: number;
  checked: boolean;
  disabled: boolean;
  onPress: () => void;
};

function Option({ label, position, total, checked, disabled, onPress }: OptionProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { animatedStyle, onPressIn, onPressOut } = usePressFeedback();
  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={t('exercise.optionPosition', { label, position, total })}
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={() => {
          pressHaptic();
          onPress();
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.option,
          {
            backgroundColor: colors.surface,
            borderColor: checked ? colors.accent : colors.border,
            borderWidth: checked ? tokens.sizes.selectedBorder : tokens.sizes.hairline,
          },
          disabled && !checked && styles.inactive,
        ]}
      >
        {/* The filled dot shows the choice by shape, not only by the border colour. */}
        <View
          style={[styles.radio, { borderColor: checked ? colors.accent : colors.textSecondary }]}
        >
          {checked ? <View style={[styles.dot, { backgroundColor: colors.accent }]} /> : null}
        </View>
        <Text style={styles.label}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { gap: tokens.spacing.sm },
  option: {
    minHeight: tokens.sizes.optionMinHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.spacing.sm,
    paddingHorizontal: tokens.spacing.md,
    paddingVertical: tokens.spacing.sm,
    borderRadius: tokens.radii.md,
  },
  radio: {
    width: tokens.sizes.radioOuter,
    height: tokens.sizes.radioOuter,
    borderRadius: tokens.radii.pill,
    borderWidth: tokens.sizes.selectedBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: tokens.sizes.radioInner,
    height: tokens.sizes.radioInner,
    borderRadius: tokens.radii.pill,
  },
  // Long Armenian options wrap instead of being cut off.
  label: { flex: 1, flexShrink: 1 },
  inactive: { opacity: tokens.sizes.disabledOpacity },
});
