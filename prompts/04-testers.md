# Phase 4 — Testers, then pastors

Goal: 5–10 testers use the prototype; you fix the top three problems; 2–3 pastors or priests review
lessons. **Gate 2:** 4 of 5 testers finish a lesson unaided, and at least two reviewers agree to keep reviewing.

---

## P4.1 Builds testers can install · CC · PLAN
**Branch:** `chore/eas-preview`

```text
Set up EAS so I can share the prototype. Plan first and tell me what costs money (if anything).

1. eas.json with profiles: development (dev client, internal), preview (internal distribution,
   Android APK, channel "preview", EXPO_PUBLIC_CONTENT_CHANNEL=preview), production (store builds,
   channel "production", EXPO_PUBLIC_CONTENT_CHANNEL=production). Explain each profile in 1 line.
2. EAS Update configured with channels; runtimeVersion policy "fingerprint" or "appVersion" (explain
   the trade-off and recommend one for a solo dev).
3. App version shown on a new Settings › About section (version + build + channel + update ID),
   plus a "Send feedback" row that opens our Telegram group link from config.
4. Tell me the exact commands to: build an Android preview APK, share the install link, publish a
   JavaScript-only fix with EAS Update to preview.
5. iOS: testers can't install without an Apple Developer account ($99/yr). List my options
   (Expo Go for testers with the dev server, or pay now for TestFlight) with pros/cons.
```

---

## P4.2 Developer tools screen · CUR
**Branch:** `feat/dev-tools`

```text
Add src/app/dev/tools.tsx, reachable only in development and preview channels (long-press the version
number in About). It must be impossible to reach in production builds; add a test for that guard.

Tools:
- Time travel: an offset in days applied through a single injectable clock (src/lib/clock.ts) that all
  code uses for "now". Show the effective date. (This is how we test streaks and reminders without
  waiting days.) Refactor any direct `new Date()` in app code to use the clock.
- Reset all local data (with confirmation).
- Unlock all lessons / mark lesson done.
- Force language hy/en; toggle "show draft lessons".
- Inspect: outbox rows, settings, today's computed totals, streak preview with its day records.
```

---

## P4.3 Turn tester notes into fixes · CC
```text
Here are notes from my tester sessions (pasted below). Don't write code yet.
1. Group them into distinct problems. For each: how many testers hit it, severity
   (blocks finishing / confuses / cosmetic), and the likely cause in our code (file names).
2. Rank by severity × frequency. Recommend the top 3 to fix now and say what you'd deliberately not fix.
3. For each top-3 problem, propose the smallest change that fixes it, and how we'll know it worked
   in the next round of testing.

Notes:
<paste notes here>
```
Then run each fix as its own branch and prompt.

---

## P4.4 A review pack for pastors and priests · CC
**Branch:** `feat/review-export`

```text
Reviewers check lessons against the Bible, so they need the references we hide in the app.
Create scripts/export-for-review.ts (npm run export:review -- --course simple-bible --lang hy):

- Produces one self-contained, printable HTML file per course+language in dist/review/, with for
  each lesson: title, passage label, the reference spelled out for the reviewer (e.g. "John 1:1–5"),
  summary, every exercise with all options and the correct answer marked, explanations, status,
  version, and an empty "Reviewer notes" box.
- Header: course name, export date, content version, and a line asking reviewers to note disagreements.
- Clean typography suitable for printing or PDF; Armenian font fallback.
- This file is for reviewers only and is never bundled into the app. Add dist/ to .gitignore if missing.
```
