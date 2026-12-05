# Group the Reviews list by due date and complete with a swipe and an undo (#589)

## Purpose

The Reviews list was one flat list. Overdue and due-today reviews looked the same, and a mistaken completion could not be taken back.

## Changes

| File                             | Change                                                                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/review.ts`         | `groupReviews` splits reviews into Overdue, Today and Upcoming by due date                                                                                  |
| `frontend/src/reviews.tsx`       | Grouped list with sticky headers and counts; a finished row is struck through with a check mark; Undo toast; swipe to complete; focus moves to the next row |
| `frontend/src/ui-local/`         | Local fallbacks: `grouped-list`, `completed-strikethrough`, `success-checkmark`, `undo-toast`, `swipe-action`                                               |
| `frontend/src/style.css`         | Styles for the above (reduced motion turns the check animation off)                                                                                         |
| `docs/decisions/review-rules.md` | Notes that the rule "completing is not undone" holds once the completion is sent                                                                            |

## Decision: how Undo works (chosen by the user via the coordinator, 2026-12-05)

Option A. The `POST /api/reviews/:id/complete` request is delayed by 6 seconds (`undoMs`). Undo cancels it, so the due date was never changed and nothing needs to be restored. The request is sent at once when the timer ends, when another review is completed or changed, when the range changes, or when the page is left. No backend or migration change. Closing the browser tab within the 6 seconds loses the completion.

## Verification

- `npm test -w frontend -- src/reviews.test.tsx`: grouping, finished row, Undo, send on next change, send on leaving, swipe.
