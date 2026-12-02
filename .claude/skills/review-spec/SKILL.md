---
name: review-spec
description: Review the current diff against the product spec, decisions and quality bar using the spec-reviewer subagent, then fix the blockers.
disable-model-invocation: true
---

1. Delegate to the `spec-reviewer` subagent: "Review the current uncommitted changes and the
   commits on this branch that are not on main." Wait for its report.
2. Show the developer the report's VERDICT, BLOCKERS and SHOULD FIX sections.
3. Propose fixes for every blocker. Apply them only after the developer says yes, then run `/verify`.
4. If you disagree with a finding, say so with evidence (file, line, spec rule) instead of silently ignoring it.
