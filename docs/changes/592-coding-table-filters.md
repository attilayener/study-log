# Coding problem table: sort, filter chips, detail drawer (#592)

- Issue: #592 (epic #586). Design-system cards #121, #126, #118 are still open; per the user decision of 2026-12-05 this is built now with local fallbacks.

## Purpose

A long problem list scrolled away while one problem was open (the detail opened inline in the table), and the table could only be filtered with selects.

## Changes

- Sortable columns (No., Title, Tier, Status, Solved on, Attempts) with `aria-sort`; a click cycles ascending, descending, curriculum order. Sorting is inside each tier group, so the tier headers stay as section headers. Table headers are sticky.
- Filter chips for Status, Tier and Tag (the topic), each with the number of rows it would show given the other filters, plus a result count ("2 of 3 problems"). Stage select and search stay.
- Filters, search and sort live in the address (`?status=`, `?tier=`, `?topic=`, `?stage=`, `?q=`, `?sort=`), so a reload or shared link keeps the view.
- No-results state offers "Clear filters".
- The detail (memo, code, attempts, delete) opens in a right-side drawer instead of inline.

## Local fallbacks

All in `frontend/src/ui-local/`, each with a test:

- `data-table.tsx` (`SortableHead`) and `data-table-sort.ts` (sort helpers) — design-system#121
- `filter-chip.tsx` — design-system#126
- `search-filters.ts` (`useQueryParam`, reads and writes `window.location`, no router needed) — design-system#126
- `no-filter-results.tsx` — design-system#126
- `drawer.tsx` (`DetailDrawer`, built on the shared Sheet) — design-system#118

## Decisions made without asking

- The drawer is **not modal** (`modal={false}`): with a modal drawer the page, including the "Memo saved" status message, is hidden from screen readers and covered by an overlay, and the table is not "kept in view". Say so if you want it modal.
- Phone bottom sheet is not done: lane-1's `ui-local/bottom-sheet.tsx` is not on main yet. On a phone the drawer is the right panel (`w-3/4`). Follow-up commit/PR once bottom-sheet lands.
- Tag chips use the problem's `topic`, since the table rows carry no other tag field.

## Verification

- `npm run typecheck -w frontend`: passed.
- `coding-problem-table.test.tsx`, `coding-problems.test.tsx`, `ui-local/*`: 45 passed. New tests cover chips and counts, URL state read back after reload, clear filters, and sorting.
- Full `npm run check`: passed (exit 0).
- Not done: a real-browser check at 390x844 and 1440x900 (no local API and DB were running in this lane). The sticky header, chip layout and drawer width on a phone are checked only by the unit tests; please look at them on the live site after deploy.
