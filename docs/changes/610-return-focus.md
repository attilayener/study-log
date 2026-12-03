# Return focus to the pressed control after a busy action ends (#610)

## Purpose

Since #581, keyboard focus stayed on the page after Study log Save and after Mark important. The shared `useBusy().run` restores focus in its `finally`, while the pressed button is still `disabled` in the DOM, so the call does nothing. The old `busy.ts` restored it in an effect after the re-render.

## Changes

| File                                    | Change                                                                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/use-action-busy.ts`       | Remembers the focused element when an action starts and restores focus in an effect once `busy` is false, as `busy.ts` did |
| `frontend/src/use-action-busy.test.tsx` | A button disabled while busy has focus again after the action                                                              |

## Verification

- Local browser check, mocked API, 1440x900 and 390x844: before the fix, focus was on `BODY` after Save and after Mark important; after it, on `Save` and on the pressed Mark/Unmark button. The build from before #581 behaved like the fixed one.
- `npm run check` passes.
