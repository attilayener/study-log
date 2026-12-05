# Announce the daily goal reached text once (#649)

## Purpose

The goal card showed a completion stamp labelled "Daily goal reached" next to a badge with the same text, so a screen reader read it twice.

## Changes

| File                                         | Change                                                                     |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| `frontend/src/ui-local/completion-stamp.tsx` | `label` is optional; without it the stamp is `aria-hidden` and has no role |
| `frontend/src/study-goal.tsx`                | The stamp next to the badge is decorative                                  |
| tests                                        | The text appears once in the goal card; a label-less stamp is hidden       |
