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

## Now (2026-12-13, 12:25 UTC)
- `origin/rework`: **105 is live** (`d0beb9b`; Alex restarted 12-13 10:41 UTC; the five running, no error). 80
  points. The bank 190 slots (46 free); gold 162,153; the next expansion 448,000, above Alex's cap: nothing is
  saved for it.
- **The stage's list** (the chat, 12-13 12:22 UTC, by 106 E): + blood_of_the_cursed, master_miner,
  adamantite_mastery, shining_secrets (106's road: 107 points on 12-27 against 94; fares ≈35,000 in 21 days, no
  day above 13,069; weaponcrafting +15 h). The island is on since 12-12 (`alone.sea_marauder`).
- The first Attacking The Island since 103: 12-13 10:41–11:41 UTC, the two 50s sent (≈8 and ≈6 kills forecast;
  the workers are not admitted): read its kills. The raid: 12-13 21:00 UTC.
- **Alex is back (12-12)**. His Priorities stand as set 12-08 (a day's gold 30,000, the market 25,000, an expansion
  at most 250,000). Off stage 5 still: three master_ (lumberjack, fisherman, alchemist), the skins' and horns' bids.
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
- **The island's bank opens ≈ 12-21**: then the lumberjack's two go on the list, once weaponcrafting is 50.
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- **The points** (106, 12-13): 130 open — counters 13, events' windows 18, the island 18, a boss a held party
  passes 14, the raid 3, `use` 14, behind a kit the crafts cannot make 10, no kit 37 (the efreet's circle, the
  sandwarden, the empress 47%, the Sonnengott 4.5%: the board's first two hold them — how is not read yet).
  The lumberjack's two wait for the island's bank and weaponcrafting 50 (52,708 of fares now, 2,024 then);
  the fisherman's, the alchemist's and the portal are left out.
- **The workers' combat** (Alex, 12-13: a worker's free hours go to it; the board's 30-point fleets brought all
  five to 50, 106b). **Task 107 is written** (`tasks/107-workers-combat.md`, restart after): a worker's free
  hours fight alone; a boss farmed by First with the listed workers under the dated work (`party.third` a list;
  the priestess first, then Rosenblood: Second and Fourth to 50 in 47 h of First's by 106b); its potions a need. After it the chat writes
  `party.third` and elementary_book. Then 108: a worker at 50 (106b E.4), `use`'s food path (106 D).
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); a boss farmed at the cap; `party.third` as a list (074 D.3);
  `RAID_WAYS` and the members' bags (082.1; 12-10 used 3 ways); the small pearls traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked. 12-13 (Alex): the ring's road yes; the bank watch paused; the points beside the crafts; a
  worker's free hours to its combat; the farm's potions bought on the exchange inside the day's ceilings.
  12-12 (Alex): the bank to 190 (done); after the repairs the island (on), then the second raid; the island
  may drink the raid's Greater Health; Lizard Skin's `min` 95.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
