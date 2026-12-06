import { grade, type GradableExercise, type ExerciseResponse } from './grading.ts';

const mc: GradableExercise = { type: 'multiple_choice', options: ['A', 'B', 'C'], answer: 1 };
const tf: GradableExercise = { type: 'true_false', answer: false };
const pairs: GradableExercise = {
  type: 'match_pairs',
  pairs: [
    { left: 'L1', right: 'R1' },
    { left: 'L2', right: 'R2' },
    { left: 'L3', right: 'R3' },
  ],
};
const order: GradableExercise = { type: 'order_events', items: ['First', 'Second', 'Third'] };
const gap: GradableExercise = { type: 'fill_gap', options: ['x', 'y'], answer: 0 };

describe('grading (R15)', () => {
  it('R15: multiple choice is right only for the answer index', () => {
    expect(grade(mc, { type: 'multiple_choice', index: 1 })).toBe(true);
    expect(grade(mc, { type: 'multiple_choice', index: 0 })).toBe(false);
    expect(grade(mc, { type: 'multiple_choice', index: 9 })).toBe(false);
  });

  it('R15: true/false is right only for the same boolean', () => {
    expect(grade(tf, { type: 'true_false', value: false })).toBe(true);
    expect(grade(tf, { type: 'true_false', value: true })).toBe(false);
  });

  it('R15: match pairs is right when every pair is right, in any order', () => {
    const response: ExerciseResponse = {
      type: 'match_pairs',
      pairs: [
        { left: 'L3', right: 'R3' },
        { left: 'L1', right: 'R1' },
        { left: 'L2', right: 'R2' },
      ],
    };
    expect(grade(pairs, response)).toBe(true);
  });

  it.each([
    [
      'two rights swapped',
      [
        { left: 'L1', right: 'R2' },
        { left: 'L2', right: 'R1' },
        { left: 'L3', right: 'R3' },
      ],
    ],
    [
      'a pair missing',
      [
        { left: 'L1', right: 'R1' },
        { left: 'L2', right: 'R2' },
      ],
    ],
    [
      'a right pair repeated instead of one missing',
      [
        { left: 'L1', right: 'R1' },
        { left: 'L1', right: 'R1' },
        { left: 'L2', right: 'R2' },
      ],
    ],
    [
      'an extra pair',
      [
        { left: 'L1', right: 'R1' },
        { left: 'L2', right: 'R2' },
        { left: 'L3', right: 'R3' },
        { left: 'L4', right: 'R4' },
      ],
    ],
  ])('R15: match pairs with %s is wrong', (_name, given) => {
    expect(grade(pairs, { type: 'match_pairs', pairs: given })).toBe(false);
  });

  it('R15: order events is right only in the exact order', () => {
    expect(grade(order, { type: 'order_events', order: ['First', 'Second', 'Third'] })).toBe(true);
    expect(grade(order, { type: 'order_events', order: ['Second', 'First', 'Third'] })).toBe(false);
    expect(grade(order, { type: 'order_events', order: ['First', 'Second'] })).toBe(false);
  });

  it('R15: fill the gap is right only for the answer index', () => {
    expect(grade(gap, { type: 'fill_gap', index: 0 })).toBe(true);
    expect(grade(gap, { type: 'fill_gap', index: 1 })).toBe(false);
  });

  it('a response of another type is wrong, never a crash', () => {
    expect(grade(mc, { type: 'fill_gap', index: 1 })).toBe(false);
    expect(grade(tf, { type: 'multiple_choice', index: 0 })).toBe(false);
    expect(grade(pairs, { type: 'order_events', order: [] })).toBe(false);
    expect(grade(order, { type: 'true_false', value: true })).toBe(false);
    expect(grade(gap, { type: 'multiple_choice', index: 0 })).toBe(false);
  });
});
