# The sandbox's home (S10-17)

A second home of the service, `G:\alex\projects\artifactsmmo-sandbox`, plays the game's sandbox server
(`https://api.sandbox.artifactsmmo.com`, members only) while the live folder plays the live game. Same code (`rework`), its
own everything else.

## On 01-04
1. Buy the membership.
2. Paste the sandbox account's token after `TOKEN=` in `G:\alex\projects\artifactsmmo-sandbox\.env`.
3. Double click `G:\alex\projects\artifactsmmo-sandbox\scripts\sandbox\start.cmd`; the page is http://localhost:5174/.

The start makes the five (when the account has none), brings the sandbox's catalog, builds the page and opens the console
titled `ArtifactsMMO sandbox`. At each logon after that the scheduled task `ArtifactsMMO sandbox` runs the same start.

## The home
- A clone of the live folder's repository on `rework` (its `origin` is the live folder: a fetch only reads it). Its own
  `node_modules` (`npm ci`), `.env`, `.ammo/`, `logs/`, `dist/` and `public/data/`; no `stage.json` (the opening is played
  with no stage until 30). The live folder shares nothing with it but the commits it fetches.
- `.env`: `AMMO_API=https://api.sandbox.artifactsmmo.com`, `PORT=5174`, `TOKEN=`. `AMMO_API` sends every request of the
  service there (`src/api/client.ts API_BASE`); `serve.mjs` takes `PORT` and `AMMO_API` from `.env` when the environment
  has none, `main.ts` reads `TOKEN` at each start.
- A home writes `logs/` as the live service does in its folder (on a server that is not the live one, whatever the port):
  `npm run journal`, `npm run digest` and `npm run outlook`, run in the home, read it there. A smoke test (the
  `verify` skill) runs the live address, or the mock of it, on a spare port with throwaway storage and writes
  `logs/port-<N>/`. No leaders' read (port 5174), no scheduled digest, no board watch.
- The page's header and the tab's title say `SANDBOX`; the console's first line and the raw log's first line of a run
  name the address.
- A fresh storage plays the five: the planner plays whoever `config.on` holds, and the defaults hold First … Fifth with
  their roles (`config.ts DEFAULTS`). When the server has those names taken, `--create` makes the five with one suffix
  (`First_sb` …) and writes the home's config: each on, with the role of its place.

## The files
| File | What it does |
|---|---|
| `start.cmd` | `start.mjs`, then the console in a window of its own (`scripts\service\console.mjs`); a refusal keeps the window |
| `start.mjs` | Refuses the live address, port 5173, an empty token; `account.mjs --create`; the catalog (`scripts/fetch-data.mjs` through `to-sandbox.mjs`) when `public/data/manifest.json` names another address, version or season than the sandbox's `GET /` |
| `account.mjs` | The server, the account, its membership, its characters; `--create` the five where there are none; `--reset` the sandbox's Reset Account (`--yes` to erase). Refuses the live address |
| `to-sandbox.mjs` | `--import` preload: a script's fetch to the live address goes to `AMMO_API` — how the catalog's fetch, the season's scripts or the board watch are told |
| `update.cmd` | The home to `rework`'s top: `public/data` back to `rework`'s, a fast-forward only, `npm ci` only when `package-lock.json` changed |

## Reset and begin again
Ctrl+C in the console (the service stops), then in the home:
`node scripts\sandbox\account.mjs --reset` says what it erases; `--reset --yes` erases it. Delete the home's `.ammo\` (and
`logs\` if wanted), then double click `start.cmd`: the five are made again.

## Update
Ctrl+C in the console, double click `scripts\sandbox\update.cmd`, then Enter in the console (it builds and starts again).

## Stop it for good
Close the console (Q), then `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\service\register.ps1 -Sandbox -Remove`
in the home, and delete `G:\alex\projects\artifactsmmo-sandbox`. Register the task again with the same line without
`-Remove`.
