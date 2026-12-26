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

## Now (2026-12-26, 15:40 UTC)
- Live: run `hg6e`, `e0aa256` (**131 and 132**), up 12-26 15:30 UTC, a clean boot, the stage's left-out list empty.
  **144 points**: 12-26 07:05 the trio killed the Sandwhisper Empress at its first try (88%): around_the_world +5,
  sands_of_power +3.
- **The bank: 210 slots since 12-26 09:50** (448,000; `bank.slots` 210), 25 free. **Gold 70k**: the market 40,000 a day and
  20,000 a purchase since 13:22, `expansionCap` 450,000.
- **Alex, 12-24: the achievements, all of them, fast, as the board did it; the past tasks' tails set aside.** 19 open, 66
  points (`docs/strategy/achievements-210.md` is older than this file). **The long ones**: the raids' 12 (below); the
  Empress's 13; corruption_eradicator (458 of 800, ~01-04); draconic_harvest (100 Red Dragon scales, 1 in 10).
- **The Empress's three (133, written 12-26): every member of a party rolls a boss's drops** (ours: the Lich 448 wins, 24
  shards at 1 in 50; the Priestess 116 wins, 17 orbs at 1 in 20). 24 pages are 1,200 rolls: **400 wins of a trio**; 500
  coins 550 wins; the bag 230 coins. The board: a day of fighting (uaprsf 20 pages in 10 h). Ours
  wins in 215 s and drinks 24 Enhanced Health Splash (Lava Fish) a win: the kit and the shape are 133's.
- **Alex, 12-26: eleven open achievements were on no list.** Listed 09:34: magic_power (2 scorpion carapaces and 2 fennec
  ears short; the fennecs are behind the Sun's key) and tasks_coins_fan (830 of 1,000). **Tried 09:34-13:22 and taken off:
  a_peaceful_island, carnivore, draconic_harvest** — the fighters left their tasks, rested in place of eating, and 22
  island kills drank 200 Greater Health. They wait for the sets that drink little (the totems ~12-30, the Hell
  Reaper after the gate) and for tasks_coins_fan.
  Waiting: welcome_to_hell (the gate's book), art_of_teleportation (the `use` path).
- **The fleet**: First, Second, Fourth, Fifth combat 50; Third 44. Every skill 50.
- **132: more than one party at a raid** (the split searched on the tick after a boot; `party.raidParties` 1 puts one
  party back; a party of one is 0% for ours). **The Fairy**: settled 15:37 UTC as First + Second + Fourth and Fifth + Third
  (the report's copy: First + Fifth + Second, Third + Fourth), 6-8 fights a window for 3; the queen 59 of 75: 12-29. **The Sun**: one party until the second's kit is in
  hand — 342 Enhanced Health Splash a window (110 held; Magic Sap from the Magic Wood, Second) and 10 keys (5 an entry; 3
  held) — Mon 12-28 probably one party; two from ~12-30: king_of_the_sun (6 of 100) ~01-15, ultimate_rune (9 of 150
  coins) ~01-13. The Lava Fish trips are cut until 6 keys are held.
- **The windows so far**: the Sun 12-25: 6 fights, 6 won, 9 coins, 17 min. The Fairy 12-24: 3 fights, 8 min. The Fairy:
  Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri 21:00 UTC.
- 131, live: a kill goes on a trip's worth of its belt; no key for a handful of fish; the kit's potions sized by what the
  windows drank.

## Next
- **Tonight (Sat 12-26 21:00 UTC), the first two-party window**: its `raid` record says `parties` 2. Watch: any `hang`,
  `nostep`, `defect`, `wedge`, `server`, a `slow` while the split is searched; the gold; the Sun's read (429 at the boot).
- **The tasks, in order** (`fleet`, one at a time): **133** the Empress's farm (written 12-26: A the kit and the shape,
  read-only; B the farm stays behind her door and drinks what the stage allows; C the bag) · **134** the `use` path
  (teleports), the fennecs behind the Sun's key. For one of them: a step whose objective left the list runs on; a listed
  `use` food becomes every fight's food (carnivore); the items tasks' coins.
- **Lists to write as the kit comes** (each with its `alone`; the algae bounds the potions): with the totems (~12-30) and
  tasks_coins_fan closed: a_peaceful_island (the snakes first), carnivore when 100 scorpion meats are banked,
  draconic_harvest; the day the gate closes welcome_to_hell and `hell_reaper`; after 133 the Empress's three.
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. **12-24 (Alex): the gold's limits and the bank are the chat's to set as needed, without asking** (he does
  not watch the bank or its gold). 128-132 are done and live.
- 12-24 (Alex): 50 gems held, one spawn — kept for the tail and the fleet made ready for it (210's section 3; 129 B says what
  an hour brings). The star dust is kept: stars only, never sold; a Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no cap
  of its own; the workers' food bought inside the day's ceilings.
- 082's decisions are the chat's: `RAID_WAYS` stays 6 until the windows are read; no plan without a short potion is
  searched; `potSec` keeps 072's price.
