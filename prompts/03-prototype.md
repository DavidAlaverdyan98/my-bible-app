# Phase 3 — Prototype (phone only, no server)

Goal from the roadmap: one course, 5 lessons, 2 exercise types, wrong answers coming back, daily
goal and streak, all on the phone. **Done when someone who has never seen it finishes a lesson
without your help.**

Everything here is built to production standard, because Phases 5–6 build on it. The only thing
missing is the server.

Before you start: write your 5 lessons (with AI in Claude chat, see U14), check every claim against
the passage, and save them as `content/courses/simple-bible/en/level-1/sb-1-01.json` … `sb-1-05.json`
(and `hy` versions when ready). Write `content/courses/simple-bible/course.json` with title and levels.

---

## P3.1 Lesson schema and content validator ★ · CC · PLAN
**Branch:** `feat/content-schema` · **Spec:** R14, R15, R23 · **Docs:** lesson-format

```text
Implement the lesson content contract from @docs/lesson-format.md. Plan first.

1. src/content/schema.ts: Zod schemas for Course, Lesson and all five exercise types
   (discriminated union on `type`), with the exact field rules from the doc. Export inferred types.
   Even though the prototype only renders multiple_choice and true_false, the schema covers all five.
2. scripts/validate-content.ts (replace the stub from P1.2): walk content/, parse every file with the
   schema, then enforce every "(rule)" and every rule in "Content rules the validator enforces".
   Print `path › field: message` per problem; exit 1 on any error; warnings don't fail.
3. Unit tests with small inline fixtures for each rule: valid lesson passes; verse pattern in a
   prompt fails ("1:5", "1։5"); 13-word quotation fails; digits in passageLabel fail; approved
   without reviewer fails; duplicate exercise IDs fail; hy/en mismatch fails; wrong folder fails.
   Fixtures use obviously fake text: never write Scripture.
4. src/content/loader.ts: load bundled lessons for a course/lang from app assets, parse with the
   schema, filter by status according to EXPO_PUBLIC_CONTENT_CHANNEL (production → approved only;
   preview/development → all, drafts flagged). Typed result, no throwing across the boundary.
   For the prototype, bundle content/courses/** with a generated index module
   (scripts/bundle-level-one.ts writes src/content/generated/bundled.ts). Explain why we generate
   an index instead of dynamic require.

Run `npm run validate:content` on my real lessons at the end and show me the report.
```
**Done when:** validator passes on your 5 lessons and catches every bad fixture.

---

## P3.2 Time foundation ★ · CC
**Branch:** `feat/domain-time` · **Spec:** R10, R13 · **Decisions:** D2, D3

```text
Implement src/domain/time.ts per @docs/decisions.md D2 and the domain rules. Tests first.

- Branded type `LocalDate` (YYYY-MM-DD) + `isLocalDate`, `parseLocalDate`.
- `localDateFor(instantIso: string, timeZone: string): LocalDate` using Intl.DateTimeFormat with the
  given IANA zone (never the device default). `isValidTimeZone(tz)`.
- `addDays(d, n)`, `diffDays(a, b)`, `compareLocalDate`, `daysBetween(a, b)` (inclusive list),
  all done on calendar dates, never by adding 86,400,000 ms to instants.
- `localTimeOfDay(instantIso, timeZone)` → minutes since local midnight (for the 19:00 reminder).

Tests: Asia/Yerevan, America/Los_Angeles, Europe/Berlin across both DST switches, Pacific/Kiritimati
(+14), the date line, leap day, year boundary. fast-check properties: addDays(addDays(d,n),-n) = d;
diffDays(addDays(d,n), d) = n; localDateFor is stable for any instant within the same local day.
Then run sync:domain.
```

---

## P3.3 Lesson session state machine ★ · CC
**Branch:** `feat/lesson-session` · **Spec:** R8, R15, R16 · **Decisions:** D10, D13, D26

