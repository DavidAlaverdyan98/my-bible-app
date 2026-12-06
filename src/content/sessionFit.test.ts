import { startSession, type SessionLesson } from '@/domain/lessonSession.ts';

import { fakeLesson } from './test-utils/fixtures';

describe('content fits the domain (D23)', () => {
  it('a content Lesson can start a lesson session without conversion', () => {
    // A compile-time check: if the schema and the domain types drift apart, typecheck fails here.
    const lesson: SessionLesson = fakeLesson();
    expect(startSession(lesson, '2027-01-02T10:00:00Z').queue).toHaveLength(5);
  });
});
