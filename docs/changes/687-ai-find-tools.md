# AI assistant can find algorithm problems and exercise attempts (#687)

## Purpose

The AI assistant had no way to look up the internal id of the record a write tool needs, so "add a memo to Baekjoon 1000" stalled at the append step. This adds two read-only lookup tools.

## Changes

| File | Change |
|---|---|
| `backend/src/ai-tools.ts` | New read tools `list_coding_problems` (filter by site, exact problem key, or a search term on title/key) and `list_exercise_attempts` (filter by exercise id, exercise number and/or textbook id). Both return at most 100 rows, newest first, and the two append tools now name their lookup tool in the description. |
| `backend/test/ai-tools-find.integration.test.ts` | New: lookup by key (case-insensitive for LeetCode), search term, filters, limits, scope refusal, audit rows. |
| `backend/test/ai-tools.integration.test.ts` | The advertised tool list now includes the two new tools. |

## Behavior

- `list_coding_problems` returns `id`, `site`, `problemKey`, `title`, `url`, `memo`. A `q` term matches the title and the problem key; `problemKey` matches exactly (lower cased when `site` is `leetcode`, like the stored keys).
- `list_exercise_attempts` returns `id`, `exerciseId`, `textbookId`, `exerciseNumber`, `date`, `result`, `hintUsed`, `note`, newest first.
- Both need the `study-log:read` scope, default to 20 rows, and never return more than 100.

## Verification

The private `@sirloinbh/*` GitHub Packages registry is not readable with the contributor's token, so `npm ci` and `npm run check` cannot run as-is locally. What was run instead (on Windows, Node 24.22.1, with public npm packages installed and `@sirloinbh/*` stubbed type-only):

- `tsc -p backend/tsconfig.check.json`: clean.
- The full backend test suite against a local PostgreSQL database with all 48 migrations applied: the four AI tool test files pass; the read tools are exercised end to end through HTTP, including scope refusal and audit rows.
- The 5 failing `standard-level` tests and the 4 failing files (`exercise-files`, `schedule-chapters`, `study-log-contents`, `study-log-textbooks`) fail identically with these changes stashed (verified with `git stash`); they need the real private packages and CI's PostgreSQL 17, not this change.
- Not run: lint, format check, frontend build, e2e (they need the private `@sirloinbh/*` packages). CI is expected to cover them.

## Limits

- The memo can be up to 50,000 characters, so a broad `list_coding_problems` call can return large memos. The default limit is 20.
