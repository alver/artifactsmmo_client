# Static data, the atlas, the leaders

## The static catalog
- `public/data/*.json` is a committed snapshot of the game's static data: items, maps, monsters, resources, npcs (each
  with its trades), npc_items, effects, achievements, tasks, task_rewards, events, badges, and `manifest.json` (when
  it was fetched, the counts, the server's version and season).
- `src/catalog/` loads it once into typed `Map`s (`catalog/index.ts loadCatalog`) and answers sync lookups (`item()`,
  `monster()`, `mapAt()`, `tileAt()`, `itemName()`, …) that return `undefined` before the load.
- The tab fetches `/data/<name>.json`; the service reads the disk (`load.ts setDataReader`, set by `main.ts`), so the
  shared loader needs no Vite.
- A drop `catalog/index.ts UNREAD_DROPS` names is left out of every monster's and resource's drop table at load: the Shattered
  Star's `star_dust` (9.1, to 2027-01-17), which every monster and resource drops (1 in 100 a fight, 1 in 200 a gather) — nobody
  hunts it, no bag's room or fare share counts it, no World of before the event moves; the event's own rule spends what comes
  (`docs/arch/planner/order.md`, rule `star`). The file keeps it; the page lists no such drop.
- A missing catalog file falls back to the API's paginated read (`load.ts loadCatalogFile`); a generated file with no
  API counterpart (the atlas, the manifest) is `null` when missing (`load.ts loadOptionalFile`).
- `public/assets/` (map tiles and icons, committed) is served locally. Most `<img>`s fall back to the CDN
  (`assetFallback`), but the map tiles in `MapView` have no fallback: they ship in the build or the map renders blank.

## A new season
- `node scripts/fetch-data.mjs [outDir]` re-snapshots `public/data/*.json` and `manifest.json` from the API's public
  data endpoints (no token; a 429 is retried five times). The maps come as they stand: an event up at the fetch puts its tile in
  (12-22: the Nomadic Merchant at (3, 2), map 382); such a tile is put back to the committed one, the event's own map is
  `events.json`'s. Fetch into a temp directory and read the diff first. Inside a season a file keeps the committed order, its new codes
  after it: the catalog's order breaks ties (9.1.1 reordered the items, and a why's list of pieces moved).
- `node scripts/fetch-map-assets.mjs` fetches the map tile art, one PNG a distinct `skin` of `maps.json`, into
  `public/assets/maps/`; files already there are skipped.
- `npm run assets` (`scripts/download-assets.sh`) downloads every icon the catalogs name into
  `public/assets/<kind>/`: resumable (present files are skipped), 16 at a time, each checked to be a PNG; a code with
  no art on the CDN is left out.
- `npm run atlas` regenerates the atlas, about 6 minutes; run it after `fetch-data.mjs`, and after a change of the
  simulator or the set solve.

## The atlas
- `public/data/atlas.json`, committed; its type and accessors in `src/catalog/atlas.ts` (`atlas()`, `atlasItem`,
  `atlasMonster`, `bandOf`), loaded with the catalog but optional (`loadOptionalFile`, no API fallback).
- The planner's core reads it (`consumables.ts`, `cost.ts`, `decide.ts`, `forward.ts`, `gear.ts`, `train.ts`), and so
  does `check-planner`.
- Generated offline by `scripts/atlas.mts` with `scripts/atlas/model.mts`, `combat.mts` and `econ.mts`
  (`npm run atlas`, about 6 min, on a storage file of its own, `.ammo/atlas.db`).
- Hypothetical characters (`combat.mts hypo`: base HP 115 + 5 × level, every skill at the level, no initiative of
  their own, so `stats.ts BASE_INITIATIVE`) fight every monster but the raid bosses with the client's own
  `bestInSlot` and `simulate`.
- A target is admitted as a fight step is: a rolled win rate at least `bis.ts MIN_WIN`, no timeout; its kill seconds
  are the expected seconds a win (a loss rests from 1 HP; the atlas has no places, so no way back).
- Items are in obtain tiers (`model.mts`): 0 core (map nodes, normal monsters), 1 plus (tasks crystals, gems, gold,
  rare drops, level achievements), 2 special (events, bosses, keys), 9 no source.
