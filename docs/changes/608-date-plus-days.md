# Import datePlusDays directly and drop the addDays re-export (#608)

## Purpose

`stats.ts` re-exported `datePlusDays` from `dates.ts` as `addDays` (left by #598). Two names for one function, imported from the stats module.

## Changes

| File                                                                                             | Change                                         |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `backend/src/retrospectives.ts`, `coding-goal-progress.ts`, `study-goal.ts`, `coding-summary.ts` | Import and call `datePlusDays` from `dates.ts` |
| `backend/src/stats.ts`                                                                           | The `addDays` re-export is deleted             |
| `backend/test/stats.test.ts`, `review-stats.integration.test.ts`                                 | Use `datePlusDays`                             |

No behavior change: it is the same function. `schedules.ts` is not touched.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
