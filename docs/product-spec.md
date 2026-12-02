# Product spec v1 (source of truth)

Every rule has an ID (R1–R41). Code, tests and commit messages reference these IDs.
Each rule becomes at least one automated test or one manual check before launch.
Where a rule leaves room for interpretation, `docs/decisions.md` holds the chosen reading.
If neither file answers a question, **stop and ask the developer. Do not guess.**

## The product in one paragraph

Short daily lessons that teach the Bible, grouped into courses people pick like languages in
Duolingo (Simple Bible, Deeper Bible, Apologetics…). A shared daily goal, streaks, a review queue
(Practice), friends and weekly group challenges. Passages are named by description, never by
chapter and verse numbers. First market: Armenia (Eastern Armenian + English UI). Later: Russian,
Western Armenian and the diaspora.

## v1 non-goals (do not build, do not "helpfully" add)

- No feed, posts, comments, chat or direct messages.
- No public leaderboards or global rankings. Challenges are cooperative (shared group target).
- No Bible text stored or rendered in the app. A "Read the passage" button opens a licensed reader.
- No chapter/verse numbers anywhere on screen.
- No photos or free-form avatars (preset avatars only).
- No AI-generated images of Christ, saints or sacred scenes.
- No payments, ads, subscriptions or donations.
- No custom backend or admin panel (Supabase + its dashboard cover v1).

## Rules

### Onboarding
- **R1** The user picks the app language (Armenian or English), one first course, and a daily goal of 5, 10, 15 or 20 minutes (default 10).
- **R2** All other courses stay visible in the catalog and can be added at any time.

### Courses
- **R3** Every course is open; none requires finishing another.
- **R4** A course has levels and a level has lessons; lessons unlock in order within a course.
- **R5** Progress is saved per course. Adding or removing a course never resets another, and a removed course keeps its progress.
- **R6** There is no limit on active courses in v1.

### Daily goal
- **R7** The goal is shared by all active courses. Minutes split evenly, and any remainder goes to the most recently started course.
- **R8** A finished lesson adds its estimated minutes to today's total; the app never times the screen.
- **R9** The user chooses which course to study next; the app suggests the one with the least progress today.

### Streak
- **R10** A streak day counts when today's total meets the goal, using the time zone saved on the server.
- **R11** A missed day uses a grace day automatically if one is left; otherwise the streak goes back to zero.
- **R12** The user earns one grace day for every 7 streak days and can hold at most 2.
- **R13** Travelling to another time zone never breaks a streak by itself.

### Lessons
- **R14** A lesson names its passage in words, with a "Read the passage" button; verse numbers never appear.
- **R15** Exercise types: multiple choice, true or false, match pairs, put events in order, fill the gap.
- **R16** A wrong answer shows the explanation, comes back at the end of the same lesson, and joins that course's review queue.

### Practice
- **R17** Each review item has a strength level from 1 to 5. A correct answer moves it up one level; a wrong one sends it back to level 1.
- **R18** Items at levels 1 to 5 come due after 1, 3, 7, 14 and 30 days.
- **R19** Practice shows only items due today, weakest first, sized to the time left in today's goal, and its minutes count toward the goal and the streak.
- **R20** The queue has no size limit; the app shows how many items are due today, not the total.

### Reminders
- **R21** If the goal isn't met by 19:00 local time, one local reminder is sent, never more than one a day. The time can be changed or reminders turned off.
  - Implementation: schedule one-off reminders for the next seven days, cancel today's when the goal is met, and reschedule every time the app opens.

### Content
- **R22** The first level of each course ships inside the app; other levels download as packs and then work offline.
- **R23** Store builds show only lessons with status `approved`; test builds label drafts clearly.
- **R24** When online, the app checks for newer packs and keeps the old pack if a download fails.

### Accounts
- **R25** People can try the first lesson without an account; sign-up with Apple or Google comes right after it, and that lesson's progress carries over.
- **R26** An account stores only a username, a preset avatar, the sign-in ID and email from Apple or Google, the time zone and learning progress. (See D1: the daily goal is part of learning progress.)
- **R27** Sign-up asks for explicit consent to store learning data and acceptance of the terms, with links to both documents.
- **R28** Users can delete their account in the app and on a web page; deletion removes the profile, progress, friends and challenges.

### Server checks
- **R29** Only the server writes the official daily totals, streaks and challenge points; the phone shows a preview and corrects itself from the server.
- **R30** The server accepts a finished lesson only if it is unlocked for that user, took at least 15 seconds per exercise, and the user finished no more than 10 lessons in the past hour.
- **R31** Results recorded offline are accepted up to 48 hours later; older ones add progress but not streak days or challenge points.
- **R32** The saved time zone can change at most once a day.
- **R33** Unusual patterns are flagged for the developer to review, not blocked automatically.
  - The numbers in R30 and R31 are starting values; keep them in one config module so beta data can tune them.

### Friends
- **R34** Friends are added through an invite link or an exact username search, and both people must accept.
- **R35** Friends see each other's username, avatar, streak and active courses; there are no photos, posts or messages in v1.
- **R36** Users can remove, block and report a friend; a blocked user can't find or invite them again.
- **R37** Usernames pass a filter of offensive words, and the developer can rename a reported username.

### Challenges
- **R38** A challenge is a 7-day shared goal for 2–5 friends, such as finishing 30 lessons together.
- **R39** Only lessons and Practice the server accepted count toward a challenge; repeating a lesson already finished adds no challenge points.
- **R40** One push notification goes out when a friend joins or the group reaches its goal; users can mute challenge notifications.

### Analytics
- **R41** Usage analytics use a random ID never linked to the account, and are sent only after consent.

## Core loop

Open app → (first time: language → course → daily goal → first lesson → sign up + consent → upload
first lesson) → Home → pick a course (app suggests least progress today) → Lesson or Practice →
exercises (wrong answers explained, repeated at the end, added to review) → session complete
(preview minutes + streak) → result saved to outbox → synced → server checks → official totals,
streak and challenge points → phone corrects itself.

Full flow: `docs/business-logic.mmd` (paste into mermaid.live to view).

## Store and legal constraints that shape the code

- Apple: if Google sign-in is offered, Sign in with Apple must be offered too.
- Apple and Google: in-app account deletion; Google also needs a web page to request deletion.
- Apple 1.2 / Google UGC policy: username filter, report, block, published contact email.
- Google Play (new personal accounts): closed test with ≥12 testers opted in for 14 consecutive days before production.
- Privacy policy link in the store listing **and** inside the app.
- Armenian law treats religious beliefs as special-category data: explicit consent at sign-up, data minimisation, analytics on a random ID.
- No "Duolingo" or other trademarks in the app name, subtitle, keywords or UI copy.
