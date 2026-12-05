# Sort the coding problem table from a select on phones (#644)

- Issue: #644 (epic #586), a gap found in #592.

## Changes

- A "Sort by" select above the filters, bound to the same `sort` URL parameter as the column headers. It is shown at 640px and below, where the table header is visually hidden (`.coding-sort-select` in `style.css`); from 641px up only the header buttons show.
- Options: curriculum order, and each column ascending or descending.

## Verification

- New test: choosing a sort reorders the tables, writes `?sort=-title`, matches `aria-sort` on the header, and the empty choice clears it.
- `npm run check`: see the PR.
- Not done: real-browser check at 390x844 and 1440x900 (no local API/DB in this lane); jsdom cannot show the media query.
- Full `npm run check`: passed (exit 0). `node .standards/check.mjs`: standards-check: passed (central sirloinbh/project-standards@cbbd142)
