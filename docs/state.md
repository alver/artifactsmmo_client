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
- The code: `CLAUDE.md` and its reference `docs/arch/README.md`. How tasks run: `docs/process.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-12-24, 13:20 UTC)
- Live: run `rkcf`, `f2d46b8`. **128 landed 13:04 UTC and is not live: a restart is asked of Alex** (never 20:30–22:30
  UTC). 130 points. The bank 190 slots, 12 free (9 at 12:58); gold 379k, flat for a week (~17k a day in, as much out). The
  expansion (448,000) is above its cap (250,000) and above the purse: the slots are the chat's watch (`drop`, `sell`).
- **Alex, 12-24: the achievements, all of them, fast, as the board did it; the past tasks' tails set aside.** The road:
  `docs/strategy/achievements-210.md` — 23 open, 80 points; ~146 by 12-30, ~175 by 01-03, ~195–201 by 01-08, 210 with the
  Sun's last window (six windows at best: 25 coins a window for 150).
- **The fleet**: First, Second, Fourth (12-24 00:09), Fifth combat 50; Third 44. Every skill 50.
- Read 12-24 13:15 UTC: the lines of 11:11 are live, no `hang`, `nostep`, `defect` or block since. The Corrupted Crown bought
  (220 gems), worn by First; a second asked for Fifth. One Moonlight Staff (First's): a second is asked no more (three
  farm Rosenblood with no potion), nor the alexandrite. The earth shield, the Enchanter Pants: not asked. The efreet's belt
  is brewed (Health Boost 63). elementary_book 21 of 30 (~12-25 morning); Third on master_alchemist's flowers (~12-25).
- Since 126 a hang is killed and restarted, its stack in `logs/hang/`. The Fairy: Tue, Thu, Sat, Sun 21:00 UTC (the queen
  56 of 75); the Sun: Mon, Wed, Fri 21:00 UTC.
- Not repaired, older: 098 (a raid step ended empty blocked 6 h); 101 (a delete's "frees"); 119 A.5.

## Next
- Watch: any `hang`, `nostep`, `defect`, `wedge`, `server`.
- **The Sun's lines: written right after the restart on 128, never before** (in the old code a raid that waits hides the
  other raid's night — the Fairy's is tonight). Ready, as 128's report gives them: `potions` + fire_res_potion,
  enhanced_health_splash_potion; `party.raids` + god_of_the_sun; `achievements` + king_of_the_sun, ultimate_rune; `pieces`
  + powerful_rune; `alone.baby_red_dragon` [fire_res_potion]. Not written between 20:30 and 22:30 UTC.
- **The first window to try: Fri 12-25 21:00 UTC** (inside 128's 36 h, the keys come first). 0 keys held; 3 an entry, 6
  wanted: 40 Baby Red Dragon kills a key, Fifth alone on Fire Res (99.5%, 66 s a kill; First is under the floor), a Fire Res
  a kill: 2 for a Maple Sap (1 a 10 gathers, none banked) and 2 red slimeballs; none of it on sale. Held, the trio (First,
  Fifth, Fourth) wins 97.8%; the Lava Fish (154 for the Enhanced Health Splash) is behind the Sun's door.
  After it: the `raid` record (`ways`, the coins), the wins, what ran short.
- **The tasks, in order** (`fleet`, one at a time): **129** items tasks from the bank; a stay eats · **130** the Empress —
  the boss's search (128 C was not needed: the plan held is above the floor), her farm behind the keys (~12-30, with the
  totems) · **131** the `use` path (teleports), the fennecs behind the Sun's key. 130 and 131 are written after 129's report.
- **The stage's lines of 12-24, live 11:11 UTC** (Alex: yes): `alone.efreet_sultan` [greater_health_potion,
  health_boost_potion]; `worthFloor` 0.3, `priorities.market` 100,000 a day and 45,000 a purchase, `goldDay` 150,000;
  `pieces` + corrupted_crown, earth_shield, enchanter_pants; `achievements` + pearl_fisher; `lone` off.
- **Lists to write as the kit comes** (each with its `alone`; the algae bounds the potions — 210's 2.4): with the totems
  (~12-30) a_peaceful_island, carnivore, draconic_harvest; the day the gate closes welcome_to_hell and `hell_reaper`; after
  the Empress's first kill secrets_in_the_sand, coin_collector, sandwhispers_hidden_treasure; after 129 `taskKeep`.
- welcome_to_hell and the Hell Reaper are off the list since 12-22 (the market bought Pages from Hell for a book the gate
  gives); the Darkforged Shield is off (5 hands).
- Live since 12-22 → 12-23: 123 (`hands`, 5 Sandwardens a trip), 124 (the New Year's Star to 01-17), 125, 126, 127.
- **A task asks no whole-road run**; a hunt for a cause gets a cap in hours (127 ran ~5 h; 128 2 h).
- `drop` (12-22): a listed piece's leaf never goes there.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. **12-24 (Alex): the gold's limits and the bank are the chat's to set as needed, without asking** (he does
  not watch the bank or its gold). 128 is done (12-24 13:04 UTC), 129 after it.
- 12-24 (Alex): 50 gems held, one spawn — kept for the tail and the fleet made ready for it (210's section 3; 129 B says what
  an hour brings). The star dust is kept: stars only, never sold; a Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no cap
  of its own; the workers' food bought inside the day's ceilings.
- 082's decisions are the chat's: `RAID_WAYS` stays 6 until the windows are read; no plan without a short potion is
  searched; `potSec` keeps 072's price.
