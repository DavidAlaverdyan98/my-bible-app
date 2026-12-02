// `npm run check:domain`: fails if the server copy of src/domain is missing a file, has an extra
// file or differs (D23). Fix with `npm run sync:domain`, never by editing the copy.
import {
  compareDomain,
  isInSync,
  readActual,
  readExpected,
  REPO_ROOT,
  TARGET_DIR,
} from './domain-sync.ts';

const root = REPO_ROOT;
const expected = readExpected(root);
const diff = compareDomain(expected, readActual(root));

if (isInSync(diff)) {
  console.log(`check:domain: ${TARGET_DIR} matches src/domain (${expected.size} files).`);
} else {
  const lines = [
    ...diff.missing.map((f) => `  missing:   ${f}`),
    ...diff.extra.map((f) => `  extra:     ${f}`),
    ...diff.differing.map((f) => `  differs:   ${f}`),
  ];
  console.error(
    `check:domain: ${TARGET_DIR} is out of sync with src/domain:\n${lines.join('\n')}\n` +
      'Run `npm run sync:domain` and commit the result. Never edit the generated copy.',
  );
  process.exitCode = 1;
}
