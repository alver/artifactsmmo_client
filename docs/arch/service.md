# The service: browser and server

## The split
- One Node process, `src/server/main.ts` under `tsx`, runs the whole engine and serves the page; the engine left the
  browser tab after repeated tab out-of-memory crashes, so closing or crashing the tab touches no runner.
- The engine modules (`state/`, `api/`, `plan/`, `sim/`, `catalog/`) load on both sides: in the tab for the signals and
  the pure helpers, in the service for real. `IS_SERVER` (`src/lib/remote.ts`, `typeof window === "undefined"`)
  decides what runs where.
- A runner module hydrates from and persists to storage only `if (IS_SERVER)`: `queue.ts`, `planner.ts`,
  `outlook.ts`, `eventorders.ts`, `sim/validate.ts`. In the tab their signals are mirrors.
- `client.ts api` and `client.ts getAllPages` throw in the browser; the token lives in the service alone
  (`ammo:v1:token`); the tab never sets it.
- The tab's only requests are the `GET /events` stream, the catalog files under `/data/` and the one-time `importLocal`
  (`POST /rpc`, below): nothing else is exposed (task 109: the page only shows).

## UI → server: `/rpc`
- An engine function the UI calls starts with `if (!IS_SERVER) return rpc("name", [args]);` and its module ends with
  `expose({ name, … })` (`remote.ts expose`).
- In the tab the call becomes `POST /rpc {fn, args}` and returns a Promise of the server's value; on the server it is
  the real function, so the engine's own callers keep sync semantics.
- The reply is `{value}` or `{error, code}`; an unknown name is an error; a failed call writes one raw line
  (`rpc <fn> failed: …`). The state stream is flushed before every reply, so the caller's next read sees the change.
- `act()` in `src/api/actions.ts` is the one door for every action, so an action needs no wrapper of its own.

## Server → UI: `/events`
- `SYNCED` (`src/state/synced.ts`) lists every server-owned signal the UI reads. A tab that connects to `GET /events`
  (SSE) gets a snapshot of all of them, then each changed one, coalesced over 50 ms.
- An idle service sends an empty message every 15 s; `synced.ts connect` reopens a stream that is closed or silent for
  45 s (it looks every 5 s), and the new stream starts with a whole snapshot.
- `connect()` (called from `main.tsx`) mirrors the messages into the tab's signals and loads the catalog;
  `catalogReady` waits for both.
- A claimed reward is dropped from `pendingRewards` in `apply.ts`, from the echo: the next push would overwrite a
  change the tab made to a synced signal.

## Storage
- Node's built-in `localStorage` (`--experimental-webstorage --localstorage-file=.ammo/storage.db`, SQLite, a quota of
  about 10 MB), so the engine's persistence code is the same on both sides.
- The keys: `ammo:v1:state` (`persist.ts`), `ammo:v1:queue`, `ammo:v1:planner`, `ammo:v1:outlook`,
  `ammo:v1:eventOrders`, `ammo:v1:simdev`, `ammo:v1:token`.
- `.env` `TOKEN` is the token (`process.loadEnvFile`, then `setToken`, which stores it); with none there the stored one is
  used, a line says so; with neither the console and the page say "no token: set TOKEN in `.env` and restart the
  service". `LEADERS` is read from
  `.env` too. `PORT` and `AMMO_API` come from the process's environment; `serve.mjs` puts `.env`'s there when it has none
  (its other lines stay `main.ts`'s, read at each start, so a `TOKEN` changed there is read by the next one).

## The game's address, a home
- `AMMO_API` names the game's address (`client.ts setApiBase`, called by `main.ts` once `.env` is read, before any
  request); unset, `client.ts LIVE_API`. Every request of the service follows it: the actions, the boot's reads, the
  account's rationed reads and the public polls (`api`, `getAllPages` and `publicGet` all prefix `API_BASE`).
