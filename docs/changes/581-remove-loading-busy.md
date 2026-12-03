# Delete the hand-built loading and busy helpers (#581)

## Purpose

`loading.tsx` (`Loading`, `ButtonSpinner`) and `busy.ts` (`useBusy`) overlapped the shared `LoadingRegion` / `Skeleton`, `Spinner` and `BusyButton` / `useBusy` components. Screens now use the shared ones.

## Changes

| Before                                                  | After                                                                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `<Loading label kind>`                                  | `<LoadingRegion label shape>` (`list` becomes `rows`, `text` becomes `card`, `cards` becomes `cards` with 4 rows)   |
| `<Button>` with `<ButtonSpinner when={action === 'x'}>` | `<BusyButton busy={action === 'x'}>`                                                                                |
| `useBusy()` with `nameNext`, `begin`, `end`             | `useActionBusy()` (`use-action-busy.ts`): the shared `useBusy().run` plus the name of the running action            |
| `loading.tsx`, `busy.ts` and their tests                | Deleted. The screen behavior tests kept in `busy-spinners.test.tsx`; `use-action-busy.test.tsx` covers the new hook |

## Behavior notes

- `run(name, task)` is single flight like `begin()` was; the shared hook returns focus to the pressed control when the task ends and focus fell to the page. Screens that move focus themselves (reviews to its heading, deletes to the list heading) still do, through their own `wantFocus` effects that wait for `busy` to end.
- A pressed `BusyButton` uses `aria-disabled` while busy and keeps focus; the fields still use `disabled={busy}`.
- Exercise extraction calls `onSaved` after the save request ends, so the exercises screen can start its own busy action (as before, when `end()` ran first).
- The study log search settles its busy state when its answer or failure is in, through a promise the effect resolves.
- Loading regions announce through their `aria-label` (role `status`); tests query that instead of the old hidden sentence.

## Verification

- `grep` for `./loading` and `./busy` imports in `frontend/src`: none.
- `npm run check` passes.
- Real browser check at 390x844 and 1440x900: not run in this lane session.
