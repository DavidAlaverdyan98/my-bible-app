// Writes src/content/generated/bundled.ts from content/ (R22). Run after adding or moving lessons:
// npm run bundle:content
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import { BUNDLE_INDEX_PATH, renderBundleIndex } from './bundle-index.ts';
import { readContentFiles } from './content-files.ts';

const read = existsSync('content') ? readContentFiles('content') : { files: [], unreadable: [] };
if (read.unreadable.length > 0) {
  for (const u of read.unreadable) console.error(`content/${u.path}: ${u.message}`);
  process.exit(1);
}

const source = renderBundleIndex(read.files.map((f) => f.path));
mkdirSync(dirname(BUNDLE_INDEX_PATH), { recursive: true });
writeFileSync(BUNDLE_INDEX_PATH, source);
const count = (source.match(/^import file/gm) ?? []).length;
console.log(`bundle:content: wrote ${BUNDLE_INDEX_PATH} (${count} files).`);
