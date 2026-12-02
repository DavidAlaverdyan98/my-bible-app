---
name: verify
description: Run the full quality check suite (typecheck, lint, tests, content validation, domain sync check, and Supabase tests when supabase/ changed) and fix failures caused by the current change.
allowed-tools: Bash(npm run *) Bash(npx jest *) Bash(npx supabase test db) Bash(npx supabase db reset) Bash(git status) Bash(git diff *) Read Grep Glob
---

1. Run `npm run verify`.
2. If `git status` shows changes under `supabase/`, also run `npx supabase db reset`,
   `npx supabase test db` and `npm run test:functions`.
3. For each failure: decide whether the current change caused it.
   - Caused by the change → fix the code (never the test, unless the test is provably wrong; then
     explain why before changing it).
   - Pre-existing → don't fix silently; list it under "Pre-existing failures".
4. Re-run until green or until you hit something that needs the developer's decision.
5. Report: commands run, pass/fail per step, what you fixed, anything left.

Never use `--no-verify`, `.skip`, `@ts-ignore`, `eslint-disable` or lowered coverage thresholds to get green.
