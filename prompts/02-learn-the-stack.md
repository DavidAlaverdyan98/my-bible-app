# Phase 2 — Learn the stack (throwaway spike)

Goal: you understand Expo Router, state, SQLite, local notifications and Supabase well enough to
review what the agents write later. You build a tiny version of the app on a **throwaway branch**
and keep it only as a reference. Meanwhile your friends test draft lessons in Telegram (Gate 1).

Do the official Expo tutorial and the Supabase quickstart alongside these prompts.

**Branch for this whole phase:** `spike/learn-stack` (never merged into main).

## Tutor preamble: put this before every Phase 2 prompt

```text
TUTOR MODE. I'm an experienced developer but new to React Native, Expo and Supabase. For this task:
- Before writing code, explain the 2–4 concepts it needs in plain language (max 12 lines total),
  each with a link to the official docs page for our installed SDK version.
- Write the smallest code that works. No abstractions "for later". Comment the non-obvious lines.
- Leave one small, clearly marked TODO for me to implement myself, with a hint.
- End with 3 short questions that check I understood, and the answers hidden under "Answers:".
This is a throwaway spike branch: quality rules in AGENTS.md still apply, but skip i18n here.
```

---

## P2.1 One hard-coded lesson · CUR
```text
[Tutor preamble]
Build a screen at src/app/spike/lesson.tsx that shows one hard-coded lesson: a title, a passage label in
words (no verse numbers), a two-sentence summary I'll write myself (use "Summary goes here" for now),
and one multiple-choice question with three options. Tapping an option shows right/wrong and a short
explanation. Teach me: Expo Router file-based routes, components and props, useState, Pressable.
```

## P2.2 A streak saved on the phone · CC
```text
[Tutor preamble]
Add a simple daily streak to the spike: finishing the lesson marks today as done; the home screen
shows the current streak. Store it with expo-sqlite (one table). Put the streak calculation in a
pure function in src/domain/spike-streak.ts with Jest tests (today, yesterday, a gap of two days).
Teach me: expo-sqlite basics, why business logic stays out of components, how Jest runs in Expo,
and why "today" must be passed in instead of calling Date.now() inside the function.
```

## P2.3 A 19:00 reminder · CUR
```text
[Tutor preamble]
Schedule a local notification at 19:00 today (or tomorrow if it's later) with expo-notifications,
but cancel it when the lesson is finished today. Ask for permission at a sensible moment, not on
launch. Teach me: local vs push notifications, permissions on iOS and Android, what works in Expo Go.
```

## P2.4 Save the streak on a server · CC
```text
[Tutor preamble]
Connect the spike to Supabase. Use anonymous sign-in so we don't need Apple/Google setup yet.
1. Walk me through creating a free Supabase project (or the local CLI, which needs Docker: tell me
   the trade-offs) and where to find the URL and anon key. Put them in .env.local (gitignored).
2. A table spike_streaks (user_id, current, updated_at) with RLS: users can read and write only
   their own row. Write the SQL as a migration and explain each policy line.
3. After finishing the lesson, save the streak to the table and show "saved on server ✓".
Teach me: what the anon key is and why it's safe in the app, what RLS does, why the service-role key
must never be in the app, and why in the real app the server (not the phone) will compute the streak.
```

## P2.5 Explain the whole spike back to me · CC
```text
Read the spike code end to end. Draw (in Markdown/ASCII) how a tap on the last answer flows through
components → state → SQLite → Supabase → back to the screen. Then list the 5 things in this spike
that would be wrong in a production app, and where @docs/architecture.md handles each one properly.
```

**Gate 1 (from the roadmap):** at least 1 in 3 friends who start the Telegram lessons are still doing
them a week later. If not, change the lesson format before writing more. Don't start Phase 3 until then.
