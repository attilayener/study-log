# #661 Ask before Cancel discards the changes to an edited study log

## What changed

- `study-logs.tsx`: Cancel on an edit that holds unsaved changes (`dirty`, from #588) opens "Discard your changes?" (Keep editing / Discard). Discard leaves the edit as before; an edit with no changes still cancels at once.
- `study-logs.test.tsx`: covers keep editing, discard and the clean cancel.

## Notes

- The card also mentioned the edit address being replaced by the user. Following a link away from the edit is already covered by the leave guard from #588 (and the Back button by #660), so no extra dialog was added there.
