# 521: Record the first deployment checks

Docs only. Follows #250 and #249, which were closed on 2026-11-29.

## What changed

- `docs/daily/2026-11-29.md`: the health, sign-in, timer and live file checks of #250, what else merged today, and what is still open (shared-aws-infrastructure#53, the server reboot, Claude in Chrome).
- `docs/daily/README.md`: the new entry.
- `docs/next-steps/README.md`: last-updated date, #250 and #221 removed from the user table and the rest renumbered, "After #250" changed to "On the live site", real S3 uploads marked as working, and no open issues.

## Validation

No app code changed, so no app tests were added. `prettier --check`, the relative links in the changed files and `npm run check` were run; results are in the PR.
