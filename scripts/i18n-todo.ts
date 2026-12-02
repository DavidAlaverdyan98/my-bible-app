// `npm run i18n:todo`: lists every Armenian string that is still a TODO-HY placeholder.
// A report, not a check: it always exits 0.
import hy from '../src/i18n/locales/hy.json';
import { todoKeys } from '../src/i18n/messages.ts';

const keys = todoKeys(hy);
if (keys.length === 0) {
  console.log('i18n:todo: every Armenian string is translated.');
} else {
  console.log(
    `i18n:todo: ${keys.length} Armenian string(s) to translate in src/i18n/locales/hy.json:`,
  );
  for (const key of keys) console.log(`  ${key}`);
}
