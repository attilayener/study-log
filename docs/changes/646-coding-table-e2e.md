# E2E tests for the coding table views (#646)

- Issue: #646 (epic #578).

## Changes

- New `e2e/coding-table-views.spec.ts` with two tests:
  - 390px: the "Sort by" select and a status chip are kept in the address and after a reload; the detail opens as a bottom sheet from the bottom edge and Escape closes it.
  - 1440px: column header sort (aria-sort), "Clear filters" after a search with no match, and the detail as a right-hand drawer with the table still visible; no "Sort by" select.
- The problems are made through the API (site `other`, keys `zz-e2e-view-*`) and removed in `finally`, as `coding-table.spec.ts` does. The shared overflow guard checks each test's last page.

## Verification

- `npm run check` (includes the e2e typecheck): see the PR.
- The e2e tests themselves ran in CI only: Playwright and a seeded API/DB are not available in this lane. If CI shows a selector problem, it is fixed on the same branch.
- Full `npm run check`: passed (exit 0). `node .standards/check.mjs`: standards-check: passed (central sirloinbh/project-standards@cbbd142)
