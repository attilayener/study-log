# 524: Clear the uuid advisory that comes in through exceljs

Fixes Dependabot alert #15 (medium): `uuid` before 11.1.1 has no buffer bounds check in v3, v5 and v6 when `buf` is passed. The backend got `uuid@8.3.2` through `exceljs@4.4.0`, which the coding goal xlsx import (`backend/src/coding-goal-xlsx.ts`) uses.

## What changed

- `package.json`: an `overrides` entry `exceljs` > `uuid` `14.0.3`. `exceljs@4.4.0` is still the latest release and asks for `uuid@^8.3.0`, so a newer `exceljs` does not fix it.
- `package-lock.json`: the nested `node_modules/exceljs/node_modules/uuid@8.3.2` is gone. `exceljs` now shares the `uuid@14.0.3` that `@lhci/cli` already used, which is no longer dev-only.

## Why 14.0.3 and not 11.1.1

With `11.1.1`, npm 11 kept the old entry or deduped to the root `uuid@14.0.3` and reported it as `invalid`; the override was never applied. `14.0.3` is already in the tree, so there is one copy and `npm ls uuid` is clean. `uuid@14` is ESM-only; `exceljs` loads it with `require('uuid')`, which Node 24 supports (`require(esm)`), and every runtime here is Node 24.21.0 (`.nvmrc`, `backend/Dockerfile`). To go back, remove the override and run `npm install --ignore-scripts`.

## Validation

- `npm ls uuid`: `exceljs@4.4.0` > `uuid@14.0.3 deduped`, no errors. `npm audit --omit=dev`: 0 vulnerabilities.
- `exceljs` calls only `v4()` (in `lib/xlsx/xform/sheet/cf-ext/cf-rule-ext-xform.js`). A workbook with a data bar rule written and read back by `exceljs` in `backend/` has `{B025F937-...}`-style ids in `sheet1.xml`, so the `require` path works.
- `npm run check` and the Docker build in CI: results are in the PR.
