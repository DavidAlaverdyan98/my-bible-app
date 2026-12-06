import type { MultipleChoiceExercise } from '@/content/schema.ts';
import type { ExerciseResponse } from '@/domain/grading.ts';

import { ChoiceExercise } from './ChoiceExercise';

export type MultipleChoiceProps = {
  exercise: Pick<MultipleChoiceExercise, 'prompt' | 'options'>;
  onAnswer: (response: Extract<ExerciseResponse, { type: 'multiple_choice' }>) => void;
  disabled?: boolean;
};

/** R15: pick one of 2–4 options, then Check. Grading happens in the caller (src/domain). */
export function MultipleChoice({ exercise, onAnswer, disabled }: MultipleChoiceProps) {
  const handleCheck = (index: number) => onAnswer({ type: 'multiple_choice', index });
  return (
    <ChoiceExercise
      prompt={exercise.prompt}
      labels={exercise.options}
      disabled={disabled}
      onCheck={handleCheck}
    />
  );
}
