// Checks every JSON file under content/ against the schema and the content rules
// (docs/lesson-format.md). Exit 1 on any error; warnings are printed for the reviewer only.
// TODO(P4 build-packs): compare each lesson's `version` with the last published manifest.
import { existsSync } from 'node:fs';

// D30: also fails on any TODO-HY placeholder in content or UI strings when the channel is
// production. Unset counts as production (D27); `npm run verify` sets development.
import { env } from '../src/config/env.ts';
import { placeholderIssues } from '../src/content/placeholders.ts';
import { validateContent } from '../src/content/rules.ts';
import { readContentFiles } from './content-files.ts';

const ROOT = 'content';
const LOCALES = 'src/i18n/locales';

// No content/ yet still checks the locales: D30 must never be skipped silently.
const read = existsSync(ROOT) ? readContentFiles(ROOT) : { files: [], unreadable: [] };
if (!existsSync(ROOT)) console.log('validate:content: no content/ folder, checking locales only.');
const locales = readContentFiles(LOCALES);
const issues = [
  ...read.unreadable.map((u) => ({ ...u, severity: 'error' as const, root: ROOT })),
  ...locales.unreadable.map((u) => ({ ...u, severity: 'error' as const, root: LOCALES })),
  ...validateContent(read.files).map((i) => ({ ...i, root: ROOT })),
  ...placeholderIssues(env.contentChannel, read.files).map((i) => ({ ...i, root: ROOT })),
  ...placeholderIssues(env.contentChannel, locales.files).map((i) => ({ ...i, root: LOCALES })),
];

console.log(`validate:content: channel ${env.contentChannel}.`);
for (const issue of issues) {
  const tag = issue.severity === 'error' ? 'ERROR' : 'warn ';
  console.log(`${tag} ${issue.root}/${issue.path} › ${issue.field}: ${issue.message}`);
}

const errors = issues.filter((i) => i.severity === 'error').length;
const warnings = issues.length - errors;
console.log(
  `validate:content: ${read.files.length + read.unreadable.length} content + ${locales.files.length + locales.unreadable.length} locale files, ${errors} errors, ${warnings} warnings.`,
);
process.exit(errors > 0 ? 1 : 0);
