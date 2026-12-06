import * as fc from 'fast-check';

import { domainConfig } from './config.ts';
import type { ExerciseResponse } from './grading.ts';
import {
  answer,
  currentExercise,
  finish,
  next,
  progress,
  startSession,
  type SessionExercise,
  type SessionLesson,
  type SessionState,
} from './lessonSession.ts';
import type { Result } from './result.ts';

const STARTED = '2027-01-02T10:00:00Z';
const FINISHED = '2027-01-02T10:04:00Z';
const RESULT_ID = '00000000-0000-4000-8000-000000000001';

/** A fake lesson of `n` true/false exercises whose right answer is `true`. */
function fakeLesson(n = 5): SessionLesson {
  const exercises: SessionExercise[] = Array.from({ length: n }, (_, i) => ({
    id: `tc-1-01-e${i + 1}`,
    type: 'true_false',
    answer: true,
    explain: `Fake explanation ${i + 1}.`,
  }));
  return { id: 'tc-1-01', course: 'test-course', estMinutes: 4, exercises };
}

const right: ExerciseResponse = { type: 'true_false', value: true };
const wrong: ExerciseResponse = { type: 'true_false', value: false };

function unwrap<T, E>(result: Result<T, E>): T {
  if (!result.ok) throw new Error(`Expected ok, got ${JSON.stringify(result.error)}`);
  return result.value;
}

/** Answers the current exercise and moves on. */
function step(state: SessionState, response: ExerciseResponse): SessionState {
  const id = currentExercise(state)?.id;
  if (id === undefined) throw new Error('no current exercise');
  return unwrap(next(unwrap(answer(state, id, response))));
}

/** Plays a whole session with these responses, in turn order. */
function play(lesson: SessionLesson, responses: readonly ExerciseResponse[]): SessionState {
  let state = startSession(lesson, STARTED);
  for (const response of responses) state = step(state, response);
  return state;
}

const shownIds = (lesson: SessionLesson, responses: readonly ExerciseResponse[]) => {
  const ids: string[] = [];
  let state = startSession(lesson, STARTED);
  for (const response of responses) {
    ids.push(currentExercise(state)?.id ?? '-');
    state = step(state, response);
  }
  return ids;
};

