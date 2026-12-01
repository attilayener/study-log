# Pick the important sentences of a section with Claude (#552)

## Purpose

The user decided (issue #552 comment, 2026-12-01) that the section text comes from uploaded pages or pasted text, that the sentences are appended to the memo of the study log being written (no new table), and that important means definitions, theorems and properties, key claims and summaries, and formulas. The rules are in `docs/decisions/extraction-rules.md` section 7.

This change builds the backend and a self-contained screen component. Wiring the component into the study log form (`frontend/src/study-log-form.tsx`) waits for lane-1 and is a separate change.

## Changes

| File                                           | Change                                                                                   |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `backend/src/key-sentences.ts`                 | `POST /api/textbooks/:textbookId/contents/:contentId/key-sentences` and the Claude call  |
| `backend/src/claude-usage.ts`                  | New usage log feature `key-sentences`                                                    |
| `backend/src/app.ts`, `backend/src/openapi.ts` | Route registered and documented (append only)                                            |
| `backend/test/helpers.ts`                      | `withApi` accepts a stand-in `keySentenceFinder`                                         |
| `backend/test/key-sentences*.test.ts`          | Claude request shape, result checks, route checks, 409 on a repeat, nothing saved        |
| `frontend/src/key-sentences.tsx` and its test  | Paste or upload, review with tick boxes and editable text, `onAdd` with the ticked lines |
| `docs/decisions/extraction-rules.md`           | Section 7                                                                                |

## Behavior

- Nothing is stored: no migration and no table. The route returns `{ sentences: [{ kind, text }], model }`.
- Same guards as exercise extraction: the `X-Requested-With: study-log` header, multipart only, 404 for an unknown section, 409 for a section already being read, shared paid-call slots (503 with `Retry-After`), 30 PDF pages, 20 MB, 40,000 pasted characters, 240 s budget, usage log line.
- Pasted text is fenced as material and cannot close its own fence. At most 100 sentences come back.

## Verification

- `npm run check` with the lane-3 test DB: passes (backend 452 tests, frontend tests, build).
- Screen check at 390x844 and 1440x900: not done yet. The component is not shown anywhere until it is wired into the study log form, so there is no screen to open. This is done in the wiring change.
- One real call on a sample section: not done. It needs the production `ANTHROPIC_API_KEY`, which is not available in this environment. #552 stays open for it.
