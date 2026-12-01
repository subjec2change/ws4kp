# ADR 0005 — main is the deployment branch; cutover is blue/green

## Status
Accepted (grill session 2026-11-30)

## Context
Production on docker4dabois deploys from the lxcdocker branch. After the sync (ADR 0001–0004), lxcdocker's only surviving delta is the proxy/CA work, which is re-applied onto the new main — leaving lxcdocker with nothing. The kiosk box runs docker compose with `restart: always`; the kiosk browser is a separate device pointed at `:8080`.

## Decision
- **main becomes the deployment branch.** lxcdocker is archived (tag, not pushed-delete until after cutover) once production is verified on the new main.
- **Cutover is blue/green on the box:** the new image is built on docker4dabois and run in parallel on port 8081 beside the current 8080 container; the kiosk is verified against 8081 (automated checks + user eyeball); then 8080 flips over. The pre-sync image (built 2026-10-23) is kept tagged for instant rollback.
- **Acceptance gate before the flip:** (a) build passes with proxy/CA, (b) new container serving on 8081, (c) live-data curl through the real MITM proxy with the kiosk's coordinates, (d) smoke harness clean, (e) user visual check, (f) 24h observation after the flip.

## Consequences
- The kiosk URL never changes (same port, same box) — only the image behind it.
- Rollback is `docker compose` pointing at the preserved image; no rebuild needed.
- A failed cutover costs at most a port re-point; the old container never stops until the new one is proven.
