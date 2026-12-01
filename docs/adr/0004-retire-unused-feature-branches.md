# ADR 0004 — Retire personal-weather and marine-forecast branches

## Status
Accepted (grill session 2026-11-30)

## Context
- personal-weather: 5 fork commits, 275 behind upstream; touches almanac, extendedforecast, hourly, latestobservations, localforecast, regionalforecast, spc-outlook, travelforecast — the exact set upstream's v8.0.0 rewrite reimplemented. Highest rebase risk in the fork.
- marine-forecast: 2 commits, 793 behind upstream; adds a marine hourly forecast partial and module.
- Neither branch is used on the kiosk, and neither was ever merged upstream.

## Decision
Both branches are retired: tagged for the archive, then deleted. Their content is not ported into the sync.

## Consequences
- Sync risk drops from "rebase everything" to "port the proxy/CA work" — the v8.0 rewrite collisions that made this sync scary no longer apply to anything we keep.
- Archived tags preserve the work for future revival if those features are ever wanted (would be fresh builds on the new base).
