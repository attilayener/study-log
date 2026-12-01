# AI assistant can append to a study log memo and an exercise attempt note (#551)

## Purpose

The user decided (issue #551 comment, 2026-12-01) that the AI assistant may append an answer to a study log memo, an algorithm problem memo (needs #556) and a textbook exercise attempt note. This change adds the first two tools that need nothing else. The algorithm problem tool follows in a second PR after #556.

## Changes

| File                                               | Change                                                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `backend/src/ai-tools.ts`                          | `append_study_log_memo` (memo limit 50,000) and `append_exercise_attempt_note` (note limit 2,000) |
| `backend/test/ai-tools-append.integration.test.ts` | Append, separator, validation, scope, 404, over-limit refusal, exact-limit success, audit rows    |
| `backend/test/ai-tools.integration.test.ts`        | The tool list now has three tools                                                                 |

## Behavior

- The text is trimmed and appended after a blank line (no blank lines when the memo is empty). Nothing is overwritten.
- One `UPDATE` checks the limit and writes, so two parallel appends cannot both pass the limit. Over the limit: 400 "nothing was saved". Unknown id: 404.
- Both tools need the `study-log:write` scope. The audit row (`update`) keeps only the added and total lengths, never the text.
- The tool descriptions tell the assistant to ask the user before saving.

## Verification

- `npm run check` with `TEST_DATABASE_URL` set to the lane-3 test DB: passes (format, lint, contract, typecheck, tests, skills tests, build).
- Not done yet: "one real save through the AI assistant panel". Merging to `main` does not deploy, so this stays open on #551 (the PR says `Part of #551`).
