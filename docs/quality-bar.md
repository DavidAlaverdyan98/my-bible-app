# Quality bar (Definition of Done)

A change is done only when every applicable box is true. Agents: run through this list before you
say "done", and report any box you could not check.

## Every change
- [ ] `npm run verify` passes (typecheck + lint with zero warnings + tests + content validation + domain sync check).
- [ ] The change does one thing; no unrelated edits, no commented-out code, no stray `console.log`.
- [ ] Spec rule IDs touched are named in the summary and in test names (`it('R11: uses a grace day…')`).
- [ ] New behaviour has tests that would fail without the change.
- [ ] No new dependency without a one-line reason; Expo packages added with `npx expo install`.
- [ ] Docs updated if behaviour, schema or a decision changed (`docs/decisions.md`, `docs/architecture.md`).

## Business rules (`src/domain`)
- [ ] Pure functions: no `Date.now()`, no `Math.random()`, no I/O. Time and randomness are parameters.
- [ ] Unit tests for every rule + property tests for invariants (e.g. streak never negative,
      grace days in 0–2, replay is deterministic, adding a met day never lowers the streak).
- [ ] `scripts/sync-domain.ts` run; server copy identical.

## Screens and components
- [ ] No hard-coded user-facing strings; keys exist in both `hy.json` and `en.json`.
- [ ] Layout survives Armenian strings (often 30–50% longer than English) and the largest system font.
- [ ] Touch targets ≥ 48×48 dp; every icon-only control has an `accessibilityLabel`; roles and states set.
- [ ] Colour contrast ≥ 4.5:1 for text; meaning never shown by colour alone (right/wrong also uses icon + text).
- [ ] Works in light and dark mode; honours reduced motion.
- [ ] Loading, empty, error and offline states designed, not left blank.
- [ ] Only theme tokens for colour, spacing, radius and type; no magic numbers.
- [ ] No business logic in components; they call domain functions or store selectors.
- [ ] Lists with more than ~20 rows use a virtualised list.

## Data and server
- [ ] Every table has RLS on; pgTAP test proves another user can't read it and clients can't write it.
- [ ] Every write goes through an Edge Function (D24) with Zod-validated input.
- [ ] Idempotent where retries can happen (D13).
- [ ] Migrations are new files; applied migrations are never edited; generated types refreshed.
- [ ] No secrets in code, logs, analytics or crash reports.

## Privacy
- [ ] Analytics only after consent, on the random install ID; no user ID, username, answers or reflections.
- [ ] Sentry events contain no email, username, lesson answers or reflections.
- [ ] Data stored matches R26 exactly; nothing extra "for later".

## Device check (before each tester build)
- [ ] Cheap Android phone (2–3 GB RAM) and an iPhone.
- [ ] Armenian UI end to end; largest font size; screen reader (TalkBack / VoiceOver) through one lesson.
- [ ] Airplane mode: finish a lesson, reconnect, result syncs once and the streak is correct.
- [ ] Kill the app mid-lesson and mid-sync: no lost or doubled results.
- [ ] Cold start under 2 s on the cheap Android phone (release build).
