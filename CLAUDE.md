@AGENTS.md

## Claude Code specifics
- For any task touching more than one file, start in plan mode and wait for approval before editing.
- After finishing a task, delegate a review to the `spec-reviewer` subagent and fix what it finds
  (or explain why a finding is wrong) before reporting done.
- `/verify` runs the full check suite; `/review-spec` reviews the current diff against the spec.
- Prefer the Expo MCP server and the Supabase MCP server (read-only, dev project) over memory for
  API details and schema questions.
- One task per session. If the developer starts a new task, suggest `/clear` first.
