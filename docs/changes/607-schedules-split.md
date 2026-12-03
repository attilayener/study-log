# Split the 570-line schedules.ts into route, service and data-access files (#607)

## Purpose

`backend/src/schedules.ts` held the routes with their SQL and rules in the handlers. The API paths and answers are unchanged; only where the code lives moved, as in #583 for exercises.

## Changes

| File                                    | Holds                                                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `backend/src/schedules/plan.ts`         | The plan of the days from dates and amounts: `daysInPeriod`, `plannedItems`, `chapterDays`                     |
| `backend/src/schedules/schemas.ts`      | Zod input schemas                                                                                              |
| `backend/src/schedules/queries.ts`      | SQL of the schedule itself: read, list, insert, rename, delete, chapter lookups                                |
| `backend/src/schedules/item-queries.ts` | SQL of one day (complete, reopen, move) and of the catch-up                                                    |
| `backend/src/schedules/service.ts`      | The rules: start and end date limits, chapter range, create, complete, reopen, move, `catchUp`, `dailyCatchUp` |
| `backend/src/schedules/routes.ts`       | The router; keeps the Idempotency-Key handling of `POST /api/schedules` (#582)                                 |
| `backend/src/schedules/index.ts`        | The one import point for `app.ts`, `openapi.ts` and tests                                                      |
| `backend/test/schedule-service.test.ts` | Unit tests of the rules with a recording client                                                                |

No file under `backend/src/schedules/` is longer than 250 lines. `coding-goals.ts` is left as it is. The `addDays` importers are not touched.

## Verification

- `docs/openapi.json` unchanged.
- `npm run check`, `node .standards/check.mjs`. Existing schedule DB integration tests ran in CI only.
