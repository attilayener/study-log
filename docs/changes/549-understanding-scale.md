# 549: Understanding shown as a visual 1-5 scale

Issue: [#549](https://github.com/sirloinbh/study-log/issues/549) (parent #546).

## What changed

- `frontend/src/understanding-picker.tsx` (new): `UnderstandingPicker` is a group of five native radio buttons, each with a five-step bar filled up to its level and its label (`understandingLabels`). Arrow keys and screen readers work as for any radio group. "Clear understanding" returns to no answer. `UnderstandingBar` is the bar alone (hidden from screen readers; the level is also text).
- `frontend/src/study-log-form.tsx`: the Understanding dropdown is replaced by the picker.
- `frontend/src/study-log-item.tsx`: a saved log shows the same bar before "Understanding N/5".
- `frontend/src/style.css`: `.log-form` aligns its cells to the top. The "Now" buttons from #548 made the Start and End cells taller, and Study date and Status sat lower than them at 1440 wide; this fixes that.
- The saved value is unchanged: `understanding` is 1 to 5 or `null`.

## Validation

- `frontend/src/study-logs.test.tsx` updated: the five levels and labels, nothing picked at first, picking and changing a level saves `understanding` 4, editing a log shows its level, Clear saves `null`, and all controls are locked while a save is in flight (the control count went from 10 to 14 because five radios replace one select).
- Screen check in a real browser: at 390x844 the five rows are 44px tall, no sideways overflow, the chosen level is highlighted; at 1440x900 the rows fill the card and Study date, Start, End and Status line up at the same top; a saved log on History shows the bar next to "Understanding 4/5".
- `npm run check`: see the PR.
