# 550: Goal achieved shown as two visible buttons

Issue: [#550](https://github.com/sirloinbh/study-log/issues/550) (parent #546).

## What changed

- `frontend/src/goal-picker.tsx` (new): `GoalPicker` is two native radio buttons, Achieved (check icon) and Not achieved (cross icon), so arrow keys and screen readers work. A radio cannot be switched off by clicking it, so pressing the chosen button again clears the answer (None). `GoalIcon` is the icon alone, hidden from screen readers; the words stay beside it so color is never the only signal.
- `frontend/src/study-log-form.tsx`: the Goal achieved dropdown is replaced by the picker.
- `frontend/src/study-log-item.tsx`: a saved log shows the same icon before "Goal achieved" or "Goal not achieved". The Understanding and Goal answers are now separate spans, with the same visible text as before.
- The saved value is unchanged: `goalAchieved` is `true`, `false` or `null`.

## Validation

- `frontend/src/study-logs.test.tsx` updated: two radios, none picked at first, picking and changing saves `goalAchieved` `false`, editing a log shows `true`, pressing the chosen button again saves `null`, and all controls are locked while a save is in flight (control count 15).
- Screen check in a real browser: at 390x844 both buttons sit side by side (44px tall, 116 and 142 wide) with no sideways overflow; at 1440x900 the same, and pressing the chosen button twice goes chosen, cleared, chosen; a saved log on History shows the cross icon with "Understanding 3/5 · Goal not achieved".
- `npm run check`: see the PR.
