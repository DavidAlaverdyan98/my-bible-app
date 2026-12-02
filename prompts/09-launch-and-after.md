# Phase 9 — Launch and the first 90 days

Goal: release in Armenia, fix what breaks, answer reports within two days, add 10–15 lessons a
month, and learn what to build next from data.

---

## P9.1 Release and hotfix runbooks · CC
```text
Write docs/runbooks/release.md and docs/runbooks/hotfix.md for a solo developer:
- Release: version bump, changelog, verify, server deploy (P8.1 runbook) before the app if the
  schema changed, production builds, submit, staged rollout on Play, phased release on iOS, what to watch
  in the first 48 h (Sentry, function errors, flagged results).
- Hotfix: decide JS-only (EAS Update to production channel) vs native (new build); how to roll back
  an EAS update; how to make a server change backward compatible with older app versions still in use.
- A rule: never ship a server change that breaks the previous app version. Explain how our sync
  request schema should stay backward compatible (additive fields only, versioned if needed).
```

## P9.2 Weekly triage · CC
```text
Here is this week's input: Sentry top issues, user reports, flagged-results summary, tester messages
(pasted below). Produce a triage table: item | users affected | severity | likely cause (file) |
action (fix now / next release / watch / won't fix) | effort (S/M/L). Then pick at most 3 items for
this week given ~8 hours of building, and write the prompt I should run for the first one.
<paste here>
```

## P9.3 One-command lesson release · CC
**Branch:** `chore/content-release`
```text
Make adding lessons monthly a single safe command: `npm run content:release`.
It runs validate-content, refuses if any lesson in the release is not approved, shows which lessons
are new or changed (by version), builds packs, publishes them (via the GitHub Action) and then
publish:catalog against prod with my confirmation. Dry-run by default; --yes to execute.
Add a CONTENT_CHANGELOG.md entry automatically.
```

## P9.4 What do people actually use? · CC
```text
Write privacy-safe aggregate SQL (no user-level output) for the Supabase SQL editor:
lessons finished per course per week; median lessons per active user; share of users who use Practice;
goal-met rate by daily goal size; challenge creation and completion rate; where people stop
(last lesson reached per course, as a histogram). Explain what each number would tell me about what
to build next, and which decision it would change.
```

## P9.5 Plan the next features (plan only) · CC
```text
Plan, don't build: <weekly leagues | Russian UI | Western Armenian content packs | second course | supporter option>.
Read the spec and architecture, then give me: user-facing behaviour as new spec rules (R42+),
decisions needed, schema and function changes, migration and backward-compatibility plan for
users on older app versions, a prompt-by-prompt build order in the style of this kit, and an
hours estimate. Point out anything that conflicts with our v1 principles (cooperative not
competitive, no feed/chat, privacy of faith data).
```
