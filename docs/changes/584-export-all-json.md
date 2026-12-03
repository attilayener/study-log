# Export every study record as one JSON file (#584)

## Purpose

Settings offered only three downloads (study logs CSV, exercises and retrospectives Markdown). Textbooks with their contents, schedules, reviews, coding problems with attempts and code, and goals could not be exported, so there was no complete copy of the data.

## Changes

| File                                          | Change                                                                                                                                 |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `backend/src/export-all.ts`                   | New: `exportedTables`, `notExportedTables`, `exportFileSchema` (Zod) and `streamExport` (one repeatable-read snapshot, cursor batches) |
| `backend/src/export.ts`                       | One route: `GET /api/export/all.json`                                                                                                  |
| `backend/src/openapi.ts`, `docs/openapi.json` | The new operation (regenerated)                                                                                                        |
| `frontend/src/data-export.tsx`                | "Download all data (JSON)" button; it ignores the date range                                                                           |
| `docs/export-format.md`                       | New: the file format, tables, version rule, how to add a table                                                                         |
| tests                                         | `backend/test/export-all.test.ts` (contract test against the migrations, schema, stream), an integration test, a frontend test         |

## Decisions

- `calendar_connection` (encrypted refresh token) is never exported. `holidays` and `holiday_years` are a public cache and are left out. `schema_migrations` is bookkeeping. All four are in `notExportedTables` with the reason.
- File uploads are not in the file, only their records (`exercise_files`); the bytes stay in S3.
- No date range on the full export: a full copy is the point.
- Rows are `to_jsonb` of each table, so a new column is exported without code changes. The contract test only checks tables, so a new table must be added by hand; the test tells you which.
- Lane 2's request-keys table (#582): whichever PR merges second adds it to `notExportedTables`.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
- The integration test needs `TEST_DATABASE_URL`; it ran in CI only (no local test DB).
