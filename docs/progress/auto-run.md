# Auto run 2 log

NEXT ACTION: done

## Summary

**Result: everything in the ORDER is done and merged on local `main`; nothing was pushed.**
`npm run verify` on main is green: 21 suites, 432 tests, domain coverage 100 %, check:domain OK.

| Step | Status | Commit on main |
|---|---|---|
| setup: your uncommitted D28/D29 work | committed as is, before the tag | 62240f0 |
| 1. P3.1 content schema, validator, loader | done (not run on real lessons: none yet) | 38195c5 |
| 2. P3.2 time foundation | skipped: done in run 1 | 963e5d1 |
| 3. P3.3 lesson session state machine | done | 56dd8ec |
| 4. P3.5 multiple choice, true/false, feedback sheet | done, in the kitchen sink | d36cd20 |

P3.4 and P3.6 were not started, as you asked. Each step had one spec-reviewer review. P3.1 had one
blocker (course.json text wasn't checked), fixed before merging. All other findings are fixed or
listed below.

**For you to decide** (details in the sections below):
1. When to show the right answer: D26 says after the second repeat, the P3.5 prompt says on every
   wrong answer. Suggestion: only when `revealAnswer`; otherwise "comes back at the end". Then a D26 note.
2. Drafts inside store builds (rule 6): leave them out at build time in P4.1 (suggested), or a D entry
   "never shown, may be bundled".
3. Screen-reader focus after Check: Continue (built, as the prompt says) or the result block.
4. Haptic on wrong answers (warning, built) or none.
5. In hy summaries, a typed `:` counts as a sentence end.
Run 1's open questions are still open (see 2026-12-auto-run-1.md), except D28/D29, which you've since recorded.

**Phone checks (Expo Go: `npx expo start` → "Kitchen sink"; cheap Android phone + iPhone):**
1. Scroll to "Exercises (fake samples)" in the light and the dark panel. Options are big full-width
   cards; choosing one shows a thick border and a filled dot; Check stays disabled until you choose.
2. Choose "Sample option A", Check: the sheet slides up with ×, "Not quite", the explanation and a
   highlighted "Right answer"; a gentle haptic. Continue resets both exercises.
3. True/false: "True" + Check → ✓ "Correct" + haptic. "False" → "Not quite" + "This one comes back
   at the end of the lesson."
4. Reduce Motion on (iPhone: Accessibility › Motion; Android: Remove animations): the sheet appears
   without sliding.
5. VoiceOver and TalkBack: options read "Sample option B, option 2 of 3", radio button, selected or
   not selected; after Check, focus lands on Continue and its hint reads the result; swiping back reads
   "Not quite. <explanation>" as one item. Tell me if the result gets cut off (see decision 3).
6. Largest font + "Switch language" (TODO-HY strings are longer): options and the sheet title wrap,
   nothing is cut off.
7. The ✓ drawn in the sheet looks crisp on the cheap Android phone.

**Push** (everything since origin/main: `git log origin/main..main`): `git push origin main`
**Roll back this run:** `git reset --hard before-auto-run-2` (keeps your D28/D29 commit, removes
this log and every merged step; `git tag -d before-auto-run-2` afterwards if you like). To undo
only the last steps: `git reset --hard 62fcf41` (drops P3.5), `2669ece` (drops P3.3 and later).

## Checklist

- [x] SETUP: main clean, tag `before-auto-run-2`, this log committed
  - Main had uncommitted work (D28, D29, indigo palette, warm/cool toggle). It typechecked and its
    tests passed, so it was committed as is (62240f0) before the tag. Run 1's log was renamed to
    `docs/progress/2026-12-auto-run-1.md`, the file the RULES below come from.
- [x] 1. P3.1 content schema, validator, loader (`feat/content-schema`)
  - [x] P3.1 plan
  - [x] P3.1 implement: schema
  - [x] P3.1 implement: content rules + validator script
  - [x] P3.1 implement: rule tests (fake fixtures)
  - [x] P3.1 implement: bundle index generator + loader
  - [x] P3.1 verify
  - [x] P3.1 review (spec-reviewer)
  - [x] P3.1 fix
  - [x] P3.1 merge (squash)
  - [x] P3.1 report
- [x] 2. P3.2 time foundation: skipped, already merged in run 1 (963e5d1)
- [x] 3. P3.3 lesson session state machine (`feat/lesson-session`)
  - [x] P3.3 plan
  - [x] P3.3 implement: grading (tests first)
  - [x] P3.3 implement: lessonSession (tests first) + sync:domain
  - [x] P3.3 verify
  - [x] P3.3 review (spec-reviewer)
  - [x] P3.3 fix
  - [x] P3.3 merge (squash)
  - [x] P3.3 report
- [x] 4. P3.5 multiple-choice and true/false components (`feat/exercises-basic`)
  - [x] P3.5 plan
  - [x] P3.5 implement: option list + MultipleChoice + TrueFalse
  - [x] P3.5 implement: FeedbackSheet
  - [x] P3.5 implement: translations + tests
  - [x] P3.5 implement: kitchen sink
  - [x] P3.5 verify
  - [x] P3.5 review (spec-reviewer)
  - [x] P3.5 fix
  - [x] P3.5 merge (squash)
  - [x] P3.5 report
- [x] END: summary at top, NEXT ACTION: done
- Not in this run (David reviews the plans himself): P3.4, P3.6.

## Choices for David to confirm

- **Setup:** your uncommitted D28/D29 palette work on main is now commit 62240f0, before the tag, so
  rolling back this run keeps it. To turn it back into uncommitted changes:
  `git reset --soft 75bcbe6` (only after rolling back this run).
- **P3.5 screen-reader focus (pick):** the prompt says focus moves to Continue. I kept that, and
  made it more reliable: no same-moment announcement (iOS cuts it off when focus moves), focus moves
  after a short delay (`motion.accessibilityFocusDelay`, 150 ms), Continue's hint reads "Not quite.
  <explanation>", and swiping back reads the result as one block. Alternative (the reviewer's
  preference): move focus to the result block instead; Continue is then one swipe away. That
  reads the result first for sure, even with hints turned off, but takes one swipe more.
  Check both on VoiceOver/TalkBack and tell me which you prefer.
