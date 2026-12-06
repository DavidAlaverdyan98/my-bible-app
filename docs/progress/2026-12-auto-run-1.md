# Auto run log

NEXT ACTION: done

## Summary

**Result: everything in the ORDER is done and merged on local `main`; nothing was pushed.**
`npm run verify` on main is green: 14 suites, 232 tests, domain coverage 100 %, check:domain OK.

| Step | Status | Commit on main |
|---|---|---|
| 1. P1.3 skeleton | skipped: already done before this run | 8d5b3db |
| 2. P1.4 design system | done | 4ca98de |
| 3. P1.5 translations | done | 219e7e4 |
| 4. P3.2 time foundation (stretch) | done | 963e5d1 |

Nothing partial, nothing stuck. Each step had one spec-reviewer review. No blockers were found;
the should-fix items were fixed before merging (see "Plans and reports").

**For you to answer:** see "Questions for David" (7 items: the one-font doc update + a D entry,
the Armenian sample terms, the splash colour, the device-language D entry, canonical time zones in
D3, the D27/EAS Update note, and two on-device checks) and "Choices for David to confirm" (font,
palette, the Jest Reanimated stand-in, the lint scope).

**Phone checks (Expo Go: `npx expo start`, cheap Android phone + iPhone).** Steps 1–7 are under
"P1.4 report" and 1–5 under "P1.5 report". In short:
1. Home › "Kitchen sink": light and dark panels look calm and readable; no flash in dark mode.
2. Largest system font: nothing cut off, the page scrolls.
3. "Switch language": every string changes to "TODO-HY …" and back; the mixed Armenian/Latin lines
   render in one font, with no clipped letters.
4. Buttons: gentle press + haptic; no shrink with Reduce Motion on.
5. The input at the bottom stays above the keyboard (Android especially).
6. TalkBack/VoiceOver: labels, busy/disabled states, progress 60 %, × reads "Close".
7. Optional dev-build checks: plural polyfill flag, Hermes time-zone rows (see Questions).

**Push** (8 commits ahead of origin/main, including this fix): `git push origin main`
**Roll back everything from this run:** `git reset --hard before-auto-run` (this also removes this
log and every merged step; `git tag -d before-auto-run` afterwards if you like). To undo only the last
step: `git reset --hard 60c7142` (drops P3.2), `9636831` (drops P1.5 and later), `57cd70d` (drops
P1.4 and later).

## Checklist

- [x] SETUP: clean main, tag `before-auto-run`, this log committed
- [x] 1. P1.3: skipped, already done and merged in 8d5b3db (sync/check work, verify green)
- [x] 2. P1.4 design system (`feat/design-system`)
  - [x] P1.4 plan
  - [x] P1.4 implement: tokens + contrast test
  - [x] P1.4 implement: fonts (expo-font, splash until loaded)
  - [x] P1.4 implement: theme (ThemeProvider, useTheme)
  - [x] P1.4 implement: primitives + tests
  - [x] P1.4 implement: dev-only kitchen sink route
  - [x] P1.4 verify
  - [x] P1.4 review (spec-reviewer)
  - [x] P1.4 fix
  - [x] P1.4 merge (squash)
  - [x] P1.4 report
- [x] 3. P1.5 translations (`feat/i18n`)
  - [x] P1.5 plan
  - [x] P1.5 implement: i18n init + locales + typed keys
  - [x] P1.5 implement: plurals (Intl.PluralRules check)
  - [x] P1.5 implement: key-parity test + i18n:todo script
  - [x] P1.5 implement: kitchen sink uses real keys
  - [x] P1.5 verify
  - [x] P1.5 review (spec-reviewer)
  - [x] P1.5 fix
  - [x] P1.5 merge (squash)
  - [x] P1.5 report
- [x] 4. Stretch: P3.2 time foundation (`feat/domain-time`), only if 1–3 merged
  - [x] P3.2 plan
  - [x] P3.2 implement: tests first
  - [x] P3.2 implement: time.ts + sync:domain
  - [x] P3.2 verify
  - [x] P3.2 review (spec-reviewer)
  - [x] P3.2 fix
  - [x] P3.2 merge (squash)
  - [x] P3.2 report
