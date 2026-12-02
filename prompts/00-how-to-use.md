# How to use these prompts

Quality comes less from clever wording than from **context + small steps + verification**. That's
why this kit has three layers:

1. **Always-on context**: `AGENTS.md` (Cursor reads it; Claude Code reads it through `CLAUDE.md`)
   plus scoped rules in `.cursor/rules/` and `.claude/rules/` that load only for matching files.
2. **Reference docs** the AI builds against: `docs/product-spec.md` (R1–R41), `docs/decisions.md`
   (D1…), `docs/architecture.md`, `docs/quality-bar.md`, `docs/lesson-format.md`.
3. **Step prompts** in this folder, one per pull-request-sized change, in build order.

## The loop for every prompt

1. `git switch -c <branch from the prompt>`
2. **Fresh context**: new Cursor chat, or `/clear` in Claude Code. One prompt = one chat.
3. Paste the prompt. Fill in `<placeholders>` and add anything specific to today.
4. Prompts marked **PLAN** start with a plan: read it, answer its questions, correct it, then say
   "Approved, implement step 1" (or all steps if the plan is small).
5. Let it implement, then run **/verify**.
6. Review in a **fresh context**: `/review-spec` (both tools). In Claude Code it runs the
   `spec-reviewer` subagent, which never saw the implementation chat, so the work isn't grading itself.
7. Run it on your phone. Read the diff yourself. If you don't understand a part, use **U4** (Explain).
8. Commit with the message it suggests, merge, log your hours.

If the agent fails the same thing twice: stop, use **U3** (Reset), and re-run a smaller step.

## Which tool for which job

Both tools read the same instructions, so you can switch freely. As a rule of thumb:

| Use **Claude Code** for | Use **Cursor** for |
|---|---|
| Multi-file work, scaffolding, scripts | Screens and components you iterate on visually |
| Supabase migrations, RLS, Edge Functions | Small edits, inline fixes, reading code |
| Business rules + tests (`src/domain`) | Reviewing diffs line by line |
| Running commands, fixing test failures | Pasting a screenshot and asking for a design fix |

Each prompt says which tool it suits best (**CC** = Claude Code, **CUR** = Cursor), but both work.

**Model choice:** prompts marked ★ touch the streak, the sync, security or the data model. Use your
strongest model with high reasoning for those, and for every review. Faster models are fine for UI polish.

## Placeholders used throughout

| Placeholder | Example | Decide in |
|---|---|---|
| `<APP_NAME>` | your working name | Phase 1 |
| `<scheme>` | `bibleapp` (deep-link scheme, lowercase, no spaces) | Phase 1 |
| `<bundle.id>` | `am.yourname.bibleapp` (iOS bundle ID = Android package) | Phase 1, permanent once published |
| `<domain>` | `yourapp.am` or a GitHub Pages address | Phase 5 (deletion page), Phase 7 (invite links) |

## Writing your own prompts (same shape as the kit)

```text
Task: <one sentence>.
Spec: R…, decisions D…  (read @docs/product-spec.md and @docs/decisions.md)
Context: @<files the agent must read>
Constraints: <what NOT to touch>, <libraries to use or avoid>
Plan first: list files, tests and open questions, then wait for my approval.
Done when: <observable checks>, `npm run verify` passes.
Report: files changed, rule → test mapping, what I must check on a phone, commit message, "What to know".
```

## Habits that protect quality

- **Commit after every green step**, so a bad turn is one `git restore` away.
- **Never accept code you can't explain.** Ask "explain this diff for someone new to React Native" (U4).
- **Say what not to change.** "Don't modify src/domain" saves hours.
- **Keep decisions in the repo, not in chats.** When the agent asks a question and you answer, have it
  record the answer as a new `D` entry in `docs/decisions.md`.
- **Real devices early and often.** Run every screen on your cheap Android phone in Armenian.
- **Paste errors whole** (red screen text, Metro log, test output). Screenshots of UI bugs help in Cursor.
