import { formatField } from './format';
import { countSentences, validateContent, type Issue } from './rules';
import { lessonSchema, type Exercise, type Lesson } from './schema';
import {
  courseFile,
  fakeCourse,
  fakeExercises,
  fakeLesson,
  lessonFile,
} from './test-utils/fixtures';

const errors = (issues: Issue[]) => issues.filter((i) => i.severity === 'error');
const warnings = (issues: Issue[]) => issues.filter((i) => i.severity === 'warning');
/** Warnings other than the missing-translation one, which every en-only fixture gets. */
const textWarnings = (issues: Issue[]) => warnings(issues).filter((i) => i.field !== '(lesson)');

/** Validates one lesson next to a valid course and returns its issues. */
function check(lesson: Lesson | Record<string, unknown>, path?: string): Issue[] {
  return validateContent([courseFile(), lessonFile(lesson as Lesson, path)]);
}

function withExercise(index: number, patch: Partial<Exercise>): Lesson {
  const exercises = fakeExercises('tc-1-01');
  exercises[index] = { ...exercises[index], ...patch } as Exercise;
  return fakeLesson({ exercises });
}

function expectError(issues: Issue[], field: string, messagePart: string | RegExp): void {
  expect(errors(issues)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        field,
        message: expect.stringMatching(messagePart),
      }),
    ]),
  );
}

describe('valid content', () => {
  it('a valid course and lesson pass with no errors', () => {
    expect(errors(check(fakeLesson()))).toEqual([]);
    expect(textWarnings(check(fakeLesson()))).toEqual([]);
  });

  it('every one of the five exercise types parses (R15)', () => {
    const parsed = lessonSchema.parse(fakeLesson());
    expect(parsed.exercises.map((e) => e.type)).toEqual([
      'multiple_choice',
      'true_false',
      'match_pairs',
      'order_events',
      'fill_gap',
    ]);
  });

  it('an approved lesson with reviewer and date passes', () => {
    const lesson = fakeLesson({
      status: 'approved',
      meta: { author: 'Test author', reviewedBy: ['Test reviewer'], approvedAt: '2027-01-02' },
    });
    expect(errors(check(lesson))).toEqual([]);
  });
});

describe('rule 1: no verse numbers on screen (R14)', () => {
  it.each(['1:5', '1։5', '3 : 16', '2.7'])('"%s" in a prompt fails', (ref) => {
    const issues = check(withExercise(0, { prompt: `What happens in the test at ${ref}?` }));
    expectError(issues, 'exercises[0].prompt', /chapter:verse/);
  });

  it('a verse pattern in the summary fails too', () => {
    expectError(
      check(fakeLesson({ summary: 'Fake summary near 4:2. Second fake sentence.' })),
      'summary',
      /chapter:verse/,
    );
  });

  it('digits in passageLabel fail', () => {
    expectError(check(fakeLesson({ passageLabel: 'Sample passage 3' })), 'passageLabel', /digits/);
  });
});

describe('rule 2: no long quotations', () => {
  const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

  it.each([
    ['straight', (s: string) => `"${s}"`],
    ['Armenian', (s: string) => `«${s}»`],
    ['curly', (s: string) => `“${s}”`],
  ])('a 13-word %s quotation fails', (_name, quote) => {
    const issues = check(withExercise(1, { explain: `The test says ${quote(words(13))}.` }));
    expectError(issues, 'exercises[1].explain', /13 words/);
  });

  it('a 12-word quotation is a warning, not an error', () => {
    const issues = check(withExercise(1, { explain: `The test says "${words(12)}".` }));
    expect(errors(issues)).toEqual([]);
    expect(textWarnings(issues)).toEqual([
      expect.objectContaining({ field: 'exercises[1].explain', severity: 'warning' }),
    ]);
  });
});

describe("rule 3: no other app's name", () => {
  it('fails case-insensitively', () => {
    expectError(check(fakeLesson({ title: 'Like DUOLINGO but a test' })), 'title', /duolingo/);
  });
});

