# Phase 6 — Core learning features

Goal: course catalog, all five exercise types, review queue, grace days, reminders, offline content
packs, Armenian and English screens, analytics, crash reports, and the first 60 approved lessons.
**Done when every learning rule in the spec works on a cheap Android phone and on an iPhone.**

---

## P6.1 Course catalog and multiple courses · CUR · PLAN
**Branch:** `feat/catalog` · **Spec:** R2–R6, R9

```text
Build the course catalog and multi-course support. Plan first.
- content/courses/*/course.json drives the catalog (title, short description, levels, colour token
  name, icon from our preset set). Validate with the Zod Course schema; extend validate-content.
- Courses tab: all courses visible and open (R2, R3), each with "Add" / "Continue" / progress.
  Adding calls the enrollment function; works offline by queuing (explain how, or say why it must be
  online and show a clear message).
- Removing a course: confirmation, progress kept (R5); re-adding resumes where the user left off.
- Home lists active courses with today's suggested course first (R9, suggestCourse from the domain).
- No limit on active courses (R6). Layout must still work with 6+ courses.
Tests: add, remove, re-add keeps progress; suggestion order.
```

---

## P6.2 Match pairs, order events, fill the gap · CUR · PLAN
**Branch:** `feat/exercises-advanced` · **Spec:** R15

```text
Add the three remaining exercise types in src/features/exercises/, matching the existing components'
style and the grading functions in src/domain/grading.ts. Plan the interaction design first.

Accessibility and older users come first, so no drag-only interactions:
- match_pairs: tap a left item, then a right item, to pair them; pairs lock with a calm colour + icon;
  tap a pair to undo. Screen reader: each item announces its state ("paired with …").
- order_events: tap items to place them into numbered slots; tap a placed item to remove it.
  Optional drag-to-reorder as an extra only if it doesn't hurt the tap flow. Items always start shuffled
  (deterministic shuffle from a seed so tests are stable), never already in the right order.
- fill_gap: the sentence with a visible gap; word-bank chips below; tapping a chip fills the gap.
Each: "Check" button, FeedbackSheet reuse, haptics, translated strings, RNTL tests for correct and
wrong paths and screen-reader labels, and kitchen-sink entries with fake content.
Make sure long Armenian words wrap without breaking the layout.
```

---

## P6.3 Review queue and Practice ★ · CC · PLAN
**Branch:** `feat/practice` · **Spec:** R16–R20 · **Decisions:** D8, D15

```text
Implement the review queue and Practice. Read R16–R20, D8 and D15. Plan first.

Domain (tests first, then sync:domain):
- src/domain/review.ts: `applyAnswer(item, correct, today)` (R17, R18, D15), `dueItems(items, today)`,
  `selectPracticeItems(items, today, remainingGoalMinutes)` (weakest first, then earliest due; size
  per D8), `practiceMinutes(itemsAnswered)` (D8).
Server:
- Extend the sync function to accept Practice results { kind: 'practice', courseId, startedAt,
  finishedAt, answers: [{ exerciseId, correct }] }: judge with the Practice thresholds, update
  review_items levels and due dates (server is the authority), add minutes, replay streak.
  Deno tests for each rule.
Phone:
- Mirror review items locally (new SQLite migration) from the sync snapshot; wrong answers in lessons
  add local preview items immediately.
- Practice entry on Home/course: "N due today" (never the total, R20). Practice session reuses the
  exercise components; exercises are looked up by ID from content packs; skip items whose exercise no
  longer exists (D17).
- Finishing Practice goes through the outbox like lessons.
Tests: R17–R20 named tests in domain and server; an RNTL test for a Practice session.
```

---

## P6.4 Shared daily goal across courses · CUR
**Branch:** `feat/goal-split` · **Spec:** R7–R9 · **Decisions:** D14

```text
Show the shared daily goal across active courses (R7) as guidance (D14): on Home, the total ring
stays the main signal; each course card shows its suggested share ("about 4 min today") and today's
minutes. Changing the goal in Settings calls update-profile (D1) and updates the ring immediately.
The suggestion (R9) is visible but the user can pick any course. Tests for the split display with
1, 2 and 3 courses and remainders.
```

---

## P6.5 Grace days and time zones end to end ★ · CC
**Branch:** `feat/grace-days-tz` · **Spec:** R10–R13, R32 · **Decisions:** D3–D6

```text
The streak domain logic exists (P3.4) and the server replays it (P5.4). Now finish the edges:
1. Server: verify time zone handling matches D3 exactly (24 h limit, history, protected date max
   once per 7 days). Add Deno tests: Yerevan → Los Angeles flight, back again next day, two changes
   in 24 h, a protected date that saves a streak.
2. Phone: show grace days on Home and in a streak detail sheet ("You have 2 grace days. A grace day
   keeps your streak if you miss a day."); show when a grace day was used ("Yesterday a grace day kept
   your streak"). Calm copy, no guilt. Translated.
3. The phone's preview uses the server's saved time zone from the snapshot, not the device zone,
   once signed in.
4. Use the dev tools time travel to walk through: earn a grace day at day 7, miss a day, use it.
   Give me the exact steps.
```

---

## P6.6 Reminders · CUR
**Branch:** `feat/reminders` · **Spec:** R21