- [x] END: summary at top, NEXT ACTION: done

## Choices for David to confirm

- **P1.4 fonts (pick):** Noto Sans Armenian for all text. Its file already contains the Latin
  alphabet and digits (checked in the font's character map: A–z, 0–9, Armenian letters and `։` all
  present). Its Latin letters follow the Noto Sans design, so a sentence that mixes Armenian and
  Latin renders in one font, with no fallback switch mid-line. Weights loaded: 400, 600, 700.
  Alternatives:
  (a) Noto Sans as a separate Latin family: same design, one more font to load, and it needs
  per-language font switching for mixed sentences.
  (b) Inter for Latin: very readable on screens, but its letter shapes differ from Noto Sans
  Armenian, so mixed sentences look patchy.
- **P1.4 palette (pick):** warm off-white / warm near-black neutrals, one accent: deep teal (light) /
  soft teal (dark). Alternatives: muted indigo (cooler, more "app-like"), terracotta (warmest, but
  close to the error red, which hurts the "never colour alone" readability).

- **P1.4 test setup note (decided, tell me if you prefer otherwise):** Reanimated 4.7's own Jest mock
  doesn't load under jest-expo here. I tried 4 ways: the worklets resolver, `react-native-reanimated/mock`,
  mocking both packages, and a resolver for the web build (that one needs a DOM). So `jest.setup.ts` has a
  small stand-in for the 4 Reanimated APIs `src/ui` uses (`Animated.View`, `useSharedValue`,
  `useAnimatedStyle`, `useReducedMotion`, `withTiming`). Tests check roles, labels, states and presses,
  not animation timing. Extend the stand-in when new Reanimated APIs are used.
- **P1.4 lint scope:** the i18n `no-literal-string` rule now skips `*.test.tsx` and `test-utils/`
  (fixture strings never reach users), and allows the style-only props `variant`, `tone`, `weight`,
  `align`, `padding`, `size`, `behavior`, `keyboardShouldPersistTaps` and `contentInsetAdjustmentBehavior`.
  A hard-coded `<Text>Hello</Text>` in `src/app` still fails lint.

## Questions for David

- (from the P1.3 review, not acted on) D27 + EAS Update: `eas update` reads `.env.local`
  (`development`), so an OTA to production could show drafts unless it runs with
  `--environment <profile>` and the EAS env sets the variable. Suggest adding that line to D27 and
  to P4.1. Also add "(see D27)" to docs/architecture.md "Content pipeline". OK to do?

- **P1.4 one-font decision → docs?** docs/architecture.md still says "Noto Sans Armenian + a Latin
  pairing". The reviewer independently checked the font's character map: all Latin, digits, « » – — …
  and the Armenian punctuation are present. If you confirm the one-family choice, I'll update
  architecture.md and record it as D28, so later agents don't "fix" it back. Not done yet, because
  it changes a doc decision.
- **P1.4 Armenian sample text:** `src/features/kitchen-sink/samples.ts` has AI-drafted Armenian. Please
  check it, especially the product terms: "grace days" → «Պահուստային օրեր» and "Practice" → «Կրկնել»
  are placeholders. Choose these deliberately; they'll become real UI copy.
- **P1.4 splash colour:** app.json's splash background is still Expo's default blue `#208AEF`, which jumps
  to the warm palette and has no dark variant. Suggest `#FAF7F2` (light) and `#161412` (dark). Small
  app.json change, not done because it's outside P1.4's letter.

- **P1.5 device language (record as D?):** with no saved choice, the app starts in hy only if the
  device's *first* preferred language is Armenian. A device set to `['ru', 'hy']` starts in English.
  Onboarding (R1) asks for the language anyway, so this only sets the first screen. OK to record as
  D28 (or D29, if the font decision takes D28)?
