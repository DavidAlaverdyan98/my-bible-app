# Agent kit: Bible learning app (Cursor + Claude Code)

This kit turns your roadmap into something AI coding agents can build against at a high standard:
always-on project rules, the spec as files, and 64 step prompts in build order, plus 14 reusable ones.

## What's inside

```
AGENTS.md                 Always-on instructions (Cursor reads it directly; Claude Code via CLAUDE.md)
CLAUDE.md                 Imports AGENTS.md + Claude Code specifics
.cursor/rules/*.mdc       Scoped rules: load only when matching files are touched
.claude/rules/*.md        Same scoped rules for Claude Code
.claude/agents/spec-reviewer.md   Read-only reviewer subagent (fresh context, checks the spec)
.claude/skills/verify, review-spec    /verify and /review-spec in Claude Code
.cursor/commands/verify.md, review-spec.md   /verify and /review-spec in Cursor
.cursor/mcp.json, .mcp.json        Expo MCP + Supabase MCP (read-only) configs
docs/product-spec.md      Rules R1–R41 from your roadmap + v1 non-goals
docs/decisions.md         D1–D26: how ambiguous rules are read (confirm before Phase 5)
docs/architecture.md      Stack, folders, data model, sync protocol, testing
docs/quality-bar.md       Definition of Done + device checklist
docs/lesson-format.md     Lesson JSON contract + validator rules
docs/business-logic.mmd   Your flowchart (mermaid.live)
prompts/00 … 10           How to use, then Phases 1–9, then reusable prompts U1–U14
```

## Start

1. Read `prompts/00-how-to-use.md` (5 minutes). It explains the loop: branch → fresh chat → prompt →
   plan → implement → /verify → /review-spec → phone → commit.
2. Follow "Before the prompts" in `prompts/01-setup.md`: create the Expo app, then copy this kit's
   files into it.
3. Replace placeholders as you reach them: `<APP_NAME>`, `<scheme>`, `<bundle.id>`, `<domain>`,
   `YOUR_DEV_PROJECT_REF` in the two MCP files.
4. Before Phase 5, go through `docs/decisions.md` and mark each entry CONFIRMED or change it.

## Gaps in the roadmap this kit fills (worth knowing)

- **The server has no daily goal** in the roadmap's data model, but R10 needs it there (D1).
- **Lesson minutes must come from the server's own catalog**, or anyone can send "999 minutes" (D7).
  Hence `lessons_catalog` and `publish-catalog`.
- **R30 vs R33 conflict** ("accept only if" vs "flag, don't block"): resolved as accepted /
  progress-only / rejected (D11).
- **Streak as a replay** of daily history instead of a counter, so late offline results (R31) and
  time-zone changes can't corrupt it (D4).
- **Idempotent results** (`client_result_id`) so retries never double-count (D13).
- **Push tokens table** is needed for R40 but missing from the roadmap.
- **Sign-in and push need development builds**, not Expo Go. Phases 1–4 run in Expo Go; Phase 5
  switches to dev builds (Android is free; iOS needs the Apple account).
- **Invite links need a domain** (or a GitHub Pages address) for universal/app links.

Each of these is in `docs/decisions.md` or `docs/architecture.md` with a default you can change.
