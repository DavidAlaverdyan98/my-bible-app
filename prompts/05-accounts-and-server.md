# Phase 5 — Accounts and server

Goal: Supabase project, tables with RLS, Apple and Google sign-in, progress saved on the server and
synced from the phone, cheat checks, account deletion. **Done when a lesson finished offline on one
phone appears, checked, on a second phone.**

This is the riskiest phase. Every prompt here is ★: strongest model, plan first, review in a fresh context.

## Before the prompts (by hand)

1. **Confirm `docs/decisions.md`.** Change any `DEFAULT` you disagree with, mark the rest `CONFIRMED`.
2. Install Docker Desktop and the Supabase CLI (`npx supabase --version`). Create a free cloud
   project named `<app>-dev` (production comes in Phase 8).
3. Put the dev project ref into `.cursor/mcp.json` and `.mcp.json` (Supabase MCP, read-only).
4. Sign-in setup you must do in consoles yourself (P5.5 tells you exactly what): Google Cloud OAuth
   client IDs (Android, iOS, web), and Sign in with Apple (needs the Apple Developer account).
   If you haven't paid Apple yet, build and test Google sign-in on Android first.

Note: the dev tools time travel (P4.2) only shifts the phone's preview. Server time is tested
with injected clocks in Edge Function tests.

---

## P5.0 Readiness check · CC
```text
Read @docs/product-spec.md, @docs/decisions.md and @docs/architecture.md. Don't write code.
For Phase 5 (accounts, server tables, sync, cheat checks, deletion):
1. List every rule and decision involved, grouped by the prompt that will implement it (P5.1–P5.9 in
   @prompts/05-accounts-and-server.md).
2. List anything still ambiguous or contradictory, with a proposed default for each.
3. List the risks you see in the planned design (concurrency, time zones, idempotency, auth edge
   cases) and how the design handles each, or what's missing.
I'll answer; then add my answers to docs/decisions.md as new entries.
```

---

## P5.1 Database schema, RLS and tests ★ · CC · PLAN
**Branch:** `feat/db-schema` · **Spec:** R26, R29 · **Decisions:** D1, D3, D13, D24

```text
Initialise Supabase in this repo (`npx supabase init`) and create the Phase 5 schema from
@docs/architecture.md "Data model (server)": profiles, lessons_catalog, course_enrollment,
lesson_results, review_items, daily_activity, streaks, time_zone_changes. Social tables come in Phase 7.
Plan first: show the full SQL for review before writing files.

Requirements
- One migration per logical step, named clearly. snake_case. Explicit types, NOT NULL where possible,
  CHECK constraints for enums and ranges (daily_goal_minutes in (5,10,15,20), level 1–5, status values),
  foreign keys with ON DELETE CASCADE from auth.users so deletion is complete (R28).
- UNIQUE (user_id, client_result_id) on lesson_results (D13). Indexes for the queries sync will run
  (results by user + finished_at, daily_activity by user + date, review_items by user + due_date).
- RLS enabled on every table. Policies: authenticated users SELECT their own rows; lessons_catalog
  readable by authenticated users; NO insert/update/delete policies for clients (D24).
  Revoke default table privileges from anon where Supabase grants them.
- profiles row creation: done by the update-profile function at sign-up (not a trigger), so
  consent is recorded in the same step (R27). Explain if you disagree.
- pgTAP tests in supabase/tests/: for each table, owner can read, another user can't, anon can't,
  authenticated INSERT/UPDATE/DELETE all fail. Use helper functions to create test users and set
  the JWT claims.
- seed.sql with two fake users and a few catalog rows for local development only.
- `npm run gen:types` → src/api/database.types.ts from the local database; add the script.
Run `npx supabase db reset` and `npx supabase test db`, and show the results.
```

---

## P5.2 Server checks in the domain ★ · CC · PLAN
**Branch:** `feat/domain-server-checks` · **Spec:** R29–R33 · **Decisions:** D7, D9–D13, D16

```text
Implement src/domain/serverChecks.ts: the pure function the sync Edge Function will call to judge
each result. Read R29–R33 and D7, D9–D13, D16 carefully. Plan the types and the test table first.

`judgeResult(input)` where input has: the result as sent by the phone (kind, lessonId, courseId,
startedAt, finishedAt, exerciseCount, mistakes, wrongExerciseIds, clientResultId), `receivedAt`,
the user's saved timeZone, the catalog entry for the lesson (est_minutes, exercise_count, level,
position), the user's unlock position for that course, previous results needed for the rate check
(finished_at of accepted results in the last hour), and whether the lesson was completed before.

Returns: { status: 'accepted' | 'progress_only' | 'rejected', flags: string[], minutes,
localDate, countsForStreak, countsForChallenge, isRepeat, unlocksNext }.
- minutes always from the catalog (D7), 0 unless accepted.
- exerciseCount for the duration check comes from the catalog, not the phone; a mismatch is a flag.
- Flags are stable string codes (e.g. 'too_fast', 'rate_limited', 'not_unlocked', 'future_clock',
  'late_over_48h', 'exercise_count_mismatch'). Late over 48 h is progress_only WITHOUT a flag (D12).
- Practice results: same structure, with the Practice thresholds from config (D8, D10).

Tests: a table-driven test with one row per path in D10–D12, named with the rule IDs, plus boundary
tests at exactly 15 s × n, exactly 10 per hour, exactly 48 h, exactly 5 min future skew.
fast-check: minutes > 0 only when accepted; rejected never unlocks; output is deterministic.
Then sync:domain.
```

