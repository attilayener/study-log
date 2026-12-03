# Split coding-goals.ts into routes, service and queries (#612)

## Purpose

`backend/src/coding-goals.ts` (547 lines) held the upload handling, the input schemas, the import planning, the SQL and the routes. Same shape as the exercises split (#598).

## Changes

`backend/src/coding-goals/`:

| File                      | Holds                                                                                          |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `routes.ts`               | The HTTP: `inspect`, `summary`, `import`, list, day view, detail, delete                       |
| `service.ts`              | The rules: `diffItems`, `plan`, `importGoals` (one transaction, one audit row), the list views |
| `queries.ts`              | Every SQL statement                                                                            |
| `schemas.ts`, `upload.ts` | Zod input schemas; multer upload and workbook reading                                          |
| `index.ts`                | What the rest of the backend imports                                                           |

Imports of `./coding-goals.js` (`app.ts`, `coding-goal-xlsx.ts`, tests) now point to `./coding-goals/index.js`. The `diffItems` rule moved out of `plan` as a pure function, with a unit test (new/changed/unchanged/not-in-file). No file is over 250 lines.

No API path, response or SQL changed; `docs/openapi.json` is unchanged.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
- The coding goals integration tests need `TEST_DATABASE_URL`; they run in CI.
