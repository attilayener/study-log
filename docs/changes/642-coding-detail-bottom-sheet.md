# Coding problem detail in a bottom sheet on the phone (#642)

- Issue: #642 (epic #586), follow-up of #592 (PR #638). design-system#118 is still open; this uses the local `ui-local/bottom-sheet` from #587.

## Changes

- `ui-local/drawer.tsx`: below 768px (`ui-local/use-phone.ts`, a `matchMedia` hook) the detail opens in `BottomSheet`; from md up it stays the right-hand drawer. Focus, Escape and the URL state work the same, because the open row is still the page's state and the sheet is the shared Sheet.
- Without `matchMedia` (jsdom) the hook says "not a phone", so existing tests keep the drawer.

## Decisions made without asking

- The phone bottom sheet is the modal shared Sheet (lane-1's file, not edited), so while it is open the page behind it, including the status message line, is covered. Messages show when it closes. Say so if you want a non-modal sheet (needs a change to `bottom-sheet.tsx`).

## Verification

- Drawer tests for both widths (matchMedia double), coding problem tests, `npm run check`: see the PR.
- Not done: real-browser check at 390x844 and 1440x900 (no local API/DB in this lane).
- Full `npm run check`: passed (exit 0). Drawer tests cover both widths. `node .standards/check.mjs`: passed.