```text
Implement R21 exactly as the spec's implementation note says: schedule one-off local reminders for
the next seven days at the reminder time (default 19:00 from config), cancel today's when the goal is
met, reschedule every time the app opens and when settings change. Never more than one per day.
- src/lib/notifications.ts wraps expo-notifications; the scheduling decision is a pure function in
  src/domain/reminders.ts (input: today, goal met today, reminder time, enabled → list of dates/times)
  with tests including DST days.
- Ask for notification permission after the first finished lesson with a short explanation screen,
  not at launch. If denied, Settings shows how to enable it in system settings.
- Settings: reminders on/off and time picker. Android notification channel with a calm name.
- Reminder text: gentle, varied (3–5 translated variants), never guilt ("Your next lesson is ready
  when you are").
```

---

## P6.7 Offline content packs ★ · CC · PLAN
**Branch:** `feat/content-packs` · **Spec:** R22–R24 · **Decisions:** D17

```text
Implement the content pipeline in @docs/architecture.md "Content pipeline". Plan first.
1. scripts/build-packs.ts: per course, language and level, a JSON pack + manifest.json with version,
   lesson IDs, sha256 and size. Production channel includes only approved lessons (R23).
2. scripts/bundle-level-one.ts: level 1 of every course is bundled into the app (R22). Replace the
   prototype's "bundle everything" approach.
3. src/content/packManager.ts: when online, fetch the manifest (EXPO_PUBLIC_CONTENT_BASE_URL),
   compare versions, download changed packs to a temp file, verify sha256, validate with Zod, then
   swap atomically and record in content_pack. On any failure keep the old pack (R24).
   Downloads only on demand for levels the user reaches, plus prefetch of the next level on Wi-Fi.
4. "Lesson downloaded?" branch from the business logic: if a needed pack is missing offline, show a
   clear "connect to download the next lessons" state.
5. A GitHub Action that runs validate-content and build-packs on main and publishes dist/packs to
   GitHub Pages (or tell me the Cloudflare Pages equivalent).
Tests: manifest diffing, corrupted download keeps the old pack, draft filtering per channel.
```

---

## P6.8 Armenian and English, complete · CC
**Branch:** `chore/i18n-complete`

```text
Audit and finish translations.
1. List every TODO-HY key (npm run i18n:todo) grouped by screen, and export them to a CSV
   (key, English, Armenian empty, screen, max length hint) for my Armenian editor. Add a script that
   imports the CSV back into hy.json.
2. Dates and numbers: use Intl with the UI language (hy-AM / en) everywhere a date or number is shown.
3. Check every screen in Armenian for truncated text, at the largest font size, on a small Android
   screen (I'll send screenshots; tell me which screens to capture).
4. Make sure the glossary terms in content/glossary-hy.md are used consistently in UI strings
   (list mismatches).
```

---

## P6.9 Analytics with consent and crash reports ★ · CC · PLAN
**Branch:** `feat/analytics-crash` · **Spec:** R41

```text
Add PostHog and Sentry with privacy built in. Plan first, including the full event list for my approval.
- Analytics (R41): initialised only after the user opts in (consent screen after sign-up, and a toggle
  in Settings › Privacy). Distinct ID = random installId from settings, never the user ID. No
  autocapture of screen text or taps; no session replay. Turning consent off stops sending
  immediately and resets the ID.
- Event taxonomy (keep it small, ~10 events): onboarding_completed, lesson_started, lesson_finished
  (lesson_id, course_id, mistakes bucket), practice_finished, goal_met, course_added, challenge_joined,
  reminder_opened, sync_failed (error code). No usernames, answers, reflections or free text.
  src/lib/analytics.ts exposes typed track functions only for these events.
- Sentry: @sentry/react-native with the Expo plugin, sendDefaultPii false, beforeSend and
  beforeBreadcrumb scrub emails, usernames, tokens and URLs with query strings; release + dist from
  the app version; source maps uploaded in EAS builds (secrets via EAS env, explain setup).
- A test that track() is a no-op without consent, and that scrubbing removes an email from an event.
```

---

## P6.10 Settings, About, legal links · CUR
**Branch:** `feat/settings-about`

```text
Complete Settings: profile (username/avatar come in Phase 7: leave a placeholder row hidden for now),
daily goal, reminders, language, privacy (analytics toggle, privacy policy, terms), account (sign out,
delete account), about (version, credits to my Armenian editor and reviewers by name from a config
file, contact email, feedback link, open-source licences screen generated at build time).
All rows accessible, translated, and using the design system. RNTL smoke test for navigation.
```

---

## P6.11 Polish, accessibility and performance pass ★ · CC + CUR
**Branch:** `chore/polish-a11y-perf`

```text
Run a full quality pass before friends and challenges:
1. Accessibility audit of every screen (use U6 for each screen): list issues by severity, fix the
   blockers and should-fixes. Verify with TalkBack on Android and VoiceOver on iOS (give me a script
   of what to try).
2. Dark mode and largest text size on every screen: list layouts that break; fix.
3. Performance on the cheap Android phone (release build): cold start, lesson load, exercise
   transitions, Home with 6 courses. Tell me how to measure (Expo/React Native performance tools,
   a release build with Hermes) and set budgets (cold start < 2 s, transitions at 60 fps where
   possible). Fix the top 3 hotspots you find.
4. Empty, loading, error and offline states: list any screen missing one; add them.
```
