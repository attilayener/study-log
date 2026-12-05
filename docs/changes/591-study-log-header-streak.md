# Streak on the Study log page (#591)

## Purpose

The last open task of #591: the study streak and the best streak above the entry form on the Study log page. User decision (via the coordinator): the streak stays as built, so it counts days with any log that is not only a plan; its test compares against the days that have a study log, not the heatmap (see `backend/test/study-goal.integration.test.ts`).

## Changes

| File                            | Change                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `frontend/src/study-goal.tsx`   | `StudyStreak`: the streak alone, from the goal card's cached answer; hidden while loading or on error |
| `frontend/src/study-logs.tsx`   | Shows it above the form (single-spot edit, released by lane-1 after #588)                             |
| `frontend/src/test/fake-api.ts` | The background goal answer includes `bestStreakDays` (single-spot edit)                               |
| tests                           | The streak shows; nothing shows on a failure                                                          |
