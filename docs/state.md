# State — what a fresh planning chat reads first

The planning chat's file, ≤ 150 lines and 10,000 characters: what no longer holds is deleted here, not kept.

## The goal
- The client plays the season by itself (Alex, 11-18); the season holds 210 points; member-only rewards don't matter.
- The working target is the most points by the season's end; the working deadline is 2027-02-24 (11-18).
- Levels first (Alex, asked 11-22, decided 11-27 — decision 89): the characters are levelled the way the board's
  fleets did; achievements are taken on the way where the level allows — "better lose a week, then fly there in two
  hours".
- The target (Alex, 11-28): the whole group at 50 in every category — combat and the eight skills — then the
  achievements.
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5, at the cap: the
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts 40 → 50 beside it, the
  level-50 resources after (Alex, 12-04).
- One planner decides what the fleet does next and moves on by itself; nothing is played by hand (11-18, 11-25).

## How we work
- Planning happens in the desktop chat, work in Claude Code. One topic a chat; a topic stays in its chat while it
  lasts (Alex, 11-27).
- The chat writes task files into `tasks/`; Claude Code runs one task, writes `tasks/NNN-name.report.md` and its row
  in `docs/tasks.md`; the report is discussed in the chat; then the next task is written.
- Claude Code makes every commit (leftovers too), one task at a time, and never writes the next task.
- Alex is asked only what is his: what the game is played for, what is spent, what is deleted for good. Technical
  choices and estimates are settled in the chat; a report's "Decisions for Alex" that are not his get their default.
- Questions to Alex are in one place: "Waiting for an answer" below.
- Alex cannot re-check the chat's calculations: what the board's accounts did is the check (11-27).
- Alex restarts the service himself (`npm start`); the chat tells him each time one is due — after a task that changes
  the engine (`src/`) is accepted.
- The working rules for Claude Code are in `CLAUDE.md` ("Working rules"): only this directory changes, scratch in
  `D:\Temp`; the live service is not started, stopped or restarted, nothing built into `dist/` or written under
  `logs/`; no request to the game unless the task allows it; the chat's files are read, not edited; commits staged
  by path, pushed to `origin/rework`, never `main`; no new dependency; English. A task's "Rules" names only its own
  rules and what it lifts.
- A task file's "Read first" names files of `docs/arch/` and reports; its gate ends "the reference follows:
  <the files of `docs/arch/`>; `check-docs` green". A report: Summary (with whether a restart is needed) · Decisions
  for Alex · How Alex verifies · Files.
- Alex's computer is strong: a task may run many processes in parallel.
- The chat reads the service's state from a copy: `.ammo/storage.db` and `.ammo/storage.db-wal` copied, opened with
  sqlite (never in place); table `nodejs_webstorage`, UTF-16 keys `ammo:v1:state`, `ammo:v1:planner`,
  `ammo:v1:simdev`. `ammo:v1:token` is never printed or copied.
- Nothing is handed to Alex to do by hand except what only he can do in the game's UI.