- The pools are progressive: an item counts at level L only once the same tier's gear beats every monster its recipe
  needs drops from.
- It holds: per monster the lowest level each tier wins and is admitted at, and a kill's seconds; per level 1–49 the
  best XP target per tier and the plus tier's set against it (`path`); per band the loadout the band-end solves pick
  most (`bands[].loadout[tier]`); per item its tier, flags, required skills and monsters, work seconds and first level
  per tier (`availAt`); the crafts' and gatherings' training rows; per tier the level each monster is unlocked at; the
  Tasks Trader's `coinPrices`; the events.
- `check-atlas` holds its known numbers (`docs/arch/checks.md`).

## The leaders' base (`docs/strategy/024/`)
- Public reads (no token) of the top 25 accounts by achievement points and this account (`alverus`): each fleet and
  every achievement with its progress, byte for byte under `snapshot/<UTC stamp>/`, every request a line of
  `requests.log`. `docs/strategy/024/README.md` says what every file holds; nothing in it changes the engine.
- `docs/strategy/024/tools/fetch.mjs` is its only file that reaches the network: `--cap` (lines of the log, which
  counts every request ever made; 150 by default), `--top`, `--me`, `--accounts`, `--only characters`; a new stamped
  folder a run, one request at a time at least 1.3 s apart; a 429 stops it.
- `docs/strategy/024/tools/build.mjs [<snapshots dir> [<out dir>]]` builds `base/` (`characters.jsonl`,
  `accounts.jsonl`, `achievements.jsonl`) from the snapshot folders alone — `docs/strategy/022/snapshot/` and every
  `docs/strategy/024/snapshot/<stamp>/`, then a given directory's reads; the same input gives the same bytes.
- `docs/strategy/024/tools/stats.mjs [<dir> [<out dir>]]` prints the tables (a)–(h) and writes them to `tables/2*.md`;
  given a directory, it reads that directory's base, writes its tables there, and adds table (i), the days.
- `docs/strategy/024/tools/model.mts` (`node --import tsx`, by hand) runs the leaders' characters through this fleet's
  stat arithmetic, simulator and XP pick, and this fleet's five the other way (`tables/3*.md`, from the newest
  `logs/world/` snapshot); its rule is `reach.ts admitted`.

## The daily read (`src/state/leaders.ts`)
- The service reads the leaders once a UTC day at 12:22 (task 025): the leaderboard's first page, its first 25
  accounts and this one, each one's characters (all of them first: one moment), then each one's achievements (one
  page) — 53 requests.
- `main.ts` starts it, but not for a dev service, a port other than 5173, or `LEADERS=off` in `.env`. Its first look
  comes `FIRST_MS` (2 min) after the start, then at 12:22 UTC, at most `TICK_MS` (1 h) apart.
- Public GETs (`client.ts publicGet`) against the `data` bucket, one at a time at least `GAP_MS` (1.3 s) apart, each
  once no `api()` call is in flight (`client.ts accountIdle`, waited for 10 s at most); at most `leaders.ts CAP` (60) a
  UTC day. A 429, a 5xx or no answer ends the day's read.
- The bodies go byte for byte into `logs/leaders/<stamp>/` (024's file names), a line a request into
  `logs/leaders/requests.log`, and a `leaders` journal record ends it — through the journal's file sinks
  (`journal.ts writeLeaders`; the harness: a Map).
- The newest stamped folder decides whether today was read: a service down at 12:22 reads in its first minutes, a
  restart does not read twice (but a day whose first request failed left no folder, so a restart that day reads).
- `npm run leaders` runs `build.mjs` and `stats.mjs` on `logs/leaders` (`logs/leaders/base/`, `logs/leaders/tables/`,
  table (i) included); with no argument the two rebuild 024's committed `base/` and `tables/`, the same bytes.
- Scenario `leaders-daily` (`docs/arch/checks.md`).

## The board watch (`scripts/board/`, task 026)
- A raw read of the leading accounts every two hours, kept on disk for the planning chat; the scripts after it take the
  reads apart and make tables. Standalone: nothing of `src/`, no dependency, no token, `.env` never read.
  `scripts/board/README.md` is its manual.
- `node scripts/board/watch.mjs [--no-guard] [--dry] [--home <dir>]`: one read, then exit — `GET /` (the season), the
  accounts' ladder (every page) and the combat characters' ladder (at most 10 pages); the pick: the leaders of
  `logs/board/leaders.json`, positions 1–50 (while the 50th has no point, the 50 best `total_xp`), every account
  within 10 positions of `alverus`, `alverus`, the accounts once read, at most 80; each one's characters (all of them
  first), the online list, the members' counters, each one's achievements (every page); the cards, the offerings and
  the raids once a UTC day, the raids' ladders, the exchange's stats and the active events every read, the eight
  skills' ladders once a UTC day.
