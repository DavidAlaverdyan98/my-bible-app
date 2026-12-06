// Content rules from docs/lesson-format.md that the schema alone can't check: folder layout,
// positions, hy/en parity and the text rules (R14 and friends). Pure: no file access, so tests
// pass small in-memory fixtures and scripts/validate-content.ts does the reading.
import type { z } from 'zod';

import { formatField } from './format.ts';
import {
  CONTENT_LANGS,
  courseSchema,
  lessonSchema,
  type ContentLang,
  type Course,
  type Exercise,
  type Lesson,
} from './schema.ts';

export type Severity = 'error' | 'warning';

/** One problem, printed as `path › field: message`. */
export type Issue = Readonly<{ path: string; field: string; message: string; severity: Severity }>;

/** A JSON file under content/, with its path relative to content/ using `/`. */
export type ContentFile = Readonly<{ path: string; data: unknown }>;

/** Rule 1 (R14): chapter:verse in Latin or Armenian punctuation, e.g. "1:5" or "1։5". */
export const VERSE_PATTERN = /\p{Nd}+\s*[:։.]\s*\p{Nd}+/u;
/** Rule 2: longer quotations are probably Scripture written from memory. */
export const MAX_QUOTE_WORDS = 12;
/** Rule 3: other apps' names never appear in content (lowercase). */
export const OTHER_APP_NAMES = ['duolingo'] as const;

const QUOTE_PATTERNS = [/"([^"]*)"/g, /«([^»]*)»/g, /“([^”]*)”/g];
const COURSE_FILE = /^courses\/([^/]+)\/course\.json$/;
const LESSON_FILE = /^courses\/([^/]+)\/([^/]+)\/level-([^/]+)\/([^/]+)\.json$/;

/** Every user-visible string of a course: titles and description in each language. */
export function courseVisibleStrings(course: Course): [field: string, value: string][] {
  const out: [string, string][] = [];
  for (const lang of CONTENT_LANGS) {
    out.push(
      [`title.${lang}`, course.title[lang]],
      [`description.${lang}`, course.description[lang]],
    );
    course.levels.forEach((level, i) =>
      out.push([`levels[${i}].title.${lang}`, level.title[lang]]),
    );
  }
  return out;
}

/** Every user-visible string of a lesson with its field path (meta and IDs are not shown). */
export function visibleStrings(lesson: Lesson): [field: string, value: string][] {
  const out: [string, string][] = [
    ['title', lesson.title],
    ['passageLabel', lesson.passageLabel],
    ['summary', lesson.summary],
  ];
  if (lesson.reflection !== undefined) out.push(['reflection', lesson.reflection]);
  lesson.exercises.forEach((exercise, i) => {
    for (const [field, value] of exerciseStrings(exercise)) {
      out.push([`exercises[${i}].${field}`, value]);
    }
  });
  return out;
}

function exerciseStrings(exercise: Exercise): [string, string][] {
  const out: [string, string][] = [['explain', exercise.explain]];
  switch (exercise.type) {
    case 'multiple_choice':
      out.push(['prompt', exercise.prompt]);
      exercise.options.forEach((o, j) => out.push([`options[${j}]`, o]));
      break;
    case 'true_false':
      out.push(['statement', exercise.statement]);
      break;
    case 'match_pairs':
      out.push(['prompt', exercise.prompt]);
      exercise.pairs.forEach((p, j) => {
        out.push([`pairs[${j}].left`, p.left], [`pairs[${j}].right`, p.right]);
      });
      break;
    case 'order_events':
      out.push(['prompt', exercise.prompt]);
      exercise.items.forEach((item, j) => out.push([`items[${j}]`, item]));
      break;
    case 'fill_gap':
      out.push(['text', exercise.text]);
      exercise.options.forEach((o, j) => out.push([`options[${j}]`, o]));
      break;
  }
  return out;
}

