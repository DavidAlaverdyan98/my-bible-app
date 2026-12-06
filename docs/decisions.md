# Decisions (how to read the spec where it is ambiguous)

The spec in `docs/product-spec.md` leaves some questions open. An AI agent will silently guess
these differently in different files, and that is how streak and anti-cheat bugs are born.
Each entry below gives a **default**. The developer confirms or edits it **before Phase 5**.

Status values: `DEFAULT` (proposed, not yet confirmed) · `CONFIRMED` · `CHANGED` (edited by the developer).

Agents: treat every entry as binding, whatever its status. If you need a decision that is not here,
stop and ask; then add it here as a new `D` entry in the same change.

---

## Time and days

**D1 — Daily goal lives on the server too** · `DEFAULT`
The roadmap's server data model has no daily goal, but R10 needs it server-side.
Add `daily_goal_minutes` (5/10/15/20) to `profiles`. The phone sends changes through the
`update-profile` function. A change applies to today immediately (it is the user's own target,
not a cheating vector), and `daily_activity.goal_minutes` stores the goal that applied each day.

**D2 — Day boundary** · `DEFAULT`
A day is a calendar date (`LocalDate`, `YYYY-MM-DD`) in the time zone saved on the server.
It starts at local midnight. The phone's clock and time zone are never trusted for official results.

**D3 — Time zone changes (R13, R32)** · `DEFAULT`
- The phone reports its IANA time zone on every sync. The server saves it only if the last change
  was more than 24 hours ago (R32); otherwise it keeps the old one and returns it.
- Every change is recorded in `time_zone_changes`.
- The date on which a change takes effect is **protected**: if the goal was not met that day,
  it is neither a miss nor a grace-day use. At most one protected date per 7 days.

## Streak and grace days

**D4 — Streak is a replay, not a counter** · `DEFAULT`
The official streak is the output of a pure function that replays `daily_activity` (and protected
dates) from the first active date up to "today" in the user's time zone. The `streaks` table is a
cache of that output, rewritten after every accepted result. Late results (R31) and goal changes
therefore never leave the streak in an inconsistent state. Replay of ~1,000 days must stay < 5 ms.

**D5 — Missed days and grace days (R11)** · `DEFAULT`
- Today is never a miss until it has ended.
- Each missed day consumes one grace day; the streak is **kept but not increased** for that day.
- Several missed days in a row consume several grace days. When none are left, the streak becomes 0
  on the first uncovered missed day.

**D6 — Earning grace days (R12)** · `DEFAULT`
+1 grace day each time the current streak reaches a multiple of 7 (7, 14, 21…), unless the user
already holds 2. A day covered by a grace day does not count toward the next multiple of 7.

## Minutes and results

**D7 — Minutes come from the server's catalog** · `DEFAULT`
For lessons, the server uses `est_minutes` from its own `lessons_catalog`, never a value sent by the
phone. The phone uses the same number from its content pack for the preview.

**D8 — Practice minutes and size (R19)** · `DEFAULT`
One Practice item counts as 20 seconds. Minutes for a Practice session = ceil(items answered / 3).
Session size = remaining goal minutes × 3 items (minimum 6 items, maximum 30), weakest first, then
earliest due date. If the goal is already met, a Practice session has 6 items.

**D9 — Repeating a finished lesson** · `DEFAULT`
Allowed. A repeat adds minutes to today's total (it is real study) but adds no challenge points
(R39) and does not change unlocks. It still has to pass the R30 checks to count.

**D10 — The R30 checks, precisely** · `DEFAULT`
- *Unlocked*: the lesson's position is ≤ the user's current position in that course (D16).
- *Duration*: `finished_at − started_at ≥ 15 s × exerciseCount`, where exerciseCount is the
  number of distinct exercises in the lesson (repeats at the end are not counted).
- *Rate*: at most 10 accepted lesson results with `finished_at` in the 60 minutes before this one.
- Practice: ≥ 5 s per item, at most 10 accepted Practice sessions per hour.
- *Clock sanity*: `finished_at` more than 5 minutes in the future (server time) → rejected and flagged.
All thresholds live in one config module (`src/domain/config.ts`).

