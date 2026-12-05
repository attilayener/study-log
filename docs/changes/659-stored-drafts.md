# #659 Keep unsaved study log and retrospective drafts across a reload

## What changed

- `draft-storage.ts` (new): `readDraft`, `writeDraft` and `clearDraft` over localStorage under the `study-log:draft:` prefix. Every call is wrapped in try/catch, so blocked, full or missing storage (a private window) never breaks a screen.
- Study log form (`study-logs.tsx`): a new entry with unsaved text is stored as it is typed and restored on the next visit with the note "Restored the entry you did not save". The stored value is used only when every field has the right type. It is cleared after a save and when the form is empty again. An edit of an existing log is never stored (it starts from the saved log).
- Retrospectives: each period (kind and first day) keeps its own draft, in the page and in the browser, so typing in a second week no longer drops the first week's text. Save and delete clear that period's draft; a draft from Claude is stored like typed text.
- `ui-local/autosave-indicator.tsx`: "Draft saved on this device. Not in your log yet." when the text is stored; "Changes not saved yet." when it is not (an edit).

## Notes

- Drafts live in this browser only, are not synced and are removed by clearing site data. Nothing sensitive is added beyond the text the user typed.
- The service has one user and no login (AGENTS.md); when per-user data arrives (#577) the draft keys need the user in them.