describe('lesson session (R8, R16, D26)', () => {
  it('R16: all right → each exercise once, then done', () => {
    const lesson = fakeLesson(5);
    const state = play(lesson, Array(5).fill(right));
    expect(state.phase).toBe('done');
    expect(currentExercise(state)).toBeUndefined();
    expect(unwrap(finish(state, FINISHED, RESULT_ID))).toEqual({
      clientResultId: RESULT_ID,
      kind: 'lesson',
      lessonId: 'tc-1-01',
      courseId: 'test-course',
      startedAt: STARTED,
      finishedAt: FINISHED,
      exerciseCount: 5,
      mistakes: 0,
      wrongExerciseIds: [],
      estMinutes: 4,
    });
  });

  it('R16: a wrong answer shows the explanation and the exercise comes back at the end', () => {
    const lesson = fakeLesson(5);
    let state = startSession(lesson, STARTED);
    state = step(state, right);
    state = unwrap(answer(state, 'tc-1-01-e2', wrong));
    expect(state.phase).toBe('feedback');
    expect(state.feedback).toEqual({
      exerciseId: 'tc-1-01-e2',
      correct: false,
      explain: 'Fake explanation 2.',
      willRepeat: true,
      revealAnswer: false,
    });
    expect(shownIds(lesson, [right, wrong, right, right, right, right])).toEqual([
      'tc-1-01-e1',
      'tc-1-01-e2',
      'tc-1-01-e3',
      'tc-1-01-e4',
      'tc-1-01-e5',
      'tc-1-01-e2',
    ]);
  });

  it('R16: a right answer gives correct feedback with the explanation', () => {
    const state = unwrap(answer(startSession(fakeLesson(), STARTED), 'tc-1-01-e1', right));
    expect(state.feedback).toEqual({
      exerciseId: 'tc-1-01-e1',
      correct: true,
      explain: 'Fake explanation 1.',
      willRepeat: false,
      revealAnswer: false,
    });
  });

  it('D26: wrong again on the first repeat → it comes back a second time', () => {
    const lesson = fakeLesson(5);
    const responses = [wrong, right, right, right, right, wrong, right];
    expect(shownIds(lesson, responses).slice(5)).toEqual(['tc-1-01-e1', 'tc-1-01-e1']);
    expect(play(lesson, responses).phase).toBe('done');
  });

  it(`D26: wrong on the second repeat → the answer is revealed and the lesson moves on`, () => {
    const lesson = fakeLesson(5);
    let state = play(lesson, [wrong, right, right, right, right, wrong]);
    state = unwrap(answer(state, 'tc-1-01-e1', wrong));
    expect(state.feedback).toEqual(
      expect.objectContaining({ correct: false, willRepeat: false, revealAnswer: true }),
    );
    state = unwrap(next(state));
    expect(state.phase).toBe('done');
    const result = unwrap(finish(state, FINISHED, RESULT_ID));
    expect(result.mistakes).toBe(3);
    expect(result.wrongExerciseIds).toEqual(['tc-1-01-e1']);
    expect(result.exerciseCount).toBe(5);
  });

  it('D26: mistakes count every wrong answer; wrongExerciseIds lists each first-time-wrong once', () => {
    const lesson = fakeLesson(5);
    const state = play(lesson, [right, wrong, right, wrong, right, wrong, right, right]);
    const result = unwrap(finish(state, FINISHED, RESULT_ID));
    expect(result.mistakes).toBe(3);
    expect(result.wrongExerciseIds).toEqual(['tc-1-01-e2', 'tc-1-01-e4']);
  });

  it('D26: an exercise right the first time is never listed, even if no other is wrong', () => {
    const result = unwrap(finish(play(fakeLesson(5), Array(5).fill(right)), FINISHED, RESULT_ID));
    expect(result.wrongExerciseIds).toEqual([]);
  });

  it('D26: progress counts answered items, and repeats extend the total', () => {
    const lesson = fakeLesson(5);
    let state = startSession(lesson, STARTED);
    expect(progress(state)).toEqual({ done: 0, total: 5, fraction: 0 });
    state = unwrap(answer(state, 'tc-1-01-e1', wrong));
    expect(progress(state)).toEqual({ done: 0, total: 6, fraction: 0 });
    state = unwrap(next(state));
    expect(progress(state)).toEqual({ done: 1, total: 6, fraction: 1 / 6 });
    state = play(lesson, [wrong, right, right, right, right, right]);
    expect(progress(state)).toEqual({ done: 6, total: 6, fraction: 1 });
  });

  it('R16: an empty lesson starts done with progress 0 of 0', () => {
    const state = startSession({ ...fakeLesson(), exercises: [] }, STARTED);
    expect(state.phase).toBe('done');
    expect(progress(state)).toEqual({ done: 0, total: 0, fraction: 1 });
  });

  it('D26: with maxRepeatsPerWrongExercise = 1, the first repeat is the last', () => {
    const config = { maxRepeatsPerWrongExercise: 1 };
    let state = play(fakeLesson(5), [wrong, right, right, right, right]);
    state = unwrap(answer(state, 'tc-1-01-e1', wrong, config));
    expect(state.feedback).toEqual(
      expect.objectContaining({ willRepeat: false, revealAnswer: true }),
    );
    expect(unwrap(next(state)).phase).toBe('done');
  });

  it('D10: exerciseCount counts distinct IDs', () => {
    const [first] = fakeLesson(1).exercises;
    if (!first) throw new Error('fixture');
    const state = play({ ...fakeLesson(), exercises: [first, first] }, [right, right]);
    expect(unwrap(finish(state, FINISHED, RESULT_ID)).exerciseCount).toBe(1);
  });

  it('R15: the session grades each exercise with the grader for its type', () => {
    const lesson: SessionLesson = {
      ...fakeLesson(),
      exercises: [
        { id: 'x-e1', type: 'multiple_choice', options: ['A', 'B'], answer: 1, explain: 'E1.' },
        { id: 'x-e2', type: 'fill_gap', options: ['A', 'B'], answer: 0, explain: 'E2.' },
      ],
    };
    const state = startSession(lesson, STARTED);
    expect(
      unwrap(answer(state, 'x-e1', { type: 'multiple_choice', index: 1 })).feedback?.correct,
    ).toBe(true);
    expect(
      unwrap(answer(state, 'x-e1', { type: 'multiple_choice', index: 0 })).feedback?.correct,
    ).toBe(false);
    const second = step(state, { type: 'multiple_choice', index: 1 });
    expect(unwrap(answer(second, 'x-e2', { type: 'fill_gap', index: 0 })).feedback?.correct).toBe(
      true,
    );
  });
});

