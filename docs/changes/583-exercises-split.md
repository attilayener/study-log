# Split the 600-line exercises.ts into route, service and data-access files (#583)

## Purpose

`backend/src/exercises.ts` (600 lines) held four routers with their SQL and rules inside the handlers. The API paths and answers are unchanged; only where the code lives moved.

## Changes

| File                                             | Holds                                                                                                                           |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `backend/src/exercises/schemas.ts`               | Zod input schemas                                                                                                               |
| `backend/src/exercises/queries.ts`               | All SQL for exercises, answers and translations                                                                                 |
| `backend/src/exercises/service.ts`               | The bulk insert (`saveBulk`) and the answer upsert (`saveAnswers`), each answering `{ status, body }`                           |
| `backend/src/exercises/routes.ts`                | Chapter and textbook routers (list, add with Idempotency-Key, extract, bulk, answers)                                           |
| `backend/src/exercises/exercise-routes.ts`       | One exercise: read, edit, important, delete, answer                                                                             |
| `backend/src/exercises/translation-routes.ts`    | The translation routes, added to the exercise router (so the OpenAPI route check still sees them)                               |
| `backend/src/exercises/responses.ts`, `index.ts` | Shared answers; the one import point for `app.ts`, `openapi.ts` and tests                                                       |
| `backend/test/exercise-service.test.ts`          | Unit tests of the bulk insert and answer upsert with a recording client                                                         |
| `backend/src/stats.ts`                           | Uses `datePlusDays` from `dates.ts`; its own `addDays` body is gone (the name stays as a re-export for other modules and tests) |

No file under `backend/src/exercises/` is longer than 250 lines.

## Not done here

`schedules.ts` and `coding-goals.ts` are not split (the card says to do it in a follow-up only if this split is clean). The `addDays` imports in `retrospectives.ts`, `coding-goal-progress.ts`, `study-goal.ts` and `coding-summary.ts` are not renamed because those files are outside this lane's paths.

## Verification

- `docs/openapi.json` unchanged (`npm run openapi` leaves no diff).
- `npm run check`, `node .standards/check.mjs`; DB integration tests (existing exercise tests) ran in CI only.
