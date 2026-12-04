# Adopt the shared Notice in the remaining message screens (project-standards#1460, study-log)

## Changes

- 17 screens that kept a hand-rolled `role="status"` paragraph and a conditional `role="alert"` paragraph now render the shared `Notice` (both live regions stay in the page, so the first message is announced): calendar-sync, coding-problems, exercise-attempts, exercise-extraction, exercise-review-list, exercise-translation, exercises, important-exercises, key-sentences, reviews, schedule-create-form, schedule-detail, schedule-list, study-history, study-logs, textbook-contents, textbooks.
- `lib/notice-of.ts` maps a screen's own `{ kind: 'status' | 'alert' }` message to the `Notice` value, so the screens' state did not change.
- Tests: `Notice` leaves an empty alert in the page, so `test/alert.ts` (`getAlert`, `queryAlert`, `findAlert`, optionally within a region) sees only alerts that have text; the affected tests use it.

## Left as they are

Static `role="alert"` fragments (a field error shown only on a condition, the extraction error list, the coding-goals messages beside a form) stay, as the card says. coding-goals keeps its own message state because its parent owns it.