/** Rules 1–4 for one user-visible string. Returns messages with their severity. */
export function checkText(value: string): { severity: Severity; message: string }[] {
  const out: { severity: Severity; message: string }[] = [];
  if (value.trim() === '') return [{ severity: 'error', message: 'is empty' }];
  if (value !== value.trim()) {
    out.push({ severity: 'error', message: 'has leading or trailing spaces' });
  }
  if (/\s{2,}/.test(value)) out.push({ severity: 'error', message: 'has double spaces' });
  if (VERSE_PATTERN.test(value)) {
    out.push({
      severity: 'error',
      message: 'looks like a chapter:verse reference; verse numbers never appear on screen (R14)',
    });
  }
  for (const pattern of QUOTE_PATTERNS) {
    for (const match of value.matchAll(pattern)) {
      const words = (match[1] ?? '').split(/\s+/).filter(Boolean).length;
      out.push(
        words > MAX_QUOTE_WORDS
          ? {
              severity: 'error',
              message: `quotation of ${words} words (max ${MAX_QUOTE_WORDS}); use your own words, never Scripture from memory`,
            }
          : {
              severity: 'warning',
              message: `short quotation (${words} words): reviewer, check it against the passage`,
            },
      );
    }
  }
  const lower = value.toLowerCase();
  for (const name of OTHER_APP_NAMES) {
    if (lower.includes(name)) out.push({ severity: 'error', message: `mentions "${name}"` });
  }
  return out;
}

/** Sentences in a summary. Armenian ends sentences with `։` (often typed as `:`). */
export function countSentences(value: string, lang: ContentLang): number {
  const end = lang === 'hy' ? /[.!?։:…]+(?=\s|$)/gu : /[.!?…]+(?=\s|$)/gu;
  return (value.trim().match(end) ?? []).length;
}

/** Checks every content file together. Errors fail CI; warnings are for the reviewer. */
export function validateContent(files: readonly ContentFile[]): Issue[] {
  const issues: Issue[] = [];
  const add = (path: string, field: string, message: string, severity: Severity = 'error') => {
    issues.push({ path, field, message, severity });
  };

  const courses = new Map<string, Course>();
  const lessons: { path: string; lesson: Lesson }[] = [];

  for (const file of files) {
    const courseMatch = COURSE_FILE.exec(file.path);
    const lessonMatch = LESSON_FILE.exec(file.path);
    if (courseMatch) {
      const course = parseWith(courseSchema, file, add);
      if (!course) continue;
      if (course.id !== courseMatch[1]) {
        add(file.path, 'id', `"${course.id}" does not match the folder "${courseMatch[1]}"`);
      }
      courses.set(courseMatch[1] ?? '', course);
      for (const [field, value] of courseVisibleStrings(course)) {
        for (const problem of checkText(value)) {
          add(file.path, field, problem.message, problem.severity);
        }
      }
    } else if (lessonMatch) {
      const lesson = parseWith(lessonSchema, file, add);
      if (lesson) lessons.push({ path: file.path, lesson });
    } else {
      add(
        file.path,
        '(file)',
        'unexpected location: use courses/<id>/course.json or courses/<id>/<lang>/level-<n>/<lessonId>.json',
      );
    }
  }

  for (const { path, lesson } of lessons) {
    checkLessonLocation(path, lesson, courses, add);
    for (const [field, value] of visibleStrings(lesson)) {
      for (const problem of checkText(value)) add(path, field, problem.message, problem.severity);
    }
    if (/\p{Nd}/u.test(lesson.passageLabel)) {
      add(path, 'passageLabel', 'must be words only, no digits (R14)');
    }
    const sentences = countSentences(lesson.summary, lesson.lang);
    if (sentences < 2 || sentences > 3) {
      add(path, 'summary', `must be 2–3 sentences (found ${sentences})`);
    }
  }

  checkPositions(lessons, add);
  checkUniqueIds(lessons, add);
  checkLanguageParity(lessons, add);
  return issues;
}

type Add = (path: string, field: string, message: string, severity?: Severity) => void;

