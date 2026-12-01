# 557: Save the answer code for each algorithm problem

Issue: [#557](https://github.com/sirloinbh/study-log/issues/557), part of #553. The user decided (issue comment, 2026-12-01): one answer code per attempt, not per problem, so each new solve keeps its own code and older code can be compared.

## What changed

- Migration `046_coding_attempt_code.sql`: `coding_attempts.code` (text, default empty, at most 20,000 characters). Nothing is removed.
- API: an attempt carries `code`, saved exactly as sent (tabs, blank lines, trailing spaces, CRLF). A POST or PUT over 20,000 characters is refused with "The code must be at most 20000 characters" and changes nothing. A PUT that leaves `code` out keeps the stored code; an empty string clears it. The language now defaults to Python when it is left out (the curriculum's language). The problem table rows carry `hasCode`.
- Page: an opened row shows an Answer code panel between the memo and the attempts: the latest attempt's code in a monospace block with a Copy code button, an Edit code (or Add code) button that opens a monospace textarea (no wrapping, tab width 4), and the code of earlier attempts that have any listed under it. The table shows a Code badge next to the attempts count for a problem with code. The Add a problem and Add attempt forms start with the language Python. A problem with no attempt asks for a status first, since the code belongs to an attempt.
- The size limit is checked in the page as you type or paste (a message with the current length, Save disabled) and again by the API.

## Validation

- Backend: code with tabs, blank lines, trailing spaces and CRLF is saved and read back unchanged; each attempt has its own code (the first stays empty); an edit without `code` keeps it; an empty string clears it; 20,000 is accepted and 20,001 refused on both POST and PUT with nothing changed; `hasCode` is true for the problem; the language defaults to Python.
- Frontend: the latest code renders in a block that keeps its tabs, earlier code is listed under it (an attempt without code is not), editing saves the latest attempt with its date, result, language and notes plus the code, over-limit code shows the message and cannot be saved, clearing sends an empty string, a problem without attempts says to set a status first, and Copy code writes the code to the clipboard.
- The table test of the problem list moved into `coding-goals.integration.test.ts`: it creates goal lists, and the goal import test in that file lists every goal list, so the two ran into each other when node ran the files at the same time.
- Screen check (Chrome via Playwright, lane test DB) at 390x844 and 1440x900: the panel shows the latest and the earlier code, a long code line scrolls inside its block (found and fixed a grid column that made the page 15 px too wide at first), the textarea keeps its tab, no sideways page overflow at either size, and an edit saved from the page matches what the API stores byte for byte.
