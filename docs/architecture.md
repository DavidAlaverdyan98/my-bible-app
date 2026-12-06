# Architecture v1

Offline-first phone app backed by Supabase. The phone gives instant feedback and works without
internet; the server owns accounts, friends, challenges and the **official** daily totals, streaks
and challenge points (R29). Changing the phone's clock or data can't fake progress.

## Stack

| Part | Choice | Notes |
|---|---|---|
| App | React Native + Expo (latest stable SDK), TypeScript `strict` | New Architecture only. Use `npx expo install` for every Expo/RN package so versions match the SDK. |
| Navigation | Expo Router | Screens are files in `src/app/`. Typed routes on. |
| Phone data | `expo-sqlite` + Zustand | SQLite = cache + outbox (source of truth on the phone). Zustand = UI state only. |
| Validation | Zod | Lesson JSON, Edge Function inputs, sync responses. |
| i18n | i18next + react-i18next + expo-localization | `hy` (Eastern Armenian) and `en` from day one; `ru` later. |
| Fonts | Noto Sans Armenian for all text (it includes Latin), weights 400/600/700, via expo-font (see D28) | Check Armenian glyphs on a cheap Android phone early. |
| Animation | react-native-reanimated, expo-haptics | Respect reduced motion. |
| Auth | Supabase Auth: Sign in with Apple (expo-apple-authentication) + Google (native ID token) → `signInWithIdToken` | Requires development builds, not Expo Go. |
| Server data | Supabase Postgres + row-level security | snake_case in SQL, camelCase in TS; generated types. |
| Server logic | Supabase Edge Functions (Deno, TypeScript) | Same business rules as the phone (D23). |
| Push | Expo push service, sent from Edge Functions | Needs a development build (not Expo Go). |
| Reminders | expo-notifications local scheduling | Works offline (R21). |
| Analytics | PostHog, random install ID, after consent only (R41) | Never send user ID, username, course answers or reflections. |
| Crashes | Sentry (`@sentry/react-native`) | `sendDefaultPii: false`; scrub breadcrumbs. |
| OTA fixes | EAS Update | Channels: `development`, `preview`, `production`. |
| Builds | EAS Build + Submit | iOS builds in the cloud, no Mac needed. |
| Tests | Jest (jest-expo), React Native Testing Library, fast-check, pgTAP, Deno test | See "Testing". |
| Lint/format | ESLint (Expo config) + Prettier | Zero warnings in CI. |

## Folder layout

```
src/
  app/                       Expo Router routes. Thin: compose features, no business logic.
    _layout.tsx
    (onboarding)/            language → course → goal → first lesson → sign-up
    (tabs)/                  home, courses, friends, profile
    lesson/[lessonId].tsx
    practice.tsx
    invite/[code].tsx
  domain/                    PURE business rules. No React/Expo/Supabase imports. Explicit .ts imports.
    config.ts                all tunable numbers (R30/R31 thresholds, grace-day cap, intervals…)
    time.ts                  LocalDate (parseLocalDate), localDateFor/localTimeOfDay(instant, tz),
                             addDays, diffDays, compareLocalDate, daysBetween, canonicalTimeZone
    streak.ts                replayStreak(history, today, …) (D4–D6)
    dailyGoal.ts             todayTotal, goalMet, splitGoal (R7–R9, D14)
    review.ts                nextLevel, dueDate, selectPracticeItems (R16–R20, D15)
    unlock.ts                isUnlocked, nextLessonAfter (R4, D16)
    lessonSession.ts         state machine for one lesson run (answers, repeats at end)
    serverChecks.ts          judgeResult(...) → accepted | progress_only | rejected (R30–R33, D10–D12)
    challenge.ts             pointsFor(result, challenge, member) (R38–R39, D21)
  content/                   Zod schema, pack loader, pack manager (download, verify, cache)
  data/                      SQLite: db.ts, migrations/, repositories/, outbox.ts, sync.ts
  api/                       Supabase client, typed Edge Function calls
  state/                     Zustand stores (UI state, derived selectors)
  features/                  lesson-player, exercises, onboarding, catalog, practice, home,
                             friends, challenges, settings, account
  ui/                        design system: tokens.ts, theme, Text, Button, Card, ProgressBar, …
  i18n/                      setup + locales/hy.json, locales/en.json
  lib/                       analytics.ts, crash.ts, notifications.ts, logger.ts, featureFlags.ts
  config/                    env.ts (validated EXPO_PUBLIC_* vars), reader.ts (D25)
content/
  courses/<courseId>/<lang>/level-<n>/<lessonId>.json
  courses/<courseId>/course.json            id, code (lesson ID prefix), title, description, order, levels
  style-guide.md, glossary-hy.md
scripts/
  validate-content.ts        schema + content rules; fails CI on error
  build-packs.ts             packs + manifest.json (with sha256) → dist/packs
  bundle-level-one.ts        writes src/content/generated/bundled.ts: static imports of every course.json + level 1 (R22)
  publish-catalog.ts         upserts lessons_catalog (developer machine only, service key from env)
  sync-domain.ts             copies src/domain → supabase/functions/_shared/domain (D23)
supabase/
  migrations/                every schema change is a migration; never edit applied migrations
  functions/
    _shared/                 domain/ (generated), db.ts, auth.ts, http.ts, validation.ts, push.ts
    sync/                    submit outbox batch + return authoritative state
    update-profile/          username, avatar, time zone, daily goal, consent, mute settings
    enrollment/              add, pause or remove a course (R2–R6)
    friends/                 invite create/accept/revoke, request, respond, remove, block, report
    challenges/              create, invite, join, leave
    delete-account/          deletes all user data + auth user (R28)
  tests/                     pgTAP RLS tests
  seed.sql                   local dev data only
docs/                        this folder
```

