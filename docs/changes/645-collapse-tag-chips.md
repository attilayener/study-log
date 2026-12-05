# Collapse the coding problem tag chips (#645)

- Issue: #645 (epic #586), a gap found in #592.

## Changes

- The Tag filter group shows the first 6 topics and the chosen one, with a "Show all N tags" / "Show fewer tags" button (`aria-expanded`). With 6 topics or fewer there is no button.

## Decisions made without asking

- Chose 6 as the folded count (about two rows of chips on a phone). Change `tagsShown` in `coding-problem-table.tsx` to alter it.

## Verification

- New test: folded to 6, chosen tag kept visible, show all and show fewer.
- `npm run check`: see the PR. Not done: real-browser check at 390x844 and 1440x900 (no local API/DB in this lane).
- Full `npm run check`: passed (exit 0). `node .standards/check.mjs`: standards-check: passed (central sirloinbh/project-standards@cbbd142)
