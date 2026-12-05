# Dashboard KPI cards with sparklines and shared charts (#590)

## Purpose

The overview shows KPI cards with a sparkline, and the two charts use the shared chart components instead of recharts (design-system#122 is still open, so local fallbacks are used; user decision recorded on #586).

## Changes

| File                                                          | Change                                                                                    |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `frontend/src/ui-local/{kpi-card,sparkline,bullet-chart}.tsx` | Local fallbacks, each with a test and a first-line comment naming the design-system issue |
| `frontend/src/stats.tsx`                                      | The four metric cards are `KpiCard`s; sparklines come from the existing `daily` series    |
| `frontend/src/finished-stats.ts`                              | `kpiTrends` builds the cumulative, last-7-days and period series                          |
| `frontend/src/finished-chart.tsx`                             | Shared `BarChart` (total per bar) in a `ChartBoundary`; the busiest-bar sentence stays    |
| `frontend/src/review-rate-chart.tsx`                          | Completion rate as a `BulletChart` against a target of 80%, counts as a shared `BarChart` |
| `frontend/src/use-recharts.ts`                                | Deleted                                                                                   |
| `frontend/src/stats*.test.tsx`                                | The recharts stand-ins are gone; tests read the chart table, the figure and the meter     |

## Decisions

- The stacked chapters/sections bar became one bar of the total, because the shared `BarChart` draws one series. The KPI cards still show the split.
- The review target (80%) is a constant, `reviewTarget`, since the app has no setting for it.
- User decision (via coordinator): remove `recharts`. The hook blocks `npm uninstall`, so the package stays in `frontend/package.json` for now and a follow-up card removes it by hand. Nothing in `frontend/src` imports it.
