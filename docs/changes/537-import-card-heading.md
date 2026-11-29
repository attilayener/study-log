# 537: Name both imports on the Algorithms import card

Issue: [#537](https://github.com/sirloinbh/study-log/issues/537). Found in the live-site screen check of 2026-11-29.

## Problem

On Algorithms, the card headed "Import from solved.ac" also held the "Import recent LeetCode submissions" button, and its description only talked about Baekjoon and solved.ac.

## Changes

- `frontend/src/coding-problems.tsx`: the heading is "Import from solved.ac and LeetCode", and the description reads "Adds the Baekjoon problems your solved.ac account has solved, or your recent accepted LeetCode submissions. Problems already recorded are skipped, so you can run either again." No behavior change; the card's `aria-label` ("Import") and the button names are unchanged.

## Tests

- `coding-problems.test.tsx`: "the import card names both solved.ac and LeetCode" checks the heading, the description and both buttons in the Import card. It fails with the old text.

## Checks

`npm run check`: passed. Frontend 831 passed, 3 skipped; backend 277 passed, 0 failed, 55 skipped (DB integration tests: no test DB on this Mac); prettier, eslint, typecheck, build and skill tests passed. The live card is checked after the merge deploys; the result goes in the daily note.

## Review

- Round 1: no blocking findings. The text holds for both imports (the LeetCode import also skips recorded problems). Applied the nitpick: the description says "recent accepted LeetCode submissions", since only accepted ones are imported. Not changed: the card does not mention that LeetCode import needs `LEETCODE_USERNAME` on the server; the server's error message says so when it is missing. `docs/changes/369-solvedac-import.md` keeps the old heading as a historical record.
