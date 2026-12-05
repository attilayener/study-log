# #587 Bottom tab bar on the phone

## What changed

- `frontend/src/mobile-nav.tsx` (new): on the phone, five tabs (Study log, Reviews, Schedules, Dashboard, More) along the bottom. More opens a bottom sheet with History, Textbooks, Algorithms, Retrospectives, Level and Settings (the rest of the route table). Hidden from md, where the shared sidebar stays.
- The Reviews tab shows the due-review count. It reuses the count logic of `ReviewBadge`, now the `useDueReviewCount` hook in `use-due-review-count.ts`. The top-bar badge is shown from md only, so the phone has one badge.
- `app.tsx` mounts `MobileNav` after `AppShell`.
- Tests: `mobile-nav.test.tsx`, `ui-local/bottom-tab-bar.test.tsx`; the e2e smoke spec checks phone and desktop navigation.

## Local fallbacks

User decision 2026-12-05: build with local versions until the design-system cards ship.

- `ui-local/bottom-tab-bar.tsx`: design-system#117
- `ui-local/safe-area.tsx`: design-system#117
- `ui-local/bottom-sheet.tsx`: design-system#118 (wraps the shared Sheet)

## Notes

- `AppShell` is managed, so the header menu button (left sheet) still exists on the phone; removing it needs a change in project-standards.
- Sidebar navigation (md and up) is the shared AppShell's own.
