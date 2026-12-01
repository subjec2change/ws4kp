# ADR 0002 — Fork CI publishes images under the fork's own namespace

## Status
Accepted (grill session 2026-11-30)

## Context
build-docker.yaml (inherited from upstream) builds multi-arch images and pushes to `ghcr.io/netbymatt/ws4kp` — upstream's namespace, hardcoded at line 26. On the fork this workflow has never actually run (0 runs on record; Actions dormant), so it has been neither useful nor harmful. The fork's real deployment is `docker compose` building from source on the kiosk box; published images are a secondary artifact.

## Decision
Fork CI, when enabled, publishes images under `ghcr.io/subjec2change/ws4kp` (derived from `github.repository`), not upstream's namespace. The image build/publish workflow is restored and corrected rather than deleted.

Final job composition (grill round 2): **static image publish (multi-arch) + server image publish (Dockerfile.server, multi-arch) + lint job.** The Puppeteer smoke harness is deliberately NOT automated — it stays a manual tool (it needs a live server + real network locations and is flaky by design for CI).

## Consequences
- No further writes to upstream's ghcr namespace (which would fail or, worse, corrupt upstream artifacts if it ever did run).
- Published images become a usable fallback deployment for the kiosk, distinct from the compose-from-source path.
- Requires the fork repo to be granted package:push for its own ghcr org/user.
