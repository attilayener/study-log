# Make study log, exercise, coding problem and schedule creates safe to retry (#582)

## Purpose

A create whose answer was lost and is sent again used to add a second record (a doubled study log or problem on a flaky phone connection). The four create routes now read an optional `Idempotency-Key` header, as workout-memo and health-log do.

## Changes

| Area     | Change                                                                                                                                                                                                                                                                            |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database | `database/migrations/048_request_keys.sql`: table `request_keys` (key, fingerprint, answer, created_at). Additive.                                                                                                                                                                |
| Backend  | `backend/src/request-keys.ts` (ported from health-log): `requestKeyOf`, `fingerprintOf`, `oncePerKey`. Used by `POST /api/study-logs`, `POST /api/textbooks/:id/contents/:id/exercises`, `POST /api/coding/problems`, `POST /api/schedules`. Keys older than one day are deleted. |
| Contract | Same key and same request answers with the first answer and adds nothing. Same key with a different request is a 409. A malformed key is a 400. Without the header nothing changes. A failed first request stores nothing, so its retry runs again.                               |
| Frontend | `frontend/src/create-key.ts` (`useCreateKey`, built on `createRetryKeys`) sends one key per action from the study log, exercise and coding problem create forms. A lost answer keeps the key; any server answer ends the action.                                                  |
| Docs     | `docs/openapi.json` regenerated: header and 409 on the four routes.                                                                                                                                                                                                               |

## Not done here

- The schedule create form (`frontend/src/schedules.tsx`) is owned by lane-1 (#579). The backend already accepts the key; the form will send it in a follow-up after #579 merges.
- The export contract test (#584, lane-3) must list `request_keys` as a table that is not exported.

## Verification

- `backend/test/request-keys.test.ts` (header, fingerprint, no-key path): passes locally.
- `backend/test/request-keys.integration.test.ts` (repeat, different body, no key, bad key, failed first request, for all four routes) and `frontend/src/create-key.test.ts`.
- DB integration tests ran in CI only; there is no local `study_test` access in this lane.
