# 528: Record that Claude in Chrome works on the Mac

Docs only. Issue: [#528](https://github.com/sirloinbh/study-log/issues/528). Follows #526.

## Why

The docs still said Claude in Chrome was not connected on the Mac. On 2026-11-29 the agent checked it and it works.

## What was checked

- `list_connected_browsers` showed two browsers on the Claude account: "MacBook Air" (macOS, this computer) and "Browser 2" (Windows, the earlier PC). The user picked MacBook Air.
- `tabs_context_mcp` listed the tab group, a test tab opened `https://example.com`, and the tab was closed again.

## What changed

- `docs/next-steps/README.md`: user item 1 (connect Claude in Chrome) is removed and the other items are renumbered. The "after item 1" steps are replaced by a "Browser checks" section: screen changes can now be checked with the extension (before, headless Chrome over the DevTools protocol), and which browser to pick.
- `docs/daily/2026-11-29.md`: records the connection and removes the Chrome item from "Not done".

## Validation

No app code changed, so no app tests were added.

- `npm run check`: passed. Prettier and eslint clean, typecheck and build passed. Frontend 822 passed, 3 skipped; backend 270 passed, 0 failed, 54 skipped (DB integration tests: no test DB on this Mac); skill tests passed.
- `node .standards/check.mjs`: passed.

## Review

- Round 1: no blocking findings. Applied two clarity suggestions (who asks which browser to use; the daily note no longer says "item 1" after the renumbering) and recorded the check results here.
