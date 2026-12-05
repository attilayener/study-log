# Stricter TypeScript flags for the backend (#585, backend part 1)

- Issue: #585 (epic #578). project-standards#1335 (the shared strictest preset) is still open; per the user decision of 2026-12-05 the flags are turned on locally in `backend/tsconfig.json`, which still extends `@sirloinbh/tsconfig`.

## Changes

- Turned on `noImplicitOverride`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`, `noUnusedParameters` and `allowUnreachableCode: false`.
- One fix: the `status` helper in `test/textbook-link.test.ts` now returns `undefined` explicitly on the path where nothing is thrown.

## Not turned on yet (and why)

`backend/src/standard/**` is a managed file set that cannot be edited here, and it fails three flags:

| Flag                                 | Errors in managed files                                 | Errors in our own src | In tests |
| ------------------------------------ | ------------------------------------------------------- | --------------------- | -------- |
| `noUncheckedIndexedAccess`           | 36 (`standard/openapi.ts`, `level.ts`, `migrations.ts`) | 68                    | 363      |
| `noPropertyAccessFromIndexSignature` | 29                                                      | 40                    | 543      |
| `exactOptionalPropertyTypes`         | 2 (`standard/level.ts`)                                 | 31                    | 8        |

TypeScript checks imported files even when excluded, so these flags cannot be enabled until `standard/**` is fixed in project-standards. #585 stays open for them and for the frontend.

## Verification

- `npm run typecheck -w backend` passed with the new flags. Full `npm run check` result is in the PR.
- Full `npm run check`: passed (exit 0; backend 879 tests passed, 3 skipped DB tests without TEST_DATABASE_URL, CI runs them).
