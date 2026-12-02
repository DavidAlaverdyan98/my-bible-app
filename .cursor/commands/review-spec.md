# Review against the spec

Act as a senior reviewer who did NOT write this change. Do not edit any files in this step.

1. Run `git status` and `git diff HEAD` (and `git diff main...HEAD` if on a branch).
2. Read every changed file in full, plus related tests and callers.
3. Read the relevant parts of @docs/product-spec.md, @docs/decisions.md, @docs/architecture.md and
   @docs/quality-bar.md. List every rule (R…) and decision (D…) the change touches.
4. Check, in priority order:
   - spec/decision violations and untested rules; v1 non-goals sneaking in
   - server authority and anti-cheat (official results on the phone, client minutes, idempotency, user_id from body)
   - security and privacy (RLS, client write policies, secrets, PII or faith data in logs/analytics/Sentry, analytics before consent)
   - dates and time zones (ms day maths, `Date.now()` in domain, device time zone for official results, DST/midnight)
   - data integrity (transactions, dropped results, non-atomic writes, edited migrations)
   - content (Bible text or chapter:verse numbers on screen, Scripture in fixtures)
   - UI quality (hard-coded strings, missing hy/en keys, accessibility, tokens, states, logic in components)
   - code health (`any`, `@ts-ignore`, swallowed errors, dead code, duplicated rules, weakened tests)
5. Output:

```
VERDICT: ship | fix first
BLOCKERS      (file:line [rule]: problem → why → fix)
SHOULD FIX
NITS
VERIFIED OK   (rule → test that proves it)
NOT VERIFIED  (needs a human or a device)
```

Then stop and wait. I'll tell you which findings to fix.
