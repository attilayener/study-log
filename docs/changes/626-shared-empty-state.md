# #626 Use the shared EmptyState

Part of project-standards#1177 (second round). List-level empty states use the kit `EmptyState` (`headingLevel="h3"`) with the same text.

## Change

| File                                                                                                                                              | Content                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `frontend/src/coding-problem-table.tsx`, `retrospectives.tsx`, `schedule-list.tsx`, `study-history.tsx`, `textbook-contents.tsx`, `textbooks.tsx` | `<p className="status">…</p>` to `EmptyState` |

## Notes

- Inline statuses inside a card or table cell stay as paragraphs.
