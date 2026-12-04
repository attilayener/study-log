# #628 Use the shared Notice where a screen has a message state

Part of project-standards#1177 (second round).

## Change

| File                                                       | Content                                                                                                                                                     |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/exercise-feedback.tsx`, `retrospectives.tsx` | The status paragraph and the conditional alert paragraph become `<Notice notice={notice} />`; the state kind `alert` is now `error` (the kit `NoticeValue`) |

## Notes

- Ten more screens have the same pattern; converting them needs test edits because `Notice` keeps empty live regions in the page. They are left for the sweep card under #1177.
