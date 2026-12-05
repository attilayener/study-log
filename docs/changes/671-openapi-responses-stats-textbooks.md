# Response schemas for the textbooks, stats, export, me and health routes (#671)

## Purpose

`.claude/rules/backend.md` asks each route to describe what it sends. These 31 operations had no `response:` in `backend/src/openapi.ts`, so the published OpenAPI document said nothing about their answers. lane-4 (#670) and lane-2 (#672) do the other route groups.

## Changes

| File                                 | Change                                                                                                                       |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `backend/src/responses-stats.ts`     | Zod schemas for health, me, the goal, and the five stats routes                                                              |
| `backend/src/responses-textbooks.ts` | Zod schemas for textbooks, contents, exercises, extraction and key sentences                                                 |
| `backend/src/openapi.ts`             | `response:` on 26 operations, `produces:` on the 3 CSV and Markdown downloads, all.json uses the existing `exportFileSchema` |
| `docs/openapi.json`                  | Regenerated with `npm run openapi -w backend`                                                                                |
| `backend/test/*`                     | `expectResponse` on a real answer of every operation, and on some error answers                                              |

## Decisions

- Three exports (`study-logs.csv`, `exercises.md`, `retrospectives.md`) are text, so they use `produces` (the builder refuses both `response` and `produces`). The two 204 DELETEs have no body, so they cannot have a `response`. `expectResponse` still checks their status.
- The contents tree is nested to any depth, and the generated document cannot hold a schema that refers to itself (its `$defs` reference points at the document root). `children` is described as a list of entries of the same shape, and the top level is checked strictly.
- No behavior change: the schemas describe the existing answers.
