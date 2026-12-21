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

## Now (2026-12-21, 13:00 UTC)
- `origin/rework`: S10-10 its top; live run `b3g8` (`d9ab650`, up 12-21 12:38 UTC). 125 points since 12-19 (its_malefic);
  11th on the board. The bank 190 slots, 22 free; gold ~380k; the next expansion 448,000 (above the cap).
- **The fleet stands (12-21)**: from 07:29 UTC every decision throws "Maximum call stack size exceeded" (each time
  right after a Mithril Bar craft ended); 09:24–12:38 UTC nobody acted; Alex's restart did not cure it (First and
  Fourth threw again at 12:41). The supervisor restarts on an exit only. **120** is its task.
- **The fleet**: First, Second, Fifth combat 50; Fourth 46; Third 43 (the kitchen; `lone` 8 h a day). Every skill at its
  holder's 50 but weaponcrafting (Second 48, ~5 days). Done since 12-18: master_fisherman, catch_and_cook,
  master_lumberjack, palm_paradise, making_a_nether_portal, its_malefic.
- The outlook (12-21): 135 by 01-11 — tasks_coins_fan, pearl_fisher ~12-28, a_favored_champion ~01-01.
- The raid of 12-20: success; the queen 52 of 75; next 12-22 21:00 UTC. The backpacks (113): First wears one.
- Alex's numbers are `stage.json`'s `priorities` (a day's gold 30,000, the market 25,000, an expansion at most
  250,000), changed on his word only; a control ever needed is a field there (Alex, 12-14).
- The exchange: the capes sell at 56; the gold bars and bones stand stale. The bank watch is paused.
- Not repaired, older: a kill step's hours carry the potions' chain (094); a raid step ended empty is blocked 6 h
  (098); a delete's "frees" can count a slot a running step holds (101); 119 A.5 (a lost answer's action sent again).

## Next
- **120** (urgent, 12-21): the stack overflow's cause; a throw in the decision never leaves a hero standing (a target
  skipped as a `defect`, else the role's fallback); the timers catch their throws; the watchdog (no action 20 min →
  exit → `serve.mjs` restarts). Restart after it, not inside 20:30–22:15 UTC on 12-22. Then the long holidays:
  the service runs unattended.
- **121** (read-only, run on Fable by Alex, 12-21): the rest of the season — every open achievement grouped, the phases
  (stage 6, 7, …) with their `stage.json` lines and engine tasks, the forecast by date, Alex's decisions. The planning
  chat writes the stages and the tasks from its report.
- Waiting on 121: master_alchemist's line (116 F; Alex, 12-21: with the plan); the gate (7: closing_the_gate,
  welcome_to_hell — asked again once Fourth is 50); the Sun's raid (114; put off 12-16); the potion `use` path and the
  key as a way in (116's engine list); R3; the empress (111 C.4).
- This chat: small repairs and fixes (Alex, 12-21); the planning of the next steps goes to 121.

## Waiting for an answer
- Nothing is asked. 12-21 (Alex): the service may restart itself when wedged (120 C); master_alchemist is decided with
  121's plan; the plan of the rest is a separate task on Fable (121); small repairs stay in this chat.
- 12-18 (Alex): Third's `lone` 8 h. 12-16 (Alex): the portal's obsidian bought; the teleport potions may be bought
  (19,400); the Sun's raid put off; no bids for raw fish.
- 12-15 (Alex): the backpacks (113); the gate not now. 12-14: a spawn's take has no cap of its own; the workers'
  food bought inside the day's ceilings; the page's controls out (109). 12-13: the ring's road; the bank watch
  paused; the farm's potions bought.
- Earlier: `docs/decisions.md`.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
