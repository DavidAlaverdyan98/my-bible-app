# Phase 1 — Set up

Goal: a starter app with strict tooling runs on your phone, and the repo is ready for AI agents.

## Before the prompts (by hand, ~1 h)

1. Read your job contract's IP and side-project clauses. Personal laptop and accounts only.
2. Install: Node.js LTS, Git, Cursor, Claude Code, Expo Go on your phone, a GitHub and an Expo account.
3. Create the app (the default template uses the latest stable Expo SDK):
   ```sh
   npx create-expo-app@latest <app-folder>
   cd <app-folder>
   ```
4. Copy this kit into the folder (`AGENTS.md`, `CLAUDE.md`, `.cursor/`, `.claude/`, `.mcp.json`,
   `docs/`, `prompts/`). If the template already created an `AGENTS.md`, rename the template's file
   to `AGENTS.expo.md` first; prompt P1.1 merges it.
5. Expo helpers for the agents:
   - Claude Code: `claude plugin install expo@claude-plugins-official`, then `/mcp` in a session to sign in.
   - Cursor: `npx skills add expo/skills`; the Expo MCP server is already in `.cursor/mcp.json`
     (sign in when Cursor asks). Leave the Supabase entry disabled until Phase 5.
6. `git init` (if needed), first commit: `chore: scaffold expo app + agent kit`. Push to a private GitHub repo.

---

## P1.1 Merge agent instructions and configure the app · CC
**Branch:** `chore/app-config`

```text
We just created an Expo app with create-expo-app and copied in our agent kit.

1. If AGENTS.expo.md exists: merge its Expo-specific guidance (e.g. which SDK docs to use) into a
   short "## Expo" section at the end of @AGENTS.md. Our AGENTS.md wins on any conflict. Keep it brief.
   Then delete AGENTS.expo.md. Show me the section you added.
2. Reset the template to a blank app using its reset script (check package.json for it), and delete
   any example components/hooks/constants the template ships that we won't use. Keep the root layout.
3. Configure app.json / app.config: name "<APP_NAME>", slug, scheme "<scheme>",
   ios.bundleIdentifier and android.package "<bundle.id>", userInterfaceStyle "automatic",
   orientation portrait, typed routes enabled. Don't add plugins we don't use yet.
4. Tell me the installed Expo SDK, React Native and React versions, and confirm the New Architecture is on.
5. Start the dev server and tell me exactly how to open the app on my phone with Expo Go.

Do not add any libraries in this step. Report as AGENTS.md describes.
```
**Done when:** a blank screen with the app name opens on your phone in Expo Go.

---

## P1.2 Strict tooling, tests and CI ★ · CC · PLAN
**Branch:** `chore/tooling`

```text
Set up the quality tooling described in @AGENTS.md and @docs/quality-bar.md. Plan first; wait for approval.

TypeScript
- tsconfig: strict, noUncheckedIndexedAccess, noImplicitOverride, noFallthroughCasesInSwitch,
  allowImportingTsExtensions (domain files import each other with .ts extensions, see D23; this
  needs noEmit), path alias "@/*" → "src/*". Keep Expo's base config.

Lint and format
- ESLint via Expo's flat config (`npx expo lint` setup) + eslint-config-prettier. Zero warnings allowed.
- react-hooks rules as errors.
- no-restricted-imports for src/domain/**: forbid react, react-native, expo*, @supabase/*, zustand,
  and any path outside src/domain.
- eslint-plugin-i18next `no-literal-string` (or equivalent) for src/app/**, src/features/**, src/ui/**,
  so hard-coded UI text fails lint. Allow style values, testIDs and accessibility roles.
- Prettier with a small config (printWidth 100, singleQuote).

Tests
- Jest with the jest-expo preset, @testing-library/react-native, fast-check.
- Coverage threshold for src/domain: 95% branches, 95% lines (only for that folder).
- One trivial passing test in src/domain to prove the setup.

Scripts in package.json (exact names, used everywhere in our docs)
- typecheck, lint, format, test, test:domain, validate:content, sync:domain, check:domain, verify.
- validate:content, sync:domain and check:domain don't have real work yet: create minimal TypeScript
  scripts in scripts/ (run with tsx) that succeed when there is nothing to check, so verify is green
  now. Leave a TODO naming the prompt that will complete them (P3.1, P1.3).
- verify = typecheck && lint && test && validate:content && check:domain.

Git hygiene
- simple-git-hooks + lint-staged: on pre-commit run prettier and eslint on staged files only.
- .gitignore: .env*.local, coverage, dist, .expo, ios/, android/ (we use CNG/prebuild), *.keystore.
- .env.example listing the EXPO_PUBLIC_* variables from @docs/architecture.md with empty values.

CI
- .github/workflows/ci.yml: on push and pull_request, Node LTS, npm ci, npm run verify. Cache npm.

Install Expo/RN packages with `npx expo install`, dev tools with `npm i -D`. Pin nothing by hand
that Expo manages. Run `npm run verify` at the end and show the output summary.
```
**Done when:** `npm run verify` is green locally and in GitHub Actions; a hard-coded `<Text>Hello</Text>` in `src/app/` fails lint.

