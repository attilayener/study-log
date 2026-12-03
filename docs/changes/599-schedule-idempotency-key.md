# Send the Idempotency-Key from the schedule create form (#599)

## Purpose

#582 made `POST /api/schedules` safe to retry, but the schedule create form did not send the key yet, because `frontend/src/schedules.tsx` belonged to another lane until #579 merged.

## Changes

| File                         | Change                                                                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/schedules.tsx` | The create call sends `useCreateKey().headerFor(body)`. A lost answer keeps the key; any server answer (success or refusal) ends the action. Single spot. |

## Verification

- `npm run check` and `node .standards/check.mjs`.
- The behavior of the key itself is covered by `frontend/src/create-key.test.ts` and `backend/test/request-keys.integration.test.ts` (#582).
