# Level menu (#533)

The app has a "Level" menu at `/level`. It shows the long-term goal of this app ("Study and computer science") as levels Lv0 to Lv11 (project-standards ADR-0032). The routes, tables, page, and tests come from the central Level module (project-standards#1268, `docs/level-menu.md`), which sync delivered. This change only wires the module in. Nothing in it holds a goal value: the owner enters the metrics and targets on the Lv0 setup screen.

## Change

| File                                                | Content                                                                                                                    |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `database/migrations/043_level_tables.sql`          | An unchanged copy of `backend/src/standard/level-tables.sql`; `backend/test/standard-level.test.ts` checks that they match |
| `backend/src/app.ts`                                | `registerLevelRoutes(app, pool)` after the JSON parser and the sign-in, before `notFound`                                  |
| `backend/src/openapi.ts`, `docs/openapi.json`       | `...levelOperations` in the operation table; regenerated with `npm run openapi`                                            |
| `frontend/src/app.tsx`, `frontend/src/app.test.tsx` | The `/level` page (its own header), and the "Level" menu item before Settings; the menu order test                         |

## Checks

See the PR for the commands and their results.
