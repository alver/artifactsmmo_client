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

## Now (2026-12-26, 09:40 UTC)
- Live: run `iw1t`, `0f79c51` (130), up 12-24 21:18 UTC. **144 points**: 12-26 07:05 the trio killed the Sandwhisper
  Empress at its first try (88% forecast): around_the_world +5 (100,000 gold), sands_of_power +3. The bank 190 slots, 9
  free (7 at 00:04); gold 553k: **`expansionCap` 450,000 since 12-26 09:35** (the next, 448,000, is bought when due). For
  the merchant's next visit, death_knight_sword ×12, bandit_armor ×9. Level-30 `pieces` stay.
- **Alex, 12-24: the achievements, all of them, fast, as the board did it; the past tasks' tails set aside.** The road:
  `docs/strategy/achievements-210.md` — 19 open. **The long ones**: the raids' 12 points (below); the Empress's 13 (her
  codex page is 1 in 50: 1,200 kills for 24; 500 coins dropped, 0.3 a kill; the bag 230 coins) — not listed before 133: our
  kill drank 24 Enhanced Health Splash (the Lava Fish, a key a trip); corruption_eradicator (458 of 800, ~01-04).
- **The fleet**: First, Second, Fourth, Fifth combat 50; Third 44. Every skill 50.
- **The Sun's first window, 12-25**: First, Fifth, Fourth in at 20:55 (3 keys), 6 fights, 6 won, 99,589 damage, 9 coins, 3
  bags; the pool was empty in **17 min** (27 on 12-23, 64 on 12-14). Potions: Fire Res 6, Health Boost 12, Enhanced Health
  Splash 53, Health Splash 116. king_of_the_sun 6 of 100, the rune 9 of 150 coins. **One party makes 6 a window: 16 more
  windows, ~02-01** (the season ends ~02-24). The board on 12-25: one party each (brinko 6, hunter2 5, Alrick00 5, aropan
  4) and **Turbofish 13** (17 on 12-23; at the Fairy 12 and 9 where the others made 2–4): several parties at once. Task
  132 is written for it. Keys: 2 held (Third spent one more for 82 Lava Fish); next Mon 12-28 21:00 UTC.
- **The Fairy, 12-24**: 8 min 15 s; 3 fights, 3 won; the queen 59 of 75 (6 more windows at one party). Next: Sat 12-26.
- Read 12-26 09:20 UTC, no `hang`, `nostep`, `defect`. **Keys: 0 or 1 held** — Third's Lava Fish trips spent four in 16 h,
  the last for 3 fish (131 D); Fifth on the dragon (28 kills at 104 s, no key). closing_the_gate 1,529 of 2,000;
  pearl_fisher 411 of 500. 129's items tasks: the bank fills 3 of the pool's 29: 4.7 coins a task; the step ends empty
  at the coins' floor (a 6 h block each time).
- Since 126 a hang is killed and restarted. The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri 21:00 UTC.
  Not repaired, older: 098 (a raid step ended empty blocked 6 h); 101 (a delete's "frees"); 119 A.5.

## Next
- Watch: any `hang`, `nostep`, `defect`, `wedge`, `server`; the items tasks' coins.
- **The tasks, in order** (`fleet`, one at a time): **131** the dragon's kill waits on a full belt; a trip behind the door
  is worth its key (2 h) · **132** more than one party at a raid (4 h) — Alex runs both 12-26; live before 20:30 UTC
  the Fairy's night has two parties, else before Mon 12-28 20:00 UTC · **133** the Empress's farm (the kit without the
  Lava Fish, Turbofish's shape; 1,200 kills) — to write · **134** the `use` path (teleports), the fennecs behind the
  Sun's key. For one of them: a copy a worker wears on a small job seems out of the set; the items tasks' coins.
- **The stage's lines of 12-24** (the gold and the bank are the chat's): the efreet's `alone`, `worthFloor` 0.3, the
  market 100,000 a day and 45,000 a purchase, `goldDay` 150,000, the crown, the earth shield, the pants, pearl_fisher
  · the Sun (its two potions, `party.raids`, its two achievements, powerful_rune, `alone.baby_red_dragon`) · `lone.Third` 0,
  `taskKeep`, `noCookAhead` + maple_syrup.
- **Lists to write as the kit comes** (each with its `alone`; the algae bounds the potions — 210's 2.4): with the totems
  (~12-30) a_peaceful_island, carnivore, draconic_harvest; the day the gate closes welcome_to_hell and `hell_reaper`; after
  the Empress's first kill secrets_in_the_sand, coin_collector, sandwhispers_hidden_treasure.
- Off the list since 12-22: welcome_to_hell, the Hell Reaper.
- **A task asks no whole-road run**; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. **12-24 (Alex): the gold's limits and the bank are the chat's to set as needed, without asking** (he does
  not watch the bank or its gold). 128, 129 and 130 are done and live (12-24).
- 12-24 (Alex): 50 gems held, one spawn — kept for the tail and the fleet made ready for it (210's section 3; 129 B says what
  an hour brings). The star dust is kept: stars only, never sold; a Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no cap
  of its own; the workers' food bought inside the day's ceilings.
- 082's decisions are the chat's: `RAID_WAYS` stays 6 until the windows are read; no plan without a short potion is
  searched; `potSec` keeps 072's price.
