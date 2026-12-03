# Fix the guidance that said main merges do not deploy (#573)

## Purpose

`AGENTS.project.md`, `skills/study-log-implementation/SKILL.md` and `docs/project-setup.md` said a merge to `main` does not deploy (AWS deployment not connected). That is out of date: `deploy/autodeploy.sh` deploys every CI-green `main` commit and runs new migrations on the production DB (seen on 2026-12-01, deployment 6c24601, status success). An agent trusting the old line could merge a data-dropping migration without a user check.

## Changes

| File                                       | Change                                                                                                                                                                                           |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AGENTS.project.md`                        | The merge paragraph now says merges deploy through autodeploy, migrations run on the production DB, a data-dropping migration needs the user's OK, and the deployment is checked after the merge |
| `skills/study-log-implementation/SKILL.md` | Same statement, plus the post-merge deployment check command; `.claude/skills/` synced                                                                                                           |
| `docs/project-setup.md`                    | Two places (merge rule and merge summary) updated                                                                                                                                                |

`AGENTS.md` (managed file) and the other skills were checked: they do not carry the claim (`std-*` skills only say "if merging main deploys by itself, say so in the PR body", which is correct). Old `docs/changes/` and `docs/daily/` records are not rewritten.

## Verification

See the PR.
