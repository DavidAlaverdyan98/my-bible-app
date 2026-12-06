// D30: TODO-HY placeholders may live in content and UI strings while we wait for translations,
// but a production build must never contain one. Pure: scripts/validate-content.ts does the reading.
import type { ContentChannel } from '@/config/env';
import { TODO_HY_PREFIX } from '@/i18n/messages.ts';

import type { ContentFile, Issue } from './rules.ts';

/** Every string inside a JSON value, with its field path (e.g. `exercises[2].options[1]`). */
function strings(value: unknown, path: string): [field: string, value: string][] {
  if (typeof value === 'string') return [[path || '(root)', value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, `${path}[${i}]`));
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      strings(item, path ? `${path}.${key}` : key),
    );
  }
  return [];
}

/**
 * D30: on the `production` channel, every TODO-HY placeholder in content files or UI locale files
 * is an error. Other channels allow them (`npm run i18n:todo` lists the UI ones).
 */
export function placeholderIssues(channel: ContentChannel, files: readonly ContentFile[]): Issue[] {
  if (channel !== 'production') return [];
  return files.flatMap((file) =>
    strings(file.data, '')
      .filter(([, value]) => value.includes(TODO_HY_PREFIX))
      .map(([field]) => ({
        path: file.path,
        field,
        message: `${TODO_HY_PREFIX} placeholder; a production build must not contain one (D30)`,
        severity: 'error' as const,
      })),
  );
}
