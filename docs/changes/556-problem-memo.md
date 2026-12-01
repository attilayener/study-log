# 556: Add a problem memo that keeps pasted Claude answers readable

Issue: [#556](https://github.com/sirloinbh/study-log/issues/556), part of #553. The user decided (issue comment, 2026-12-01): one memo per problem; the existing attempt notes stay on their attempts and are shown under the memo.

## What changed

- Migration `045_coding_problem_memo.sql`: `coding_problems.memo` (text, default empty, at most 50,000 characters like the study log memo). Nothing is removed.
- API: the problem answers now carry `memo`; `PUT /api/coding/problems/:id/memo` replaces it as a whole (400 over 50,000 characters, 404 for a missing problem); `POST /api/coding/problems` accepts a `memo`, so a problem that is not in the log yet can be added together with it. The memo is stored exactly as sent (line breaks, tabs, trailing spaces, code fences). OpenAPI regenerated.
- Page: an opened table row shows the memo first, rendered with the study log's `Memo` component (headings, lists and code blocks; math formulas stay text), then the attempts with their own notes. "Edit memo" opens a monospace textarea (Markdown, 50,000 characters) with Save and Cancel; pasted text is kept as typed.

## Validation

- Backend: a pasted sample (heading, numbered list, Python block with tabs, a blank line and trailing spaces, CRLF) is saved and read back unchanged; empty and 50,000-character memos are accepted, 50,001 is refused with the message and changes nothing; the attempt notes stay on their attempts; a problem can be added with a memo.
- Frontend: the same sample renders a heading, a list and a code block with its tab and indentation; editing sends the text unchanged; Cancel sends nothing; a memo on a problem not in the log adds the problem with it.
- Screen check (Chrome via Playwright, lane test DB) at 390x844 and 1440x900: the memo renders above the attempts, a long code line scrolls inside its block with no sideways page overflow, the textarea keeps its tab, and saving an edit shows the new rendering.
- #551 can save an AI answer into this memo through `PUT /api/coding/problems/:id/memo`.
