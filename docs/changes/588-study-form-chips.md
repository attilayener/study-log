# #588 Study log form: quick date chips, sticky save bar, draft indicator, leave guard

## What changed

- Study log form (`study-log-form.tsx`): Today / Yesterday / Pick date chips above the date field (the field stays, "Pick date" focuses it); the Save and Cancel buttons sit in a sticky bar above the safe area (above the phone tab bar from #587); a status line says "Draft kept on this page. Not saved yet." while the form holds unsaved changes.
- Retrospectives (`retrospectives.tsx`): the same sticky bar, draft indicator and leave guard. Text counts as unsaved when it differs from the saved text of the shown period.
- Leaving with unsaved text: closing or reloading the tab shows the browser's prompt; following a link inside the app opens a "Leave without saving?" dialog (Stay / Leave).
- `study-logs.tsx` (owner approved by the coordinator): computes `dirty`. A new entry is dirty when anything but its date differs from an empty form; an edit is dirty when it differs from the log it started from.

## Local fallbacks

User decision 2026-12-05: local versions until the design-system cards ship.

- `ui-local/quick-date-chips.tsx`, `ui-local/date-picker.tsx` (chips plus the kit's date field), `ui-local/autosave-indicator.tsx`: design-system#120
- `ui-local/sticky-action-bar.tsx`: design-system#117
- `ui-local/unsaved-changes.tsx`: design-system#127

## Notes

- The draft is kept in the page's state, not in browser storage, so the indicator says "kept on this page"; it is lost on reload (the browser prompt warns first).
- The app uses a plain `BrowserRouter`, which cannot block a navigation, so the guard catches link clicks. The browser Back button is not guarded.

## Browser check

Headless Chrome (Playwright, system Chrome; Claude in Chrome could not reach the local dev server), API mocked, at 390x844 and 1440x900:

- 390x844: with the memo field in view, Save (bottom 748px) sits above the tab bar (top 787px); the draft indicator shows; no horizontal overflow; following the Reviews tab with typed text opens "Leave without saving?".
- 1440x900: no tab bar; Save stays in view at the bottom; no horizontal overflow; no page errors.
