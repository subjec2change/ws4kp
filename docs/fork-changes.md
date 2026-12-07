# Fork changes — BJC kiosk

This repository is a fork of [netbymatt/ws4kp](https://github.com/netbymatt/ws4kp) maintained for a
fixed-location kiosk installation (BJC, St. Louis MO). Upstream is tracked with a
**reset-and-reapply** sync policy: `main` is rebased onto the upstream tip and the fork's
changes are re-applied on top. The original history is preserved under the `archive/*` tags
(`archive/4.x`, `archive/feat/docker-compose-music`, `archive/personal-weather`,
`archive/marine-forecast`).

**Current sync point:** upstream `main` @ v8.2.4. Deployment branch: `main`.

![Kiosk regional observations screen, St. Louis reporting via KSUS](images/kiosk-regional-observations.png)

## All changes vs upstream

### Deployment & Docker

| Change | Commit |
|---|---|
| `Dockerfile` + `compose.yaml` rewritten for corporate-proxy environments: `HTTP_PROXY`/`HTTPS_PROXY`/`NO_PROXY` respected by npm and at runtime, custom CA bundle trust (`/usr/local/share/ca-certificates`), `wget --no-proxy` healthcheck, kiosk style adjustments, unused default music files removed | `79fb7aa` |
| Healthcheck fix: internal `wget` request runs with proxy disabled (was failing through the MITM proxy) | `f56c808` |
| Publish port **80** (in addition to 8080) so `bjcweather.carenet.org` works without a port suffix | `06a6777` |
| CI builds/pushes to our own GHCR namespace instead of upstream's | `a21d0b3` |

### UI / kiosk look

| Change | Commit |
|---|---|
| Custom corner logo (BJC) restored after upstream sync | `51ca6f9`, `4728887` |
| **"More information" footer link removed** — the link to upstream's GitHub README sat at the bottom of every page; a kiosk display doesn't need it | `7f41b51` |

### Weather display correctness (St. Louis)

These two changes fix the same root cause: the St. Louis area's primary NWS feeds
(KCPS — downtown airport, KSTL — Lambert) intermittently go silent for over an hour,
while KSUS (Spirit of St. Louis airport, Chesterfield) reports reliably every hour.

| Change | Commit |
|---|---|
| **Headline shows the searched city**, not the reporting station's city. Upstream displays the city of whichever station's observation passed the quality gate first (temp + sky text present, ≤1 optional field missing, observation <75 min old), so the headline jumped between airports — e.g. "Spirit Of St Louis" — as feeds went stale. Now: `location.mjs` keeps the NWS `relativeLocation` city and `currentweather.mjs` prefers `weatherParameters.city`; station city is fallback only. Matches the real WeatherStar 4000 behaviour. | `df1a899` |
| **Regional map "St. Louis" tile pinned to KSUS.** The tile was glued to KCPS for its observation and dropped from the map whenever KCPS (or KSTL) went stale. The regional-cities generator (`datagenerators/regionalcities.mjs`) gained an optional `station` field per city in `regionalcities-raw.json` to force the observation station. The tile stays at downtown coordinates with the downtown forecast grid (LSX/93,74) — only its observation source is KSUS. | `f7f69f2` |

## Data generators

`datagenerators/` (fork-owned) regenerates `output/stations.json`, `travelcities.json` and
`regionalcities.json` — the static datasets the client fetches from `/data/*.json`.
Run with `npm run build:stations`, `build:travelcities`, `build:regionalcities`.
`regionalcities-raw.json` now supports the optional `station` override (see above).

## Architecture decisions

Design records for the sync policy, proxy/CA approach, CI namespace and cutover plan are
in [`adr/`](adr/).

## Production deployment

* Host: `docker4dabois` (10.34.116.56), checkout at `/root/ws4kp`, `docker compose up -d`
* Served on ports 80 and 8080; reverse DNS `bjcweather.carenet.org`
* Rollback image: `ws4kp-server:rollback-oct23`

## Updating from upstream

```bash
git fetch upstream
git checkout sync-branch && git reset --hard upstream/main
# re-apply fork changes (see ADRs for the ordered list), rebuild, verify, then:
git push -f origin sync-branch:main
```
