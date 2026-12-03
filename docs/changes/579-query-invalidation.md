# Replace reload counters and version props with query invalidation (#579)

## Purpose

Screens refreshed each other with `useState` counters passed down as `reloadKey` or `onChange` props. They now invalidate the query key the data really lives under, as TanStack Query intends.

## Counters and the key each one stood for

| Counter (before)                                       | Key it stood for (after)                                                                                                      |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `reviewVersion` in `app.tsx` and every `onChange` prop | `dueReviewsKey` (`/api/reviews/today/count`), invalidated by `useRefreshDueReviews()` in `review-keys.ts`                     |
| `reload` in `study-history.tsx` (calendar and search)  | `studyLogKeys` (`/api/study-logs`, `/api/study-logs/calendar`), invalidated by `useRefreshStudyLogs()` in `study-log-keys.ts` |
| `reload` in `retrospectives.tsx` (study pattern)       | `/api/stats/patterns`, invalidated after a save or delete                                                                     |
| `exerciseChanges` in `textbooks.tsx`                   | `/api/textbooks/<id>/exercises` (chapter lists and the important list now share this prefix)                                  |
| `contentsReload` in `textbooks.tsx`                    | `/api/textbooks/<id>/contents`, invalidated by `useExerciseData` when the chapter is gone                                     |
| `reloads` in `schedules.tsx`                           | `listKey` (`/api/schedules`), invalidated directly by `reload()`                                                              |

## Behavior notes

- `ReviewBadge` no longer takes `version`; it reads the due-count query and still counts again on page change, focus and date change. The refresh cancels a count already on its way first, so an older answer never replaces a newer one.
- The important-exercises query key is now `[/api/textbooks/<id>/exercises, 'important', scope]` and the chapter list key `[..., 'chapter', contentId]`. Request paths are unchanged.
- `Calendar`, `StudyLogSearch`, `StudyPattern`, `TextbookContents`, `Exercises`, `ImportantExercises`, `StudyLogs`, `StudyHistory`, `Reviews`, `CodingProblems` and `CodingGoals` lost their `reloadKey` / `onChange(d)` props.

## Verification

- `npm run typecheck -w frontend`, `eslint`, and `npm test -w frontend` pass.
- Tests that counted `onChange` calls now count due-review invalidations (`test/due-reviews.ts`).
- Real browser check at 390x844 and 1440x900: not run in this lane session; behavior is covered by the screen tests.
