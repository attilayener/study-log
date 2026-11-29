# 517 Apply the UI spec and the shared icon map

Part of sirloinbh/project-standards#1221. Compared with design-system v1.1.0 `docs/ui-spec.md` (icons, type scale, spacing steps, radius). Managed files (`components/ui`, `components/layout`, `sign-in.tsx`, `lib/apps.ts` and the other delivered ones) are not edited here.

## Differences fixed

- Icons: the menu imported `NotebookPen`, `CalendarDays`, `ChartColumn` and `Settings2` for meanings the shared map covers; they are now `DayLogIcon`, `CalendarIcon`, `DashboardIcon` and `SettingsIcon` from `lib/icons`. Retrospectives moved from `NotebookText` (a listed alternate of the day log icon) to `ScrollText`, so it differs from Study log. One-off icons (`BookOpen`, `CalendarCheck`, `Code`, `History`, `BellRing`) stay on `lucide-react`.
- Type scale: raw pixel sizes in the screens and in `style.css` are tokens: `text-[13px]` and `text-[14px]` are `text-body-sm`, `text-[15px]` and `text-[16px]` are `text-body`, the stat numbers (`text-[20px] sm:text-[26px] font-semibold`, `text-[26px] font-semibold`) are `text-stat`, and the heatmap labels are `text-body-sm` too (the app keeps its rule of no text under 13px). The phone text area rule is `text-body` (16px, no iOS zoom); its style test checks for it.
- Spacing: half steps and pixel values are 4px steps (`gap-1.5` to `gap-2`, `gap-2.5` to `gap-3`, `gap-0.5` to `gap-1`, `px-2.5` to `px-3`, `py-[9px]` to `py-2`, `gap-[14px]` to `gap-4`, `min-h-[38px]` to `min-h-10`, `size-2.5` and `h-2.5` to `size-3` and `h-3`, and the like).
- Radius: `rounded-[calc(var(--radius)-2px)]` is `rounded-md`, `rounded-[var(--radius)]` is `rounded-lg`, and the 2px to 4px corners of swatches and bars are `rounded-xs` and `rounded-sm`.

## Not changed

- The forms still use the app's own `style.css` for their fields: nine bare `<textarea>` elements (`log-form` and others) and the `.log-form` field look. Moving them to the shared `Textarea`, `Input` and `NativeSelect` is replacing local copies with shared components, tracked in project-standards#1177.
- Chart and layout geometry that is not a type, spacing or radius step: the heatmap cells (`w-[11px]`, `leading-[11px]`), `h-[360px]`, `h-[6.2em]`, `max-w-[960px]` and the 18px native check boxes.
- `sign-in.tsx` (managed) imports `LogOutIcon` from `lucide-react` and `lib/apps.ts` (generated) imports `NotebookPen`; both need a central fix before the icon check is switched on.
- Screenshots: the Playwright specs do not compare images.

## Verification

- `eslint` with a temporary local config that adds `iconImportConfig()` (not committed; `eslint.config.mjs` is managed): no report in the app's own files except the managed `sign-in.tsx` and the generated `lib/apps.ts`.
- Format, lint, typecheck, `standards:check` and the frontend tests (see the PR).
