// Checks every JSON file under content/ against the schema and the content rules
// (docs/lesson-format.md). Exit 1 on any error; warnings are printed for the reviewer only.
// TODO(P4 build-packs): compare each lesson's `version` with the last published manifest.
import { existsSync } from 'node:fs';

import { validateContent } from '../src/content/rules.ts';
import { readContentFiles } from './content-files.ts';

const ROOT = 'content';

if (!existsSync(ROOT)) {
  console.log('validate:content: no content/ folder, nothing to check.');
  process.exit(0);
}

const read = readContentFiles(ROOT);
const issues = [
  ...read.unreadable.map((u) => ({ ...u, severity: 'error' as const })),
  ...validateContent(read.files),
];

for (const issue of issues) {
  const tag = issue.severity === 'error' ? 'ERROR' : 'warn ';
  console.log(`${tag} ${ROOT}/${issue.path} › ${issue.field}: ${issue.message}`);
}

const errors = issues.filter((i) => i.severity === 'error').length;
const warnings = issues.length - errors;
console.log(
  `validate:content: ${read.files.length + read.unreadable.length} files, ${errors} errors, ${warnings} warnings.`,
);
process.exit(errors > 0 ? 1 : 0);
