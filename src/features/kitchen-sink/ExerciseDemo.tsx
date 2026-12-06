import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { grade, type ExerciseResponse, type GradableExercise } from '@/domain/grading.ts';
import {
  FeedbackSheet,
  MultipleChoice,
  TrueFalse,
  type FeedbackSheetProps,
} from '@/features/exercises';
import { Text, tokens } from '@/ui';

type Shown = Omit<FeedbackSheetProps, 'onContinue'>;

// Fake answers: option B, and "true".
const multipleChoice: GradableExercise = {
  type: 'multiple_choice',
  options: ['A', 'B', 'C'],
  answer: 1,
};
const trueFalse: GradableExercise = { type: 'true_false', answer: true };

/**
 * Both basic exercise types with fake text, graded by the domain, so the feedback sheet can be
 * checked on a phone. Multiple choice shows the right answer when wrong; true/false shows the
 * "comes back" note instead (the two D26 variants).
 */
export function ExerciseDemo() {
  const { t } = useTranslation();
  const [turn, setTurn] = useState(0);
  const [shown, setShown] = useState<Shown | null>(null);
  const options = [
    t('dev.kitchenSink.sampleOptionA'),
    t('dev.kitchenSink.sampleOptionB'),
    t('dev.kitchenSink.sampleOptionC'),
  ];

  const onMultipleChoice = (response: ExerciseResponse) => {
    const correct = grade(multipleChoice, response);
    setShown({
      correct,
      explain: t('dev.kitchenSink.sampleExplain'),
      rightAnswer: correct ? undefined : options[1],
    });
  };
  const onTrueFalse = (response: ExerciseResponse) => {
    const correct = grade(trueFalse, response);
    setShown({
      correct,
      explain: t('dev.kitchenSink.sampleStatementExplain'),
      willRepeat: !correct,
    });
  };
  const reset = () => {
    setShown(null);
    setTurn((n) => n + 1);
  };

  return (
    <View style={styles.container}>
      <Text variant="caption" tone="secondary">
        {t('dev.kitchenSink.exercisesHeading')}
      </Text>
      <MultipleChoice
        key={`mc-${turn}`}
        exercise={{ prompt: t('dev.kitchenSink.sampleQuestion'), options }}
        onAnswer={onMultipleChoice}
        disabled={shown !== null}
      />
      <TrueFalse
        key={`tf-${turn}`}
        exercise={{ statement: t('dev.kitchenSink.sampleStatement') }}
        onAnswer={onTrueFalse}
        disabled={shown !== null}
      />
      {shown ? <FeedbackSheet key={`sheet-${turn}`} {...shown} onContinue={reset} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: tokens.spacing.lg },
});
