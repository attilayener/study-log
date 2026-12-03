# README as a product page (#575)

## Purpose

The README opened with development procedure and versions, had no images, and carried stale statements (project-standards#1303, outline from project-standards#1348).

## Changes

| File           | Change                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `README.md`    | Rewritten with the outline: what and why, screenshots, demo, key features, architecture, technical highlights, run, links |
| `docs/images/` | Three screenshots: dashboard (1440x900), history (1440x900), history (390x844)                                            |

- The procedure (baseline, order of work) lives in the managed `CONTRIBUTING.md` and `AGENTS.md`; the README links to them instead of repeating it.
- Stale statements fixed: "runs without a login" (the server uses the shared sign-in; only local runs have none), the subtree split to private deployment repositories (ADR-0022: this repo is the only source), and the deploy description (autodeploy of every CI-green `main` commit, with migrations).
- Demo: the app is private and has no public demo, so the section says so (decided by the coordinator).

## Screenshots

Taken from the local app with an empty throwaway PostgreSQL filled with sample rows (three made-up textbooks and 50 generated sessions), never the personal database. The automatic capture (project-standards#1304) is not ready; replace them when it is.

## Noticed, not changed

The managed `CONTRIBUTING.md` links to `docs/deployment.md` and `docs/backup-restore.md`, which do not exist in this repository. That is a central fix.

## Verification

- `npm run check`: passed. `node .standards/check.mjs`: passed.