- A home is a folder of the code with its own `.env`, `.ammo/`, `logs/`, `dist/`, `public/data/` and `node_modules`: the
  live folder, and the sandbox's `G:\alex\projects\artifactsmmo-sandbox` on port 5174 (`scripts/sandbox/README.md`).
  On a server that is not the live one, the service writes `logs/` as the live one does, whatever its port; it says the
  address in its first console and raw-log line, and sends it as `service.api`, on which the page's header and the tab's
  title say `SANDBOX`. A smoke test differs: the live address (or the `verify` mock of it), a spare port, throwaway
  storage, `logs/port-<N>/`.
- The scripts that name the live address keep it (`scripts/fetch-data.mjs`, `scripts/board/watch.mjs`,
  `scripts/season/final-read.mjs`, `docs/strategy/024/tools/fetch.mjs`); `scripts/sandbox/to-sandbox.mjs` (an `--import`
  preload) sends one to `AMMO_API` when told (the sandbox start's catalog). The scenarios' fake (`scripts/harness/fake.mts`)
  answers `API_BASE`; the `verify` mock every artifactsmmo.com host. The pictures (`util.ts IMG`, `MapView.tsx`,
  `scripts/fetch-map-assets.mjs`) are the site's.
- A one-time import from the browser era: a brand-new service (no `ammo:server:imported` marker, no queues) accepts
  `importLocal` from a tab that still holds `ammo:*` keys (`synced.ts`, on the first snapshot's `_fresh`), writes
  them, then exits so the supervisor restarts it into the imported queues; `ammo:v1:migrated` in the browser stops a
  second import.

## The process
- The live folder (`G:\alex\projects\artifactsmmo`, on `rework`) is where all of this runs; code reaches it only by
  `npm run land` from a copy (`docs/arch/work.md`).
- `scripts/serve.mjs` supervises: it runs the service with the storage flags and restarts it on exit with a doubling
  delay, 1 s to 5 min, reset after 5 minutes of running (every start costs a boot sync).
- Exit code 3 (the port is busy) is final: the supervisor exits too. Exit code 4 is the watchdog's (`planner.ts WEDGE_EXIT`:
  no owned hero acted for 20 minutes, `docs/arch/planner/core.md`): restarted as any exit, its line `[serve] wedged — restarting`.
- A hang is seen from outside (task 126; the watchdog runs on the event loop that hangs). The service sends the supervisor a
  beat over the IPC channel every 15 s from a plain timer (`main.ts`), and one at each decision's start naming its hero
  (`planner.ts setDecideHook`). The supervisor counts its own 5-second ticks since the last beat, not the clock's
  difference (a computer that slept wakes to no kill): 3 minutes of them (5 before a run's first beat: the imports, the
  catalog; `AMMO_HANG_SEC` shortens it for a test) is a hang. It says `[serve] hung — no beat for 3 min — restarting`, runs
  the look (`scripts/service/stack.mjs --pid`: the stacks into `logs/hang/<stamp>.txt`, `.ammo`'s files into
  `.ammo/hang/<stamp>/`, the last three kept; killed after 60 s, and its failure stops nothing), kills the whole tree
  (`taskkill /T /F`: a hard kill runs none of the service's exit handlers, so the outlook's child would live on) and
  restarts it with the doubling delay. The next run gets the hang's facts in `AMMO_HANG` and writes the `hang` record
  (`docs/journal.md`). A spare port's look writes under `logs/port-<N>/hang/`.
- `--watch` (`npm run dev`) restarts the service 300 ms after a `src/**/*.ts` change; `.tsx` and `.css` are Vite's hot
  reload alone. In dev Vite runs inside the service as middleware; `npm start` serves the built `dist/` (a missing
  asset is a 404, any other path the page, no `dist/` a 500 that says to run `npm start`).
- The service binds `127.0.0.1` on `PORT` (5173 by default) before `boot()`, so a second copy dies before it could run
  a second set of runners.
- It exits when the supervisor's IPC channel closes (no orphan runners) and logs an unhandled rejection or uncaught
  exception (a raw line and a `server` record) instead of dying. `Error.stackTraceLimit` is 50; a message's stack is
  written once an hour (`journal.ts stackOnce`), a repeat is its message alone and the next stack counts them.
- Every timer catches its own throw (`journal.ts guarded`): the events' refresh and its orders, the minute's parts (the
  meter's ticks, the status, the bank's view, the day's snapshot, the watchdog), each of the heartbeat's checks and its
  tick, the boot read's claims and bank check, the market's and the raids' reads. A throw is a raw line and a `server`
  record "timer <name>" with its stack once an hour; it stops nothing else, and the timer comes again.
- `/events` and `/rpc` refuse a non-local `Host` or `Origin` (403); `/rpc` takes only a `POST` of `application/json`
  (415 otherwise), which a cross-site page cannot send without a preflight the service never answers.
- At start `main.ts`, in order: reads `.env` and the address, installs the file sinks, watches `stage.json` (`docs/arch/planner/stage.md`), reads the
  commit from `.git` (no child process), hydrates the last 24 hours (`docs/arch/ui.md`) and the fleet's income from
  the journal (`docs/arch/planner/money.md`), sets the catalog's disk reader, sets the token, injects the outlook's runner
  (`docs/arch/outlook.md`), binds, then `boot()` (`docs/arch/sync.md`) and, on port 5173 and not in dev, the leaders'
  read (`docs/arch/data.md`).
- `npm start` for unattended play, `npm run dev` while editing; both take port 5173, so one runs at a time. Local only:
  no deploy, no CI. A smoke test on a spare port is the `verify` skill's (`.claude/skills/verify/SKILL.md`).
- Unattended play runs in the console, `scripts/service/console.mjs` (`scripts/service/README.md`): opened by
  `console.cmd` (a double click) or by the scheduled task `ArtifactsMMO service` 30 s after Alex's logon. It repeats
  `npm start`'s two steps, the build then `serve.mjs`, instead of calling npm (so no "Terminate batch job (Y/N)?"): the
  two go together, a change to one is made to the other. Ctrl+C stops the supervisor and its child and the window
  stays; Enter starts it again (a new build), Q closes the window. Exit code 3 is one line and the prompt, never a
  loop; a failed build leaves its output and the prompt.

## The raw log and the journal
- The raw log (`src/lib/devlog.ts devlog`): every API call (method, path, the body cut at 600 characters, status),
  queue note change, head item transition, activity-log entry, service start and failed rpc, each line stamped with
  its UTC time and the run id (`devlog.ts RUN`, a random tag a process).
- Lines are buffered and flushed every 500 ms into `logs/raw/<YYYY-MM-DD>/<HH>.log` by each line's own time
  (`journal.ts fileSinks`, installed by `main.ts`); `logs/dev.log`, the older archive, gets no line. A write that fails
  is dropped and never breaks a runner; in the tab nothing is written.
- Read the raw log to debug the runners after the fact.
- The journal (task 016): `logs/journal/<day>.jsonl`, one JSON record a line written by the runtime when the thing
  happens, never derived from the raw log (`src/lib/journal.ts journal`); a run's records start with its `boot`.
- The meter sits in `act()`: per character the echoes' cooldown seconds by their reason's group, cut at every step
  and interrupt boundary; every 15 minutes the planner writes a running bucket's meter so far as a `tick` (`meterPeek`), so a
  restart loses only what came after it; two actions alternating 20 times with no unit write one `spin`.
- Beside them: `logs/status.json`, rewritten every minute while anybody is on and at every step and end (older than
  two minutes = the service is down); `logs/world/<day>.json`, the day's World snapshot, on which `decide()` runs alone;
  `logs/market/<day>.jsonl` (`docs/arch/sync.md`); `logs/leaders/` (`docs/arch/data.md`).
- Every record kind, the meter's groups, the status and the snapshot are told field by field in `docs/journal.md`;
  `npm run journal` prints the tables.
- A service on another port writes under `logs/port-<N>/` (a home on another server, `logs/`); the checks and the harness write no file (memory sinks:
  `t.journal()`, `t.files()`).
