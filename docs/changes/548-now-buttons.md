# 548: "Now" buttons for the study log start and end times

Issue: [#548](https://github.com/sirloinbh/study-log/issues/548) (parent #546).

## What changed

- `frontend/src/study-log-form.tsx`: Start and End each have a "Now" button under the field (accessible names "Set start to now" and "Set end to now"). It sets only its own field. Both fields stay editable.
- `frontend/src/study-logs-data.ts`: `serviceClock(now)` returns the current `HH:MM` in Asia/Seoul (fixed +9 hours, no daylight saving time), whatever the browser time zone is.
- `frontend/src/style.css`: `.time-now` stacks the field and its button.

## Validation

- `frontend/src/study-logs-now.test.tsx` (new): `serviceClock` at fixed moments, including one written in a UTC-8 offset; each button fills only its own field from a fixed clock; the fields stay editable. Also run with `TZ=America/Los_Angeles`.
- Screen check in a real browser (Playwright against the dev server and the lane test DB): at 390x844 the buttons sit under Start and End, no sideways overflow, Start showed `19:01` after pressing Now (Seoul time); at 1440x900 the buttons are 216x40 and there is no overflow.
- `npm run check`: see the PR.
