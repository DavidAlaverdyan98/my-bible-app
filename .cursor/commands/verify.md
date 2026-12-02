# Verify

Run the full quality check suite and fix failures caused by the current change.

1. Run `npm run verify`.
2. If files under `supabase/` changed (`git status`), also run `npx supabase db reset`,
   `npx supabase test db` and `npm run test:functions`.
3. For each failure, decide whether the current change caused it.
   - Caused by the change: fix the code, not the test. If a test is provably wrong, explain why
     before changing it.
   - Pre-existing: don't fix silently; list it under "Pre-existing failures".
4. Re-run until green or until a decision from me is needed.
5. Report: commands run, pass/fail per step, what you fixed, anything left.

Never use `--no-verify`, `.skip`, `@ts-ignore`, `eslint-disable` or lowered coverage thresholds to get green.
