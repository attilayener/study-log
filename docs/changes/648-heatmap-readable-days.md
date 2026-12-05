# Heatmap days readable without a mouse (#648)

## Purpose

Each heatmap cell is hidden from assistive technology and its value was only in a `title` tooltip, so only a pointer could read a day's count.

## Changes

| File                          | Change                                                                                                                                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/src/heatmap.tsx`    | A "List the N days with a finish" disclosure (the shared `Disclosure`, a native `<details>`) lists each day with a finish, newest first, with its chapters and sections. The drawn heatmap is unchanged |
| `frontend/src/stats.test.tsx` | The list has the days in order and is closed by default; with no finished day there is none                                                                                                             |