- **P3.5 haptics:** right = "success" notification haptic, wrong = gentle "warning" haptic (the UI
  rule says icon + text + haptic for both). Alternative: no haptic when wrong (calmer).

## Questions for David

- **P3.1 real lessons:** not run on real lessons, because none exist yet. When your 5 lessons and
  `course.json` are in `content/`, run `npm run bundle:content` and `npm run validate:content`.
- **P3.1 drafts inside store builds (R23 rule 6, needs a D entry):** the generated index imports every
  level-1 lesson, drafts included. Production hides them at runtime (tested), but the draft JSON is
  still inside the store app. Options: (a) record "rule 6 = never shown; may be bundled" as a D entry;
  (b) at P4.1, have the EAS build run `bundle:content` with the channel and leave drafts out of
  production builds. I suggest (b) at P4.1, plus (a) until then. Not changed, because it changes a rule's reading.
- **P3.1 Armenian colon:** in hy summaries, `:` followed by a space counts as a sentence end (people often
  type `:` for `։`). So a mid-sentence colon in an hy summary changes the count. Fine for you?
- **P3.3/P3.5 when to show the right answer (D26 vs the P3.5 prompt, needs a D26 note):** P3.5 says a
  wrong answer highlights the right answer; D26 says the answer is shown "after that second repeat".
  If the answer is shown on the first wrong try, the repeat at the end only tests memory. The domain
  reports both facts (`willRepeat`, `revealAnswer`). I built P3.5 so the right answer is passed in
  only when the player chooses to show it. My suggestion for P3.7: show it only when `revealAnswer`
  is true; otherwise show the explanation plus "This one comes back at the end of the lesson". Please
  confirm, and I'll add the note to D26.

## Plans and reports

### P3.1 plan (content schema, validator, loader)

Restated: the lesson contract from docs/lesson-format.md as Zod schemas, a validator that enforces
every (rule) and the six content rules, and a loader for bundled level-1 content filtered by
channel. Touches R14 (no verse numbers), R15 (five types), R22 (level 1 bundled), R23 + D27
(channel), D17 (permanent IDs, same ID per language).