---

## P1.3 Folder skeleton, config and domain sync ★ · CC
**Branch:** `chore/skeleton`

```text
Create the folder layout from @docs/architecture.md ("Folder layout") with only what's needed now:

1. Folders with a short README.md each (2–4 lines: what belongs here, what doesn't):
   src/domain, src/content, src/data, src/api, src/state, src/features, src/ui, src/i18n, src/lib,
   src/config, content, scripts, supabase (empty for now).
2. src/config/env.ts: read EXPO_PUBLIC_* variables, validate with Zod, export a typed frozen
   `env` object. Variables not needed yet are optional. Clear error message on invalid config.
   Unit test it.
3. src/domain/config.ts: one exported frozen object with every tunable number from
   @docs/product-spec.md and @docs/decisions.md (daily goal options and default, grace-day cap 2,
   grace every 7 days, review intervals [1,3,7,14,30], minSecondsPerExercise 15, maxLessonsPerHour 10,
   offlineAcceptHours 48, practice seconds per item 20, practice min/max items 6/30,
   min seconds per practice item 5, max practice sessions per hour 10, max future skew minutes 5,
   reminder default 19:00, minAccountAge 16). Each with a comment naming its rule or decision.
4. scripts/sync-domain.ts and the check:domain script, exactly as D23 in @docs/decisions.md says:
   copy src/domain/**/*.ts (excluding tests and test-utils) to supabase/functions/_shared/domain/
   with a "GENERATED by scripts/sync-domain.ts. Do not edit." header; check:domain fails if the copy
   is missing a file, has an extra file or differs. Unit test the comparison logic.

Don't create screens or install new libraries except zod and tsx if missing.
```
**Done when:** `npm run sync:domain && npm run check:domain` works; editing the copy by hand makes `check:domain` fail.

---

## P1.4 Design system foundation · CUR · PLAN
**Branch:** `feat/design-system`

```text
Build the design system foundation in src/ui. This is a neutral, calm base we can rebrand later.
Plan first (tokens + component list + file names), then implement after my approval.

Feel: calm, warm, readable, trustworthy, for all ages incl. older users. Not childish, no cartoon
style, no sacred imagery. Generous spacing. One accent colour, used sparingly.

1. src/ui/tokens.ts: colour palette for light and dark (background, surface, text primary/secondary,
   accent, success, error, warning, border, focus), all text/background pairs ≥ 4.5:1 contrast (add a
   unit test that computes contrast for every pair); spacing scale (4-based); radii; type scale
   (body 17, caption 14, title 22, display 30; line height ~1.45); elevation; motion durations.
2. Fonts: Noto Sans Armenian for Armenian text and a matching Latin family (suggest 2 options with
   reasons before choosing). Load with expo-font; keep the splash screen until fonts load.
   Text must render correctly when a sentence mixes Armenian and Latin.
3. src/ui/theme: ThemeProvider + useTheme() following the system light/dark setting.
4. Primitives with full accessibility props and tests: Text (variants, allows font scaling, maxFontSizeMultiplier
   only where layout truly can't grow), Button (primary/secondary/ghost, loading, disabled,
   min 48 dp, haptic on press), IconButton (requires accessibilityLabel in its type), Card, Screen
   (safe area + scroll + keyboard handling), ProgressBar (accessible value), Badge, Divider, Spacer.
5. A dev-only route src/app/dev/kitchen-sink.tsx that shows every component in both themes, with a
   toggle for hy/en sample strings and a note on how to test the largest system font. It must not
   be reachable in production builds.

Use react-native-reanimated for press feedback, honour reduced motion. No third-party UI kit.
```
**Done when:** kitchen sink looks right on the cheap Android phone and the iPhone in light, dark and the largest text size; contrast test passes.

---

## P1.5 Translations (hy + en) · CC
**Branch:** `feat/i18n`

```text
Set up translations per @docs/architecture.md: i18next + react-i18next + expo-localization.

- src/i18n/index.ts: init with resources from src/i18n/locales/en.json and hy.json; fallback en;
  initial language = saved user choice (we'll persist it in Phase 3; for now an in-memory setter),
  else device language if hy, else en.
- Namespaced keys (common.*, onboarding.*, lesson.*, home.*, settings.*). Typed keys: a typo in a
  key must be a TypeScript error.
- Plurals: Armenian and English plural rules via Intl.PluralRules. Check whether Hermes in our SDK
  supports Intl.PluralRules; if not, add the smallest polyfill and say why.
- A test that fails if hy.json and en.json don't have exactly the same keys, or if any value is empty.
- Replace the kitchen-sink sample strings with real keys.
- Armenian strings: put the English text with a "TODO-HY" prefix for now. I'll translate with my editor.
  Add a script `npm run i18n:todo` that lists every TODO-HY key.

Explain briefly how to add a new string, since I'll do it often.
```
**Done when:** switching language in the kitchen sink changes every string; the key-parity test passes.
