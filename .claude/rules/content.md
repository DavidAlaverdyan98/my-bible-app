---
paths:
  - "content/**"
  - "scripts/**"
---

# Content rules (content/, scripts/)

- Follow `docs/lesson-format.md`. The Zod schema in `src/content/schema.ts` is the single source.
- NEVER write Bible text or quotations from memory, in lessons, fixtures or tests. Use short
  summaries in your own words. Sample/test lessons must use obviously fake placeholder content
  (e.g. "Test lesson about a sample passage") unless the developer provides the text.
- No digits in `passageLabel`; no chapter:verse patterns in any user-visible string (R14).
- Lessons an AI drafted are `status: "draft"`. Only the developer changes status to `approved`.
- Lesson and exercise IDs are permanent (D17). Never renumber existing IDs.
- Scripts are TypeScript, run with `tsx`, exit non-zero on error, print file + field for every
  problem, and never need network access except `publish-catalog` (which reads keys from env).
