# Reusable prompts (any phase)

Referenced from the phase files as U1, U2, …

---

## U1 Plan only
```text
Plan only. Don't edit files. Task: <task>.
Read @AGENTS.md and the relevant docs. Give me: the rules (R…) and decisions (D…) involved; files to
create/change with one line each; the tests you'll write (named); risks; open questions with your
proposed default. Keep it under 40 lines. Wait for "approved".
```

## U2 Fix a bug (test first)
```text
Bug: <what happens> | Expected: <what should happen> | Steps: <steps> | Device/OS: <…>
Logs / error / screenshot: <paste>

1. Find the root cause. Show me the evidence (file:line) before changing anything.
2. Write a failing test that reproduces it (domain, component or function test as appropriate).
3. Make the smallest fix that turns it green. No unrelated changes.
4. Check whether the same mistake exists elsewhere (grep) and list those places.
5. /verify, then report with "What to know".
```

## U3 Reset when the agent is going in circles
```text
Stop. We've tried this twice and it isn't working. Don't write code in this reply.
1. Summarise what we're trying to achieve in two lines.
2. List what has been tried and exactly why each attempt failed (evidence, not guesses).
3. List what you still don't know, and how we can find out cheaply (a log, a tiny test, the docs for
   our installed SDK version via the Expo MCP server).
4. Propose a different, smaller next step.
```
(If that doesn't help: `git restore .`, start a fresh chat, paste only the summary from step 1–2 and run a smaller prompt.)

## U4 Explain for someone new to mobile
```text
Explain <this diff | @file | this concept> to me: an experienced developer who is new to React Native,
Expo and Supabase. Cover: what it does, why it's built this way here (link to our docs/decisions),
what would break if it were done the "obvious" way, and one thing I should be able to change myself
after reading. Use short sections and a small diagram if a flow is involved. No code changes.
```

## U5 Refactor safely
```text
Refactor <target> to <goal>. Behaviour must not change.
1. First make sure tests cover the current behaviour; add characterisation tests where missing and
   show them to me before refactoring.
2. Refactor in small commits, running tests after each.
3. No public API, schema or user-visible change. If one becomes necessary, stop and ask.
```

## U6 Accessibility audit of a screen
```text
Audit @<screen file> and its components for accessibility. Report by severity with file:line and a fix:
roles, labels (translated), states, focus order, announcements of changes (feedback, errors),
touch targets ≥ 48 dp, contrast with our tokens in light and dark, colour-only meaning, layout at the
largest font size and with long Armenian strings, reduced motion. Then give me a 2-minute TalkBack and
VoiceOver script to verify by hand. Fix only after I approve.
```

## U7 Translation audit
```text
Audit translations: keys missing in hy or en, unused keys, TODO-HY values, hard-coded strings that
slipped past lint, strings built by concatenation (must use interpolation), plurals done by hand,
dates/numbers not formatted with Intl, and text likely to overflow in Armenian (fixed widths, single
lines). Report, then fix the mechanical ones; list the ones that need my editor.
```

## U8 Performance check
```text
The <screen/flow> feels slow on my cheap Android phone (<model>, release build). Don't guess.
1. Tell me how to measure it (React DevTools profiler / performance monitor / Hermes profile) and
   what numbers to send you.
2. With my numbers: identify the top causes (re-renders, heavy work in render, JS thread blocked,
   list virtualisation, image sizes, SQLite on the UI path).
3. Propose fixes ranked by impact/effort; implement the top one; re-measure.
```

## U9 Security and RLS review
```text
Review security for <area | whole repo>. Check: RLS enabled and correct on every table (list
policies), no client write policies (D24), SECURITY DEFINER functions have fixed search_path and
minimal output, Edge Functions take identity only from the JWT and validate input strictly, rate limits,
secrets never in app code/EXPO_PUBLIC_/git/logs, no PII or faith data in logs/analytics/Sentry, deep
links can't trigger actions without confirmation. Prioritised findings with fixes. Don't edit yet.
```

## U10 Upgrade the Expo SDK
```text
Upgrade to Expo SDK <N>. Use the Expo upgrade skill / docs for that version. First: read the
changelog and list breaking changes that affect our dependencies and code, plus anything Expo Go or
EAS Build changes for us. Plan the upgrade on a branch; then run `npx expo install expo@<N> --fix`
(or what the docs say), fix the breaks, run /verify, and give me a device test checklist.
```

## U11 Add tests to existing code
```text
@<file> has weak test coverage. List the behaviours it implements (with rule IDs), then write tests
for each: happy path, edge cases, failure cases. Don't change the implementation; if a test reveals a
bug, stop and report it (we'll fix it with U2).
```

## U12 Keep the docs true
```text
Compare @docs/architecture.md, @docs/decisions.md and @AGENTS.md with the current code. List every
place where the docs and code disagree (file:line vs doc section). For each, tell me which is right
in your view. Update the docs only for the ones I confirm.
```

## U13 Design critique from a screenshot (Cursor: attach the image)
```text
Here's a screenshot of <screen> on <device> in <language>. Critique it as a senior mobile designer
for an app used by all ages: hierarchy, spacing rhythm, typography, alignment, touch targets,
contrast, what draws the eye first vs what should, Armenian text fit, and whether it feels calm and
respectful. Give the 5 highest-impact changes, using our tokens and components only. Then implement
the ones I pick.
```

## U14 Draft lessons (use in Claude chat, not in Cursor)

Use a Claude Project holding your style guide, glossary, `docs/lesson-format.md` and one approved
example lesson. Then:

```text
Draft 5 lessons for course "<course>", level <n>, positions <a>–<b>, in English, as JSON that matches
lesson-format.md exactly, one code block per lesson, status "draft".
Passages (I chose them): <list each passage by description and reference>.

Rules:
- Do NOT quote Scripture. Summaries and questions are in your own words. No quotation marks around
  anything that could be a Bible phrase.
- No chapter or verse numbers in any visible text; the reference goes only in passageRef.
- 5–8 exercises per lesson, mixing types; one idea per exercise; wrong options tempting but clearly
  wrong after reading the passage; explanations say why in 1–2 sentences.
- Teach what most Christian traditions share; no criticism of any church; mark anything that
  traditions read differently with "REVIEWER CHECK:" inside meta.notes instead of deciding it.
- After the JSON, list every factual claim (names, places, numbers, events) per lesson so I can check
  each against the passage.
```
Then check every claim against a real Bible, run `npm run validate:content`, and send the lessons to
your Armenian editor and reviewers (P4.4 export).