## Data model (server)

All tables have RLS enabled. Clients get `SELECT` on their own rows only. **No client write
policies anywhere (D24).** Friends' data is read through `get_friends()` (security definer) that
returns only username, avatar, current streak and active course IDs (R35).

| Table | Columns (key ones) | Notes |
|---|---|---|
| `profiles` | `user_id` PK→auth.users ON DELETE CASCADE, `username` citext unique null, `avatar_id`, `time_zone`, `time_zone_changed_at`, `daily_goal_minutes`, `ui_language`, `consent_learning_data_at`, `terms_version`, `terms_accepted_at`, `challenge_push_muted`, `created_at` | D1, D19 |
| `lessons_catalog` | `lesson_id` PK, `course_id`, `level`, `position`, `est_minutes`, `exercise_count`, `version`, `status` | Written only by `publish-catalog`. Readable by authenticated users. |
| `course_enrollment` | PK(`user_id`,`course_id`), `added_at`, `active`, `current_lesson_id` | R5, D16 |
| `lesson_results` | `id`, `user_id`, `client_result_id`, `kind` (lesson/practice), `lesson_id`, `course_id`, `started_at`, `finished_at`, `received_at`, `local_date`, `minutes`, `exercise_count`, `mistakes`, `is_repeat`, `status` (accepted/progress_only/rejected), `flags text[]` | UNIQUE(`user_id`,`client_result_id`) (D13) |
| `review_items` | PK(`user_id`,`exercise_id`), `course_id`, `lesson_id`, `level` 1–5, `due_date`, `last_reviewed_at` | D15 |
| `daily_activity` | PK(`user_id`,`local_date`), `minutes`, `goal_minutes`, `goal_met`, `protected` | D1, D3 |
| `streaks` | `user_id` PK, `current`, `longest`, `grace_days`, `last_goal_date`, `computed_at` | Cache of the replay (D4) |
| `time_zone_changes` | `user_id`, `changed_at`, `from_tz`, `to_tz` | D3 |
| `friendships` | PK(`user_a`,`user_b`) with `user_a < user_b`, `status` (pending/accepted), `requested_by`, `created_at`, `responded_at` | R34 |
| `invites` | `code` PK, `user_id`, `expires_at`, `uses`, `max_uses`, `revoked_at` | D20 |
| `blocks_reports` | `id`, `reporter_id`, `target_id`, `kind` (block/report), `reason`, `created_at`, `handled_at` | R36–R37 |
| `challenges` | `challenge_id`, `created_by`, `target_points`, `starts_at`, `ends_at`, `status` | R38 |
| `challenge_members` | PK(`challenge_id`,`user_id`), `status` (invited/joined/left), `joined_at`, `points` | D21 |
| `push_tokens` | PK(`user_id`,`token`), `platform`, `updated_at` | Not in the roadmap; needed for R40 |

## Data model (phone, SQLite)

