---
name: verify
description: Drive the real app end-to-end — the local game service (src/server/main.ts) plus headless Chrome over its UI; seed and observe through /rpc and the /events state stream, on a throwaway service port so the user's live queues stay untouched.
---

# Verify: drive the live app headlessly

Since 2026-11-05 the engine runs in the LOCAL SERVICE (src/server/main.ts), not
the tab — the browser is a view over an SSE state stream + POST /rpc (see
docs/arch/service.md). typecheck+build alone can't observe behavior;
this recipe drives the REAL service against the REAL game API.

## Setup (once per session)

1. Token: `.env` at repo root, line `TOKEN=...` (gitignored — never commit/echo).
   The service reads it; the browser never needs it (no token-gate bypass).
2. Service: the user's own `npm start` / `npm run dev` on :5173 is LIVE — it
   runs their queues. For experiments that must not touch those, start a
   throwaway service on a spare port with its own storage (no queues → no
   actions; one boot sync ≈ 5 reads):
   `PORT=5199 node --import tsx --experimental-webstorage --localstorage-file=<scratch>/test.db --disable-warning=ExperimentalWarning src/server/main.ts`
   (prod mode serves dist/ — run `npm run build` first; add `--dev` for Vite).
   Never point a test at :5173 unless the user asked to drive their real queues.
3. Browser: system Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`
   (forward slashes from Git-Bash) driven by `puppeteer-core` (install it in a
   scratch dir, NOT the project — keep package.json clean). Chrome's own
   `--headless --dump-dom/--screenshot` hangs on the open SSE stream; use puppeteer.

## The handle

- Boot is done when `.hero` appears (a hero card of the one page, the home since
  task 028) — the tab waits for the service's first snapshot + the catalog before
  rendering anything.
- Tabs are hash routes — switch with `location.hash = "#/items"` (no reload,
  no extra reads): roadmap · bank · items · monsters · achievements · map · sim (an old #/fleet or #/char opens the roadmap).
- The outlook (task 019): two minutes after its first achievements read, with a
  character owned, a smoke-test service starts the outlook's child process too
  (`src/server/outlook-run.ts`, a few minutes of one core below normal priority);
  watch it in `/events` → `outlook` (`state`, `day`, `road`).
- Seed the engine without the UI: since task 109 nothing is exposed but the one-time
  `importLocal`. Who is played comes from the stored config of the throwaway storage
  (`ammo:v1:planner`'s `config.on`, written before the start) or from the scratch copy's
  `stage.json` (`priorities.on`; the service reads it at boot and on every change).

## Zero-call mode: the mock-API preload

`mock-api.mjs` (next to this file) patches `fetch` for every artifactsmmo.com host — the live api. and the sandbox's
api.sandbox., whichever `AMMO_API` names (S10-17); each `[mock]` line names its host:
every GET is served from a saved `/events` snapshot (characters, bank, bank
items; events/pending empty; achievements from an optional `mockAchievements`
array) and every POST (an action) is refused with a 400. The real service then
boots with ZERO game calls — ideal for UI checks. Capture a snapshot with
`curl -s -N --max-time 3 http://127.0.0.1:5173/events` (first `data:` line),
then:
`PORT=5199 MOCK_SNAPSHOT=<snap.json> node --import file:///<abs>/mock-api.mjs --import tsx --experimental-webstorage --localstorage-file=<scratch>/test.db --disable-warning=ExperimentalWarning src/server/main.ts`.
With `AMMO_API=https://api.sandbox.artifactsmmo.com` (the environment or the copy's `.env`) it is a home's boot: the page says
`SANDBOX` and the logs go to `logs/`, not `logs/port-<N>/` (`docs/arch/service.md`).
A started queue pauses on its first action ("mock API: actions refused").
A service on another port writes under `logs/port-<N>/` of its working directory (`ROOT` is the cwd): to write nothing
under the project's `logs/`, run it from a scratch copy (`src/`, `public/data/`, the built `dist/`, `package.json`,
`tsconfig.json`, a junction to `node_modules` — unlink it with `cmd //c rmdir` before deleting the copy), with `TOKEN=mock`
in the environment; copy `logs/journal/<day>.jsonl` into its `logs/port-<N>/journal/` to see real 24-hour cards.

## Observe through the service's state stream (authoritative, no DOM scraping)

- `curl -s -N --max-time 2 http://localhost:5199/events` — the first `data:`
  line is a JSON snapshot of every SYNCED signal: `queues[name]` (items,
  running, live `note`, per-item `done`/`error`), `characters[name]`, `log`
  (activity entries, newest first), `planner`, `bankItems`, …;
  later lines carry only the signals that changed.
- Post-mortem: the raw log, `logs/raw/<YYYY-MM-DD>/<HH>.log` by each line's UTC
  hour (every API call, note change, rpc failure; a per-process tag per service
  start) — a service on another port writes under `logs/port-<N>/raw/`;
  `logs/dev.log` is the archive to 2026-11-21.
- Actions are cooldown-paced (3–25s each). A full bank reset ≈ 5–8 actions ≈
  1–2 min; budget generous timeouts.

## Useful selectors

- The one page (task 028): `.hero` cards (id `hero-<name>`), each saying "played" or
  "switched off (…)" (`.hero-who .small`), `.hero-order li.on` (the rule that took the step), `.act-bar`
  (the last 24 h); the plan's chart `svg.plan-chart`. Tables: `.dt-row`, sortable
  headers `.dt-sort`.
- Selects are `.cp-refine-select` (find the right one by which option values it
  contains, then set value + dispatch `change`).

## Flows worth driving

- Switch one character on (the scratch `stage.json`'s `priorities.on`): expect its queue
  to get the first step's items (`pl:<key>:<i>`: a gear reset, then the field item
  or the craft) and its hero card's Why to mark the rule and show the goal.
- Restart mid-anything (kill the service; the supervisor restarts it): queues must resume (running persisted)
  and the step re-attach (`plan <name>: re-attached …` in the raw log).

## Gotchas

- Pick an idle character (stalest `cooldown_expiration` via one
  `GET /my/characters` with the token) — the user's own open tab may be
  driving others; races are handled (499 retry) but muddy the evidence.
- LIVE SIDE EFFECTS: the reset really banks the character's gold+inventory and
  re-gears it; fights really run. Use a level-1 monster and tell the user what
  moved. Read budget ~300/hr — each boot costs 3 reads; don't loop reloads.
- One boot-time 404 console error (missing asset) is pre-existing noise.
