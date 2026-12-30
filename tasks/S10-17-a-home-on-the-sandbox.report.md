# S10-17 — A home on the sandbox: report

**What Alex does on 01-04**
1. Buy the membership.
2. Paste the sandbox account's token after `TOKEN=` in `G:\alex\projects\artifactsmmo-sandbox\.env`.
3. Double click `G:\alex\projects\artifactsmmo-sandbox\scripts\sandbox\start.cmd`; the page is http://localhost:5174/.

**First, the sandbox's season.** Its `GET /` (12-30 13:48 UTC): version 9.1.1, season 9 "Altar of Sacrifice" (from 2026-10-24) — the live server's own; the season-10 opening cannot be played there until the sandbox moves to season 10. Max level 50, event `new_year_2027`, 6 online. Limits (body): account and token 10/s, 300/h; data 10/s, 200/min, 2,000/h; action 10/s, 100/min, 5,000/h. Headers: `X-App-Version 9.1.1`, `X-Ratelimit-Limit-Hour 2000`, `-Minute 200`, `-Second 10`, 1,956 left that hour.

**The variable, `AMMO_API`** (the process's environment, then `.env`; `main.ts` reads `.env` first, `PORT` still before it, and calls `client.ts setApiBase` before any request; unset: `LIVE_API`).
- Follow it: every request of the service, through `client.ts API_BASE` in `api`, `getAllPages` and `publicGet`. That covers the actions, the boot's reads, the rationed reads, and the events, market, raids and leaders polls.
- Also: `serve.mjs` (it copies `PORT` and `AMMO_API` from `.env` into the environment, never `TOKEN`); `console.mjs` (its title and first line); the fake (`scripts/harness/fake.mts` answers `API_BASE`); the verify mock (every `*.artifactsmmo.com` host).
- Stay live unless told by the preload `scripts/sandbox/to-sandbox.mjs`: `scripts/fetch-data.mjs` (the start tells it), `scripts/board/watch.mjs`, `scripts/season/final-read.mjs`, `docs/strategy/024/tools/fetch.mjs`, `docs/strategy/022/tools/get.mjs`, the market URL in `watch/README.md`, and the old mocks `docs/strategy/116/mock.mjs` and `118/mock.mjs`.
- Not the API: the pictures (`util.ts IMG`, `MapView.tsx`, `scripts/fetch-map-assets.mjs`, `scripts/download-assets.sh`). The tab still makes no request to the game, and shared code reads no `import.meta.env`.

**The home.** `G:\alex\projects\artifactsmmo-sandbox`, port 5174: a clone of the live folder at `b613f8e` (the landed commit; `origin` the live folder, read by a fetch). Its own `node_modules` (`npm ci`), `.env` (`AMMO_API=https://api.sandbox.artifactsmmo.com`, `PORT=5174`, `TOKEN=`), `.ammo/`, `logs/`, `dist/`, `public/data/`; no `stage.json` (the sparse checkout leaves it out, `start.mjs` refuses one).
- On a server that is not the live one, the service writes `logs/` whatever its port, so `npm run journal`, `digest` and `outlook` read it there. A smoke test runs the live address (or its mock) on a spare port and writes `logs/port-<N>/`.
- No leaders' read (port ≠ 5173), no digest task, no board watch. The scheduled task `ArtifactsMMO sandbox` is registered: at logon plus 60 s, `cmd.exe /c …\start.cmd`. Until the token is pasted, each logon shows the line "no token" in a window that waits for a key.
- Fresh storage plays whoever `config.on` holds: the defaults, First … Fifth with their roles.

**The account's script** (`scripts/sandbox/account.mjs`; paths from the sandbox's `/openapi.json`).
- Paths: `GET /`, `GET /my/details` (`member`), `GET /my/characters`, `GET /characters/{name}` (404 means free), `POST /characters/create {name, skin}` (`men1`…`women2`), `POST /sandbox/reset_account` (no body). Only the sandbox's own address is accepted.
- Names: the engine keys a hero by its name only in `config.roles` and `config.on`. If First … Fifth are taken there, `--create` uses one suffix for all (`_sb`, then `_sb2`, `_sb3`). It then writes the home's config (`ammo:v1:planner`): the suffixed five on with their places' roles, the live names off.
- It also writes that config when the account already holds some of that suffix's five, and makes the missing ones. Characters of other names: a line says none would be played, and the start stops.

**The proofs** (offline, `D:\Temp\s10-17`).
1. Unset, before (`b90469e`) and after, each booted 100 s on the mock: the same 14 (method, path) pairs, the same GET counts per path, the same first 12 GETs in order. Refused `POST`s came to 332 before and 260 after; that is the timing of the queues' retries.
2. Set: all 234 requests went to `api.sandbox`, none to the live host. Tab and header: `ArtifactsMMO SANDBOX`. The console's and the raw log's first lines name the address. Logs were in `logs/`. A suffixed five (`First_sb` …) were played, with roles.
3. Refusals, one line each — start: an unset, live, trailing-dot or garbage address, port 5173, an empty token, a `stage.json`; account: the live address, `--reset` without `--yes` (it said what it erases, no `POST`), foreign names; update: not a home, a change of its own. On a scratch mock of the sandbox, these all ran end to end: create with a suffix; a 30 s outage waited out; the catalog fetched with its manifest relabelled; `update.cmd` fast-forwarding over a commit that touches `stage.json` (it stayed out).
4. The home was built and booted with `TOKEN=mock` on 5174 for 2 min, beside the live service on 5173. Its 405 mock requests all went to the sandbox, the page said SANDBOX, and the logs were in its `logs/`.
   Then its `.ammo/` and `logs/` were removed; `.env` keeps `TOKEN=` empty. The live folder: the same `git status`, `HEAD` and `index` untouched.
5. One `GET /` (above) and `/openapi.json`. 6. The gate: 301 ok; the UI built into a temp directory; the review, one round.

**A slip, mine.** At 14:02 UTC a scratch boot had `AMMO_API` only in its `.env`, and I started `main.ts` directly. The old mock matched hosts from the environment, so the boot's reads went to the real sandbox with the bearer `mock`; it answered `452 Invalid token`. The mock now answers every `*.artifactsmmo.com` host.

**Not tried without a token:** where the sandbox's token comes from (its page does not say); membership (451); whether First … Fifth are free there; the default skins; Reset Account; real play there. `register.ps1 -Sandbox` was registered, but the task itself was not run, and `start.cmd`'s console window was not opened (`console.mjs`'s first line and the home's build and supervisor were run).

**Restart:** none needed. The landing said "a restart is due" because `src/` changed, but with `AMMO_API` unset the live service does the same before and after (proof 1).

Run: 14:44–15:52 (local, 12-30) · claude-opus-5-5 · gate 1 run, 859 s · review: 20 findings, 11 repaired / 9 answered