| Table | Purpose |
|---|---|
| `settings` (key/value) | language, dailyGoal, reminderTime, remindersOn, analyticsConsent, installId |
| `server_state` | last authoritative snapshot from `sync` (streak, today's total, enrollments, unlocks) |
| `local_progress` | completions and review items recorded on the phone (preview + pre-account) |
| `outbox` | `client_result_id`, `payload` JSON, `created_at`, `attempts`, `last_error` |
| `content_pack` | `course_id`, `lang`, `level`, `version`, `sha256`, `downloaded_at`, `path` |

Schema changes on the phone use numbered SQLite migrations with a `user_version` check.

## Sync protocol (the heart of R29–R31)

1. **Finish a session** → `lessonSession` produces a result → in ONE SQLite transaction: write
   `local_progress`, insert into `outbox` with a new `client_result_id`. The UI shows the preview
   computed with the same `src/domain` functions the server uses.
2. **Send** on: session finish, app foreground, network regained, pull-to-refresh. Batches ≤ 50,
   oldest first. Exponential backoff with jitter on network/5xx errors. One sync at a time (mutex).
3. **Server** (`sync` function): authenticate → validate payload (Zod) → for each result:
   idempotency check (D13) → `judgeResult` (D10–D12) → write `lesson_results`, `review_items`,
   `daily_activity`, unlocks, challenge points → replay streak (D4) → return per-item verdicts plus
   the full authoritative state snapshot.
4. **Phone** removes items with a final verdict (accepted, progress_only, rejected) from the outbox,
   replaces `server_state` with the snapshot, and reconciles `local_progress` (server wins).
5. Items stay in the outbox until they get a final verdict. Never drop a result on the phone because
   it is "old": the server decides (D12).

`sync` with an empty batch is also the "get my state" call on app open (it also reports the phone's
time zone and applies D3).

## Edge Function conventions

- Deno + TypeScript, `npm:` specifiers pinned to exact versions.
- Verify the JWT; take `user_id` only from the verified token, never from the body.
- Validate input with Zod; reject unknown fields. Return `{ error: { code, message } }` with
  correct HTTP status; never leak SQL or stack traces.
- Use a service-role client only inside functions; the key lives in function secrets.
- Pure logic comes from `_shared/domain`. Handlers take injected `now()` and db so they are testable.
- Every function has Deno tests, including idempotency and abuse cases.

## Content pipeline

`content/**.json` → `validate-content` (CI) → `build-packs` → static hosting (GitHub Pages or
Cloudflare Pages) with `manifest.json` → app checks the manifest when online, downloads newer packs,
verifies sha256, swaps atomically, keeps the old pack on failure (R24). `publish-catalog` updates
`lessons_catalog` so the server knows order, exercise counts and minutes (D7). Level 1 of every
course is bundled into the app at build time (R22). Production builds include only `approved`
lessons; preview builds show drafts with a visible "DRAFT" badge (R23). Build channel comes from
`EXPO_PUBLIC_CONTENT_CHANNEL`.

## Environments and secrets

- `.env.local` (gitignored) for `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`,
  `EXPO_PUBLIC_CONTENT_BASE_URL`, `EXPO_PUBLIC_POSTHOG_KEY`, `EXPO_PUBLIC_SENTRY_DSN`,
  `EXPO_PUBLIC_CONTENT_CHANNEL`. Validated at startup by `src/config/env.ts` (Zod).
- EAS environment variables for builds. Supabase function secrets for server keys.
- The service-role key never appears in the app, in `EXPO_PUBLIC_*`, in Git or in a chat.
- Two Supabase projects later: `dev` (local CLI + a free cloud project) and `prod` (Pro plan from beta).

## Testing

| Layer | Tool | Bar |
|---|---|---|
| `src/domain` | Jest + fast-check property tests | ≥ 95% branch coverage; every rule ID has a named test |
| Components / flows | React Native Testing Library | Every exercise type; lesson player happy path + wrong-answer path |
| Phone data | Jest with expo-sqlite mock or in-memory adapter | Outbox transaction, migrations, reconciliation |
| Database | pgTAP via `supabase test db` | RLS: user A can't read B; no client writes; friend view exposes only R35 fields |
| Edge Functions | `deno test` with injected clock/db + local Supabase integration | Each R30–R33 path, idempotency, auth failures |
| Content | `validate-content` | Runs in CI on every push |
| Devices | Manual checklist (`docs/quality-bar.md`) | Cheap Android + iPhone, Armenian UI, largest text, screen reader, dark mode, airplane mode |
