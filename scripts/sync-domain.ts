// `npm run sync:domain`: copies src/domain into supabase/functions/_shared/domain (D23).
import {
  compareDomain,
  readActual,
  readExpected,
  REPO_ROOT,
  TARGET_DIR,
  writeCopy,
} from './domain-sync.ts';

const root = REPO_ROOT;
const expected = readExpected(root);
const diff = compareDomain(expected, readActual(root));
writeCopy(root, expected, diff);

const changed = diff.missing.length + diff.differing.length + diff.extra.length;
console.log(
  changed === 0
    ? `sync:domain: ${TARGET_DIR} already up to date (${expected.size} files).`
    : `sync:domain: wrote ${diff.missing.length + diff.differing.length}, removed ${diff.extra.length} file(s) in ${TARGET_DIR}.`,
);
