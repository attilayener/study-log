# Phone-width fixes found by a local 375 px sweep (#576, part 1)

## Purpose

#576 asks every screen to pass the phone-width e2e project. That project is not on for study-log yet (`features.mobileE2e` is not set in the central registry, so `playwright.config.ts` lists only the desktop project). This change fixes what a local 375x812 sweep of the screens found, without waiting for it.

## Changes

| File                                    | Change                                                                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/style.css`                | `.contents-head` wraps. With a textbook selected, the exercises header ("Add problem", "Read from file") was 3 px wider than 375 px |
| `frontend/src/schedule-create-form.tsx` | The two hour fields (`type="number"`, step 0.5) get `inputMode="decimal"`                                                           |

## Verification

- Local browser sweep at 375x812 with a mocked API: Study log, History, Schedules, Reviews, Textbooks (with a textbook selected and its forms open), Retrospectives, Dashboard, Level and Settings. Before: Textbooks scrolled sideways (378/375). After: every screen is 375/375.
- Second sweep with the real API and a dedicated local `study_test` database (user approved 2026-12-04): a scratch Playwright project (375x812, touch) visited every route, the Dashboard views and the Textbooks forms with seeded data. No overflow remained. The repo's five e2e specs also pass in that project.
- Not covered: the CI `mobile` project itself (turned on centrally by features.mobileE2e; the spec files do not import `test` from `e2e/support/overflow.ts` yet, which is the follow-up once the sync lands).
- `npm run check` passes.
