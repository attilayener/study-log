# Keep focus on the next row after recording an exercise attempt (#657)

## Purpose

Recording an attempt in "Problems to practise again" removed the pressed row and dropped keyboard focus to the page. All rows' buttons were disabled while one row saved.

## Changes

| File                                         | Change                                                                                                                                                                    |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/exercise-review-list.tsx`      | After a recorded attempt focus goes to the next row's Solved button, or to the Reviews page heading (`reviews-today`) after the last row; only the saving row is disabled |
| `frontend/src/exercise-review-list.test.tsx` | Tests for the focus and the per-row disabling                                                                                                                             |

## Verification

- `npm test -w frontend -- src/exercise-review-list.test.tsx src/reviews.test.tsx`.
