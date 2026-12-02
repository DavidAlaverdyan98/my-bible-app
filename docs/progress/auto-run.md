# Auto run log

NEXT ACTION: P1.4 plan (create branch feat/design-system from main, write plan below)

## Summary

_(written at the end)_

## Checklist

- [x] SETUP: clean main, tag `before-auto-run`, this log committed
- [x] 1. P1.3: skipped, already done and merged in 8d5b3db (sync/check work, verify green)
- [ ] 2. P1.4 design system (`feat/design-system`)
  - [ ] plan
  - [ ] implement: tokens + contrast test
  - [ ] implement: fonts (expo-font, splash until loaded)
  - [ ] implement: theme (ThemeProvider, useTheme)
  - [ ] implement: primitives + tests
  - [ ] implement: dev-only kitchen sink route
  - [ ] verify
  - [ ] review (spec-reviewer)
  - [ ] fix
  - [ ] merge (squash)
  - [ ] report
- [ ] 3. P1.5 translations (`feat/i18n`)
  - [ ] plan
  - [ ] implement: i18n init + locales + typed keys
  - [ ] implement: plurals (Intl.PluralRules check)
  - [ ] implement: key-parity test + i18n:todo script
  - [ ] implement: kitchen sink uses real keys
  - [ ] verify
  - [ ] review (spec-reviewer)
  - [ ] fix
  - [ ] merge (squash)
  - [ ] report
- [ ] 4. Stretch: P3.2 time foundation (`feat/domain-time`), only if 1–3 merged
  - [ ] plan
  - [ ] implement: tests first
  - [ ] implement: time.ts + sync:domain
  - [ ] verify
  - [ ] review (spec-reviewer)
  - [ ] fix
  - [ ] merge (squash)
  - [ ] report
- [ ] END: summary at top, NEXT ACTION: done

## Choices for David to confirm

## Questions for David

- (from the P1.3 review, not acted on) D27 + EAS Update: `eas update` reads `.env.local`
  (`development`), so an OTA to production could show drafts unless it runs with
  `--environment <profile>` and the EAS env sets the variable. Suggest adding that line to D27 and
  to P4.1. Also add "(see D27)" to docs/architecture.md "Content pipeline". OK to do?

## Plans and reports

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