describe('lesson session: calls out of turn are typed errors (R16)', () => {
  it('R16: answering an exercise that is not the current one', () => {
    const state = startSession(fakeLesson(), STARTED);
    expect(answer(state, 'tc-1-01-e2', right)).toEqual({ ok: false, error: 'not_current' });
  });

  it('R16: answering twice before next()', () => {
    const state = unwrap(answer(startSession(fakeLesson(), STARTED), 'tc-1-01-e1', right));
    expect(answer(state, 'tc-1-01-e1', right)).toEqual({ ok: false, error: 'awaiting_next' });
  });

  it('R16: next() without an answer', () => {
    expect(next(startSession(fakeLesson(), STARTED))).toEqual({ ok: false, error: 'no_feedback' });
  });

  it('R16: answering after the end', () => {
    const state = play(fakeLesson(5), Array(5).fill(right));
    expect(answer(state, 'tc-1-01-e1', right)).toEqual({ ok: false, error: 'finished' });
  });

  it('R16: finishing before the end', () => {
    const state = startSession(fakeLesson(), STARTED);
    expect(finish(state, FINISHED, RESULT_ID)).toEqual({ ok: false, error: 'not_finished' });
  });

  it('R16: a failed call leaves the state unchanged', () => {
    const state = startSession(fakeLesson(), STARTED);
    const copy = JSON.parse(JSON.stringify(state)) as SessionState;
    answer(state, 'tc-1-01-e3', right);
    next(state);
    expect(state).toEqual(copy);
  });
});

describe('lesson session properties (D26, D10)', () => {
  const arbCase = fc.record({
    size: fc.integer({ min: 1, max: 8 }),
    answers: fc.array(fc.boolean(), { maxLength: 40 }),
  });

  /** Plays with the given right/wrong stream (right once it runs out); counts the steps. */
  function playStream(size: number, answers: readonly boolean[]) {
    let state = startSession(fakeLesson(size), STARTED);
    let steps = 0;
    while (state.phase !== 'done' && steps < 1000) {
      state = step(state, (answers[steps] ?? true) ? right : wrong);
      steps += 1;
    }
    return { state, steps };
  }

  it('D26: any answer sequence ends within (1 + max repeats) × exercises steps', () => {
    fc.assert(
      fc.property(arbCase, ({ size, answers }) => {
        const { state, steps } = playStream(size, answers);
        expect(state.phase).toBe('done');
        expect(steps).toBeLessThanOrEqual((1 + domainConfig.maxRepeatsPerWrongExercise) * size);
      }),
    );
  });

  it('D10, D26: mistakes ≥ wrong IDs, IDs unique, exerciseCount = distinct exercises', () => {
    fc.assert(
      fc.property(arbCase, ({ size, answers }) => {
        const result = unwrap(finish(playStream(size, answers).state, FINISHED, RESULT_ID));
        expect(result.mistakes).toBeGreaterThanOrEqual(result.wrongExerciseIds.length);
        expect(new Set(result.wrongExerciseIds).size).toBe(result.wrongExerciseIds.length);
        expect(result.exerciseCount).toBe(size);
        const ids = new Set(fakeLesson(size).exercises.map((e) => e.id));
        expect(result.wrongExerciseIds.every((id) => ids.has(id))).toBe(true);
      }),
    );
  });

  it('D26: mistakes equal the number of wrong answers given', () => {
    fc.assert(
      fc.property(arbCase, ({ size, answers }) => {
        const { state, steps } = playStream(size, answers);
        const wrongGiven = answers.slice(0, steps).filter((a) => !a).length;
        expect(unwrap(finish(state, FINISHED, RESULT_ID)).mistakes).toBe(wrongGiven);
      }),
    );
  });

  it('D13: deterministic, the same inputs give the same result', () => {
    fc.assert(
      fc.property(arbCase, ({ size, answers }) => {
        const a = finish(playStream(size, answers).state, FINISHED, RESULT_ID);
        const b = finish(playStream(size, answers).state, FINISHED, RESULT_ID);
        expect(a).toEqual(b);
      }),
    );
  });
});
