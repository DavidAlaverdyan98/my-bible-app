// Loads a course's lessons from content bundled into the app, parsed with the schema and filtered
// by content channel (R23, D27). Returns a typed result; never throws across this boundary.
import type { ContentChannel } from '@/config/env';
import { err, ok, type Result } from '@/domain/result.ts';

import { formatField } from './format.ts';
import {
  courseSchema,
  lessonSchema,
  type ContentLang,
  type Course,
  type Lesson,
} from './schema.ts';

/** A JSON file in the bundle, still unchecked. */
export type BundledFile = Readonly<{ path: string; data: unknown }>;
export type BundledContent = Readonly<{
  courses: readonly BundledFile[];
  lessons: readonly BundledFile[];
}>;

/** `isDraft` is true for every status except `approved`; the UI shows a DRAFT badge (R23). */
export type LoadedLesson = Readonly<{ lesson: Lesson; isDraft: boolean }>;
export type LoadedCourse = Readonly<{ course: Course; lessons: readonly LoadedLesson[] }>;

export type ContentLoadError =
  | Readonly<{ kind: 'course_not_found'; courseId: string }>
  | Readonly<{ kind: 'invalid_content'; path: string; message: string }>;

/**
 * The course and its lessons in `lang`, sorted by level and position. Production shows approved
 * lessons only; development and preview show all, drafts flagged (R23, D27). A file that fails the
 * schema is an `invalid_content` error: CI should have caught it, so it is a broken build.
 */
export function loadCourse(
  bundle: BundledContent,
  courseId: string,
  lang: ContentLang,
  channel: ContentChannel,
): Result<LoadedCourse, ContentLoadError> {
  const courseFile = bundle.courses.find((f) => f.path === `courses/${courseId}/course.json`);
  if (!courseFile) return err({ kind: 'course_not_found', courseId });
  const course = courseSchema.safeParse(courseFile.data);
  if (!course.success) return err(invalid(courseFile.path, course.error.issues));

  const lessons: LoadedLesson[] = [];
  for (const file of bundle.lessons) {
    if (!file.path.startsWith(`courses/${courseId}/${lang}/`)) continue;
    const parsed = lessonSchema.safeParse(file.data);
    if (!parsed.success) return err(invalid(file.path, parsed.error.issues));
    const isDraft = parsed.data.status !== 'approved';
    if (channel === 'production' && isDraft) continue;
    lessons.push({ lesson: parsed.data, isDraft });
  }
  lessons.sort((a, b) => a.lesson.level - b.lesson.level || a.lesson.position - b.lesson.position);
  return ok({ course: course.data, lessons });
}

function invalid(
  path: string,
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): ContentLoadError {
  const first = issues[0];
  const message = first ? `${formatField(first.path)}: ${first.message}` : 'invalid';
  return { kind: 'invalid_content', path, message };
}