- **P1.5 polyfill on the phone:** in a dev build, check `(Intl.PluralRules as { polyfill?: boolean }).polyfill`
  (e.g. a temporary `console.log` in `src/i18n/index.ts`). `true` means Hermes lacked
  `PluralRules`/`selectRange` and the polyfill is in use. Either way, plurals are tested for both paths.

- **P3.2 store canonical time zones (D3 note?):** `canonicalTimeZone('asia/yerevan')` returns
  `Asia/Yerevan`. I suggest adding to D3: "the server stores the zone as `canonicalTimeZone` returns
  it, and compares canonical names", so a spelling change doesn't count as a time-zone change and
  doesn't use up R32's 24 h window. Engines may canonicalise aliases differently (e.g.
  Asia/Calcutta vs Asia/Kolkata), so the server's value should be the one that's stored. OK to record?
- **P3.2 on-device check (Hermes):** Jest runs on Node only. In a dev build on one Android phone and
  the iPhone, temporarily log `localDateFor` / `localTimeOfDay` for the Berlin DST rows in
  `src/domain/time.test.ts` and compare with the expected values (e.g. `2024-03-31T01:00:00Z` in
  Europe/Berlin → minute 180). That confirms Hermes honours `hourCycle`, `era` and time zones.

## Plans and reports

### P1.4 plan (design system foundation)

Restated: calm, neutral design system in `src/ui` (tokens, fonts, theme, accessible primitives) plus a
dev-only kitchen sink. Touches AGENTS.md #8 (accessibility), quality-bar "Screens and components".

Dependencies (installed with `npx expo install`): `@expo-google-fonts/noto-sans-armenian` (font files),
`expo-haptics` (button haptics, works in Expo Go). Reanimated and safe-area-context were already installed.

Files
- `src/ui/tokens.ts`: `palettes.light|dark` (background, surface, surfaceAlt, textPrimary, textSecondary,
  accent, onAccent, success, error, warning, border, focus), `spacing` (4-based), `radii`, `typeScale`
  (display 30 / title 22 / body 17 / caption 14, line height ×1.45), `fontFamilies`, `elevation`,
  `motion` (durations, press scale), `sizes` (min touch 48, icon 24, progress height).
  `src/ui/contrast.ts` (WCAG relative luminance + ratio) + `tokens.test.ts`: every text colour on
  every background it is used on is ≥ 4.5:1 in both themes.
- `src/ui/fonts.ts`: font map + `useAppFonts()`; `src/app/_layout.tsx`: keep the splash screen until
  fonts load (`SplashScreen.preventAutoHideAsync` / `hideAsync`), then wrap in `ThemeProvider`.
- `src/ui/theme/ThemeProvider.tsx`, `src/ui/theme/useTheme.ts`, `src/ui/theme/index.ts`: follows
  `useColorScheme()`; optional `scheme` prop to force light/dark (used by the kitchen sink).
- Primitives (each with RNTL tests that query by role/label): `Text.tsx`, `Button.tsx`, `IconButton.tsx`
  (accessibilityLabel required in its type), `Card.tsx`, `Screen.tsx`, `ProgressBar.tsx`, `Badge.tsx`,
  `Divider.tsx`, `Spacer.tsx`, shared `usePressFeedback.ts` (Reanimated scale, off under reduced
  motion), `icons/CloseIcon.tsx` (drawn with Views, no icon font), `src/ui/index.ts` barrel.
- Kitchen sink: `src/app/dev/_layout.tsx` redirects to `/` when `!__DEV__` (tested);
  `src/app/dev/kitchen-sink.tsx` thin route; content in `src/features/kitchen-sink/` (sections +
  sample strings, hy/en toggle, both themes side by side, a note on testing the largest font).
- `jest.setup.ts` for Reanimated's `setUpTests()` if needed.

Tests: contrast for every pair; Text variants/scaling; Button roles, disabled/busy states, onPress +
haptic, no press when disabled/loading, min height 48; IconButton label; ProgressBar accessibilityValue;
Badge/Card/Divider/Spacer render; ThemeProvider follows the system and the override; dev layout
redirects in production.

### P1.4 review outcome

