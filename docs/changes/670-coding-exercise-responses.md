# Response schemas for the coding and exercise routes (#670)

- Issue: #670 (epic #578). Rule: `.claude/rules/backend.md` (since the project-standards@a8b7b53 sync).

## Changes

- `backend/src/coding-responses.ts` and `backend/src/exercise-responses.ts`: Zod schemas for what the routes already send (no behavior change).
- `backend/src/openapi.ts`: a `response:` entry on 31 operations of the coding, exercises, exercise-files and exercise-attempts groups; `docs/openapi.json` regenerated.
- The 8 operations without one: 7 `DELETE` routes (204 has no body) and `GET /api/exercise-files/:fileId/content` (a file download).
- `backend/test/answer-check.ts`, called from `withApi` in `test/helpers.ts`: every success answer of `/api/coding` and `/api/exercise*` from a real DB pool is checked against its operation's schema with `responseProblems`. Tests with a stand-in pool are skipped, because their rows are made up. Other groups join the `checkedPrefixes` list when their routes get schemas.
- `backend/test/coding-responses.integration.test.ts`: explicit `expectResponse` checks for the three operations no other test calls on their success path (solved.ac lookup, summary, problem edit).
- Component names do not clash with the request body names (`Exercise`, `CodingProblem`): answers are `ExerciseSaved`, `CodingProblemSaved` and so on.

## Notes

- `POST /api/coding/goals/import` answers `200` with `{ id, plan }` or, for a dry run, `{ plan }` (one union schema). Its `201` (first import) is not the first status, so `expectResponse` treats it as an error shape; the automatic check skips non-first statuses.

## Verification

- Ran the coding, exercise and OpenAPI tests against a throwaway `postgres:17-alpine` container (migrations applied): 100 tests, 0 failures. Before the stand-in pool rule, 6 tests with made-up rows failed; that is why the check skips them.
- `npm run check`: see the PR.
- Full `npm run check` with `TEST_DATABASE_URL` set to the throwaway container: passed (exit 0). `node .standards/check.mjs`: standards-check: passed (central sirloinbh/project-standards@cbbd142)
