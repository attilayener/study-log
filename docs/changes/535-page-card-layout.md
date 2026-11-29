# 535: Page card layout on Algorithms, Settings and two Dashboard views

Issue: [#535](https://github.com/sirloinbh/study-log/issues/535). Found in the live-site screen check of 2026-11-29 (Claude in Chrome).

## Problem

On Algorithms, Settings and the Week and 12 weeks views of the Dashboard, cards touched each other with no gap, were 1088px wide on a 1440px screen instead of 960px, and had 24px headings instead of 16px. The page container rule in `frontend/src/style.css` (`grid max-w-[960px] gap-5`, `h2` at `text-body`) listed only `.study-logs, .textbooks, .stats, .retrospectives, .schedules, .reviews`.

## Changes

- `style.css`: the container rule and its `h2` rule also list `.coding`, `.settings` and `.dashboard-view`.
- `app.tsx`: the Settings page content is wrapped in `<div className="settings">`.
- `dashboard.tsx`: the Week and 12 weeks views are wrapped in `<div className="dashboard-view">`.
- `style.css`: `.coding > [role='status']:empty` is `absolute`. Algorithms keeps its status line mounted (for screen readers), and an empty grid item still takes a 20px gap, which put the first card 20px lower than on the other pages. A negative bottom margin was tried first in the browser; it does not shrink a grid row below zero, so it had no effect.

## Tests

- `app.test.tsx`: "every page puts its cards inside a page container (#535)" renders each page and view and checks every `main .card` is inside a container class. The fake API now also answers the four `/api/coding/*` reads, and the file stubs `ResizeObserver` (the Radix checkbox on Algorithms needs it; `src/test/standard-setup.ts` has the same stub but is not loaded by this app's `setup.ts`).
- `style-rules.test.ts`: the container and heading rules list the page wrappers, and the empty status rule is `absolute`.
- Both new tests fail with `app.tsx`, `dashboard.tsx` and `style.css` reverted, and pass with the change.

## Browser check

Before merging, on the live site at 1440 wide, the new rules were added to the page from the browser (copied from the deployed rule with the three classes added) and the wrappers were added by hand. Algorithms: six cards 960px wide, 20px apart, 16px headings, first card at the same top (169px) as the other pages. Settings: two cards 960px, 20px apart, 16px headings. Week view: card 960px, 16px heading. The 12 weeks view uses the same wrapper and was not measured before the merge. After the merge deploys, the real build is checked at 1440 and 390 wide; that result goes in the daily note.

## Checks

`npm run check`: passed. Prettier and eslint clean, typecheck and build passed. Frontend 828 passed, 3 skipped; backend 277 passed, 0 failed, 55 skipped (DB integration tests: no test DB on this Mac); skill tests passed.

## Review

- Round 1: no blocking findings. Applied: a comment that the container list and the `h2` list must stay the same, and the note above that the 12 weeks view was not measured before the merge. Not changed: the Level page (#533, #534) uses the shared `Card` component with its own header instead of the `.card` class, so it is outside this rule; it is looked at in the deployed check. The style-rule helper that finds a rule by its utilities, the duplicated `ResizeObserver` stub (the shared `standard-setup.ts` is not loaded by `setup.ts`), and the 28px under the heading in the `grid gap-3` Algorithms cards are left as they are.
