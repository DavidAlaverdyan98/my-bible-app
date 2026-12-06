// The app's entry point for bundled content: the generated index + this build's channel.
import { env } from '@/config/env';
import { type Result } from '@/domain/result.ts';

import { bundledContent } from './generated/bundled.ts';
import { loadCourse, type ContentLoadError, type LoadedCourse } from './loader.ts';
import type { ContentLang } from './schema.ts';

/** A course from the content bundled into this build, filtered by its content channel (D27). */
export function loadBundledCourse(
  courseId: string,
  lang: ContentLang,
): Result<LoadedCourse, ContentLoadError> {
  return loadCourse(bundledContent, courseId, lang, env.contentChannel);
}
