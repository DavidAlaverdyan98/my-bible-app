// One run through a lesson as a pure state machine (R8, R16, D26). The UI calls answer() and
// next(); finish() produces the LessonResult that the outbox will carry to the server.
import { domainConfig } from './config.ts';
import { grade, type ExerciseResponse, type GradableExercise } from './grading.ts';
import { err, ok, type Result } from './result.ts';

export type SessionExercise = GradableExercise & Readonly<{ id: string; explain: string }>;

/** The parts of a lesson a session needs. The content schema's Lesson fits this as is. */
export type SessionLesson = Readonly<{
  id: string;
  course: string;
  estMinutes: number;
  exercises: readonly SessionExercise[];
}>;

/** One turn: an exercise and how many times it has come back before (0 = first time). */
export type QueueItem = Readonly<{ exerciseId: string; attempt: number }>;

export type Feedback = Readonly<{
  exerciseId: string;
  correct: boolean;
  explain: string;
  /** D26: wrong, and it will come back at the end of this lesson. */
  willRepeat: boolean;
  /** D26: wrong on its last repeat; show the right answer and move on. */
  revealAnswer: boolean;
}>;

export type SessionState = Readonly<{
  lessonId: string;
  courseId: string;
  estMinutes: number;
  startedAt: string;
  exercises: readonly SessionExercise[];
  queue: readonly QueueItem[];
  /** Index into `queue` of the current turn; equals queue.length when done. */
  cursor: number;
  phase: 'answering' | 'feedback' | 'done';
  feedback: Feedback | null;
  mistakes: number;
  /** First-time-wrong exercise IDs, each once, in the order they went wrong. */
  wrongExerciseIds: readonly string[];
}>;

export type SessionError = 'finished' | 'awaiting_next' | 'not_current' | 'no_feedback';

/** What finishing a lesson sends to the server (R8, D10, D13). */
export type LessonResult = Readonly<{
  clientResultId: string;
  kind: 'lesson';
  lessonId: string;
  courseId: string;
  startedAt: string;
  finishedAt: string;
  /** D10: distinct exercises; repeats are not counted. */
  exerciseCount: number;
  /** D26: every wrong answer, repeats included. */
  mistakes: number;
  wrongExerciseIds: readonly string[];
  /** R8 preview only: the server uses its own catalog value, never this one (D7). */
  estMinutes: number;
}>;

/** R16, D26: a new session at the first exercise. */
export function startSession(lesson: SessionLesson, startedAtIso: string): SessionState {
  return {
    lessonId: lesson.id,
    courseId: lesson.course,
    estMinutes: lesson.estMinutes,
    startedAt: startedAtIso,
    exercises: lesson.exercises,
    queue: lesson.exercises.map((e) => ({ exerciseId: e.id, attempt: 0 })),
    cursor: 0,
    phase: lesson.exercises.length === 0 ? 'done' : 'answering',
    feedback: null,
    mistakes: 0,
    wrongExerciseIds: [],
  };
}

/** The exercise to show now, or undefined when the session is done. */
export function currentExercise(state: SessionState): SessionExercise | undefined {
  const item = state.queue[state.cursor];
  return item && state.exercises.find((e) => e.id === item.exerciseId);
}

/**
 * R16, D26: grades the current exercise. A wrong answer is queued again at the end, at most
 * `maxRepeatsPerWrongExercise` times; wrong on the last repeat reveals the answer instead.
 */
export function answer(
  state: SessionState,
  exerciseId: string,
  response: ExerciseResponse,
  config: Readonly<{ maxRepeatsPerWrongExercise: number }> = domainConfig,
): Result<SessionState, SessionError> {
  if (state.phase === 'done') return err('finished');
  if (state.phase === 'feedback') return err('awaiting_next');
  const item = state.queue[state.cursor];
  const exercise = currentExercise(state);
  if (!item || !exercise || exercise.id !== exerciseId) return err('not_current');

  const correct = grade(exercise, response);
  const canRepeat = item.attempt < config.maxRepeatsPerWrongExercise;
  const willRepeat = !correct && canRepeat;
  const firstTimeWrong = !correct && item.attempt === 0;
  return ok({
    ...state,
    phase: 'feedback',
    feedback: {
      exerciseId,
      correct,
      explain: exercise.explain,
      willRepeat,
      revealAnswer: !correct && !canRepeat,
    },
    queue: willRepeat ? [...state.queue, { exerciseId, attempt: item.attempt + 1 }] : state.queue,
    mistakes: state.mistakes + (correct ? 0 : 1),
    wrongExerciseIds: firstTimeWrong
      ? [...state.wrongExerciseIds, exerciseId]
      : state.wrongExerciseIds,
  });
}

/** R16: after feedback, moves to the next turn (repeats come last), or ends the session. */
export function next(state: SessionState): Result<SessionState, SessionError> {
  if (state.phase !== 'feedback') return err('no_feedback');
  const cursor = state.cursor + 1;
  return ok({
    ...state,
    cursor,
    feedback: null,
    phase: cursor >= state.queue.length ? 'done' : 'answering',
  });
}

/** Progress bar values: answered turns out of all turns; repeats extend the total (D26). */
export function progress(state: SessionState): { done: number; total: number; fraction: number } {
  const total = state.queue.length;
  const done = Math.min(state.cursor, total);
  return { done, total, fraction: total === 0 ? 1 : done / total };
}

/** R8, D10, D13, D26: the result of a finished session. ID and time are injected. */
export function finish(
  state: SessionState,
  finishedAtIso: string,
  clientResultId: string,
): Result<LessonResult, 'not_finished'> {
  if (state.phase !== 'done') return err('not_finished');
  return ok({
    clientResultId,
    kind: 'lesson',
    lessonId: state.lessonId,
    courseId: state.courseId,
    startedAt: state.startedAt,
    finishedAt: finishedAtIso,
    // D10: distinct exercises. The content schema rejects duplicate exercise IDs, so this is
    // the length; counted by ID anyway so a bad lesson can't inflate it.
    exerciseCount: new Set(state.exercises.map((e) => e.id)).size,
    mistakes: state.mistakes,
    wrongExerciseIds: state.wrongExerciseIds,
    estMinutes: state.estMinutes,
  });
}
