# The service: browser and server

## What this is

A local client for [ArtifactsMMO](https://play.artifactsmmo.com/) (TypeScript + Preact, `@preact/signals` for state).
**One Node service on this PC** (`src/server/main.ts`, run under `tsx`) runs the whole engine — queue runners, the
planner, every call to the game API (`https://api.artifactsmmo.com`, Bearer token from `.env`) — and serves the browser
UI, which is **only a view**. Moved off the browser tab 2026-11-05 after repeated Firefox tab OOM crashes; GitHub Pages
was dropped.

## Commands

**Dev forensics**: the service appends a trace of every API action (method, path, body cut at 600 characters, status),
queue note change, head-item transition, activity-log entry, service start and failed rpc — the raw log — to hourly
files `logs/raw/<YYYY-MM-DD>/<HH>.log` by each line's own UTC time (gitignored; `src/lib/devlog.ts`, sinks in
`src/lib/journal.ts fileSinks`, installed by `server/main.ts`; a per-process tag, the run id, distinguishes service
starts). `logs/dev.log` is the archive to 2026-11-21. Read it to debug runner behavior post-hoc — it is how the
potion-brew bank livelock was caught. **The journal (task 016, schema `docs/journal.md`)**: beside it,
`logs/journal/<day>.jsonl` — one JSON record a line written by the runtime when the thing happens (`boot` with the
commit, every `step` and its `end` with units, wall/running/planned seconds and **the meter**: per character, every
action's echo's `cooldown.total_seconds` by its `reason` group — fight · rest · eat · bank · walk · gear · gather ·
craft · trade · task · other — plus `wait`, counts, XP, drops, potions drunk, food eaten, bank moves, cut at every step
and interrupt boundary in `act()`; `int`/`int-end`, `block`, `flap`, `nostep`, `defect`, `stopped`, `sample`, `slow`,
`event`, `bank`, `ach`, `level`, `pause`, `server`, `config`; task 017: `spend`; task 041: `sale`); `logs/status.json`
rewritten every minute (older than two minutes = the service is down); `logs/world/<day>.json`, the day's World snapshot
(`decide()` runs on it alone). `npm run journal` prints the tables a task's "read the log" section needs. A service on
another port writes under `logs/port-<N>/`; the checks and the harness write no file (memory sinks: `t.journal()`,
`t.files()`).

## The local service: browser ↔ server split

The engine modules (`state/`, `api/`, `plan/`, `sim/`, `catalog/`) are loaded by BOTH sides — the browser for signals
and pure helpers, the service for real — and `IS_SERVER` (`src/lib/remote.ts`, `typeof window === "undefined"`) decides
what runs where. The rules:

- **The tab never runs the engine.** Runner modules hydrate from and persist to storage only `if (IS_SERVER)` (queue,
  planner, event orders, sim/validate); `api()`/`getAllPages()` throw in the browser; the tab holds no token.

- **UI → server:** every engine function the UI calls starts with `if (!IS_SERVER) return rpc("name", [args]);` and its
  module ends with `expose({ name, … })`. In the tab the call becomes `POST /rpc {fn, args}` (it returns a Promise — UI
  callers must not use sync return values); on the server it is the real function, so internal callers keep sync
  semantics. `act()` in `api/actions.ts` is the one chokepoint for every action, so the `actions.*` the UI calls need no
  wrappers of their own. **A new UI-called mutator needs the guard + expose, or it silently runs against the tab's
  mirror.**

- **Server → UI:** `SYNCED` in `src/state/synced.ts` lists every server-owned signal the UI reads; the service sends a
  snapshot on `GET /events` (SSE), then each changed one (50 ms coalesced; flushed before every rpc reply). `connect()`
  (from `main.tsx`) mirrors them and loads the catalog. **A new server-owned signal the UI shows must be added to
  `SYNCED`; the UI must never write one** (the next push overwrites it — e.g. a claimed reward is dropped in `apply.ts`,
  not in the drawer). Pure UI state (`selectedCharacter`, `route`, `panelTarget`, …) stays local.

- **Storage:** Node's built-in `localStorage` (`--experimental-webstorage --localstorage-file=.ammo/storage.db`, SQLite,
  ~10 MB quota), so the engine's persistence code is unchanged. Token: `.env` `TOKEN` seeds `ammo:v1:token` when none is
  stored. One-time migration: a brand-new service (no `ammo:server:imported` marker, no queues) accepts `importLocal`
  from a tab that still has browser-era `ammo:*` keys, then exits so the supervisor restarts it into the imported queues
  (`ammo:v1:migrated` in the browser stops re-imports).

- **Process:** `scripts/serve.mjs` supervises — restarts on exit with a doubling delay (1 s → 5 min; every start costs a
  boot sync, so a crash loop must not spin), exit code 3 (port busy) is final, `--watch` restarts on `src/**/*.ts`
  changes (`.tsx`/`.css` are Vite HMR only). The service binds `127.0.0.1:5173` BEFORE `boot()` (a second copy dies
  before it could run a second set of runners), exits when the supervisor's IPC channel closes (no orphans), and logs
  rather than dies on unhandled rejections. `/events` + `/rpc` reject non-local `Host`/`Origin`; `/rpc` requires
  `application/json` (cross-site requests need a preflight the service never answers) — whoever can call `/rpc` plays
  the account.

## Running

Local only — no deploy, no CI. `npm start` for unattended play (built UI, supervised service), `npm run dev` while
editing. Both use port 5173, so only one runs at a time. The UI bundle ships no token (`.env` is read by the service
only); the base path is always `/`. Shared engine code must not use `import.meta.env` (undefined under tsx) —
`lib/devlog.ts`, `lib/util.ts` and `catalog/load.ts` were de-Vited for that; `catalog/load.ts` takes a disk reader from
the service via `setDataReader`.
