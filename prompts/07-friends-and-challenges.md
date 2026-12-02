# Phase 7 — Friends and challenges

Goal: usernames and preset avatars, invite links, friend requests, weekly group challenges, push
notifications, report and block. **Done when three test accounts can befriend each other, finish a
challenge together, and block one another.**

To launch sooner, the roadmap allows shipping v1 without this phase and releasing it as the first update.

---

## P7.1 Social schema, RLS and friend view ★ · CC · PLAN
**Branch:** `feat/db-social` · **Spec:** R34–R40 · **Decisions:** D19–D21, D24

```text
Add the social tables from @docs/architecture.md: friendships, invites, blocks_reports, challenges,
challenge_members, push_tokens; plus profiles.challenge_push_muted if missing. Plan the SQL first.
- Constraints: friendships with user_a < user_b; status enums; challenge members 2–5 (enforced in the
  function, with a CHECK where possible); invite expiry and use counts (D20).
- RLS: users see their own friendships, invites, reports they made, challenges they're a member of,
  and members of those challenges. No client writes (D24).
- get_friends() SECURITY DEFINER with a fixed search_path: returns, for accepted friends only, exactly
  username, avatar_id, current streak, active course IDs (R35). Blocked users never appear.
- find_user_by_username(exact) for friend search: exact, case-insensitive match only (R34), returns
  nothing for users who blocked the caller or whom the caller blocked (R36).
- pgTAP tests: a non-friend can't see a profile; a friend sees only R35 fields; block hides both ways;
  challenge data visible only to members.
```

---

## P7.2 Usernames and preset avatars · CUR + CC
**Branch:** `feat/username-avatar` · **Spec:** R35, R37 · **Decisions:** D19

```text
1. Server (CC): extend update-profile with username and avatar. Validation per D19 in a pure domain
   function (src/domain/username.ts, tested), including an offensive-word list for English, Eastern
   Armenian, Russian and common Latin transliterations, plus reserved names. Return friendly error
   codes (taken, too_short, not_allowed). I'll review the word list; keep it in a separate data file.
2. Avatars (CUR): 16–24 preset avatars made of calm geometric shapes, Armenian ornament motifs and
   symbols (no faces of saints, no Christ, no sacred figures, no AI images). Build them as SVG
   components in our palette, each with an accessibility label. Show me 3 options before making all.
3. Choose-username screen after sign-up (skippable until the user opens Friends), with live
   availability check (debounced), and editing in Settings › Profile.
```

---

## P7.3 Invites, requests, remove, block, report ★ · CC · PLAN
**Branch:** `feat/friends-fn` · **Spec:** R34, R36, R37 · **Decisions:** D20

```text
Implement supabase/functions/friends with actions: create_invite, revoke_invite, accept_invite(code),
request_by_username(username), respond(request_id, accept|decline), remove(friend_id),
block(user_id), unblock(user_id), report(user_id, reason). Plan first.
- Both people must accept (R34): accepting an invite link creates a request the inviter confirms.
- Blocking removes the friendship, cancels pending requests and challenge invitations between them,
  and prevents finding/inviting in either direction (R36).
- Report stores a row for my review (R37) and optionally blocks.
- Rate limits: e.g. max 20 requests and 10 invites per day per user (in config, flagged when hit).
- Deno tests for every action, including abuse paths.

Deep links (D20): route src/app/invite/[code].tsx; configure the <scheme> fallback now, and universal
links (iOS associated domains) + Android app links for https://<domain>/i/<code>. Generate the
apple-app-site-association and assetlinks.json files into website/.well-known/ and explain the
hosting requirements (content type, no redirect) and how to test on a device.
```

---

## P7.4 Friends screens · CUR
**Branch:** `feat/friends-ui` · **Spec:** R34–R36

```text
Add a Friends tab: friend list (avatar, username, streak, active courses: R35 only), pending requests
(accept/decline), "Invite a friend" (share sheet with the link and a short translated message),
"Find by username" (exact match). Friend detail sheet: remove, block, report (each with a clear
confirmation; report asks for a reason from a short list + optional note). Empty state that explains
friends warmly. Offline state. All accessible and translated. RNTL tests for request accept and block.
```

---

## P7.5 Weekly group challenges ★ · CC + CUR · PLAN
**Branch:** `feat/challenges` · **Spec:** R38–R40 · **Decisions:** D21

```text
Implement cooperative challenges. Read R38–R40 and D21. Plan first.
1. Domain: src/domain/challenge.ts: pointsFor(result verdict, challenge, member) and
   challengeStatus(challenge, members, now) (active, reached, ended). Tests first; sync:domain.
2. Server: supabase/functions/challenges with create(target_points, invitees), respond(invite),
   leave. Constraints from D21. The sync function adds points for accepted, non-repeat results in
   the window (R39) in the same transaction, and records when the target is reached.
3. UI (CUR): create flow (pick 1–4 friends, pick a target from 3 suggested sizes based on group size),
   challenge card on Home with a shared progress bar and each member's contribution (no ranking),
   end-of-week result screen celebrating the group, never singling out the lowest.
Tests for points (repeat gives none, practice gives one, outside the window gives none).
```

---

## P7.6 Push notifications ★ · CC · PLAN
**Branch:** `feat/push` · **Spec:** R40

```text
Server-sent push via the Expo push service. Plan first.
- Register: request permission at a meaningful moment (first challenge or friend request), get the
  Expo push token with the EAS projectId, save via update-profile into push_tokens; remove on sign-out.
- Send: supabase/functions/_shared/push.ts sends batched messages to Expo's push API, checks push
  receipts later and deletes invalid tokens. Never put personal data beyond a username in a push.
- Triggers (R40): a friend joins your challenge; the group reaches its goal; a friend request
  (in-app badge + push). One notification per event; respect challenge_push_muted.
- Settings toggle "Challenge notifications". Android channel names translated.
- Explain how to test on a real device with a development build (Expo Go won't do push on Android).
Deno tests with the Expo API mocked.
```

---

## P7.7 Moderation tools for one person · CC
**Branch:** `chore/moderation`

```text
I moderate alone from the Supabase dashboard. Create:
1. SQL views (admin-only, not exposed to clients): open reports with context, flagged results by user
   and flag type over the last 7 days, users with unusual patterns (many too_fast/rate_limited flags).
2. Postgres functions I run from the SQL editor: rename_username(user_id, new_name) for reported
   names (R37), mark_report_handled(report_id).
3. docs/runbooks/moderation.md: a weekly 15-minute routine, how to answer a report within two days,
   and message templates (hy/en) for a renamed username.
```

---

## P7.8 Three-account acceptance test · CC
**Branch:** `test/social`

```text
Prove the Phase 7 criterion: an integration test against local Supabase with three users that
befriend each other (one by invite link, one by username), create a challenge, finish lessons until
the target is reached (points only for accepted non-repeat results), then block one another, and
check that blocked users can't see or invite each other. Plus a manual checklist for three phones
(or two phones + a simulator). Run it and show the result.
```
