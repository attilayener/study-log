# Send a held review completion when the Reviews page is hidden or closed (#655)

## Purpose

The Undo window of #589 holds a completion in page memory. Leaving through the router sent it, but closing the tab or sending the app to the background did not, so the review came back as not done.

## Changes

| File                            | Change                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `frontend/src/reviews.tsx`      | The held completion is also sent on `visibilitychange` to hidden and on `pagehide` |
| `frontend/src/reviews.test.tsx` | A hidden page sends it once and removes Undo; a visible page keeps it              |

## Verification

- `npm test -w frontend -- src/reviews.test.tsx`.