describe('rule 4: user-visible strings are clean', () => {
  it.each([
    ['empty', '', /empty/],
    ['blank', '   ', /empty/],
    ['untrimmed', ' Test title', /leading or trailing/],
    ['double spaces', 'Test  title', /double spaces/],
  ])('%s title fails', (_name, title, message) => {
    expectError(check(fakeLesson({ title })), 'title', message);
  });

  it('checks options, pairs and items too', () => {
    const issues = check(
      withExercise(2, {
        pairs: [
          { left: 'Left one', right: 'Right  one' },
          { left: 'Left two', right: 'Right two' },
          { left: 'Left three', right: 'Right three' },
        ],
      } as Partial<Exercise>),
    );
    expectError(issues, 'exercises[2].pairs[0].right', /double spaces/);
  });
});

describe('lesson fields', () => {
  it('approved without a reviewer fails', () => {
    const lesson = fakeLesson({
      status: 'approved',
      meta: { author: 'Test author', approvedAt: '2027-01-02' },
    });
    expectError(check(lesson), 'meta.reviewedBy', /reviewer/);
  });

  it('approved with an empty reviewer list or no date fails', () => {
    const lesson = fakeLesson({ status: 'approved', meta: { author: 'Test', reviewedBy: [] } });
    const issues = check(lesson);
    expectError(issues, 'meta.reviewedBy', /reviewer/);
    expectError(issues, 'meta.approvedAt', /approvedAt/);
  });

  it('duplicate exercise IDs fail', () => {
    const exercises = fakeExercises('tc-1-01');
    exercises[3] = { ...exercises[3], id: 'tc-1-01-e1' } as Exercise;
    expectError(check(fakeLesson({ exercises })), 'exercises[3].id', /duplicate/);
  });

  it('exercise IDs must be <lessonId>-e<n>', () => {
    expectError(check(withExercise(0, { id: 'other-e1' })), 'exercises[0].id', /tc-1-01-e<n>/);
  });

  it.each([
    ['id', { id: 'TC-1-1' }],
    ['lang', { lang: 'ru' }],
    ['estMinutes', { estMinutes: 6 }],
    ['version', { version: 1.5 }],
    ['version', { version: 0 }],
    [
      'exercises (9)',
      { exercises: [...fakeExercises('tc-1-01'), ...fakeExercises('tc-1-01').slice(0, 4)] },
    ],
    ['estMinutes', { estMinutes: 3.5 }],
    ['passageRef.book', { passageRef: { book: 'JOHN', chapter: 1, verses: '1-5' } }],
    ['passageRef.verses', { passageRef: { book: 'JHN', chapter: 1, verses: '1 to 5' } }],
    ['exercises', { exercises: fakeExercises('tc-1-01').slice(0, 4) }],
    ['unknown key', { colour: 'red' }],
  ])('a bad %s fails', (_field, patch) => {
    expect(errors(check({ ...fakeLesson(), ...patch }))).not.toEqual([]);
  });

  it('the level in the ID must match the level field', () => {
    expectError(
      check(fakeLesson({ id: 'tc-2-01', exercises: fakeExercises('tc-2-01') })),
      'id',
      /level/,
    );
  });

  it.each([
    ['one sentence', 'Only one fake sentence here.', 1],
    ['four sentences', 'One. Two fake. Three fake. Four fake.', 4],
  ])('a summary with %s fails', (_name, summary, count) => {
    expectError(check(fakeLesson({ summary })), 'summary', new RegExp(`found ${count}`));
  });
});