Spec-reviewer: no blockers. Fixed:
- font weights imported by subpath, so only 3 of 9 TTFs ship (saves ~300 KB per build and per update)
- navigation theme from our palette (no light flash in dark mode)
- `KeyboardAvoidingView` uses padding on Android too (edge-to-edge); sample input added to the kitchen sink
- font load error warned in dev with TODO(P6.9)
- CloseIcon hidden from TalkBack too, and its test now checks that
- nits: stroke token, disabled-opacity comment, `gap` instead of Spacers in the wrapping row

Left as is:
- Text/Card `style` accepts any style (typed narrowing later)
- `focus` colour not used by any component yet
- fonts loaded at runtime (the expo-font config plugin can embed them at build time later, for cold start)
- index.tsx imports the kitchen-sink samples for its dev button: P1.5 must replace that label too

### P1.4 report (merged to main as 4ca98de)

Files:
- `src/ui/`: tokens.ts, contrast.ts, fonts.ts, Text, Button, IconButton, Card, Screen, ProgressBar,
  Badge, Layout (Divider, Spacer), icons/CloseIcon, usePressFeedback, theme/ (ThemeProvider, useTheme,
  navigationTheme), index.ts, test-utils/renderWithTheme
- `src/features/kitchen-sink/`: KitchenSink, Showcase, SampleInput, samples
- `src/app/`: _layout.tsx (splash until fonts, theme, navigation theme), index.tsx (dev button),
  dev/_layout.tsx (redirect when not __DEV__), dev/kitchen-sink.tsx
- `jest.setup.ts`, jest.config.js (setupFiles), eslint.config.js (i18n rule scope)
- Dependencies: @expo-google-fonts/noto-sans-armenian, expo-haptics

Tests added (117 total, all green):
- tokens.test (every text/background pair in both themes ≥ 4.5:1, focus ≥ 3:1, scales)
- theme.test, navigationTheme.test, Button.test (Button + IconButton), primitives.test,
  usePressFeedback.test (reduced motion), KitchenSink.test (both themes, hy/en toggle, dev route
  redirects in production)

Phone checks (Expo Go, on the cheap Android phone and the iPhone):
1. `npx expo start`, open the app. Tap the "Kitchen sink" button on the home screen.
2. Light and dark panels both look calm and readable. Switch the phone to dark mode: the page
   background and the back transition have no white/grey flash.
3. Tap "Show Armenian". Every string changes, and the mixed sentence (Armenian + "Bible Steps" +
   "(Continue)") is in one consistent font, with no letters cut off top or bottom.
4. Set the largest system font size (steps are shown on the page): nothing is cut off, buttons
   grow, and the page scrolls.
5. Press buttons: gentle shrink plus a light haptic. With Reduce Motion on (iPhone: Accessibility ›
   Motion; Android: Remove animations), there's no shrink.
6. Tap the input at the bottom: the keyboard must not cover it (especially on Android).
7. TalkBack/VoiceOver: buttons read their label; "Saving" reads as busy and "Locked" as dimmed or
   disabled; the progress bar reads 60 %; the × reads "Close"; dividers are skipped.

### P1.5 plan (translations hy + en)

Restated: i18next + react-i18next + expo-localization, typed keys, plurals via Intl.PluralRules,
hy/en key-parity test, TODO-HY placeholders plus `npm run i18n:todo`, kitchen sink on real keys.
Touches AGENTS.md #8 and .claude/rules/ui.md.

Dependencies: i18next, react-i18next, expo-localization (`npx expo install`; this also added the
expo-localization config plugin to app.json), intl-pluralrules (polyfill, see below).

Files
- `src/i18n/locales/en.json`, `hy.json`: one `translation` namespace with nested groups
  `common.*`, `home.*`, `lesson.*`, `settings.*`, `onboarding.*` (only keys used now) and `dev.*`
  (kitchen sink). hy values = `TODO-HY <English>`.
- `src/i18n/languages.ts`: `AppLanguage = 'hy' | 'en'`,
  `pickInitialLanguage(saved, deviceLanguageCodes)`: saved choice, else device language if hy,
  else en. Pure and tested.
