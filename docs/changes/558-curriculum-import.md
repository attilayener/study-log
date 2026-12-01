# 558: Load the Baekjoon 500-problem curriculum into the tables

Issue: [#558](https://github.com/sirloinbh/study-log/issues/558), part of #553. The user decided (issue comment, 2026-12-01): show both the per-stage progress (done, solve again, total) and the "learn first" notes of each topic from the `단계별요약` sheet.

## Result with the user's file

Checked with the real file `백준_500문제_커리큘럼_v2.xlsx` (read from the user's Downloads folder, not copied into the repo), imported through the API into the lane test DB and then looked at in the page:

| Sheet        | Rows read     | Result                                                                                                                               |
| ------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `문제목록`   | 500           | list `Baekjoon 500`: 500 added, 0 skipped, 0 blank, orders 1 to 500, stages 1단계 to 8단계 (66, 46, 92, 92, 72, 80, 36, 16 problems) |
| `추가문제`   | 201           | list `Baekjoon extras`: 201 added, 0 skipped, 201 with "when to solve"                                                               |
| `단계별요약` | 49 topic rows | 49 topic notes (the total line and the extra-problem line are left out)                                                              |

- A second import of `문제목록` changes nothing (0 added, 0 updated, 500 unchanged).
- The Problems page then holds 701 rows in four tier tables (500 curriculum problems in curriculum order and 201 extras after them).
- The file has no O, △ or X marks, solved dates or memo yet, so no attempts or memos came from it. Those paths are covered by the tests below.

## What changed

- Migration `047_coding_curriculum_extras.sql`: `coding_goal_items.when_to_solve` and a new table `coding_topic_notes` (stage, topic, "learn first", one row per stage and topic). Nothing is removed.
- Import: a new field "When to solve" (guessed from the header `풀기 좋은 시점`). A note cell (`메모`) now also becomes the problem memo on the first import, only where the problem has no memo yet, so a memo the user wrote is never overwritten and a re-import never changes a memo. The existing rule stays that O or △ with a solved date also records an attempt (with the note as its notes).
- New `POST /api/coding/goals/summary` reads the stage summary sheet (a sheet with the headers 단계, 분야 and 먼저 익힐 것) as topic notes and updates notes that exist. `inspect` tells the summary sheet apart (`summary: true`), and the page then offers "Import the topic notes" instead of the column mapping. `GET /api/coding/table` also returns the notes, and each table row carries `whenToSolve`.
- Page: a Stage progress section above the tables, one fold-out per stage with a bar and "N done, N to solve again, N in all", and under it each topic with its counts and "Learn first" note. The counts follow the status marks (O done, △ solve again). Extra problems show "Solve it after: ..." under their title.

## Validation

- Unit: the exact headers of both problem sheets and the summary sheet map to the right columns; "when to solve" and a Markdown memo are read; the summary sheet gives one note per stage and topic and leaves out the total and extra-problem lines and repeated topics.
- Backend integration: a memo cell becomes the memo once (an existing memo is kept, a re-import changes no memo, a row without progress or a note adds no problem), "when to solve" is stored and updated and appears in the table, the summary sheet is flagged by `inspect`, imported, updated in place, and a problem sheet or unknown sheet is refused.
- Frontend: stage counts and aria values, topic notes, no panel without stages, "Solve it after" text, and the summary sheet import sends the file to the summary endpoint.
- Screen check (Chrome via Playwright, lane test DB with the real file) at 390x844 and 1440x900: 8 stage fold-outs, learn-first notes under 9 topics of stage 3, 701 rows, no sideways page overflow at either size, and marking a problem solved moves its stage bar from 0 to 1 done at once.
