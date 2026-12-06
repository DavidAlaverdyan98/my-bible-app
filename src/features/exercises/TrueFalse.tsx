import { useTranslation } from 'react-i18next';

import type { TrueFalseExercise } from '@/content/schema.ts';
import type { ExerciseResponse } from '@/domain/grading.ts';

import { ChoiceExercise } from './ChoiceExercise';

export type TrueFalseProps = {
  exercise: Pick<TrueFalseExercise, 'statement'>;
  onAnswer: (response: Extract<ExerciseResponse, { type: 'true_false' }>) => void;
  disabled?: boolean;
};

/** R15: is the statement true or false? Option 1 is True, option 2 is False. */
export function TrueFalse({ exercise, onAnswer, disabled }: TrueFalseProps) {
  const { t } = useTranslation();
  const handleCheck = (index: number) => onAnswer({ type: 'true_false', value: index === 0 });
  return (
    <ChoiceExercise
      prompt={exercise.statement}
      labels={[t('exercise.true'), t('exercise.false')]}
      disabled={disabled}
      onCheck={handleCheck}
    />
  );
}
