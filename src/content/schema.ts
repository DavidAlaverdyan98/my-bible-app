// The lesson content contract (docs/lesson-format.md). This file is the executable version of
// that document: if they disagree, fix one of them, never work around it.
// Rules that need more than one object (folders, positions, hy/en parity, text checks) live in
// rules.ts; here are the checks that a single course or lesson can answer on its own.
import { z } from 'zod';

/** Languages a lesson can be written in (later: `ru`, `hyw`). */
export const CONTENT_LANGS = ['hy', 'en'] as const;
export type ContentLang = (typeof CONTENT_LANGS)[number];

export const LESSON_STATUSES = ['draft', 'in_review', 'approved'] as const;
export type LessonStatus = (typeof LESSON_STATUSES)[number];

/**
 * USFM book codes: the 66 books plus the deuterocanonical books, which the Armenian Bible includes.
 * Never shown as text (R14); only used to build the reader link (D25).
 */
export const USFM_BOOKS = [
  // Old Testament
  'GEN', 'EXO', 'LEV', 'NUM', 'DEU', 'JOS', 'JDG', 'RUT', '1SA', '2SA', '1KI', '2KI', '1CH', '2CH',
  'EZR', 'NEH', 'EST', 'JOB', 'PSA', 'PRO', 'ECC', 'SNG', 'ISA', 'JER', 'LAM', 'EZK', 'DAN', 'HOS',
  'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL',
  // New Testament
  'MAT', 'MRK', 'LUK', 'JHN', 'ACT', 'ROM', '1CO', '2CO', 'GAL', 'EPH', 'PHP', 'COL', '1TH', '2TH',
  '1TI', '2TI', 'TIT', 'PHM', 'HEB', 'JAS', '1PE', '2PE', '1JN', '2JN', '3JN', 'JUD', 'REV',
  // Deuterocanonical books
  'TOB', 'JDT', 'ESG', 'WIS', 'SIR', 'BAR', 'LJE', 'S3Y', 'SUS', 'BEL', '1MA', '2MA', '3MA', '4MA',
  '1ES', '2ES', 'MAN',
] as const; // prettier-ignore
export type UsfmBook = (typeof USFM_BOOKS)[number];

const ISO_DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
/** `<courseCode>-<level>-<nn>`, e.g. `sb-1-01`. */
export const LESSON_ID = /^([a-z][a-z0-9]*)-([1-9]\d*)-(\d{2,})$/;
/** Course folder names, e.g. `simple-bible`. */
const COURSE_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
/** One or more verses or ranges in one chapter: `5`, `1-5`, `1-5,7`. */
const VERSES = /^\d+(-\d+)?(,\d+(-\d+)?)*$/;
/** The fill_gap blank. */
export const GAP = '___';

// Every user-visible string. Empty, untrimmed and double-spaced text is reported by rules.ts with
// a clearer message, so the schema only demands a string here.
const text = z.string();
const positiveInt = z.number().int().positive();

/** True when every item appears once. */
function allUnique(items: readonly string[]): boolean {
  return new Set(items).size === items.length;
}

const optionsField = text.array().min(2).max(4).refine(allUnique, 'options must be unique');

/** Answer index must point at one of the options. */
function answerInRange(
  value: { options: readonly string[]; answer: number },
  ctx: z.RefinementCtx,
): void {
  if (value.answer >= value.options.length) {
    ctx.addIssue({
      code: 'custom',
      path: ['answer'],
      message: `answer ${value.answer} is out of range (${value.options.length} options)`,
    });
  }
}

const exerciseBase = { id: z.string(), explain: text };

export const multipleChoiceSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('multiple_choice'),
    prompt: text,
    options: optionsField,
    answer: z.number().int().nonnegative(),
  })
  .superRefine(answerInRange);

export const trueFalseSchema = z.strictObject({
  ...exerciseBase,
  type: z.literal('true_false'),
  statement: text,
  answer: z.boolean(),
});

export const matchPairsSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('match_pairs'),
    prompt: text,
    pairs: z.strictObject({ left: text, right: text }).array().min(3).max(5),
  })
  .superRefine((value, ctx) => {
    if (!allUnique(value.pairs.map((p) => p.left))) {
      ctx.addIssue({ code: 'custom', path: ['pairs'], message: 'left sides must be unique' });
    }
    if (!allUnique(value.pairs.map((p) => p.right))) {
      ctx.addIssue({ code: 'custom', path: ['pairs'], message: 'right sides must be unique' });
    }
  });

