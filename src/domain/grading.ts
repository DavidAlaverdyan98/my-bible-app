// Grading for the five exercise types (R15). The domain keeps its own minimal exercise shapes
// (D23: no imports from src/content); the content schema's exercises fit them as they are.

export type GradableExercise =
  | Readonly<{ type: 'multiple_choice'; options: readonly string[]; answer: number }>
  | Readonly<{ type: 'true_false'; answer: boolean }>
  | Readonly<{ type: 'match_pairs'; pairs: readonly MatchPair[] }>
  // Items are stored in the correct order; the app shuffles them for display.
  | Readonly<{ type: 'order_events'; items: readonly string[] }>
  | Readonly<{ type: 'fill_gap'; options: readonly string[]; answer: number }>;

export type MatchPair = Readonly<{ left: string; right: string }>;

/** What the user gave, typed per exercise type. */
export type ExerciseResponse =
  | Readonly<{ type: 'multiple_choice'; index: number }>
  | Readonly<{ type: 'true_false'; value: boolean }>
  | Readonly<{ type: 'match_pairs'; pairs: readonly MatchPair[] }>
  | Readonly<{ type: 'order_events'; order: readonly string[] }>
  | Readonly<{ type: 'fill_gap'; index: number }>;

/**
 * R15: true when the response is right. match_pairs: every pair right; order_events: exact order;
 * the others: equality. A response of another exercise type is simply wrong.
 */
export function grade(exercise: GradableExercise, response: ExerciseResponse): boolean {
  switch (exercise.type) {
    case 'multiple_choice':
    case 'fill_gap':
      return response.type === exercise.type && response.index === exercise.answer;
    case 'true_false':
      return response.type === 'true_false' && response.value === exercise.answer;
    case 'match_pairs':
      return response.type === 'match_pairs' && samePairs(exercise.pairs, response.pairs);
    case 'order_events':
      return (
        response.type === 'order_events' &&
        response.order.length === exercise.items.length &&
        response.order.every((item, i) => item === exercise.items[i])
      );
  }
}

/** Same set of pairs: same count, no repeats, each given pair is a right one. */
function samePairs(correct: readonly MatchPair[], given: readonly MatchPair[]): boolean {
  // A separator that never appears in lesson text keeps "a|b"+"c" apart from "a"+"b|c".
  const key = (p: MatchPair) => `${p.left}\u0000${p.right}`;
  const right = new Set(correct.map(key));
  const givenKeys = new Set(given.map(key));
  return (
    given.length === correct.length &&
    givenKeys.size === given.length &&
    [...givenKeys].every((k) => right.has(k))
  );
}