describe('exercise rules', () => {
  it('multiple choice: options unique, 2–4, answer in range', () => {
    expectError(
      check(withExercise(0, { options: ['Same', 'Same'] } as Partial<Exercise>)),
      'exercises[0].options',
      /unique/,
    );
    expectError(
      check(withExercise(0, { answer: 3 } as Partial<Exercise>)),
      'exercises[0].answer',
      /out of range/,
    );
    expect(
      errors(
        check(withExercise(0, { options: ['A one', 'B', 'C', 'D', 'E'] } as Partial<Exercise>)),
      ),
    ).not.toEqual([]);
  });

  it('match pairs: lefts unique and rights unique', () => {
    const issues = check(
      withExercise(2, {
        pairs: [
          { left: 'Same', right: 'Right one' },
          { left: 'Same', right: 'Right one' },
          { left: 'Left three', right: 'Right three' },
        ],
      } as Partial<Exercise>),
    );
    expectError(issues, 'exercises[2].pairs', /left/);
    expectError(issues, 'exercises[2].pairs', /right/);
  });

  it('order events: items unique, 3–6', () => {
    expectError(
      check(withExercise(3, { items: ['Same', 'Same', 'Other'] } as Partial<Exercise>)),
      'exercises[3].items',
      /unique/,
    );
    expect(
      errors(check(withExercise(3, { items: ['One', 'Two'] } as Partial<Exercise>))),
    ).not.toEqual([]);
  });

  it.each(['No blank here.', 'Two ___ blanks ___.', 'A long ____ blank.'])(
    'fill gap "%s" fails',
    (text) => {
      expectError(
        check(withExercise(4, { text } as Partial<Exercise>)),
        'exercises[4].text',
        /exactly one/,
      );
    },
  );

  it.each([2, 3])('fill gap: answer %i with 2 options is out of range', (answer) => {
    expectError(
      check(withExercise(4, { answer } as Partial<Exercise>)),
      'exercises[4].answer',
      /out of range/,
    );
  });

  it.each([
    [0, 'multiple choice'],
    [4, 'fill gap'],
  ])('exercise %i (%s) with one option fails', (index) => {
    const issues = check(
      withExercise(index, { options: ['Only one'], answer: 0 } as Partial<Exercise>),
    );
    expectError(issues, `exercises[${index}].options`, /2/);
  });
});

describe('folders and files', () => {
  it.each([
    ['course', 'courses/other-course/en/level-1/tc-1-01.json', 'course'],
    ['lang', 'courses/test-course/hy/level-1/tc-1-01.json', 'lang'],
    ['level', 'courses/test-course/en/level-2/tc-1-01.json', 'level'],
    ['file name', 'courses/test-course/en/level-1/tc-1-02.json', 'id'],
  ])('a lesson in the wrong %s folder fails', (_name, path, field) => {
    expectError(check(fakeLesson(), path), field, /does not match/);
  });

  it('a lesson whose course has no course.json fails', () => {
    const issues = validateContent([lessonFile()]);
    expectError(issues, 'course', /course\.json/);
  });

  it('a lesson ID must start with the course code', () => {
    const lesson = fakeLesson({ id: 'xx-1-01', exercises: fakeExercises('xx-1-01') });
    expectError(check(lesson), 'id', /course code/);
  });

  it("a lesson level must exist in the course's levels", () => {
    const lesson = fakeLesson({ id: 'tc-2-01', level: 2, exercises: fakeExercises('tc-2-01') });
    expectError(check(lesson), 'level', /no level 2/);
  });

  it('course id must match its folder, and levels are numbered from 1', () => {
    const issues = validateContent([
      { path: 'courses/other/course.json', data: fakeCourse() },
      courseFile(fakeCourse({ id: 'second', levels: [{ level: 2, title: { hy: 'x', en: 'x' } }] })),
    ]);
    expectError(issues, 'id', /does not match the folder/);
    expectError(issues, 'levels', /numbered/);
  });

  it('a JSON file in an unexpected place fails', () => {
    expectError(validateContent([{ path: 'notes.json', data: {} }]), '(file)', /unexpected/);
  });
});