Files
- `src/content/schema.ts`: `courseSchema`, `lessonSchema`, five exercise schemas in a
  discriminated union on `type`; strict objects (a typo'd key is an error); exported inferred types.
  Field checks that need only one object live here (ranges, unique options, answer in range,
  exactly one `___`, exercise IDs `<lessonId>-e<n>`, approved needs reviewer + approvedAt, USFM code).
- `src/content/rules.ts`: pure checks with no file access: user-visible strings (verse pattern,
  quotations > 12 words error / shorter warning, other app names, trimmed / no double spaces),
  passageLabel digits, summary 2–3 sentences, path checks (course/lang/level/file name match the
  folder), positions contiguous per level, IDs unique, hy/en parity. `validateContent(files)` →
  `Issue[]` ({ path, field, message, severity }).
- `scripts/validate-content.ts`: walks `content/`, reads JSON, calls `validateContent`, prints
  `path › field: message`, exit 1 on any error.
- `scripts/bundle-level-one.ts` + `npm run bundle:content`: writes
  `src/content/generated/bundled.ts` (static imports of every course.json and level-1 lesson).
  A Jest test fails if the committed file is out of date (like check:domain).
- `src/content/loader.ts`: `loadCourse(bundle, courseId, lang, channel)` → `Result` with the course
  and sorted lessons, each with `isDraft`; production keeps approved only. `loadBundledCourse`
  wraps it with the generated bundle and `env.contentChannel`.
- Why a generated index: Metro (the bundler) only packs files named by a literal `require`/`import`
  it can see when building; `require(somePath)` built at runtime fails. So a script writes the list.

Tests (`src/content/*.test.ts`, fake text only): valid lesson + course pass; "1:5" and "1։5" in a
prompt fail; 13-word quotation fails, 12-word warns; digits in passageLabel; approved without
reviewer; duplicate exercise IDs; hy/en mismatch (IDs and types); wrong folder (course, lang,
level, file name); positions with a gap; unknown key; each exercise type's own rules; summary
sentence count; loader channel filtering, sorting, unknown course, invalid file.

### P3.1 review outcome

Spec-reviewer: one blocker, fixed. Fixed:
- (blocker) course.json strings (titles, description, level titles) now get the text rules 1–4, with tests
- `formatField` moved to `src/content/format.ts`, so the app bundle doesn't pull in the validator
- more schema-limit tests: 9 exercises, 1 option, fill_gap answer out of range, non-integer/zero version
- the generated index quotes paths with JSON.stringify (an apostrophe can't break it); tested
- one import style (`.ts`) in src/content; `engines.node >= 20.19.4` (recursive readdir, Expo's minimum)
- a lesson with no hy (or en) twin is now a warning
- docs: deuterocanonical USFM codes and the verses format; the `version` rule is marked "not enforced yet"
  (TODO(P4) in validate-content.ts), because it needs the published manifest

Left: drafts in the store bundle (see Questions for David). "Not verified: real JSON imports": checked
before the review with a throwaway fake course (bundle → typecheck + lint clean, validator printed
`path › field: message` and exited 1), then removed. Metro bundling on the phone is still unchecked.

### P3.1 report (merged to main as 38195c5)

Files:
- `src/content/`: schema.ts (Course, Lesson, 5 exercise types), rules.ts (content rules,
  `validateContent`), format.ts, loader.ts (`loadCourse`, channel filter), bundledCourse.ts
  (`loadBundledCourse` for the app), generated/bundled.ts (empty until lessons exist),
  test-utils/fixtures.ts (fake content)
- `scripts/`: validate-content.ts (real now), content-files.ts, bundle-index.ts, bundle-level-one.ts
  + `npm run bundle:content`
- docs/lesson-format.md (Course section, USFM/verses rows, version rule deferred), docs/architecture.md
  (course.json fields, bundle-level-one line), .prettierignore, package.json (script, engines)

Tests added: 84 (rules.test, loader.test, bundle-index.test), covering every rule listed in the plan
plus course strings, missing translations, and a check that the committed index matches content/.

How to use it once you have lessons: put them in `content/courses/simple-bible/<lang>/level-1/`, add
`content/courses/simple-bible/course.json` (fields in docs/lesson-format.md › Course, `code: "sb"`),
then `npm run bundle:content` and `npm run validate:content`. Commit the regenerated
`src/content/generated/bundled.ts` with the lessons.

Phone check: nothing on screen uses this yet (the lesson player is P3.7).

### P3.3 plan (lesson session state machine)

Restated: a pure state machine for one run through a lesson in `src/domain`: answer, feedback,
wrong answers repeated at the end (max two repeats, then reveal and move on), progress, and the
LessonResult the outbox will carry. Touches R8 (minutes = estMinutes), R15 (five types), R16 + D26
(repeats), D10 (exerciseCount = distinct), D13 (clientResultId injected).

Design (no React, no Date.now, no randomness; IDs and times are parameters)
- `src/domain/grading.ts`: its own structural exercise types (domain can't import src/content, D23;
  the content `Lesson` type fits them as is). `ExerciseResponse` per type: `{ type: 'multiple_choice', index }`,
  `{ type: 'true_false', value }`, `{ type: 'match_pairs', pairs: [{ left, right }] }`,
  `{ type: 'order_events', order: string[] }`, `{ type: 'fill_gap', index }`.
  `grade(exercise, response)`: equality; match_pairs = every pair right (no extras, no repeats);
  order_events = exact order; a response of another type is wrong.
- `src/domain/lessonSession.ts`: state = lesson info, a queue of `{ exerciseId, attempt }`, a cursor,
  phase `answering | feedback | done`, mistakes, first-time-wrong IDs.
  - `startSession(lesson, startedAtIso)`
  - `answer(state, exerciseId, response)` → `Result<state, SessionError>` with feedback
    `{ exerciseId, correct, explain, willRepeat, revealAnswer }`. Wrong on attempt 0 or 1 → a repeat is
    appended (`willRepeat`); wrong on attempt 2 → `revealAnswer: true`, no more repeats (D26).
    Errors (typed): `finished`, `awaiting_next`, `not_current`.
  - `next(state)`: from feedback to the next queue item, or `done`. Error `no_feedback`.
  - `currentExercise(state)`, `progress(state)` → `{ done, total, fraction }` (total = queue length,
    so repeats extend it).
  - `finish(state, finishedAtIso, clientResultId)` → `Result<LessonResult, 'not_finished'>`.
- The repeat limit comes from `domainConfig.maxRepeatsPerWrongExercise` (already there).

Tests (named after rules): grading per type, right and wrong (match_pairs: one swapped pair, a missing
pair, a duplicated pair; order_events: one swap); session: all correct; one wrong comes back at the
end; wrong twice → second repeat; wrong three times → reveal and no more; progress grows with repeats;
errors for out-of-turn calls; LessonResult fields. fast-check: any answer sequence terminates within
3 × exercises steps; mistakes ≥ wrongExerciseIds.length; exerciseCount = exercises.length;
wrongExerciseIds unique. Then `npm run sync:domain`.

### P3.3 review outcome

Spec-reviewer: no blockers. Fixed:
- `estMinutes` comment: preview only; the server uses its own catalog value (D7)
- `answer()` takes the repeat limit as a parameter (default from config.ts), so config is no hidden
  input; a test with a limit of 1
- `exerciseCount` counts distinct IDs (test with a duplicated exercise)
- every test name carries a rule ID; the R15 session test now also answers a fill_gap
- properties added: wrong IDs ⊆ the lesson's IDs; mistakes = wrong answers given (exactly)

Open: when to show the right answer (see Questions for David).

### P3.3 report (merged to main as 56dd8ec)

Files: `src/domain/grading.ts`, `src/domain/lessonSession.ts` (+ generated server copies in
`supabase/functions/_shared/domain/`), their tests, and `src/content/sessionFit.test.ts` (a
typecheck guard: a content Lesson can start a session as is).

Tests added: 33 (grading 10, session 22, fit 1), including fast-check properties: every answer
sequence ends within 3 × exercises steps; mistakes = wrong answers given; wrong IDs are unique and
belong to the lesson; exerciseCount = distinct exercises; deterministic. Domain coverage 100 %.

Phone check: nothing on screen yet (the lesson player, P3.7, will use it).

### P3.5 plan (multiple choice, true/false, feedback sheet)

Restated: presentational exercise components in `src/features/exercises/` built from `src/ui`, with
radio semantics, a Check button, and a feedback sheet that never relies on colour alone. Grading
stays in `src/domain/grading.ts`; the components only report the response. Touches R15, R16,
AGENTS.md #8 (accessibility), D26 (see the open question on revealing the answer).

Files
- `src/ui/tokens.ts`: `sizes.optionMinHeight` 56, radio sizes, `selectedBorder` 2, `sheetSlideDistance`.
- `src/ui/icons/CheckIcon.tsx` (drawn with Views, takes a colour); `CloseIcon` gets an optional colour.
- `src/ui/Button.tsx`: optional `ref` (React 19 ref prop), so the sheet can move screen-reader focus
  to Continue.
- `src/features/exercises/OptionList.tsx`: a radiogroup of full-width option cards (≥ 56 dp): role
  radio, checked/disabled state, label "<text>, option 2 of 3"; selected = accent border + filled dot
  (a shape, not just colour); press feedback + haptic.
- `ChoiceExercise.tsx` (shared: prompt, options, Check button disabled until a choice), and on top
  `MultipleChoice.tsx` (`{ type: 'multiple_choice', index }`) and `TrueFalse.tsx` (True/False options →
  `{ type: 'true_false', value }`). The parent remounts them per turn with a `key`.
- `FeedbackSheet.tsx`: `{ correct, explain, onContinue, rightAnswer?, willRepeat? }`. Slides up
  (Reanimated; no movement under reduced motion); correct = success colour + check icon + "Correct" +
  light haptic; wrong = error colour + × icon + "Not quite" + explanation, plus the right answer in a
  highlighted box when `rightAnswer` is given, and "This one comes back at the end" when
  `willRepeat`. Announces the result + explanation and moves focus to Continue.
- `index.ts` barrel; translations under `exercise.*` in en.json + hy.json (TODO-HY).
- Kitchen sink: an "Exercises" section in both themes with a fake multiple-choice and a fake
  true/false; answers are graded with `grade()` from the domain and shown in the sheet.

Tests (RNTL, by role/label): select + check → onAnswer with the right response; Check disabled
until a choice; radios with checked state and "option 2 of 3" labels; true/false values; feedback
correct (text, haptic, announcement, focus to Continue), wrong (explanation, right answer only when
given, the repeat note); Continue calls back; kitchen sink: a wrong answer shows the explanation.

### P3.5 review outcome

Spec-reviewer: no blockers. Fixed:
- focus/announcement timing (see "Choices": delayed focus to Continue, result as its hint and as one
  readable block; `announceForAccessibility` dropped, it's being deprecated on newer Android)
- a haptic for wrong answers too (warning), success for right
- the sheet's haptic and focus run once; a language switch while it's open doesn't replay them (tested)
- the title wraps at the largest font (`flex: 1`)
- `bottomInset` prop for the safe area when P3.7 pins the sheet to the bottom (tested)
- the kitchen-sink test finds Continue inside the sheet (`within`), not by position

Left as is (nits): faded locked options (WCAG exempts inactive controls; they're also announced as
disabled); `accessibilityViewIsModal` for the sheet (decide in P3.7, where the sheet's layout is
known); `optionPosition` needs a translator note: Armenian word order differs ("{{label}}, option
{{position}} of {{total}}").

### P3.5 report (merged to main as d36cd20)

Files:
- `src/features/exercises/`: OptionList, ChoiceExercise, MultipleChoice, TrueFalse, FeedbackSheet,
  index.ts, exercises.test.tsx
- `src/ui/`: tokens (option, radio, border, slide and focus-delay values), icons/CheckIcon (new),
  CloseIcon (optional colour), Button (optional `ref`), index.ts
- `src/features/kitchen-sink/`: ExerciseDemo (new, graded with `grade()` from the domain), Showcase,
  KitchenSink.test
- `src/i18n/locales/en.json` + `hy.json`: `exercise.*` and the fake samples under `dev.kitchenSink.*`
  (hy = TODO-HY)

Tests added: 16 (exercises 14, kitchen sink 2): select + Check, Check disabled first, radios with
checked state and "option n of m", locked after Check, true/false values, right/wrong sheet (icon,
words, haptic), right answer only when given, repeat note, screen-reader summary + hint, delayed
focus, no replay on re-render, bottom inset, kitchen-sink wrong and right paths.

How the lesson player (P3.7) uses them: render `<MultipleChoice key={turn} … />`, grade the
response with `answer()` from `src/domain/lessonSession.ts`, then show `<FeedbackSheet` with
`feedback.correct`, `feedback.explain`, `willRepeat`, `rightAnswer` (per decision 1) and the
safe-area `bottomInset` `/>`.

Phone checks: see the Summary at the top.

## RULES

Run 2 message:

```text
Start auto run 2. Follow the RULES section of docs/progress/2026-12-auto-run-1.md exactly
(checkpoints, wip commits, save tokens, safety, choices/questions sections, summary at the end),
with a new log file docs/progress/auto-run.md, a new tag `before-auto-run-2`, and this ORDER:

1. P3.1 from @prompts/03-prototype.md: content schema, validator, loader. Use only obviously fake
   test fixtures; I haven't written real lessons yet, so skip "run it on my real lessons" and note it.
2. P3.2 time foundation (skip if already done).
3. P3.3 lesson session state machine.
4. P3.5 multiple-choice and true/false components (add them to the kitchen sink; I'll check them on
   my phone later).
Do NOT start P3.4 or P3.6: I want to review those plans myself.
```

Run 1 RULES (copied; the ORDER there is replaced by the one above, the tag is `before-auto-run-2`):

```text
I'm away for a few hours and nobody will answer questions. Your session may stop at any moment
(usage limit or context), so work in small, resumable checkpoints.

SETUP (once)
- Start on main with a clean working tree. Create the tag `before-auto-run`.
- Create docs/progress/auto-run.md with: (1) this whole message copied under "RULES", (2) a
  checklist of every step and sub-step below, (3) a line "NEXT ACTION: …".
  Commit it on main: "chore: start auto run log".

CHECKPOINTS (most important)
- Before each sub-step, update NEXT ACTION. After it, tick it off in the checklist.
- After every sub-step that changes files, commit on the step's branch: "wip(P1.x): <sub-step>",
  even if tests aren't green yet. Nothing may exist only in your memory.
- When a step is finished and green: on main run `git merge --squash <branch>`, commit with the
  prompt's suggested message, delete the branch.
- After any pause or context compaction, don't trust memory: re-read auto-run.md, git status, git log.

SAVE TOKENS
- Read only the files you need; don't re-read files you just wrote.
- While working, run only the relevant tests; run the full `npm run verify` once per step, at the end.
  Keep command output short.
- Use the Expo MCP/skills for exact API questions instead of web searches.
- One spec-reviewer subagent review per step, at the end.

SAFETY
- Never push, never touch Supabase/EAS or any cloud service, never edit .claude/settings*.json or
  .env.local. Never weaken, skip or delete tests, no @ts-ignore, no eslint-disable, no lower thresholds.

ORDER (each step on its own branch, created from local main)
1. P1.3 from @prompts/01-setup.md (skip if the repo shows it's already done)
2. P1.4 design system
3. P1.5 translations
4. Stretch, only if 1–3 are merged: P3.2 time foundation from @prompts/03-prototype.md
Routes live in src/app/. Everything must work on Windows and Linux CI.

SUB-STEPS FOR EACH STEP: plan → implement → verify → review → fix → merge → report
- plan: write it into auto-run.md instead of waiting for my approval.
- Choices the prompt asks me to make (palette, fonts, …): pick your recommendation, list it with the
  alternatives under "Choices for David to confirm", continue.
- Where AGENTS.md says stop and ask: write it under "Questions for David", skip only that part, continue.
- Stuck (same failure 3 times): write what you tried, leave the branch unmerged, move on to the next
  step that doesn't depend on it.
- report: files changed, tests added, what I should check on my phone.

AT THE END
Write a summary at the top of auto-run.md: done / partial / skipped, questions and choices for me,
exact phone checks, how to push (git push) or roll back (git reset --hard before-auto-run).
Set NEXT ACTION: done. Stop.
```