function parseWith<T>(schema: z.ZodType<T>, file: ContentFile, add: Add): T | undefined {
  const parsed = schema.safeParse(file.data);
  if (parsed.success) return parsed.data;
  for (const issue of parsed.error.issues) add(file.path, formatField(issue.path), issue.message);
  return undefined;
}

function checkLessonLocation(
  path: string,
  lesson: Lesson,
  courses: ReadonlyMap<string, Course>,
  add: Add,
): void {
  const [, courseDir = '', langDir = '', levelDir = '', fileName = ''] =
    LESSON_FILE.exec(path) ?? [];
  if (lesson.course !== courseDir) {
    add(path, 'course', `"${lesson.course}" does not match the folder "${courseDir}"`);
  }
  if (lesson.lang !== langDir) {
    add(path, 'lang', `"${lesson.lang}" does not match the folder "${langDir}"`);
  }
  if (String(lesson.level) !== levelDir) {
    add(path, 'level', `${lesson.level} does not match the folder "level-${levelDir}"`);
  }
  if (lesson.id !== fileName) {
    add(path, 'id', `"${lesson.id}" does not match the file name "${fileName}.json"`);
  }
  const course = courses.get(lesson.course);
  if (!course) {
    add(path, 'course', `no courses/${lesson.course}/course.json`);
    return;
  }
  if (!lesson.id.startsWith(`${course.code}-`)) {
    add(path, 'id', `must start with the course code "${course.code}-"`);
  }
  if (!course.levels.some((l) => l.level === lesson.level)) {
    add(path, 'level', `course "${course.id}" has no level ${lesson.level}`);
  }
}

/** Positions are 1, 2, 3 … with no gaps or repeats within one course, language and level. */
function checkPositions(lessons: readonly { path: string; lesson: Lesson }[], add: Add): void {
  const groups = groupBy(
    lessons,
    ({ lesson }) => `${lesson.course}/${lesson.lang}/${lesson.level}`,
  );
  for (const group of groups.values()) {
    const sorted = [...group].sort((a, b) => a.lesson.position - b.lesson.position);
    sorted.forEach(({ path, lesson }, index) => {
      if (lesson.position !== index + 1) {
        add(path, 'position', `${lesson.position} breaks the order: expected ${index + 1}`);
      }
    });
  }
}

/** A lesson ID appears once per language across all courses (D17). */
function checkUniqueIds(lessons: readonly { path: string; lesson: Lesson }[], add: Add): void {
  const groups = groupBy(lessons, ({ lesson }) => `${lesson.lang}/${lesson.id}`);
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    for (const { path, lesson } of group) {
      add(path, 'id', `"${lesson.id}" is used by ${group.length} ${lesson.lang} lessons`);
    }
  }
}

/** Rule 5: every language version of a lesson has the same place and exercises, in order. */
function checkLanguageParity(lessons: readonly { path: string; lesson: Lesson }[], add: Add): void {
  const groups = groupBy(lessons, ({ lesson }) => lesson.id);
  for (const group of groups.values()) {
    const [first, ...others] = group;
    if (!first) continue;
    const langs = new Set(group.map((g) => g.lesson.lang));
    for (const lang of CONTENT_LANGS) {
      if (!langs.has(lang)) {
        add(
          first.path,
          '(lesson)',
          `no ${lang} version yet (same ID in every language, D17)`,
          'warning',
        );
      }
    }
    const shape = (l: Lesson) => l.exercises.map((e) => `${e.id}:${e.type}`).join(',');
    for (const other of others) {
      if (other.lesson.lang === first.lesson.lang) continue; // reported by checkUniqueIds
      const a = first.lesson;
      const b = other.lesson;
      if (a.course !== b.course || a.level !== b.level || a.position !== b.position) {
        add(other.path, '(lesson)', `course, level or position differs from ${first.path}`);
      }
      if (shape(a) !== shape(b)) {
        add(other.path, 'exercises', `IDs and types must match ${first.path}, in the same order`);
      }
    }
  }
}

function groupBy<T>(items: readonly T[], key: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}