**D11 — What "not accepted" means (R30 vs R33)** · `DEFAULT`
R30 says "accepts only if", R33 says "flag, don't block". Reading:
- Lesson **not unlocked** or clock in the future → `status = rejected`: nothing is saved except the
  flagged row. The phone rolls back its preview.
- Duration or rate check fails → `status = progress_only`: lesson completion, unlocks and review
  items are kept; no minutes, streak days or challenge points; row flagged.
- Everything passes → `status = accepted`.

**D12 — The 48-hour window (R31)** · `DEFAULT`
Measured as `received_at − finished_at` on the server. Within 48 h the result counts for the
`LocalDate` of `finished_at` in the user's saved time zone, and the streak is replayed (D4).
Older than 48 h → `progress_only`, not flagged (being offline is normal).

**D13 — Idempotency** · `DEFAULT`
Every result carries a `client_result_id` (UUID v4, created on the phone when the session finishes).
`(user_id, client_result_id)` is unique on the server. Re-sending the same result returns the
original verdict and never double-counts.

## Courses, lessons, review

**D14 — Daily goal split (R7) is guidance only** · `DEFAULT`
The per-course split is shown as a suggestion ("about 4 min of Simple Bible today"). The streak and
the official total use only the overall total (R10). Remainder minutes go to the most recently
*added* course.

**D15 — Review items (R16–R18)** · `DEFAULT`
- An exercise enters the review queue at level 1, due tomorrow, the first time it is answered wrong in
  a lesson. If it is already in the queue, a wrong lesson answer sets it back to level 1.
- Only Practice moves items up a level. Correct answers in lessons do not change levels.
- Level 5 + correct stays at level 5, due in 30 days.
- Due dates are `LocalDate`s in the saved time zone. "Due today" means `due_date ≤ today`.

**D16 — Unlocks (R4)** · `DEFAULT`
Lessons are ordered by (level, position). Completing lesson N with status `accepted` or
`progress_only` unlocks N+1; completing the last lesson of a level unlocks the first lesson of the
next level. `course_enrollment.current_lesson_id` points at the highest unlocked lesson.

**D17 — Content versions** · `DEFAULT`
Lesson IDs and exercise IDs are permanent. An exercise whose meaning changes gets a new ID.
Removed exercises: their review items are deleted at the next sync. The same lesson ID is used for
each language (`sb-1-01` in `hy` and `en`).

**D18 — First lesson before an account (R25)** · `DEFAULT`
The first lesson is stored in the local outbox without a user. Right after sign-up the outbox is
synced under the new account. The normal checks apply, including the 48-hour window (D12).

## Social

**D19 — Usernames (R37)** · `DEFAULT`
3–20 characters, `a–z 0–9 _ .`, case-insensitive unique, cannot start or end with `.`.
Filtered against an offensive-word list (English, Eastern Armenian, Russian and Latin transliterations)
and a reserved list (admin, support, official, church names, the app name).

**D20 — Invites (R34)** · `DEFAULT`
Invite link: `https://<domain>/i/<code>` (universal/app link) with fallback `<scheme>://invite/<code>`.
A code is valid for 7 days and up to 5 uses, and the owner can revoke it. Opening it creates a
friend request that the inviter must still accept (both people accept).

**D21 — Challenge points (R38–R40)** · `DEFAULT`
1 point per accepted first completion of a lesson, 1 point per accepted Practice session, only for
results finished between `starts_at` and `ends_at` and after the member joined. Window: 7 × 24 h
from creation (UTC instants). Creator invites accepted friends only; 2–5 members including the creator.
A user can be in at most 3 active challenges.

**D22 — Minimum age** · `DEFAULT`
Placeholder `MIN_ACCOUNT_AGE = 16` in config, with an age confirmation at sign-up, until the legal
check sets the real value.

## Engineering

**D23 — One copy of the business rules** · `DEFAULT`
`src/domain/` is the only place business rules are written. `scripts/sync-domain.ts` copies it into
`supabase/functions/_shared/domain/` with a "GENERATED – do not edit" header. CI fails if the copies
differ. Domain files import each other with explicit `.ts` extensions and import nothing outside
`src/domain/`.

