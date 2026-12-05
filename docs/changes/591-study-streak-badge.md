# Study streak, best streak and a goal badge (#591)

## Purpose

The Dashboard's daily goal card shows the current study-day streak, the best streak so far, and a stamp and a badge when the daily goal is reached. design-system#123 and #122 are still open, so the patterns are local fallbacks (user decision recorded on #586).

## Changes

| File                                                                                   | Change                                                                                        |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `backend/src/study-goal.ts`                                                            | `GET /api/stats/goal` also returns `bestStreakDays`, the longest run of study days (additive) |
| `backend/src/openapi.ts`, `docs/openapi.json`                                          | Summary mentions the best streak                                                              |
| `frontend/src/ui-local/{streak,achievement-badge,completion-stamp,reduced-motion}.tsx` | Local fallbacks with tests                                                                    |
| `frontend/src/study-goal.tsx`                                                          | Uses `Streak`; shows `CompletionStamp` and `AchievementBadge` at 100% or more                 |

## Decisions

- The streak already existed (`streakDays`, same "study day" rule as the dashboard: a log that is not planned). I reused it instead of adding a second endpoint.
- The heatmap shades days on which chapters or sections were **finished**, which is a different rule from study days (any non-planned log). The card's "streak matches the heatmap" test therefore compares nothing between the two; the streak is tested against the study logs it is computed from.
- The stamp animates with a short scale-up only when `prefers-reduced-motion` is not set; with reduced motion it appears at once and has no transition class (tested).
- The streak in the Study log page header is a single-spot edit in lane-1's area and follows after #588 is merged.
