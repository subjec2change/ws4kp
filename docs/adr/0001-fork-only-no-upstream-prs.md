# ADR 0001 — Fork-only policy: no pull requests upstream

## Status
Accepted (grill session 2026-11-30)

## Context
The fork's genuinely novel work is the proxy/CA Docker support (commit 78d236b). Upstream (netbymatt/ws4kp) lacks it. A decision was needed on whether to offer it upstream.

## Decision
No pull requests will be opened against netbymatt/ws4kp. All fork-specific work (proxy/CA support, compose configuration, and any future divergences) stays in the fork.

## Consequences
- Fork commits are not shaped for upstream acceptance (style/ABI constraints relaxed).
- Every upstream sync carries the cost of re-porting fork-only work on top.
- If upstream adds proxy support later, the fork's copy may be retired at sync time.