## Where things are
- `docs/season-plan.md` (the chat's): the stages, the fleet's shape, the daily log; its § 8 is the engine's road, what
  the engine still lacks, by package.
- `stage.json`: the stages as data, re-read by the service when it changes (no restart). `stages`, `potions`,
  `noCookAhead`: the planning chat's; `sell`, `cut`: the gold chat's (tasks 040, 041). The service only reads it.
- `docs/decisions.md` (the decisions in force, by subject) and `docs/parked.md` (what is known and waits, by area):
  the chat's. `docs/tasks.md`: a row a task, Claude Code's. `tasks/`: the task files and their reports.
- The fleet, read by the chat: `logs/digest/<day>.md` and `logs/digest/days.md` (a day of the journal in one small
  file, written hourly; `docs/digest.md`); `logs/status.json` (the run, its commit, up since, the stage, the bank, the
  market); `logs/board/derived/summary.json` (the board in one file; its page `logs/board/view/index.html`); the
  storage's copy (above); a night's detail in `logs/journal/<day>.jsonl` and `logs/raw/<day>/<hour>.log`; the
  catalog in `public/data/` (`items.json`, `npc_items.json`, `monsters.json`: recipes, buyers, drops).
- The code: `CLAUDE.md` (the rules and the map) and its reference `docs/arch/README.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-12-13, 10:45 UTC)
- `origin/rework`: **105 is live** (`d0beb9b`; Alex restarted 12-13 10:41 UTC; the five running, no error). 80
  points. The bank 190 slots (46 free); gold 162,153; the next expansion 448,000, above Alex's cap: nothing is
  saved for it.
- **The island is on** (the chat, 12-12 22:14 UTC): stage 5 lists `secure_the_island` and carries
  `"alone": { "sea_marauder": ["greater_health_potion"] }`. 103's rehearsal: done 12-19 (6–7 spawns of Attacking
  The Island, ≈8 kills each, First 89.5% and Fifth 88.8%), ≈620 of the 746 Greater Health (the raid's next
  window keeps its 3), Third brews 74 Minor and 100 Small Health once, fares ≤ 26,000; the crafts lose nothing.
- The first Attacking The Island since 103: 12-13 10:41–11:41 UTC, the two 50s sent (≈8 and ≈6 kills forecast;
  the workers are not admitted): read its kills. The raid: 12-13 21:00 UTC.
- **Alex is back (12-12)**. His Priorities stand as set 12-08 (a day's gold 30,000, the market 25,000, an expansion
  at most 250,000). Off stage 5 still: the four master_, the skins' and horns' bids, `blood_of_the_cursed`.
  The second Mithril Ring was bought 12-12 (12,000).
- `enchanted_mushroom` is off `drop`, in `watch/keep.json` (12-12).
- **The crafts** (105's road): gearcrafting 48, at 50 on 12-14; weaponcrafting 46, 12-19; jewelrycrafting 41 on
  the Mithril Ring (`train`, Alex 12-13), 12-22. The kills and the eyes hold them, not the ore (Fourth mines
  171 h of surplus in 14 days): nobody's mining is levelled. A Bandit Camp now asks the eyes to 50 (430); the
  50s hunt a listed training's next levels before their task (their task hours 531 → 233 of 672, the coins of
  14 days 1,688 → 944). Free hands: Second ~22 h a day on Maple Wood nothing asks (26,556 banked); Third's
  Salmon is the kitchen's. Banked, asked by nothing: Palm Wood 1,345, Adamantite Ore 3,124.
- **The fleet**: First and Fifth 50 (their tasks 6–20 h a day, the trainings' kills); Second 40; Third 35; Fourth
  38. Fifth's Mithril Helm waits for Silent Night (3 Echoless Bat Wings) and 5 Jasper Crystals.
- **The exchange**: Lizard Skin sells at 100 (49 of 100 on 12-13); Cyclops Eye's `min` 7 is too low.
- **The bank watch is paused** (Alex, 12-13; disabled, not deleted). The chat reads the bank at its checks.
- Not repaired, named: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked
  6 h (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- **The island's bank opens ≈ 12-21**: then Master Miner and Lumberjack go on the list (4,000 gold of fares for
  4 points, 104). Fisherman and Alchemist not yet (104's decision 3: fares 58,000 and 36,000 while `COOK_HOME`
  calls Third home). Then `blood_of_the_cursed`.
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- **The points beside the crafts** (Alex, 12-13; no longer after them): 130 open — 31 in work (17 listed, 14
  counters), ≈37 in reach and unworked (the island's gathers 14, the kitchen and alchemy 4, Rosenblood 7, `use`
  10, obsidian 2; by 074's table), 62 behind level 45–50 gear and bosses. 105's road: 94 points on 12-26.
  **Task 106 is written** (`tasks/106-points.md`, read-only, no restart): the table of today, the free hands,
  the kit that opens the locked fights, `use`, a proposed list and its rehearsal. The chat writes the stage's
  lists from it; the engine's parts are the task after.
- **The board's week (12-06 → 12-13, the chat's read of the 1000Z achievements)**: the fleets with 30+ points
  brought all five to combat 50, crafts barely moving (br_lemes, aropan, Elaus_, ront_tv); those that took a
  craft to 50 made 7–14; ours crafts +8/+10, 70 → 80. Wudagem 76 → 130 → 198 with five 50s. **Task 106b is written**
  (`tasks/106b-party-road.md`, read-only): the workers to 50 through a farmed boss, against the crafts' road.
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); a boss farmed at the cap; `party.third` as a list (074 D.3);
  `RAID_WAYS` and the members' bags (082.1; 12-10 used 3 ways); the small pearls traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked: Second's Palm Wood waits for 106's list (Alex, 12-13). After 106 and 106b: the workers
  levelled in combat (his rule of 11-24) and the ring's road behind the party's — his to say. 12-13 (Alex):
  the ring's road yes; the bank watch paused; the points beside the crafts.
  12-12 (Alex): the bank to 190 (done); after the repairs the island (on), then the second raid; the island
  may drink the raid's Greater Health; Lizard Skin's `min` 95.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
