# AI assistant can append to an algorithm problem memo (#551)

## Purpose

The last of the three places the user chose in the #551 comment (2026-12-01): a study log memo and an exercise attempt note are done in #561; the algorithm problem memo needed #556 (merged as #566).

## Changes

| File                                               | Change                                                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `backend/src/ai-tools.ts`                          | `append_coding_problem_memo` (limit 50,000). The shared append helper can now move `updated_at` too           |
| `backend/test/ai-tools-append.integration.test.ts` | Append after a blank line, `updated_at` moves, validation, 404, over-limit refusal, exact limit, scope, audit |
| `backend/test/ai-tools.integration.test.ts`        | The tool list has four tools                                                                                  |

## Behavior

- Same rules as the other two tools: the text is trimmed and added after a blank line (none when the memo is empty), nothing is overwritten, one `UPDATE` checks the limit, over the limit answers 400 "nothing was saved", an unknown problem answers 404, and the audit row (`update`, `coding_problem`) keeps only lengths.
- It does not call the coding API: it writes the same `coding_problems.memo` column that `PUT /api/coding/problems/:id/memo` replaces. No coding file was changed.

## Verification

- `npm run check` with the lane-3 test DB: passes.
- Not done: one real save through the AI assistant panel. It needs the deployed app and a signed-in panel; the user (or the coordinator) has to run it. #551 is closed by this PR because every tool the user asked for exists and is tested; that last check is left to the user and is named in the PR.
