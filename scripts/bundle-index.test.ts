import { readFileSync } from 'node:fs';

import { BUNDLE_INDEX_PATH, isBundled, renderBundleIndex } from './bundle-index.ts';
import { readContentFiles } from './content-files.ts';

describe('bundled content index (R22)', () => {
  it('R22: bundles every course.json and level 1 only', () => {
    expect(isBundled('courses/test-course/course.json')).toBe(true);
    expect(isBundled('courses/test-course/en/level-1/tc-1-01.json')).toBe(true);
    expect(isBundled('courses/test-course/hy/level-1/tc-1-01.json')).toBe(true);
    expect(isBundled('courses/test-course/en/level-2/tc-2-01.json')).toBe(false);
    expect(isBundled('courses/test-course/en/level-10/tc-10-01.json')).toBe(false);
    expect(isBundled('notes.json')).toBe(false);
  });

  it('renders static imports in a stable order', () => {
    const source = renderBundleIndex([
      'courses/test-course/en/level-1/tc-1-02.json',
      'courses/test-course/course.json',
      'courses/test-course/en/level-1/tc-1-01.json',
      'courses/test-course/en/level-2/tc-2-01.json',
    ]);
    expect(source).toContain(
      'import file0 from "../../../content/courses/test-course/course.json";',
    );
    expect(source).toContain(
      '{ path: "courses/test-course/en/level-1/tc-1-01.json", data: file1 }',
    );
    expect(source).not.toContain('level-2');
    expect(source.indexOf('tc-1-01')).toBeLessThan(source.indexOf('tc-1-02'));
  });

  it('quotes paths safely, so an apostrophe cannot break the generated code', () => {
    expect(renderBundleIndex(["courses/it's/course.json"])).toContain(
      `"../../../content/courses/it's/course.json"`,
    );
  });

  it('renders empty lists when there is no content', () => {
    expect(renderBundleIndex([])).toContain('courses: [],');
  });

  it('the committed index is up to date with content/ (run npm run bundle:content)', () => {
    const read = readContentFiles('content');
    const expected = renderBundleIndex(read.files.map((f) => f.path));
    expect(readFileSync(BUNDLE_INDEX_PATH, 'utf8')).toBe(expected);
  });
});