- `src/i18n/index.ts`: polyfill import first, sync init (`initAsync: false`), fallback en,
  `setLanguage()` / `getSavedLanguage()` in memory (TODO(P3.6): persist via settingsRepo).
- `src/i18n/i18next.d.ts`: `CustomTypeOptions` with `typeof en`, so a key typo is a TS error
  (checked by a test using `@ts-expect-error`, which fails if the error ever disappears).
- `src/i18n/messages.ts`: `flattenMessages()` + `todoKeys()`, shared by the tests and
  `scripts/i18n-todo.ts` (`npm run i18n:todo`, cross-platform via tsx).
- Tests: key parity + no empty values; plurals (en: 1 → one, 0 → other; hy: 0 and 1 → one, per
  CLDR); `pickInitialLanguage`; `todoKeys`; typed-key check; kitchen sink switches every string.
- Kitchen sink + the index dev button use `t()`. The mixed Armenian/Latin font check moves to
  `src/features/kitchen-sink/typographySamples.ts`. It's a font fixture, not UI copy: with hy =
  TODO-HY English there would otherwise be no Armenian left to check the font with.
- Root layout imports `@/i18n` so translations are ready before the first render.

Plurals decision: Hermes' Intl support has historically not included `PluralRules`, and the Expo docs
don't say whether SDK 58's Hermes does. `intl-pluralrules/polyfill` (corrected after review: ~35 KB unminified,
all CLDR locales, always bundled) replaces the native one only when it is missing or lacks
`selectRange`. i18next v24+ has no non-Intl fallback, so this is the smallest option without custom
plural code. Phone check: see the P1.5 report.

### P1.5 review outcome

Spec-reviewer: no blockers. Fixed:
- a test of the polyfill class itself for hy/en, including `pluralCategories`. Node's native Intl had
  hidden the path that runs on Hermes.
- the polyfill's size and behaviour described correctly
- the language-switch test now also checks screen-reader labels
- comments on the unawaited promises
- TODO(P3.6) notes test reset + kitchen-sink toggle
- README wording on what lint catches
- `resources` no longer exported

Later, not now: a `--strict` `i18n:todo` for release CI (P6), so "TODO-HY" can't ship to Armenian
users. Optional: expo-localization `supportedLocales` for the per-app language setting.

### P1.5 report (merged to main as 219e7e4)

Files:
- `src/i18n/`: index.ts (init, setLanguage, currentLanguage), languages.ts (pickInitialLanguage),
  messages.ts (flatten, todoKeys), i18next.d.ts (typed keys), locales/en.json + hy.json, README.md
  ("Adding a string")
- `scripts/i18n-todo.ts` + `npm run i18n:todo`
- `src/features/kitchen-sink/`: on `t()`; typographySamples.ts (mixed-script font fixtures); samples.ts removed
- `src/app/_layout.tsx` imports `@/i18n`; `src/app/index.tsx` dev button uses `t()`
- Dependencies: i18next, react-i18next, expo-localization (+ its app.json plugin), intl-pluralrules

Tests added (133 total):
- i18n.test (key parity, no empty values, placeholder parity, en/hy plurals, initial language,
  setLanguage, todoKeys, typed-key typo is a TS error)
- pluralPolyfill.test (the Hermes path)
- KitchenSink.test (switching changes every visible string and the screen-reader labels)

How to add a string: see `src/i18n/README.md`. In short: add the key to en.json, add the same key to
hy.json (Armenian, or "TODO-HY …"), then use `t('group.key')`.

