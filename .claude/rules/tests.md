---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "scripts/**/*.test.ts"
  - "supabase/functions/**"
  - "supabase/tests/**"
---

# Test rules

- Name tests after spec rules and decisions: `describe('streak replay (R10–R13, D4–D6)')`,
  `it('R12: holds at most 2 grace days')`.
- Arrange–Act–Assert, one behaviour per test, no shared mutable state between tests.
- Time is always injected; use fixed instants and IANA zones (include `Asia/Yerevan`, a negative
  offset zone and a DST zone such as `Europe/Berlin`).
- Property tests (fast-check) for domain invariants; keep generators in `src/domain/test-utils/`.
- Component tests use React Native Testing Library queries by role/label/text, not test IDs, so they
  also check accessibility.
- Never weaken, skip or delete a failing test to get green. If a test is wrong, say why and fix it
  in a separate, explained step.
