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

## Now (2026-12-14, 16:30 UTC)
- `origin/rework`: 110 is live (`9c82e0a`, run `mlav` since 12-14 16:27 UTC; the five running, no error);
  `stage.json` holds `priorities` (the page's numbers and `on`). 86 points; the bank 190 slots; gold ~249k;
  the next expansion 448,000, above the cap.
- **The farm holds** (108): a party's break blocks no boss, a member inside an interrupt is not pulled, a set
  wears the cloak it passes with (Rosenblood: 27 wins, 2 losses, Second ~13k XP an hour).
- **secure_the_island is done** (12-14 13:41 UTC, +3: 86; the island's bank with it): Alex's spawn for 50 gems,
  13:03–14:03 UTC — First 19 in two trips, Fourth 8, Fifth 6.
- **A worker's food** (108 D; Alex 12-14): its own kills' drops are its own (Second: 9.9k XP an hour against
  7.0k); raw food bought by asks under 0.03 gold a HP, cooked by the kitchen — under 1k gold a day.
- **The fleet**: First and Fifth 50; Second 43 (50 about 12-17); Fourth 40 (combat XP from the farm only);
  Third 36 (the kitchen, full).
- **The crafts**: gearcrafting 48 (50 in ~1.5 days), weaponcrafting 46 (~5.6 days), jewelrycrafting 41, no XP
  yet (the Mithril Ring ×21 a level, `train`; 82 Bat Hearts banked). **Mithril Ore is the neck** (Fourth and
  Fifth mine it; gearcrafting, the mithril set and the rings ask it).
- **The stage's lists** (12-13): `party.third` `["Second", "Fourth"]`, `raidThird` Fourth; life_lover (4 of 24),
  master_miner (3,518 of 6,000; Fourth's trips, 2,000 of fares a round), adamantite_mastery, shining_secrets;
  `alone.sea_marauder`. Off stage 5: three master_ (lumberjack, fisherman, alchemist), the skins' and horns' bids.
  `drop` lost red_cloth on 12-14 (a fourth Cultist Cloak asks it; it was bought 5 times and destroyed 6).
- **The page only shows** (109): no control, no call into the engine; the token is `.env`'s. Alex's numbers are
  `stage.json`'s `priorities` (a day's gold 30,000, the market 25,000, an expansion at most 250,000), changed on
  his word only; a control ever needed is a field there (Alex, 12-14).
- The exchange: capes (333) do not sell at 56. The bank watch is paused (Alex, 12-13).
- **A spawn is used whole** (110): a farm's member goes, a short stack is dry (no block), one sailing again
  after a loss, the demand counted as it is made; the workers come after the fighters where a listed objective's
  item is left; `"third": []` is no farm. Fifth's 2 losses of 8 were chance (the sim matches play).
- **A worker at the cap** (110) takes the capped fighter's kill rules after its own (Second 50 on 12-17: the Bat
  Hearts). **A listed `use` food** (110) is the kitchen's need, eaten first. 110's rehearsal to 12-27: 108
  points, 114 with gourmet_chef and eat_the_forbidden_fruit (the ring 50 on 12-20, weaponcrafting 12-21).
- Not repaired, older: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101).

## Next
- gourmet_chef is listed (12-14: the Cows and Mushmush First's and Fifth's, the soups the kitchen's, ~13 h, +3).
  eat_the_forbidden_fruit was listed and taken off the same hour, untraded: the 51 gems wait for 111.
- **Task 111 is written, to run** (read-only): the board fights the "locked" monsters with a potion in the belt —
  accounts at 66–120 points kill the Efreet Sultan (`portal_efreet_sultan`, skipped by ours on 12-12) in mithril
  and obsidian; the first two wear the gems' Corrupted Skull (75) and Crown (220). 111: where 106 C's solve and
  the board part, the solve with the belt, what opens and in what order, the gems' order.
- `drop` lost the two chickens (108 D bought Raw Chicken, the tidy deleted it).
- **The island's bank is open**: the lumberjack's two go on the list once weaponcrafting is 50 (52,708 of
  fares before, 2,024 then). The fisherman's, the alchemist's and the portal are left out (106).
- **Then the second raid** (Alex, 12-12: what can be done there): a read-only task — what the game lists, its
  boss, the way in, the rewards.
- After them: at the cap the stage's `pieces` asked for themselves (080's decision 1), the raid's coins in the
  forward model (the fabric, the rune at 150); `RAID_WAYS` and the members' bags (082.1); the small pearls
  traded for perfect pearls.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4. The rest: `docs/parked.md`.

## Waiting for an answer
- **Asked 12-14**: the gems — Alex's yes to the fruit stands, held by the chat until 111 prices the Skull and the
  Crown; told. 12-14 (Alex): a spawn's take is the chat's to bound — no cap of its own; 108 yes; the workers' food bought on the exchange inside
  the day's ceilings; the page's controls out (109). 12-13: the ring's road; the bank watch paused; the points beside the
  crafts; a worker's free hours to its combat; the farm's potions bought. 12-12: then the second raid.
- 12-08, 12-07 (Alex): the skins' and horns' bids off; the master_ off until the island's bank; the ring `buy`
  stays; no planks are bought. Earlier ones: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
