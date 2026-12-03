# Lazy-load each page and use a route table (#580)

## Purpose

`app.tsx` imported every page statically and repeated the same `<Page>` route eight times, so all pages shipped in the first bundle.

## Changes

| File                                   | Change                                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `lazy-page.tsx`, `lazy-page-parts.tsx` | `lazyPage()` helper: skeleton fallback, two retries of a failed chunk load, then an alert with a "Try again" button |
| `pages.tsx`                            | One lazy export per page and `preloadPages()`                                                                       |
| `routes.tsx`                           | `pages` URLs and the `routes` table (path, title, icon, body, `ownHeader`)                                          |
| `settings-page.tsx`                    | The Settings body (calendar sync and data export) as its own page chunk                                             |
| `app.tsx`                              | Builds the routes and the main menu from the table; preloads the pages when the browser is idle                     |

## Entry chunk size (`npm run build`)

|             | Before                  | After                                                                                                                 |
| ----------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Entry chunk | 876.92 kB (265 kB gzip) | 534.59 kB (167 kB gzip)                                                                                               |
| Page chunks | none                    | study-log-pages, schedules, reviews, textbooks, coding-problems, dashboard, retrospectives, level-page, settings-page |

## Notes

- Level draws its own header (#533), so its route has `ownHeader: true` and is not wrapped in `Page`.
- The heading and server status of each page stay outside the lazy part, so the page title shows at once.
- The old redirects (`/week`, `/twelve-weeks`, `/stats`, `*`) stay in `app.tsx`.

## Verification

- `npm run check` passes. New tests: `lazy-page.test.tsx` (skeleton, retry, failure and retry button, preload) and a direct-URL test for each route in `app.test.tsx`.
- Real browser check at 390x844 and 1440x900: not run in this lane session.
