import { CONTENT_CHANNELS } from '@/config/env';

import { placeholderIssues } from './placeholders';
import type { ContentFile } from './rules';

// Obviously fake text: no real course or lesson content in tests.
const files: ContentFile[] = [
  {
    path: 'courses/test-course/course.json',
    data: { title: { hy: 'TODO-HY Test course', en: 'Test course' }, order: 1 },
  },
  {
    path: 'courses/test-course/hy/level-1/tc-1-01.json',
    data: { exercises: [{ options: ['Sample A', 'TODO-HY Sample B'] }] },
  },
  { path: 'hy.json', data: { common: { close: 'TODO-HY Close', open: 'Sample' } } },
];

describe('placeholderIssues (D30)', () => {
  it('D30: production fails on every TODO-HY in content and UI strings, naming file and field', () => {
    const issues = placeholderIssues('production', files);
    expect(issues.map((i) => [i.path, i.field, i.severity])).toEqual([
      ['courses/test-course/course.json', 'title.hy', 'error'],
      ['courses/test-course/hy/level-1/tc-1-01.json', 'exercises[0].options[1]', 'error'],
      ['hy.json', 'common.close', 'error'],
    ]);
  });

  it('D30: development and preview allow placeholders', () => {
    for (const channel of CONTENT_CHANNELS.filter((c) => c !== 'production')) {
      expect(placeholderIssues(channel, files)).toEqual([]);
    }
  });

  it('D30: production passes when nothing is a placeholder', () => {
    const clean: ContentFile[] = [{ path: 'en.json', data: { a: 'Sample', b: ['x', 1, null] } }];
    expect(placeholderIssues('production', clean)).toEqual([]);
  });
});
