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

## Now (2026-12-14, 09:40 UTC)
- `origin/rework`: 107 is live (`92cd44b`, run `is5o` since 12-13 16:13 UTC; the five running, no error). 83
  points; outlook 116 by 01-04 (life_lover 12-16, the island 12-19). The bank 190 slots (38 free); gold 230,382
  (+33k a night: Lizard Skins at 100, 143 left); the next expansion 448,000, above Alex's cap.
- **The farm stands since 12-14 00:36 UTC** (it paid Second and Fourth ~12k XP an hour each at the priestess): a
  break that was no verdict blocks the boss 24 h for each member — the lich (the raid's window, until 12-14
  20:53), the priestess (the leader stalled waiting for Second inside its 100-min offering; until 12-15 01:36),
  Rosenblood (Fifth's reset took two cloaks, First none; until 12-15 05:10). A restart drops none of them.
  **Task 108 is written** (`tasks/108-farm-holds.md`): A the blocks, B a member inside an interrupt, C the
  cloaks' count, E a second trip inside a spawn, D a worker's fights fed. Restart after it.
- **The island**: 18 of 50; a spawn gives one trip a member (8–10 kills each, 16 of its 60 min used). **Alex opens
  one Attacking The Island for 50 gems (his, 12-13); the chat's advice, 12-14: after 108's restart** (E: 32 kills in
  the one spawn; 593 Greater Health, ~166 Small Health banked; 8,000 of fares): the chat checks first that the 50s
  are free, no raid's window (20:30–22:15 UTC on raid days; the next raid 12-15 21:00) and not the offerings' hour
  (00:00–01:30).
- **The fleet**: First and Fifth 50; Second 42 (alone at the Hellhound 7k XP an hour, rest 49%: no food above
  the fighters' day; 50 about 12-17/18); Fourth 40 (combat XP from the farm only); Third 36 (the kitchen, full).
- **The crafts**: gearcrafting 48 (50 in ~1.5 days), weaponcrafting 46 (~5.6 days), jewelrycrafting 41, no XP
  yet (the Mithril Ring ×21 a level, `train`; 82 Bat Hearts banked). **Mithril Ore is the neck** (Fourth and
  Fifth mine it; gearcrafting, the mithril set and the rings ask it).
- **The stage's lists** (12-13): `party.third` `["Second", "Fourth"]`, `raidThird` Fourth; life_lover (4 of 24),
  master_miner (3,518 of 6,000; Fourth's trips, 2,000 of fares a round), adamantite_mastery, shining_secrets;
  `alone.sea_marauder`. Off stage 5: three master_ (lumberjack, fisherman, alchemist), the skins' and horns' bids.
  `drop` lost red_cloth on 12-14 (a fourth Cultist Cloak asks it; it was bought 5 times and destroyed 6).
- **Food** (Alex, 12-14): cooked food for the workers' fights may be bought on the exchange inside the day's
  ceilings (108 D; the exchange holds none worth it today). His Priorities: a day's gold 30,000, the market
  25,000, an expansion at most 250,000.
- **The exchange**: capes (333) do not sell at 56; Gold Bar stale at 150; Cyclops Eye's `min` 7 is too low. The
  bank watch is paused (Alex, 12-13).
- Not repaired: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- **Task 108** (written 12-14), then its report and the restart; then Alex's spawn, if he waits for it.
- **Task 109** (written 12-14; Alex: every control leaves the page — the Priorities and 🧭 to `stage.json`, the
  knobs out): after 108; ships dark — the chat writes `priorities` after its report, on Alex's word only.
- **Task 110, to write**: a worker at 50 keeps its lane and takes the capped fighter's kills — a spawn's
  membership, the trainings' kills (106b E.4; Second is 50 about 12-17); `use`'s food path (106 D: gourmet_chef
  3, eat_the_forbidden_fruit 3). elementary_book is listed once the potions' real price is seen.
- **The locked 47 points** (106 C: the efreet's circle, the sandwarden, the empress 47%, the Sonnengott 4.5%):
  uaprsf and Wudagem hold them — read their sets and counters on the board (the chat, or a read-only task).
- **When the island's bank opens**: the lumberjack's two go on the list, once weaponcrafting is 50 (52,708 of
  fares now, 2,024 then). The fisherman's, the alchemist's and the portal are left out (106).
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); `RAID_WAYS` and the members' bags (082.1); the small pearls
  traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked. 12-14 (Alex): 108 yes; the workers' food bought on the exchange inside the day's ceilings;
  the page's controls out (109). 12-13: the ring's road; the bank watch paused; the points beside the
  crafts; a worker's free hours to its combat; the farm's potions bought. 12-12: then the second raid.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