export const orderEventsSchema = z.strictObject({
  ...exerciseBase,
  type: z.literal('order_events'),
  prompt: text,
  // Written in the correct order; the app shuffles them.
  items: text.array().min(3).max(6).refine(allUnique, 'items must be unique'),
});

export const fillGapSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('fill_gap'),
    text: text.refine(
      (value) => {
        const blanks = value.match(/_{3,}/g) ?? [];
        return blanks.length === 1 && blanks[0] === GAP;
      },
      { message: `text must contain exactly one ${GAP}` },
    ),
    options: optionsField,
    answer: z.number().int().nonnegative(),
  })
  .superRefine(answerInRange);

/** R15: the five exercise types, told apart by `type`. */
export const exerciseSchema = z.discriminatedUnion('type', [
  multipleChoiceSchema,
  trueFalseSchema,
  matchPairsSchema,
  orderEventsSchema,
  fillGapSchema,
]);

export const lessonSchema = z
  .strictObject({
    id: z.string().regex(LESSON_ID, 'id must look like <courseCode>-<level>-<nn>, e.g. sb-1-01'),
    course: z.string().regex(COURSE_ID, 'course must be a lowercase folder name'),
    lang: z.enum(CONTENT_LANGS),
    level: positiveInt,
    position: positiveInt,
    version: positiveInt,
    status: z.enum(LESSON_STATUSES),
    title: text,
    passageLabel: text,
    passageRef: z.strictObject({
      book: z.enum(USFM_BOOKS, { message: 'book must be a USFM code such as JHN' }),
      chapter: positiveInt,
      verses: z.string().regex(VERSES, 'verses must look like 5, 1-5 or 1-5,7'),
    }),
    estMinutes: z.number().int().min(3).max(5),
    summary: text,
    exercises: exerciseSchema.array().min(5).max(8),
    reflection: text.optional(),
    meta: z.strictObject({
      author: z.string().trim().min(1),
      reviewedBy: z.string().trim().min(1).array().optional(),
      approvedAt: z.string().regex(ISO_DATE, 'approvedAt must be YYYY-MM-DD').optional(),
      notes: z.string().optional(),
    }),
  })
  .superRefine((lesson, ctx) => {
    const idMatch = LESSON_ID.exec(lesson.id);
    if (idMatch && Number(idMatch[2]) !== lesson.level) {
      ctx.addIssue({
        code: 'custom',
        path: ['id'],
        message: `id level ${idMatch[2]} does not match level ${lesson.level}`,
      });
    }
    const seen = new Set<string>();
    lesson.exercises.forEach((exercise, index) => {
      if (!new RegExp(`^${escapeRegExp(lesson.id)}-e[1-9]\\d*$`).test(exercise.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['exercises', index, 'id'],
          message: `exercise id must look like ${lesson.id}-e<n>`,
        });
      }
      if (seen.has(exercise.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['exercises', index, 'id'],
          message: `duplicate exercise id ${exercise.id}`,
        });
      }
      seen.add(exercise.id);
    });
    if (lesson.status === 'approved') {
      if (!lesson.meta.reviewedBy || lesson.meta.reviewedBy.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['meta', 'reviewedBy'],
          message: 'an approved lesson needs at least one reviewer',
        });
      }
      if (!lesson.meta.approvedAt) {
        ctx.addIssue({
          code: 'custom',
          path: ['meta', 'approvedAt'],
          message: 'an approved lesson needs approvedAt',
        });
      }
    }
  });

/** Text in both app languages. */
const localized = z.strictObject({ hy: text, en: text });

export const courseSchema = z.strictObject({
  id: z.string().regex(COURSE_ID, 'id must be a lowercase folder name'),
  // The prefix of every lesson ID in the course (`sb` in `sb-1-01`).
  code: z.string().regex(/^[a-z][a-z0-9]*$/, 'code must be lowercase letters and digits'),
  title: localized,
  description: localized,
  // Catalog order, lowest first.
  order: positiveInt,
  levels: z
    .strictObject({ level: positiveInt, title: localized })
    .array()
    .min(1)
    .refine(
      (levels) => levels.every((l, index) => l.level === index + 1),
      'levels must be numbered 1, 2, 3 … in order',
    ),
});

export type MultipleChoiceExercise = z.infer<typeof multipleChoiceSchema>;
export type TrueFalseExercise = z.infer<typeof trueFalseSchema>;
export type MatchPairsExercise = z.infer<typeof matchPairsSchema>;
export type OrderEventsExercise = z.infer<typeof orderEventsSchema>;
export type FillGapExercise = z.infer<typeof fillGapSchema>;
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise['type'];
export type Lesson = z.infer<typeof lessonSchema>;
export type Course = z.infer<typeof courseSchema>;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
