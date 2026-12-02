# Phase 8 — Beta and store prep

Goal: TestFlight for iPhone, Google Play closed test (≥ 12 testers opted in for 14 days in a row),
store listings, privacy policy, deletion page, notice to Armenia's data protection agency.
**Gate 3:** ≥ 99% crash-free sessions, a quarter of testers still active after a week, and Google
grants production access.

## Before the prompts (by hand)
- Pay Apple ($99/yr) and Google ($25 once) if you haven't. Start the Play closed test the day you
  have a stable build: the 14 days can't be rushed.
- Create the production Supabase project and move it to Pro before testers rely on it (daily backups).
- Book the one-hour lawyer/accountant session (privacy policy, terms, trader status, minimum age).

---

## P8.1 Environments and release builds ★ · CC · PLAN
**Branch:** `chore/release-config`

```text
Prepare release configuration. Plan first.
1. Two Supabase projects: dev and prod. App config selects them by EAS profile via EAS environment
   variables (development/preview → dev, production → prod). No prod keys on my laptop's .env.local.
2. A migration + function deploy procedure for prod: npx supabase link, db push, functions deploy,
   secrets set. Write it as docs/runbooks/deploy-server.md with a checklist and a rollback note.
   Never run it yourself against prod; print the commands for me.
3. eas.json: production profile with autoIncrement build numbers, app version from app config,
   runtimeVersion policy confirmed, EAS Update channel "production".
4. app config: final icons and splash (placeholders acceptable), adaptive icon, permissions limited to
   what we use (notifications only), iOS usage strings translated, Android backup rules that exclude
   the SQLite database and session (explain why).
5. Commands for: production build both platforms, submit to TestFlight, submit to Play internal/closed test.
```

---

## P8.2 Data inventory for privacy forms ★ · CC
**Branch:** `docs/data-inventory`

```text
Audit the codebase and produce docs/privacy/data-inventory.md. Don't change code.
1. Scan every place data leaves the phone (Supabase calls, Edge Functions, PostHog, Sentry, Expo push,
   EAS Update, content downloads, the Bible reader link) and every column stored on the server.
2. Table: data item | where stored | purpose | linked to identity? | optional? | retention | who processes it.
3. Draft answers for: Apple App Privacy ("nutrition label"), Google Play Data safety form, and the
   notification to Armenia's personal data protection agency (what we process, legal basis = consent,
   special-category data = religious beliefs, processors and countries).
4. Flag anything we collect that R26 doesn't allow, or anything sent before consent. Those are bugs.
Mark it clearly as a draft for my lawyer to review.
```

---

## P8.3 Website: privacy policy, terms, deletion, links · CUR
**Branch:** `feat/website`

```text
Build the small static site in website/ (plain HTML + CSS, hy and en, no trackers, no external fonts
except self-hosted Noto Sans Armenian): index (what the app is, store badges placeholder, contact),
privacy.html and terms.html (render from docs/privacy drafts; mark as drafts until my lawyer approves),
delete-account.html (exists from P5.8; restyle), and .well-known/ files from P7.3.
Accessible, fast, works without JavaScript. GitHub Action to deploy website/ to GitHub Pages.
Update the app's config so privacy/terms links point to the real URLs.
```

---

## P8.4 Store listing material · CC + CUR
**Branch:** `chore/store-listing`

```text
1. Draft store listing text in Armenian and English: app name ideas (no "Duolingo" or other
   trademarks), subtitle/short description, full description, keywords (Apple), what's new.
   Calm, honest, no claims we can't back. Note character limits for each field.
2. A screenshot mode: a dev-only route that loads demo data (fake friends, a streak, a challenge)
   and hides the status bar clutter, so I can capture clean screenshots in hy and en on required
   device sizes. List the 5–6 screens that tell the story best.
3. A checklist of every store form field I must fill (age rating questionnaire answers based on our
   features, content rights for Bible content, contact details, data safety from P8.2).
```

---

## P8.5 Pre-release audit ★ · CC (fresh context, strongest model)
```text
Act as an external reviewer doing a pre-release audit of the whole repository (not a diff).
Use @docs/quality-bar.md as the checklist and report by section:
1. Security: RLS on every table (list tables + policies), functions trusting only the JWT, secrets
   anywhere in the repo or build config, the service-role key's reach, rate limits.
2. Privacy: everything from the data inventory matches the code; analytics before consent; PII in logs.
3. Correctness: every rule R1–R41 → where implemented → which test proves it. List rules without a test.
4. Resilience: offline paths, retries, app killed mid-sync, corrupted pack, expired session.
5. Store rules: Sign in with Apple parity, in-app deletion, report/block, privacy links in app,
   no trademarks, permissions justified.
Output a prioritised list: must fix before beta / before launch / later. Don't change code.
```

---

## P8.6 Beta metrics for Gate 3 · CC
```text
Define how I'll read Gate 3 without collecting anything new:
1. Sentry: where to read crash-free sessions per release, and an alert when it drops below 99%.
2. PostHog: exact definitions for "active after a week" (a retention insight on lesson_finished,
   week 0 → week 1) and a small dashboard (daily lessons, goal met rate, practice usage, challenge joins).
   Give me click-by-click setup steps, and the events they rely on from P6.9.
3. Server health: a SQL snippet for flagged results per day, sync errors (from function logs), and
   a weekly 10-minute review checklist in docs/runbooks/beta-review.md.
```

---

## P8.7 (Optional) End-to-end smoke test · CC
```text
Add one Maestro flow that runs on an Android emulator against a preview build with a local or dev
backend: onboarding in Armenian → first lesson with one wrong answer → sign-up screen visible.
Explain setup and how to run it before each release. Keep it to one flow; we can add more later.
```
