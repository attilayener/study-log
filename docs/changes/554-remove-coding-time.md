# 554: Remove time tracking from the Algorithms page

Issue: [#554](https://github.com/sirloinbh/study-log/issues/554), part of #553.

## What changed

- Backend: attempts no longer take or return `minutes` or `studyLogId`, and the "also record a study log" request (`studyLog`) is gone. A request that still sends them is accepted and the fields are ignored. The problem list drops `totalMinutes`, and the summary drops `minutes` from `today` and `week`.
- Migration `044_drop_coding_time.sql` drops `coding_attempts.minutes` and leaves `coding_attempts.study_log_id` and its values untouched (user decision). Study logs made from attempts earlier stay; they only lose the link back. The `study_log_id` column itself stays, unused: the migration test replays the old file 024 on a finished database, and 024 indexes that column, so dropping it would need an edit to an applied migration. It can be dropped when the old files are squashed.
- `docs/openapi.json` regenerated.
- Frontend: "Minutes spent", the study log checkbox and start time, the minute choices of Log a solve, and every minute figure are removed.

## Validation

- Backend tests: the extra `minutes`/`studyLog` fields are ignored, no study log is created, the attempt shape has no time fields, the summary has no minutes. Frontend tests: no minutes field or study log box, request bodies carry no `minutes`.
- `git grep -n "Minutes spent" frontend/src` finds only a test that asserts it is absent.
- Screen check (Chrome via Playwright, lane test DB with sample problems) at 390x844 and 1440x900: the Algorithms page and an opened attempts panel show no minutes or study log option, and the page has no sideways overflow at either size.
- Migration applied on the lane test DB `study_test_lane2`. Apply it to `study` and `study_test` after merging (it drops the attempt minutes).
