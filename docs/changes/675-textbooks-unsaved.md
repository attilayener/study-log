# #675 Ask before the Textbooks page discards unsaved text

## What changed

- `textbooks.tsx`: the register/edit form has the unsaved-changes guard (links, Back, tab close; from #588 and #660). A new textbook is unsaved once any field has text; an edit, once it differs from the textbook. Cancel on an edit with changes opens "Discard your changes?" (Keep editing / Discard); a clean edit cancels at once.
- `contents-paste-form.tsx`: the pasted table of contents is guarded the same way while the box holds text.
- Tests: `textbooks.test.tsx` (dirty and clean cancel, tab-close guard) and `textbook-contents.test.tsx` (pasted text guard).

## Notes

- Frontend only. The backend textbook routes (lane-3, #671) are not touched.
- Drafts of these forms are not stored in the browser (only asked about); #659 covers the study log and retrospectives.
- No local fallbacks added; it reuses `ui-local/unsaved-changes.tsx` (design-system#127).
