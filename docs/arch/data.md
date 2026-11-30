# Static data, the atlas, the leaders

## Static catalog

`public/data/*.json` is a committed snapshot of the game's static data (items, maps, monsters, resources, npcs, …).
`src/catalog/` loads it once into typed `Map`s and exposes sync lookups (`item()`, `monster()`, `mapAt()`, `tileAt()`,
`itemName()`, …) that safely return `undefined` before load. `public/assets/` (map tiles + icons, committed) is served
locally; most `<img>`s fall back to the CDN via `assetFallback`, **but map tiles in `MapView` have no fallback** — they
must ship in the build or the map renders blank.

## The atlas

The Roadmap tab (`#/roadmap`: milestones to Lv 40, next steps, fleet analysis — `src/plan/roadmap.ts`,
`src/plan/fleetcheck.ts`, `src/state/roadmap.ts`, `ui/RoadmapTab.tsx`, `ui/roadmapText.ts`, `scripts/check-roadmap.mts`)
was deleted in task 018; task 019's Roadmap (UI layout) is drawn from the planner and the outlook instead. The atlas
stays: the planner's core reads it.

- **The atlas** (`public/data/atlas.json`, committed, type + accessors in `src/catalog/atlas.ts`, loaded with the
  catalog but OPTIONAL — `loadOptionalFile`, no API fallback). Generated offline by `scripts/atlas.mts` +
  `scripts/atlas/{model,combat,econ}.mts` (~5 min): hypothetical characters (base HP 115+5·L) vs every monster with the
  client's own `bestInSlot`/`simulate`, items in obtain tiers 0 core / 1 plus (crystals, gems, gold, rare drops, level
  achievements) / 2 special (events, bosses, keys) with **progressive pools** (an item counts at level L only once the
  same tier's gear beats every monster its recipe needs drops from). Holds: per-level best-XP target per tier + the plus
  BIS set (`path`), per band the loadout most picked by the band-end BIS (`bands[].loadout[tier]`), per item
  tier/flags/req skills+monsters/work seconds/first farmable level, craft/gather training rows, Tasks Trader
  `coinPrices`. `scripts/check-atlas.mts` asserts known numbers (Lv 20 plus vs wolf ≈ 32 s — task 023; the 11-17 atlas:
  pig ≈ 49 s —, core stalls at 35, plus at 44 — task 025: 29 and 38 under the safe rule —, the 20–24 plus set's rings
  forest rings most). **Regenerated 2026-11-30 by task 052** (`generatedAt` 2026-11-30T09:46:04Z, 340 s): from the atlas
  of 11-24 51 of 13,335 leaves move (the simulator's changes since, 051's barrier among them; leaf for leaf 051's
  scratch run) — the full moon vampire's plus-tier safe level 22 → 24, the plus path's pig at 22–23 (39 → 43 s a kill),
  King Slime and Cyclops unlocked at 24 (22), nine items' `availAt` and twelve band picks; no leaf of a monster of level
  28 or over. Before it, **regenerated 2026-11-23 by task 025** (`generatedAt` 2026-11-23T15:43:30Z, 467 s beside eleven
  long runs): the first atlas of the verdict (a target is admitted at a rolled win rate of 0.75, its kill seconds the
  expected seconds a win; the hypothetical character's initiative 100; the plus tier's healing rune); the one before was
  task 023's (2026-11-23T08:48:42Z), the first of the repaired solver (task 021).

## The leaders' base

`docs/strategy/024/` holds one public read (no token) of the top 25 accounts by achievement points and this account
(`alverus`), each with its whole fleet and every achievement with its progress, kept byte for byte under `snapshot/<UTC
stamp>/` with every request in `requests.log` (53 of a cap of 150 spent on 2026-11-23); report 022's read of 11-22
(`docs/strategy/022/snapshot/`) is its earlier snapshot. `tools/fetch.mjs` is the only file that reaches the network
(`--only characters` for a light read of 27, a new stamped folder each time, the cap counted on the log);
`tools/build.mjs` builds `base/` (`characters.jsonl`, `accounts.jsonl`, `achievements.jsonl`) from the snapshot folders
alone; `tools/stats.mjs` prints report 024's tables (a)–(h) and writes them to `tables/2*.md`; `tools/model.mts` (`node
--import tsx`) runs the leaders' characters through this fleet's stat arithmetic, simulator, `safeWin` and XP pick and
this fleet's five the other way (`tables/3*.md`, reading the newest `logs/world/` snapshot); `model.mts` runs by hand
(task 025: `npm run leaders` is the daily read's tables, below). `docs/strategy/024/README.md` says what every file
holds. Read-only: nothing in it changes the engine.

**The daily read (task 025)**: the service makes that read itself, once a UTC day at 12:22 (`src/state/leaders.ts`,
started in `src/server/main.ts` — not for a dev service, a port other than 5173, or `LEADERS=off` in `.env`): the
leaderboard, its first 25 accounts and this one, characters then achievements (one page) — 53 public GETs (`client.ts
publicGet`: no token, no `Authorization`, no retry) against the data bucket, one at a time at least 1.3 s apart, each
once no `api()` call is in flight (`accountIdle`: behind the actions), at most 60 a day; a 429, a 5xx or no answer ends
the day's read. The bodies byte for byte into `logs/leaders/<stamp>/` (024's file names), `logs/leaders/requests.log`, a
`leaders` journal record — through the journal's file sinks (`writeLeaders`, `Disk.list`; the harness: its Map). The
newest stamped folder decides: a service down at 12:22 reads in its first minutes, a restart does not read twice.
`build.mjs`/`stats.mjs [<dir> [<out>]]`: no argument = 024's committed `base/` and `tables/`, the same bytes; `npm run
leaders` = both on `logs/leaders` (`logs/leaders/base/`, `logs/leaders/tables/`, + table (i), the days). Scenario
`leaders-daily`.
