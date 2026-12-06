// Obviously fake content for tests. Never put Scripture here (AGENTS.md #1).
import type { Course, Exercise, Lesson } from '../schema.ts';
import type { ContentFile } from '../rules.ts';

export function fakeCourse(overrides: Partial<Course> = {}): Course {
  return {
    id: 'test-course',
    code: 'tc',
    title: { hy: 'TEST course hy', en: 'Test course' },
    description: { hy: 'TEST description hy', en: 'A fake course for tests.' },
    order: 1,
    levels: [{ level: 1, title: { hy: 'TEST level hy', en: 'Test level' } }],
    ...overrides,
  };
}

/** Five exercises, one of each type, for lesson `lessonId`. */
export function fakeExercises(lessonId: string): Exercise[] {
  return [
    {
      id: `${lessonId}-e1`,
      type: 'multiple_choice',
      prompt: 'Which sample option is right?',
      options: ['Sample option A', 'Sample option B', 'Sample option C'],
      answer: 1,
      explain: 'The fake passage says B.',
    },
    {
      id: `${lessonId}-e2`,
      type: 'true_false',
      statement: 'The sample statement is true.',
      answer: true,
      explain: 'The fake passage agrees.',
    },
    {
      id: `${lessonId}-e3`,
      type: 'match_pairs',
      prompt: 'Match the test words.',
      pairs: [
        { left: 'Left one', right: 'Right one' },
        { left: 'Left two', right: 'Right two' },
        { left: 'Left three', right: 'Right three' },
      ],
      explain: 'They match by number.',
    },
    {
      id: `${lessonId}-e4`,
      type: 'order_events',
      prompt: 'Put the test events in order.',
      items: ['First test event', 'Second test event', 'Third test event'],
      explain: 'They happen in number order.',
    },
    {
      id: `${lessonId}-e5`,
      type: 'fill_gap',
      text: 'The sample word is ___ here.',
      options: ['placeholder', 'filler'],
      answer: 0,
      explain: 'The fake passage uses placeholder.',
    },
  ];
}

export function fakeLesson(overrides: Partial<Lesson> = {}): Lesson {
  const id = overrides.id ?? 'tc-1-01';
  return {
    id,
    course: 'test-course',
    lang: 'en',
    level: 1,
    position: 1,
    version: 1,
    status: 'draft',
    title: 'Test lesson about a sample passage',
    passageLabel: 'A sample passage for tests',
    passageRef: { book: 'JHN', chapter: 1, verses: '1-5' },
    estMinutes: 4,
    summary: 'This is a fake summary. It has two sentences.',
    exercises: fakeExercises(id),
    meta: { author: 'Test author' },
    ...overrides,
  };
}

export function courseFile(course: Course = fakeCourse()): ContentFile {
  return { path: `courses/${course.id}/course.json`, data: course };
}

/** A lesson file at the path its own fields describe (or at `path` when given). */
export function lessonFile(lesson: Lesson = fakeLesson(), path?: string): ContentFile {
  return {
    path: path ?? `courses/${lesson.course}/${lesson.lang}/level-${lesson.level}/${lesson.id}.json`,
    data: lesson,
  };
}
