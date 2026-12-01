# ADR 0003 — Custom ticker is dropped, not ported

## Status
Accepted (grill session 2026-11-30)

## Context
The kiosk's production branch (lxcdocker) runs commit 8611aac "Add custom ticker functionality" — ~166 lines modifying custom-scroll-text.mjs, navigation.mjs, two SCSS files, and scroll.ejs. Upstream refactored custom-scroll-text.mjs after the fork point, so a faithful port would fight the new module structure.

## Decision
The custom ticker is dropped entirely in the sync. It is not ported in any form; the post-sync kiosk runs upstream's stock scrolling behavior.

## Consequences
- The ticker commit (8611aac) does not survive the rebase; lxcdocker's surviving delta is only the proxy/CA work (78d236b) plus compose.
- The user accepted losing the ticker's behavior as the price of a low-risk sync.
- If the ticker proves to be missed in practice, it is a fresh feature ticket against the post-sync base, not a rebase rescue.