---

## P5.3 Publish the lesson catalog to the server · CC
**Branch:** `feat/publish-catalog` · **Decisions:** D7, D16, D17

```text
The server must know lesson order, exercise counts and minutes (D7). Create
scripts/publish-catalog.ts (npm run publish:catalog -- --target local|dev):
- Reads content/ through the Zod schema (approved lessons only for dev/prod; all for local).
- Computes per lesson: lesson_id, course_id, level, position, est_minutes, exercise_count, version, status.
- Upserts into lessons_catalog using a service-role key read from an env var that is NOT prefixed
  with EXPO_PUBLIC_ and is never committed. Refuses to run if the key is missing.
- Prints a diff (added / changed / unchanged / missing-from-content) and asks for confirmation
  before writing unless --yes is passed. Never deletes rows; reports orphans instead (D17).
- Unit-test the diff logic. Document the command in docs/architecture.md "Content pipeline".
```

---

## P5.4 The sync Edge Function ★★ · CC · PLAN
**Branch:** `feat/fn-sync` · **Spec:** R10–R13, R16, R29–R33 · **Decisions:** D1–D16

```text
Implement supabase/functions/sync per @docs/architecture.md "Sync protocol" and
"Edge Function conventions". This is the most important server code. Plan in detail first:
request/response schemas, the transaction steps, the SQL statements, and the test list.

Request (Zod, strict): { timeZone: string (IANA), results: LessonResult[] (≤ 50) }.
Response: { verdicts: [{ clientResultId, status, flags }], state: { profile summary, streak
{ current, longest, graceDays, lastGoalDate }, today { date, minutes, goalMinutes, goalMet },
enrollments [{ courseId, active, currentLessonId }], completedLessonIds by course,
reviewDueCount } }.

Steps, all inside ONE database transaction on a direct Postgres connection (the SUPABASE_DB_URL
secret with a pinned npm:postgres client; check Supabase's current Edge Functions docs for the right
pooler mode and whether prepared statements must be off), holding a per-user transaction-scoped
advisory lock (pg_advisory_xact_lock) so two devices can't interleave:
1. Auth: user_id from the verified JWT only. 401 without a valid session.
2. Time zone (D3): save the reported zone if valid and the last change was > 24 h ago; record the
   change in time_zone_changes; mark the change date protected in daily_activity (max 1 per 7 days).
3. For each result, oldest finishedAt first: idempotency (D13: if client_result_id exists, return
   the stored verdict and skip); load what judgeResult needs; call judgeResult from
   _shared/domain; insert into lesson_results with status and flags; if accepted, add minutes to
   daily_activity for its localDate (goal_minutes from profiles, goal_met recomputed); if not
   rejected, advance course_enrollment.current_lesson_id when unlocksNext (D16) and upsert
   review_items for wrongExerciseIds at level 1, due tomorrow (D15).
4. Replay the streak with _shared/domain/streak.ts from daily_activity up to today in the saved zone
   and upsert streaks (D4).
5. Build and return the state snapshot.
Never trust client minutes, unlocks or dates. Errors → { error: { code, message } } with proper status;
log server-side with the user_id hashed, never the payload.

Tests (deno test), with an injected clock and a test database or a db interface you can fake:
happy path; duplicate submission returns the same verdict and doesn't double count; too fast →
progress_only + flag; 11th lesson in an hour; not unlocked → rejected; 47 h vs 49 h late; time zone
change twice in a day; a late result for yesterday restores a streak via replay; two concurrent
calls for the same user don't double count. Add an npm script test:functions.
Explain how to serve it locally (`npx supabase functions serve`) and call it with curl using a
local test user's JWT.
```

---

## P5.5 Sign in with Apple and Google, consent, profile ★ · CC · PLAN
**Branch:** `feat/auth` · **Spec:** R25–R27 · **Decisions:** D1, D22

