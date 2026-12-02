---
paths:
  - "src/data/**"
  - "src/api/**"
  - "src/content/**"
---

# Phone data and sync rules (src/data, src/api, src/content)

- SQLite is the phone's source of truth; Zustand only mirrors it for the UI.
- Finishing a session writes `local_progress` and the `outbox` row in ONE transaction.
- Every result has a `client_result_id` (UUID v4) created once; retries resend the same ID (D13).
- Sync: one at a time (mutex), batches ≤ 50, oldest first, exponential backoff with jitter on
  network/5xx. Remove an outbox item only when the server returns a final verdict.
  Never drop "old" results on the phone; the server applies the 48 h rule (D12).
- After a sync, replace `server_state` with the snapshot and reconcile previews: server wins (R29).
- Validate every server response and every content pack with Zod before using it.
- SQLite schema changes: a new numbered migration + `user_version` bump; never edit old migrations.
- Content packs: verify sha256 from the manifest, write to a temp path, swap atomically, keep the old
  pack if anything fails (R24).
- Only the anon key is used on the phone. The user's identity comes from the Supabase session.
