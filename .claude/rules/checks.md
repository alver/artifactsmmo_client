---
paths:
  - "scripts/**"
---
# The checks and the harness
- A check never touches `.ammo/` or `logs/`: `scripts/check.mts` runs each in its own process on scratch storage in
  the temp dir, and the harness writes through memory sinks (`t.journal()`, `t.files()`).
- A check is offline: no request to the game; a fixture under `scripts/fixtures/` stands in for the live state.
- A check is `scripts/check-<name>.mts` or `scripts/scenarios/<name>.mts`, found by name; it exits 0 only when it holds
  (3: a `known` scenario reproduced its defect).
- Every scenario ends with the mirror check (the engine's state equals the fake's world); the bounce check and the
  layer check run on every scenario unless it declares `bounces: true` or `expect598: true`.
- A scenario marked `known: "<audit ref>"` must fail; once it passes, the run fails until the marker is removed.
- The fake answers a call it does not implement with an error that ends the scenario.
- `docs/strategy/024/tools/fetch.mjs`, `scripts/fetch-data.mjs` and `scripts/fetch-map-assets.mjs` reach the network:
  only with the task's leave.
- Reference: `docs/arch/checks.md`.
