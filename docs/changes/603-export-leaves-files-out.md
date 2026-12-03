# Tell the user that the full export leaves uploaded files out (#603)

## Purpose

"Download all data (JSON)" lists uploaded files only as records (`exercise_files`); the PDFs and photos stay in S3. Nothing in the app said so.

## Changes

| File                                | Change                                                                |
| ----------------------------------- | --------------------------------------------------------------------- |
| `frontend/src/data-export.tsx`      | One sentence beside the full download: file contents are not included |
| `frontend/src/data-export.test.tsx` | The sentence is shown                                                 |
| `docs/export-format.md`             | Notes the Settings text and that no ZIP is offered yet                |

## Not done

A ZIP of the files (task 2 of the issue) adds a download and storage reads, so it is a user choice. It was sent to the coordinator; the issue stays open for it.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
