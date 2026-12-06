import { loadBundledCourse } from './bundledCourse';
import { loadCourse, type BundledContent } from './loader';
import { fakeCourse, fakeExercises, fakeLesson } from './test-utils/fixtures';

const approved = fakeLesson({
  id: 'tc-1-02',
  position: 2,
  exercises: fakeExercises('tc-1-02'),
  status: 'approved',
  meta: { author: 'Test', reviewedBy: ['Test reviewer'], approvedAt: '2027-01-02' },
});
const draft = fakeLesson(); // tc-1-01, position 1, draft
const inReview = fakeLesson({
  id: 'tc-1-03',
  position: 3,
  exercises: fakeExercises('tc-1-03'),
  status: 'in_review',
});
const hy = fakeLesson({ lang: 'hy' });

const bundle: BundledContent = {
  courses: [{ path: 'courses/test-course/course.json', data: fakeCourse() }],
  lessons: [approved, inReview, draft, hy].map((lesson) => ({
    path: `courses/test-course/${lesson.lang}/level-1/${lesson.id}.json`,
    data: lesson,
  })),
};

const ids = (result: ReturnType<typeof loadCourse>) =>
  result.ok ? result.value.lessons.map((l) => `${l.lesson.id}${l.isDraft ? ' (draft)' : ''}`) : [];

describe('bundled content loader (R22, R23, D27)', () => {
  it('R23: production shows approved lessons only', () => {
    expect(ids(loadCourse(bundle, 'test-course', 'en', 'production'))).toEqual(['tc-1-02']);
  });

  it.each(['development', 'preview'] as const)(
    'R23: %s shows every lesson, sorted, with drafts flagged',
    (channel) => {
      expect(ids(loadCourse(bundle, 'test-course', 'en', channel))).toEqual([
        'tc-1-01 (draft)',
        'tc-1-02',
        'tc-1-03 (draft)',
      ]);
    },
  );

  it('loads only the requested language', () => {
    expect(ids(loadCourse(bundle, 'test-course', 'hy', 'development'))).toEqual([
      'tc-1-01 (draft)',
    ]);
  });

  it('returns the parsed course', () => {
    const result = loadCourse(bundle, 'test-course', 'en', 'production');
    expect(result.ok && result.value.course.code).toBe('tc');
  });

  it('an unknown course is a typed error, not a throw', () => {
    expect(loadCourse(bundle, 'nope', 'en', 'development')).toEqual({
      ok: false,
      error: { kind: 'course_not_found', courseId: 'nope' },
    });
  });

  it('an invalid lesson file is a typed error naming the file and field', () => {
    const broken: BundledContent = {
      ...bundle,
      lessons: [
        { path: 'courses/test-course/en/level-1/tc-1-01.json', data: { ...draft, estMinutes: 9 } },
      ],
    };
    const result = loadCourse(broken, 'test-course', 'en', 'development');
    expect(result).toEqual({
      ok: false,
      error: {
        kind: 'invalid_content',
        path: 'courses/test-course/en/level-1/tc-1-01.json',
        message: expect.stringContaining('estMinutes'),
      },
    });
  });

  it('an invalid course file is a typed error', () => {
    const broken: BundledContent = {
      ...bundle,
      courses: [{ path: 'courses/test-course/course.json', data: { id: 'test-course' } }],
    };
    const result = loadCourse(broken, 'test-course', 'en', 'development');
    expect(result.ok ? null : result.error.kind).toBe('invalid_content');
  });

  it('the app wrapper reads the generated bundle (empty until real lessons exist)', () => {
    const result = loadBundledCourse('test-course', 'en');
    expect(result.ok ? null : result.error.kind).toBe('course_not_found');
  });
});
