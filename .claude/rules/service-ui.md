---
paths:
  - "src/server/**"
  - "src/lib/remote.ts"
  - "src/state/{synced,store}.ts"
  - "src/ui/**"
  - "src/{app,main}.tsx"
---
# The service and the tab
- The tab holds no control: a new switch or number is a `stage.json` field the planning chat edits, never a control of the page;
  the tab calls nothing of the engine (`importLocal`, the one-time migration, aside).
- Pure UI state (`selectedCharacter`, `route`, `panelTarget`, …) stays local; it is never in `SYNCED`.
- The tab holds no token and the UI bundle ships none: `.env` is read by the service only.
- The service binds `127.0.0.1` before `boot()` (a second copy dies before it runs a second set of runners);
  `/events` and `/rpc` reject a non-local `Host` or `Origin`, and `/rpc` takes only `application/json`:
  whoever can call `/rpc` plays the account.
- `scripts/serve.mjs` restarts the service with a doubling delay (1 s to 5 min): every start costs a boot sync,
  so a crash loop must not spin. Exit code 3 (port busy) is final.
- The service's beat to `serve.mjs` (`main.ts`) stays a plain 15-s timer: 3 minutes with none is a hang — its
  stacks taken, its whole tree killed, restarted (task 126).
- The page computes nothing of the plan: the Roadmap is drawn from synced signals only.
- Nothing on the page reads the 4 Hz clock (`now`) but the cooldown ring and the event timer.
- The Monsters tab runs the bank's set solve for one monster on demand, never for every row.
- Map tiles in `MapView` have no CDN fallback: they ship in `public/assets/` or the map renders blank.
- An access gate the achievements cannot settle is unknown (`null`): the server stays the judge, never hard-block on it.
- Reference: `docs/arch/service.md`, `docs/arch/ui.md`.
