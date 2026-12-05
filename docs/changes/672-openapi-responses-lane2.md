# Describe the responses of the schedule, review, study log, retrospective, calendar sync and search routes (#672)

## Purpose

`.claude/rules/backend.md` asks each route to describe what it sends. The routes of these six groups had no `response:` entry in `backend/src/openapi.ts`, so the published OpenAPI document said nothing about their answers and could drift from them.

## Changes

| File                                                                                                                                             | Change                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `backend/src/study-log-responses.ts`, `review-responses.ts`, `retrospective-responses.ts`, `calendar-sync-responses.ts`, `schedule-responses.ts` | Zod schemas of the success bodies, one file per group                                                                                           |
| `backend/src/content-search.ts`                                                                                                                  | `contentSearchResponse`                                                                                                                         |
| `backend/src/openapi.ts`                                                                                                                         | `response:` on the 27 operations that send a JSON body                                                                                          |
| `docs/openapi.json`                                                                                                                              | Regenerated with `npm run openapi -w backend`                                                                                                   |
| `backend/test/route-responses.integration.test.ts`                                                                                               | New: real answers of the study log, review, retrospective, schedule and search routes checked with `expectResponse` (success and error answers) |
| `backend/test/calendar-sync.integration.test.ts`, `retrospective-draft.integration.test.ts`                                                      | `expectResponse` on the calendar sync and draft answers                                                                                         |

The other five operations have no JSON body (four 204 deletes and the 302 sign-in callback), so they have no `response:`; the delete answers are still checked for their status.

## Verification

- The integration tests ran against a throwaway Postgres 17 container with the migrations applied: all three files pass.
