// TODO(P3.1): validate every lesson in content/ against the Zod schema and the content rules.
import { existsSync } from 'node:fs';

if (existsSync('content')) {
  console.log('validate:content: not implemented yet (P3.1), nothing checked.');
} else {
  console.log('validate:content: no content/ folder yet, nothing to check.');
}
