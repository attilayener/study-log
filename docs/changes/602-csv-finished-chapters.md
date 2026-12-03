# Include every finished chapter in the study logs CSV (#602)

## Purpose

The CSV joined only `study_logs.content_id`, so a log that finished several chapters (#480, `study_log_contents`) exported one chapter.

## Changes

| File                                      | Change                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| `backend/src/export.ts`                   | New `finished_chapters` column: every finished chapter as `number title`, joined with `; ` |
| `backend/test/export.integration.test.ts` | Header and rows updated; a log with two finished chapters                                  |
| `docs/export-format.md`                   | The CSV columns                                                                            |

`chapter_number` and `chapter` stay as they were, so existing spreadsheets keep working; the new column is added after them.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
- The integration test needs `TEST_DATABASE_URL`; it runs in CI only.