```text
Implement src/domain/lessonSession.ts: a pure state machine for one run through a lesson.
Read @docs/decisions.md D26 first. Tests first, named after rules.

- `startSession(lesson, startedAtIso)` → state.
- `answer(state, exerciseId, response)` → state with feedback { correct, explain }.
  `response` is typed per exercise type (index, boolean, pairs, order, gap index).
- `next(state)` moves on; wrong exercises are appended to the end per D26 (max two repeats, then
  reveal the answer and continue).
- `progress(state)` → { done, total, fraction } for the progress bar (repeats extend the total).
- `finish(state, finishedAtIso, clientResultId)` → LessonResult { clientResultId, kind: 'lesson',
  lessonId, courseId, startedAt, finishedAt, exerciseCount (distinct), mistakes,
  wrongExerciseIds (unique, first-time wrong), estMinutes }.
- Grading function per exercise type in src/domain/grading.ts (match_pairs: all pairs right;
  order_events: exact order; others: equality). All five types, tested.

No React. Deterministic: the clientResultId and times are parameters. fast-check: any answer
sequence terminates; mistakes ≥ wrongExerciseIds.length; exerciseCount = lesson.exercises.length.
```

---

## P3.4 Daily goal and streak replay ★ · CC · PLAN
**Branch:** `feat/domain-streak` · **Spec:** R7–R13 · **Decisions:** D2–D6, D14

```text
Implement src/domain/dailyGoal.ts and src/domain/streak.ts. These same functions will run on the
server, so they are the most important code in the app. Read R7–R13 in @docs/product-spec.md and
D1–D6, D14 in @docs/decisions.md. Plan the types and test list first; wait for approval.

dailyGoal.ts
- `todayTotal(results, today, timeZone)` → minutes for that LocalDate (lessons use estMinutes).
- `goalMet(totalMinutes, goalMinutes)`.
- `splitGoal(goalMinutes, activeCourses: {courseId, addedAt}[])` → per-course minutes, even split,
  remainder to the most recently added course (R7, D14).
- `suggestCourse(activeCourses, todayMinutesByCourse)` → the course with least progress today (R9);
  tie → most recently added.

streak.ts
- Input: day records [{ date: LocalDate, goalMet: boolean, protected: boolean }] (any order, gaps =
  no activity), `today: LocalDate`. Output: { current, longest, graceDays, lastGoalDate,
  graceDaysUsedOn: LocalDate[] }.
- Replay from the earliest record to today, per D4–D6: today never counts as missed; missed day →
  use a grace day if any (streak kept, not increased) else reset to 0; +1 grace day at each multiple
  of 7 when holding < 2; protected days are neither met nor missed.
- Pure, O(days). Must handle 2,000 days in < 5 ms (add a benchmark-style test with a generous limit).

Tests: named after rules, plus these cases: first ever day; goal met today; missed yesterday with
0/1/2 grace days; three missed days with 2 grace days; earning at 7 and 14; cap at 2; a protected
date; records out of order; duplicate dates (reject with a typed error).
fast-check properties: current ≤ longest; 0 ≤ graceDays ≤ 2; deterministic; marking one more
past day as met never decreases current or longest; today's record never reduces current.
Then sync:domain.
```

---

## P3.5 Exercise components: multiple choice and true/false · CUR
**Branch:** `feat/exercises-basic` · **Spec:** R15, R16

```text
Build the exercise UI in src/features/exercises/ using only src/ui primitives and tokens.

- <MultipleChoice exercise onAnswer />, <TrueFalse exercise onAnswer />: large tappable options
  (full-width cards, ≥ 56 dp), selected state, then a "Check" button (no accidental submits).
- <FeedbackSheet correct explain onContinue />: slides up; correct = success colour + check icon +
  "Correct" text + light haptic; wrong = error colour + icon + "Not quite" + the explanation + the
  right answer highlighted. Never colour alone. Respect reduced motion.
- Accessibility: options are radio buttons for screen readers (role, checked state, "option 2 of 3"),
  the feedback is announced, focus moves to the Continue button.
- All text through t(); add keys to hy.json and en.json.
- RNTL tests: select + check + correct path; wrong path shows the explanation; screen-reader labels exist.
- Add both components to the kitchen sink with sample (fake) exercises.

The components are presentational: grading comes from src/domain/grading.ts via props/callbacks.
```

---

## P3.6 Local database, progress and outbox ★ · CC · PLAN
**Branch:** `feat/local-data` · **Spec:** R4, R5, R8, R29 · **Docs:** architecture "Data model (phone)" and "Sync protocol"

