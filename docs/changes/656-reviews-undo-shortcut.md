# Let keyboard users undo a held review completion with Ctrl+Z (#656)

## Purpose

After Complete, focus moves to the next row, so the Undo toast, which sits after the list, was many tab stops away and vanished after 6 seconds.

## Changes

| File                                   | Change                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `frontend/src/reviews.tsx`             | While a completion is held, Ctrl+Z or Cmd+Z undoes it, except inside a text field or when Shift is held |
| `frontend/src/ui-local/undo-toast.tsx` | Optional `hint` shown beside the button; the button gets `aria-keyshortcuts`                            |
| `frontend/src/style.css`               | Hint style                                                                                              |
| `frontend/src/reviews.test.tsx`        | The shortcut undoes; fields, other keys and Shift+Ctrl+Z do not; nothing held does nothing              |

## Verification

- `npm test -w frontend -- src/reviews.test.tsx`.