describe('across lessons', () => {
  const second = (overrides: Partial<Lesson> = {}) =>
    fakeLesson({ id: 'tc-1-02', position: 2, exercises: fakeExercises('tc-1-02'), ...overrides });

  it('positions 1, 2 in a level pass; a gap fails', () => {
    expect(errors(validateContent([courseFile(), lessonFile(), lessonFile(second())]))).toEqual([]);
    const issues = validateContent([
      courseFile(),
      lessonFile(),
      lessonFile(second({ position: 3 })),
    ]);
    expectError(issues, 'position', /expected 2/);
  });

  it('a lesson ID used twice in one language fails', () => {
    const copy = fakeLesson({ course: 'second', exercises: fakeExercises('tc-1-01') });
    const issues = validateContent([
      courseFile(),
      courseFile(fakeCourse({ id: 'second' })),
      lessonFile(),
      lessonFile(copy),
    ]);
    expectError(issues, 'id', /used by 2/);
  });

  it('hy and en with the same exercises pass', () => {
    const hy = fakeLesson({ lang: 'hy', summary: 'TEST hy summary one։ TEST two։' });
    expect(validateContent([courseFile(), lessonFile(), lessonFile(hy)])).toEqual([]);
  });

  it('hy/en mismatch in exercise types fails', () => {
    const exercises = fakeExercises('tc-1-01');
    exercises[1] = {
      id: 'tc-1-01-e2',
      type: 'multiple_choice',
      prompt: 'TEST hy prompt?',
      options: ['TEST one', 'TEST two'],
      answer: 0,
      explain: 'TEST hy explain.',
    };
    const hy = fakeLesson({ lang: 'hy', exercises });
    expectError(
      validateContent([courseFile(), lessonFile(), lessonFile(hy)]),
      'exercises',
      /match/,
    );
  });

  it('rule 5: hy/en mismatch in exercise order fails', () => {
    const hy = fakeLesson({ lang: 'hy', exercises: fakeExercises('tc-1-01').reverse() });
    expectError(
      validateContent([courseFile(), lessonFile(), lessonFile(hy)]),
      'exercises',
      /match/,
    );
  });

  it('rule 5: hy/en mismatch in position fails', () => {
    // hy swaps the two lessons: positions are contiguous in each language, but differ per ID.
    const issues = validateContent([
      courseFile(),
      lessonFile(),
      lessonFile(second()),
      lessonFile(fakeLesson({ lang: 'hy', position: 2 })),
      lessonFile(second({ lang: 'hy', position: 1 })),
    ]);
    expectError(issues, '(lesson)', /position differs/);
  });
});

describe('course strings (rules 1–4 apply to every user-visible string)', () => {
  it('a verse pattern in a course title fails', () => {
    const course = fakeCourse({ title: { hy: 'TEST course hy', en: 'Test course 1:5' } });
    expectError(validateContent([courseFile(course)]), 'title.en', /chapter:verse/);
  });

  it('a 13-word quotation in a course description fails', () => {
    const quote = Array.from({ length: 13 }, (_, i) => `word${i}`).join(' ');
    const course = fakeCourse({ description: { hy: `TEST «${quote}»`, en: 'Fake description.' } });
    expectError(validateContent([courseFile(course)]), 'description.hy', /13 words/);
  });

  it('level titles are checked too', () => {
    const course = fakeCourse({ levels: [{ level: 1, title: { hy: 'TEST', en: 'Level  one' } }] });
    expectError(validateContent([courseFile(course)]), 'levels[0].title.en', /double spaces/);
  });
});

describe('missing translations (D17)', () => {
  it('a lesson with no hy version is a warning, not an error', () => {
    const issues = check(fakeLesson());
    expect(warnings(issues)).toEqual([
      expect.objectContaining({
        field: '(lesson)',
        message: expect.stringMatching(/no hy version/),
      }),
    ]);
  });

  it('hy and en together give no warning', () => {
    const hy = fakeLesson({ lang: 'hy', summary: 'TEST hy summary one։ TEST two։' });
    expect(warnings(validateContent([courseFile(), lessonFile(), lessonFile(hy)]))).toEqual([]);
  });
});

describe('helpers', () => {
  it('formatField builds readable paths', () => {
    expect(formatField([])).toBe('(root)');
    expect(formatField(['exercises', 2, 'options', 1])).toBe('exercises[2].options[1]');
  });

  it('counts Armenian full stops (and a typed colon) only in hy', () => {
    expect(countSentences('Մեկ։ Երկու:', 'hy')).toBe(2);
    expect(countSentences('Note: this is one sentence.', 'en')).toBe(1);
    expect(countSentences('One? Two! Three…', 'en')).toBe(3);
  });

  it('trade-off: in hy a colon inside a sentence also counts as a sentence end', () => {
    // Armenian writers often type ":" for "։", so a colon followed by a space is counted.
    // Authors who need a mid-sentence colon in hy can rephrase or use a dash.
    expect(countSentences('TEST ծանոթություն: սա մեկ նախադասություն է։', 'hy')).toBe(2);
  });
});
