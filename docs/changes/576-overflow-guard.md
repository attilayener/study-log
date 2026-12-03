# Check every e2e page for sideways scroll in both projects (#576, part 2)

## Purpose

The central sync (#620) added a `mobile` project (375x812, touch) to `playwright.config.ts`. `e2e/support/overflow.ts` adds a guard that fails a test when its final page is wider than the viewport. The specs now use it, so both projects check every screen the specs end on.

## Changes

| File                               | Change                                                                                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/smoke.spec.ts`                | Imports `test` and `expect` from `./support/overflow`                                                                                                                                                                           |
| `e2e/coding-goals.spec.ts`         | Same                                                                                                                                                                                                                            |
| `e2e/coding-table.spec.ts`         | Same; its hand-written overflow check is now `expectNoHorizontalOverflow(page)`                                                                                                                                                 |
| `e2e/coding-goal-progress.spec.ts` | Same; its local `overflow()` helper is replaced by `expectNoHorizontalOverflow(page)` after each step. Each viewport is its own test, so the automatic guard also checks the last page of the 390 px run and of the 1440 px run |

## Verification

- `playwright test` (desktop and mobile projects, local `study_test` database): 10 passed.
- `npm run check` passes.
- The earlier 375 px sweep of every route (PR #619) found no other overflow.
