# Show chapters and sections as stacked parts in the finished trend chart (#647)

## Purpose

#635 moved the finished trend chart to the shared `BarChart`, which draws one series, so the chapters/sections split was lost. This brings it back.

## Changes

| File                                          | Change                                                                                        |
| --------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `frontend/src/ui-local/stacked-bar-chart.tsx` | Local fallback (design-system#122): two stacked parts, a legend, and a table with two columns |
| `frontend/src/finished-chart.tsx`             | Uses it; the busiest-bar sentence and the unit buttons are unchanged                          |
| `frontend/src/stats.test.tsx`                 | Rows now read `label:chapters:sections`; the table has both columns                           |
