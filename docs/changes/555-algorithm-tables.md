# 555: Show algorithm problems in tables grouped by difficulty

Issue: [#555](https://github.com/sirloinbh/study-log/issues/555), part of #553. The user's decisions are in the issue comment of 2026-12-01.

## What changed

- `GET /api/coding/table` (`backend/src/coding-table.ts`): every goal list item and every recorded problem once each (they share site and key), with tier, curriculum order, stage, topic, the latest attempt as the status, its day, and the link (`https://www.acmicpc.net/problem/<number>` for Baekjoon). A problem in two goal lists keeps the place it has in the list made first; a recorded problem no list names comes last.
- The Problems card is now one table per tier group (Bronze, Silver, Gold, Platinum, Diamond, Ruby, Unrated), in curriculum order, with the columns No., Title, Tier (exact), Status, Solved on, Link, Attempts. The status buttons O, △, X save an attempt dated today (`solved`, `partial`, `failed`); a problem that is not in the log yet is added with that attempt. The status that is already set is not saved again. Stage, topic and status filters and a search by number or title work on the loaded rows. The attempts button opens the existing attempts panel (add, edit, delete attempts) and a Delete problem button under the row.
- Removed: the Log a solve card (the row sets the status) and the per-list "Problems" list under Goal lists (the tables replace it). Goal lists keep the Excel import, the progress bars, the next problems and delete. Add a problem and Import from solved.ac and LeetCode stay.
- Phone layout (at most 640 wide): a row is a card of two lines (number and title; tier, status, link, attempts); a solved date adds a third line, so nothing scrolls sideways.
- `GET /api/coding/problems` and `/api/coding/summary` are no longer used by the page; they stay in the API.

## Validation

- Backend: an integration test seeds two goal lists and recorded problems and checks the order, the once-each rule, the status and the Baekjoon link. Frontend: tests for the tier tables and their order, the link, O/△/X saving (existing and new problem), the filters and search, and a table of 500 rows.
- Screen check (Chrome via Playwright, lane test DB with a 500-problem demo list, removed afterwards) at 390x844 and 1440x900: the page has no sideways overflow at either size, 500 rows in 7 tables render, clicking O saved the attempt and showed the date, and the tier name stays on one line.
- Not done here: nothing sets the language (it stays empty until #557) or reads the memo (#556).
- e2e: `coding-quick-log.spec.ts` became `coding-table.spec.ts` (a status set on a row is saved as an attempt, no sideways overflow at 390 wide), and `coding-goal-progress.spec.ts` now marks a goal problem solved from its row. Both pass locally.