```text
Implement the phone data layer in src/data per @docs/architecture.md. Plan first.

1. db.ts: open the database, run numbered migrations (user_version), WAL mode, a `transaction` helper.
2. Migration 1 creates: settings, local_progress (completed lessons with result rows; review items
   come later), outbox, server_state, content_pack, exactly as the architecture table describes.
3. Repositories with typed functions, no SQL outside src/data:
   settingsRepo (language, dailyGoal, reminderTime, remindersOn, analyticsConsent, installId),
   progressRepo (recordLessonResult, completedLessonIds(courseId), resultsForDate),
   outboxRepo (enqueue, peekBatch, markFinal, bumpAttempt).
4. `finishLesson(result)`: in ONE transaction write local_progress and enqueue the outbox item with
   result.clientResultId (UUID v4 from expo-crypto). Nothing reads the outbox yet (Phase 5).
5. src/domain/unlock.ts (pure, tests first, D16): `unlockedLessonIds(courseOrder, completedIds)`
   and `nextLesson(courseOrder, completedIds)`.
6. src/state: a small Zustand store that loads from repositories and exposes selectors for:
   today's minutes, goal, goal met, streak preview (from src/domain/streak.ts with the device time
   zone, clearly named `previewStreak`, since the server will be the authority later), next lesson.
7. Tests: repositories against an in-memory or mocked SQLite (explain which and why); a test that a
   failure halfway through finishLesson leaves neither row written.
```

---

## P3.7 Lesson player · CUR
**Branch:** `feat/lesson-player` · **Spec:** R8, R14, R16 · **Decisions:** D25, D26

```text
Build src/app/lesson/[lessonId].tsx and src/features/lesson-player/ using lessonSession (domain),
the exercise components and finishLesson (data).

Flow: intro card (title, passageLabel, "Read the passage" button, summary) → exercises with a
progress bar and a close (×) button that asks to confirm → finish screen.
- "Read the passage": build the URL from passageRef with src/config/reader.ts (D25). Create that
  file with a per-language template and a TODO for the version IDs. Open with expo-web-browser.
  The reference is never rendered as text (R14). Add a unit test that no visible text contains it.
- Finish screen: minutes earned (estMinutes), today's progress toward the goal, streak preview with
  a gentle celebration when the goal is met (Reanimated, reduced-motion aware), Continue → home.
- Drafts show a visible DRAFT badge in non-production channels (R23).
- Hardware back on Android behaves like the × button.
- Leaving mid-lesson discards the session (no partial results).
- Loading/error states if the lesson can't be loaded.
RNTL test: complete a lesson with one wrong answer; the wrong one comes back at the end; finishing
writes exactly one outbox row.
```

---

## P3.8 Onboarding and home · CUR · PLAN
**Branch:** `feat/onboarding-home` · **Spec:** R1, R4, R7, R9, R21 (later)

```text
Build the first-run flow and the home screen. Plan the screens first (one line each), then build.

Onboarding (src/app/(onboarding)/): language (Armenian / English, each shown in its own language) →
first course (only Simple Bible exists now; show the catalog layout anyway with one item) →
daily goal (5/10/15/20, default 10, explained as "about N minutes a day") → first lesson.
Save choices with settingsRepo. On next launches, skip onboarding. Changing language applies immediately.

Home (src/app/(tabs)/index.tsx): greeting, today's progress ring toward the goal, streak preview with
grace days shown as small calm icons, "Continue: <lesson title>" primary button (next unlocked
lesson), the course's lesson list with locked/unlocked/done states (R4). Pull-to-refresh not needed yet.
Tabs for now: Home and Settings (language, daily goal). Keep tabs minimal; Friends comes in Phase 7.

Everything translated, accessible, and laid out for long Armenian strings and the largest text size.
```

---

## P3.9 Prototype device pass · CC + your phone
**Branch:** `fix/prototype-pass`

```text
We're preparing the prototype for first testers. Walk me through the "Device check" section of
@docs/quality-bar.md as a checklist I fill in on my cheap Android phone and iPhone. Then:
1. Run /verify and fix anything red.
2. Grep the codebase for hard-coded strings, raw colours/sizes, `any`, TODOs without a prompt
   reference, and console.log. Fix or list them.
3. Ask me for the results of my device checklist, then fix the issues I report, one commit each.
```
**Gate check:** a person who has never seen the app finishes a lesson without your help.