- `/accounts/…` is its own bucket (300 an hour, not visibly counted down); every other path the data bucket (2,000 an
  hour, 200 a minute, shared with the service's polls). One request at a time, at least 1.3 s from start to start, at most
  600 a read, 30 s each; a 429, a 5xx or no answer ends the read (not retried), any other non-200 is noted and skipped;
  past 15 minutes no request is started. On 12-27: 63 accounts (24 members), about 270 requests in 6 minutes, the day's
  first about 420 in 9 minutes.
- On disk: every 200 body gzipped under `logs/board/<YYYY-MM-DD>/<HHMM>Z/` (a read with no 200 leaves no folder), about
  1.3 MB a read; `logs/board/reads.jsonl`, one line a run (the README lists its fields).
- The guard: a run within 90 minutes of a read's start (the newest read line, or the newest read folder, so a read
  still running counts) writes a `skipped` line and exits; `--no-guard` lifts it.
- Exit 0 for a whole read or a skip, 2 for a read that ended early (429, 5xx, no answer, the cap, 15 minutes), 1 for a
  crash.
- The schedule: the Windows task `ArtifactsMMO board watch`, registered, re-registered or removed (`-Remove`) by
  `scripts/board/register.ps1` — every 2 hours on even UTC hours, a missed start run as soon as possible, stopped after
  25 minutes, never two at once. It runs only while the user is logged on.
- The seasons (`season.mjs`): a read's season is its `GET /`'s; each season is its own dataset, season 9's in
  `logs/board/{derived,roads,counters,book}`, a later one's in `logs/board/s<N>/`. Every script below takes `--home <dir>`
  (a scratch copy of the board) and `--season <n>` (default the newest).
- `run.vbs` starts `watch.mjs` with no window, then, not waited for, `derive.mjs && (roads.mjs & counters.mjs &
  view/build.mjs & book.mjs)`: a failure there changes neither the read nor its exit code, and a failed step leaves the
  ones after it to run. On season 9's 396 reads: the book 1.3 s.
- `derive.mjs [--all]`: every whole read (every picked account read, not stopped, at least 90 minutes after the read kept
  before it) becomes one small file a read, `<dataset>/derived/reads/`, holding what changed since the read before; a
  read already derived is not opened again (`--all` derives them all again). From those files the page's data
  (`<dataset>/derived/data.js`) and the planning chat's summary (`<dataset>/derived/summary.json`, at most 1 MB).
- `roads.mjs`: every character's way up as tables (`<dataset>/roads/`) and the leaders' list (`logs/board/leaders.json`);
  `counters.mjs`: the members' counters as tables (`<dataset>/counters/`); `view/build.mjs`: the page into
  `logs/board/view/` (`index.html`, `file://`, no network).
- `book.mjs` (S10-15): the book of the day into `<dataset>/book/` — `<dataset>/book/day.md` (where we stand against the season's
  fastest quarter, the road to the next milestone and the one after, that road as a stage of `stage.json` and against
  the stage in force, the season's firsts of the last 24 h, each shape's milestones; at most 200 lines and 25 KB),
  `book.json`, `<dataset>/book/next-stage.json` and `days/<UTC day>.md` (the day's last page, kept). `--to <day>/<HHMM>Z` cuts the
  reads, `--stage <file>` (default the project's `stage.json`). It never writes `stage.json`.
- `node scripts/board/verify.mjs` replays the derived files against every raw read, field by field (exit 1 on a
  mismatch).