Phone checks:
1. Kitchen sink › "Switch language": every visible string becomes "TODO-HY …", and back again. The
   three mixed Armenian/Latin font-check lines stay as they are (that's intended).
2. TalkBack/VoiceOver after switching: × and the progress bar read their TODO-HY labels.
3. Set the phone language to Armenian (Հայերեն), then force-quit and reopen: the kitchen sink starts
   in hy. (The in-memory choice is lost on restart until P3.6.)
4. Plurals: "About 5 minutes" and "You have 2 grace days" read correctly.
5. Optional: the polyfill check under "Questions for David".

### P3.2 plan (time foundation)

Restated: pure `src/domain/time.ts` per D2: `LocalDate` days in a given IANA zone, calendar
arithmetic without milliseconds, tests first. Touches R10, R13, D2, D3 (zones), and later the R21
reminder (`localTimeOfDay`).

Design
- `LocalDate`: branded string `YYYY-MM-DD`, years 0001–9999, a real calendar date (leap years per
  the Gregorian rules). `isLocalDate(v)` is a type guard; `parseLocalDate(s)` returns
  `Result<LocalDate, string>` (module boundary).
- Calendar maths on an integer day number (civil-from-days algorithm), so it needs no `Date`, no
  milliseconds and no time zones: `addDays`, `diffDays(a, b)` (= a − b in days), `compareLocalDate`
  (−1/0/1), `daysBetween(a, b)` (inclusive ascending list, empty when a > b). Out-of-range results
  throw a RangeError (a programming error, not user input).
- `localDateFor(instantIso, timeZone)`: strict ISO instant (`Z` or ±hh:mm), then
  `Intl.DateTimeFormat` with the given `timeZone` (never the device default), Gregorian/latn,
  `hourCycle: 'h23'`. Formatters are cached per zone (deterministic memo). Invalid input throws a
  RangeError; callers validate first with `isValidTimeZone`.
- `isValidTimeZone(tz)`: accepted by Intl and a name, not an offset string (D3 says IANA).
- `localTimeOfDay(instantIso, tz)`: wall-clock minutes since local midnight (hour × 60 + minute),
  for "is it past 19:00 here". On DST days this is the clock reading, not the elapsed time.
- `domainConfig` needs nothing new.

Tests (`src/domain/time.test.ts`; generators in `src/domain/test-utils/arbitraries.ts`)
- Zones: Asia/Yerevan (+4), America/Los_Angeles (negative, DST), Europe/Berlin (both 2024 DST
  switches), Pacific/Kiritimati (+14), the date line (Kiritimati vs Pacific/Pago_Pago: same instant,
  two calendar days apart), leap days (2024-02-29 valid; 2023-, 1900- and 2100-02-29 invalid;
  2000-02-29 valid), year boundary.
- fast-check: `addDays(addDays(d, n), -n) = d`; `diffDays(addDays(d, n), d) = n`; within a zone,
  `localDateFor` is monotonic in the instant and each local day is one contiguous interval (stable
  for any instant inside it); `daysBetween` length = diff + 1.
- Then `npm run sync:domain`.

### P3.2 review outcome

Spec-reviewer: no blockers. Fixed:
- year padding (0500 works) and the BC boundary (era checked, tested on its own)
- stricter instant pattern (hour ≤ 23, offset ≤ ±14, so V8, Hermes and Deno read the same strings) +
  Postgres microsecond instants
- `wallClockMinutes` tolerates the hour "24" quirk and rejects anything else
- `canonicalTimeZone` added; the formatter cache is keyed by canonical name
- Berlin minute-before rows; a cheaper "stable within a day" property
- generators now also produce ±offset and microsecond instants
- lint blocks rule code from importing test-utils (also a single test-utils.ts)
- `daysBetween` computes its end once
- doc comments say when to validate first
- architecture.md's time.ts line updated

Not done: Deno parity tests (Phase 5, `test:functions`); a CI job with a non-UTC `TZ` (cheap later).

### P3.2 report (merged to main as 963e5d1)

Files: `src/domain/time.ts` (+ generated `supabase/functions/_shared/domain/time.ts`),
`src/domain/time.test.ts`, `src/domain/test-utils/arbitraries.ts`, eslint.config.js (test-utils
rules), docs/architecture.md (time.ts line).

Tests added: 116 domain tests in total (time + config + result), domain coverage 100% branches/lines.
They include fast-check properties for addDays/diffDays inverses, daysBetween, compare/diff
agreement, and localDateFor being monotonic and stable within a local day.

Phone check: the Hermes check under "Questions for David". Nothing on screen uses time.ts yet.

## RULES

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
