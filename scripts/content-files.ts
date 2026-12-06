// Reads every .json file under a folder, for validate-content and bundle-level-one.
// Paths are relative to that folder and always use `/`, so Windows and Linux CI agree.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import type { ContentFile } from '../src/content/rules.ts';

export type ReadResult = {
  files: ContentFile[];
  unreadable: { path: string; field: string; message: string }[];
};

/** All JSON files under `root`, sorted by path; files that aren't valid JSON are listed apart. */
export function readContentFiles(root: string): ReadResult {
  const result: ReadResult = { files: [], unreadable: [] };
  const paths = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((p) => p.endsWith('.json'))
    .map((p) => relative(root, join(root, p)).split(sep).join('/'))
    .sort();
  for (const path of paths) {
    try {
      result.files.push({ path, data: JSON.parse(readFileSync(join(root, path), 'utf8')) });
    } catch (error) {
      result.unreadable.push({
        path,
        field: '(file)',
        message: `not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  }
  return result;
}