**D24 — All writes go through Edge Functions** · `DEFAULT`
Clients have `SELECT` on their own rows (and limited friend data through a function). Every insert,
update and delete happens in an Edge Function using the service role after validation. No client
`INSERT/UPDATE/DELETE` policies exist on any table.

**D25 — Bible reader link** · `DEFAULT`
"Read the passage" builds a URL from `passageRef` using a per-language template in
`src/config/reader.ts` (e.g. a bible.com URL with a version ID). The developer fills in the version
IDs after checking which Armenian translations the reader offers. The reference itself is never
shown as text (R14).

## Added during the build

New decisions go here, continuing the numbering, each with the date and the prompt that raised it.

**D26 — Wrong answers inside a lesson (R16)** · `DEFAULT`
A wrongly answered exercise is shown again at the end of the lesson. If it is wrong again, it comes
back once more; after that second repeat the app shows the right answer with the explanation and
moves on (never an endless loop). `mistakes` = total wrong answers; `exerciseCount` = distinct exercises.

**D27 — Content channel (R23)** · `CONFIRMED` · 2026-12-03, raised in P1.3
`EXPO_PUBLIC_CONTENT_CHANNEL` is one of `development | preview | production`.
- Not set → `production` (approved lessons only). Fail-safe: forgetting it can only hide drafts,
  never show them.
- Any other value (e.g. a typo) → startup error from `src/config/env.ts` naming the variable;
  never a silent fallback.
- Developers set `development` in `.env.local` so drafts show. EAS build profiles set it explicitly
  per build (P4.1): `preview` → `preview`, `production` → `production`.

**D28 — One font family for all text** · `CONFIRMED` · 2026-12-06, raised in P1.4
All UI text uses Noto Sans Armenian, weights 400, 600 and 700, loaded with expo-font. Its file also
has Latin letters, digits and « » – — …, so text mixing Armenian and Latin stays in one font and
never switches fonts partway through a line. Don't add a separate Latin font.
When the Russian UI is added: check whether Noto Sans Armenian covers Cyrillic. If not, add Noto Sans
for Cyrillic text at that point.

**D29 — Colour palette: muted indigo accent** · `CONFIRMED` · 2026-12-06, raised in P1.4
- Accent = muted indigo: deep `#3F4A8A` in light mode, softer and lighter `#A9B2E6` in dark mode
  (text on the accent: `#FFFFFF` / `#14162A`). The focus ring uses the accent too.
- Why: calm and quiet, and its hue is far from the error red, success green and warning amber, so
  selected, focused and link states never look like a status. Teal was the run's first pick;
  terracotta was rejected because it sits too close to the error red.
- Backgrounds: warm neutrals (`#FAF7F2` / `#161412`) for now. A cooler neutral variant exists
  only to compare on the phone (temporary toggle on the kitchen-sink screen); the variant that is not
  picked will be removed.
- `src/ui/tokens.ts` is the only place to change colours. `tokens.test.ts` keeps every
  text/background pair ≥ 4.5:1 in both themes, and the accent/focus hue ≥ 60° from every status colour.

**D30 — No TODO-HY placeholder in a production build** · `CONFIRMED` · 2026-12-06, raised in content/simple-bible-l1-drafts
- `npm run validate:content` fails on any string containing `TODO-HY` in `content/` or
  `src/i18n/locales/` when the content channel is `production`. Other channels allow placeholders.
- The channel comes from `EXPO_PUBLIC_CONTENT_CHANNEL` via `src/config/env.ts`; unset means
  `production` (same fail-safe as D27), so forgetting the variable fails the check, never skips it.
- `npm run verify` (and so CI) runs the validator with `development` through `cross-env`, because
  placeholders are normal while translations are pending. `npm run i18n:todo` lists the UI ones.
- TODO(P4.1): run `validate:content` with the build's channel in the EAS production build, so the
  check gates store builds and not only local runs.
- Logic: `src/content/placeholders.ts`, tests in `placeholders.test.ts`.
