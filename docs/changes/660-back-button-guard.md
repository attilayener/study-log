# #660 Ask before the browser Back button leaves a form with unsaved text

## What changed

- `ui-local/unsaved-changes.tsx`: while a form is dirty, one extra history entry (a sentinel) sits on top of the page. Back removes it and lands on the same page, where "Leave without saving?" opens. Stay puts the sentinel back; Leave goes one more step back. A form that turns clean (saved) removes the sentinel, so Back needs one press. A link followed with Leave now replaces the sentinel (`navigate(..., { replace: true })`), so no duplicate entry is left behind.
- `ui-local/unsaved-changes.test.tsx`: Back with Stay, Back with Leave, and the clean form (jsdom's real history).

## Notes

- Replaces the "Back is not guarded" limit named in PR #650. The app still uses a plain `BrowserRouter`; no router change was needed.
- Browser check in headless Chrome (system Chrome, API mocked): with typed text, Back opens the dialog and stays on `/`; Stay, then Back asks again; Leave goes to the page before (`/history`). No page errors.
