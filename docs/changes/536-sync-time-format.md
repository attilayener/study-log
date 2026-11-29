# 536: Calendar last-sync time as YYYY-MM-DD HH:MM in Asia/Seoul

Issue: [#536](https://github.com/sirloinbh/study-log/issues/536). Found in the live-site screen check of 2026-11-29.

## Problem

Settings, Google Calendar card: "Last synced 29/11/2026, 22:31:30." `calendar-sync.tsx` used `toLocaleString('en-GB')`, so the text followed a British date style and the browser's time zone. The app writes dates as `YYYY-MM-DD` and its service time zone is Asia/Seoul.

## Changes

- `frontend/src/date.ts`: `serviceDateTime(iso)` returns "YYYY-MM-DD HH:MM" in Asia/Seoul (fixed +9 hours, as `msUntilMidnight` already does; Korea has no daylight saving time). Text that is not a time is returned unchanged.
- `frontend/src/calendar-sync.tsx`: "Last synced 2026-11-29 22:31." uses it. Seconds are dropped.

## Tests

- `date.test.tsx`: the format, a time that is on the next day in Seoul, an input with its own offset, and text that is not a time.
- `calendar-sync.test.tsx`: the connected card says "Last synced 2026-11-24 10:00." for `2026-11-24T01:00:00Z`. This assertion fails with the old `calendar-sync.tsx`.

## Checks

`npm run check`: passed. Frontend 828 passed, 3 skipped; backend 277 passed, 0 failed, 55 skipped (DB integration tests: no test DB on this Mac); prettier, eslint, typecheck, build and skill tests passed. The live Settings card is checked after the merge deploys; the result goes in the daily note.

## Review

- Round 1: no blocking findings. Confirmed the API sends `lastSyncedAt` as an ISO time ending in `Z` (from Postgres `now()`), which `serviceDateTime` relies on; a time without a zone would be read in the browser's time zone, but the API never sends one. No other screen shows a time with `toLocaleString`; the remaining `toLocaleDateString` and `Intl.DateTimeFormat` calls format date-only labels and are outside #536. Nothing changed.