```text
Add authentication. Read R25–R27 and the "Store and legal constraints" section of the spec. Plan
first, including every manual console step I must do (Google Cloud, Apple Developer, Supabase Auth
settings), as a numbered checklist with what to copy where.

1. Development builds: add expo-dev-client; explain why Expo Go can't do native sign-in; give me
   the commands to build and install the Android dev build (and iOS when I have the Apple account).
2. Supabase client (src/api/supabase.ts) for React Native: follow Supabase's current Expo guide for
   session storage and auto-refresh with AppState. Note: sessions can exceed SecureStore's size limit;
   choose storage accordingly and explain the choice.
3. Sign in with Apple via expo-apple-authentication (iOS) and Google via a native Google sign-in
   library, both exchanging the ID token with supabase.auth.signInWithIdToken (with nonce where
   required). Apple button shown on iOS whenever Google is offered (store rule). Follow each
   provider's button guidelines.
4. Sign-up screen after the first lesson (R25): explains in one or two calm sentences what we store
   (R26), checkbox for consent to store learning data (link to privacy policy), checkbox to accept
   the terms (link), age confirmation using minAccountAge from config (D22). Buttons disabled until
   all are checked. Links open URLs from config (placeholder pages for now).
5. supabase/functions/update-profile: creates or updates the profile: consent timestamps, terms
   version, daily goal (D1), ui language, time zone (D3 rules). Zod-validated, user from the JWT only.
6. supabase/functions/enrollment: add / pause / remove a course for the user (R2–R6); removing keeps
   progress (R5). The first course from onboarding is enrolled right after sign-up.
7. Sign out in Settings. Session restore on app start. Handle: user cancels, network error,
   provider error. All translated.
Tests for both functions (deno test) and the sign-up screen (RNTL: buttons disabled until consent).
```

---

## P5.6 First lesson before an account ★ · CUR
**Branch:** `feat/first-lesson-carry-over` · **Spec:** R25 · **Decisions:** D18

```text
Wire the onboarding so a new user does the first lesson without an account, then signs up, and the
lesson carries over (R25, D18). The result already sits in the outbox from P3.6.
- After sign-up succeeds: call update-profile, enroll the first course, then trigger sync.
- If the user closes the app before signing up, the next launch resumes at the sign-up screen with
  the finished lesson still in the outbox (show "your first lesson is saved").
- If sign-up fails, nothing is lost; retry is possible.
- If someone signs in to an existing account on a new phone after doing the first lesson, the
  outbox result is synced to that account (normal server checks decide).
RNTL tests for each path with the auth and sync modules mocked.
```

---

## P5.7 Phone sync engine ★★ · CC · PLAN
**Branch:** `feat/sync-engine` · **Spec:** R29, R31 · **Decisions:** D12, D13

```text
Implement src/data/sync.ts per @docs/architecture.md "Sync protocol" and the data-sync rules.
Plan first: the state machine, triggers, retry policy and the reconciliation algorithm.

- Triggers: after finishLesson, app foreground (AppState), network regained (expo-network or
  NetInfo: pick one and say why), pull-to-refresh on Home, app start.
- One sync at a time (mutex); while a sync runs, new triggers set a "run again" flag.
- Batch ≤ 50 oldest outbox rows; send with the device's IANA time zone; parse the response with Zod.
- Final verdicts → markFinal (delete from outbox, keep a local verdict log of the last 100 for the dev tools).
  Network/5xx/timeout → bumpAttempt and back off exponentially with jitter (cap 15 min). 4xx validation errors → keep, flag in dev tools, report to Sentry later.
- Reconcile: replace server_state with the snapshot; previews in the store now read server values
  where present (server wins, R29). If a result was rejected, the lesson is no longer shown as done.
- UI: a subtle sync status (synced / syncing / offline / will retry) on Home, accessible and translated.
Tests: offline → online; crash between send and markFinal (the retry is idempotent on the server,
D13); a rejected verdict rolls back the preview; 120 queued results go in 3 batches in order;
concurrent triggers run one sync.
```

---

## P5.8 Account deletion ★ · CC
**Branch:** `feat/account-deletion` · **Spec:** R28

```text
Implement account deletion in the app and on the web (Apple requires in-app; Google also requires a web page).
1. supabase/functions/delete-account: authenticated; deletes the auth user with the admin API, which
   cascades to every table (verify each table has ON DELETE CASCADE, and add a pgTAP test that a
   deleted user leaves zero rows anywhere). Idempotent.
2. App: Settings › Account › Delete account: explains what will be deleted, asks the user to type a
   confirmation word, then calls the function, signs out, wipes local data and returns to onboarding.
   Works only online; clear message offline.
3. website/delete-account.html: a static, translated (hy/en) page explaining how to delete in the app
   and how to request deletion by email if you no longer have the app (contact address from config).
   Plain HTML + CSS, no tracking. I'll host website/ on GitHub Pages; tell me how.
```

---

## P5.9 Two-phone acceptance test ★ · CC
**Branch:** `test/two-devices`

```text
Prove the Phase 5 "done" criterion automatically, then help me check it by hand.
1. An integration test (runs against local Supabase) that simulates two devices for one user:
   device A finishes a lesson offline (outbox), comes online days later within 48 h and syncs;
   device B syncs and receives the lesson as completed, the right minutes for that date, and the
   replayed streak. Add a variant beyond 48 h (progress kept, no streak day).
2. A manual checklist for two real phones: what to do on each, and what I should see.
Run the test and show the result.
```
