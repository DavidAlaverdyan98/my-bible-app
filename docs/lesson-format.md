# Lesson format

One JSON file per lesson per language:
`content/courses/<courseId>/<lang>/level-<n>/<lessonId>.json`

The Zod schema in `src/content/schema.ts` is the executable version of this document.
`scripts/validate-content.ts` enforces everything marked **(rule)**.

## Lesson

```json
{
  "id": "sb-1-01",
  "course": "simple-bible",
  "lang": "en",
  "level": 1,
  "position": 1,
  "version": 3,
  "status": "approved",
  "title": "The Word who was with God",
  "passageLabel": "The opening of the Gospel of John",
  "passageRef": { "book": "JHN", "chapter": 1, "verses": "1-5" },
  "estMinutes": 4,
  "summary": "John begins before creation …",
  "exercises": [ … ],
  "reflection": "Optional open question, never graded.",
  "meta": { "author": "David", "reviewedBy": ["…"], "approvedAt": "2027-03-01", "notes": "optional, never shown in the app" }
}
```

| Field | Rule |
|---|---|
| `id` | `<courseCode>-<level>-<nn>`, unique across all courses; same ID in every language **(rule)** |
| `course` | must match the folder and an existing `course.json` **(rule)** |
| `lang` | `hy` or `en` (later `ru`, `hyw` for Western Armenian) **(rule)** |
| `level`, `position` | match the folder; positions contiguous from 1 within a level **(rule)** |
| `version` | integer, increases on every content change **(rule: CI compares with the last published manifest; not enforced yet: needs build-packs, P4/P5)** |
| `status` | `draft` → `in_review` → `approved` **(rule: `approved` requires `meta.reviewedBy` non-empty and `meta.approvedAt`)** |
| `passageLabel` | words only; no digits **(rule)** |
| `passageRef.book` | USFM book code (GEN, EXO, … JHN, … REV, plus the deuterocanonical books such as TOB, SIR, 1MA) **(rule)**. Never rendered as text (R14). |
| `passageRef.chapter`, `verses` | chapter: positive integer; verses: `5`, `1-5` or `1-5,7` within that chapter **(rule)**. Never rendered as text (R14). |
| `estMinutes` | integer 3–5 **(rule)** |
| `summary` | 2–3 sentences, in the author's own words **(rule: sentence count)** |
| `exercises` | 5–8 items **(rule)** |

## Course

`content/courses/<courseId>/course.json`: `id` (= folder), `code` (lesson ID prefix, e.g. `sb`),
`title` and `description` (`{ "hy", "en" }`), `order` (catalog position), `levels`
(`[{ "level": 1, "title": { "hy", "en" } }]`, numbered 1, 2, 3 … **(rule)**). A lesson's level must
exist in its course **(rule)**. After adding or moving files run `npm run bundle:content`.

## Exercises

Every exercise has `id` (`<lessonId>-e<n>`, permanent, see D17), `type`, `explain`.

| `type` | Fields | Rules |
|---|---|---|
| `multiple_choice` | `prompt`, `options` (2–4 strings), `answer` (index) | options unique; answer in range |
| `true_false` | `statement`, `answer` (boolean) | — |
| `match_pairs` | `prompt`, `pairs` [{ `left`, `right` }] (3–5) | lefts unique, rights unique |
| `order_events` | `prompt`, `items` (3–6, in correct order) | items unique; app shuffles, never shows them in order first |
| `fill_gap` | `text` with exactly one `___`, `options` (2–4), `answer` (index) | word bank only (no free typing in v1) |

## Content rules the validator enforces

1. **No verse numbers on screen (R14).** Any user-visible string matching `\d+\s*[:։.]\s*\d+`
   (chapter:verse in Latin or Armenian punctuation) is an error.
2. **No Scripture quoted from memory.** Any quoted span (`"…"`, `«…»`, `“…”`) longer than 12 words is an
   error. Short quoted phrases print a warning for the reviewer.
3. **No other app's name** ("Duolingo") in any string.
4. Every user-visible string is non-empty, trimmed, and has no double spaces.
5. `hy` and `en` versions of a lesson have the same exercise IDs and types in the same order.
6. Store builds include only `approved` lessons (R23).
7. **No `TODO-HY` placeholder on the production channel (D30).** With `EXPO_PUBLIC_CONTENT_CHANNEL`
   unset or `production`, any `TODO-HY` string in `content/` or `src/i18n/locales/` is an error.
   `npm run verify` runs the validator as `development`.

## Writing quality (for humans and AI drafts)

- One idea per exercise. Wrong options are tempting but clearly wrong once you read the passage.
- Teach what most traditions share first. Never criticise another church.
- `explain` says *why*, in one or two sentences, pointing back to the passage in words.
- Use the terms in `content/glossary-hy.md` for Armenian church vocabulary.
- AI drafts are `draft` until a person approves them. Disputed questions go to reviewers.
