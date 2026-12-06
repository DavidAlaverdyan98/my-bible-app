import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Text, tokens } from '@/ui';

import { OptionList } from './OptionList';

export type ChoiceExerciseProps = {
  /** The question or statement, shown as the title. */
  prompt: string;
  labels: readonly string[];
  /** Called once with the chosen index when the user presses Check. */
  onCheck: (index: number) => void;
  /** True after checking, while the feedback is showing. */
  disabled?: boolean;
};

/**
 * A question with options and a Check button. Choosing doesn't submit, so a stray tap is never
 * graded. Render it with a new `key` for each turn so the choice resets.
 */
export function ChoiceExercise({ prompt, labels, onCheck, disabled = false }: ChoiceExerciseProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const locked = disabled || checked;
  return (
    <View style={styles.container}>
      <Text variant="title">{prompt}</Text>
      <OptionList
        labels={labels}
        selected={selected}
        onSelect={setSelected}
        accessibilityLabel={prompt}
        disabled={locked}
      />
      <Button
        label={t('exercise.check')}
        accessibilityHint={selected === null ? t('exercise.chooseFirst') : undefined}
        disabled={selected === null || locked}
        onPress={() => {
          if (selected === null) return;
          setChecked(true);
          onCheck(selected);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: tokens.spacing.lg },
});
