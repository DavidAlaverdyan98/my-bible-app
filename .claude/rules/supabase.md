---
paths:
  - "supabase/**"
---

# Supabase rules (supabase/)

- Schema changes = new migration files (`npx supabase migration new <name>`). Never edit an applied
  migration. After a change: `npx supabase db reset`, `npx supabase test db`, `npm run gen:types`.
- RLS enabled on every table, default deny. Clients get SELECT on their own rows only. No client
  INSERT/UPDATE/DELETE policies (D24). Friend data only through `get_friends()` exposing R35 fields.
- Every new table or policy gets a pgTAP test in `supabase/tests/`: owner can read, other user can't,
  anon can't, client writes fail.
- Edge Functions: take `user_id` only from the verified JWT; validate the body with Zod (strict);
  service-role client only inside functions; return `{ error: { code, message } }` with a correct
  status; never leak SQL or stack traces; inject `now()` and db for tests.
- Business rules come from `_shared/domain` (generated). Don't re-implement rules in SQL or in handlers.
- Writes that belong together run in one transaction (use a Postgres function called via RPC
  from the Edge Function when several tables change at once).
- Idempotency on `(user_id, client_result_id)` (D13). Abuse is flagged, not blocked (R33, D11).
- Never run commands against a non-local project unless the prompt explicitly says so.
