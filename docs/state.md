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
- The working rules for Claude Code are in `CLAUDE.md` ("Working rules": the copies, the live folder and its service,
  no request to the game, the chat's files read only, `npm run land`). A task's "Rules" names only its own rules and
  what it lifts.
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

## Now (2026-12-26, 21:50 UTC)
- Live: run `hg6e`, `e0aa256` (131, 132), up 12-26 15:30 UTC; no hang or defect since. **133 is landed, not live; 134 is
  written: one restart (Alex) after 134, before 19:00 UTC on 12-27** — never 20:30-22:30 UTC, nor in the two hours before
  a Sun window (a boot's Sun read answers 429 and is retried an hour later). **144 points** (12-26 07:05 the trio killed
  the Sandwhisper Empress: +8).
- **The bank**: 210 slots, 23 free. **Gold 95k**: the market 40,000 a day and 20,000 a purchase (the day's is spent),
  `expansionCap` 450,000.
- **Alex, 12-24: the achievements, all of them, fast, as the board did it; the past tasks' tails set aside.** 19 open, 66
  points. The long ones: the raids' 12; the Empress's 13; corruption_eradicator (458 of 800, ~01-04); draconic_harvest.
- **The Empress's three (133's report)**: every member of a party rolls a boss's drops: 24 pages are 400 wins of a trio,
  the coins ~550. **One trio passes — First + Second + Fifth, no Lava Fish, a third Healing Aura Rune (25,000 gold); no
  pair, no second party.** Today a win drinks ~22 Health Splash (4,900 algae for the pages; 2,250 banked): **not listed
  before the five Altar Totems (~12-30)** — then ~6 a win, ~27 trio hours for the pages, ~37 for the coins (half the
  board's pace: it has Hell weapons). **The lines for that day**:
  `achievements` + `secrets_in_the_sand`, `sandwhispers_hidden_treasure` (not coin_collector: its listing sends belts to
  the Sea Marauder; its coins count anyway); `party.farm`: `{ "sandwhisper_empress": ["health_splash_potion",
  "health_boost_potion", "fire_res_potion", "air_res_potion"] }`; `party.runes.healing_aura_rune` 3. With 133: a farm
  chunk is a stay, its keys bought at the trader, the bag at 230 coins.
- **Alex, 12-26: eleven open achievements were on no list.** Listed: magic_power (2 scorpion carapaces and 2 fennec ears
  short; the fennecs are behind the Sun's key) and tasks_coins_fan (846 of 1,000, ~12-28). **Tried four hours and taken
  off: a_peaceful_island, carnivore, draconic_harvest** — the fighters left their tasks and 22 island kills drank 200
  Greater Health: they wait for the sets that drink little (the totems, the Hell Reaper). Waiting: welcome_to_hell (the
  gate's book), art_of_teleportation (the `use` path).
- The fleet: First, Second, Fourth, Fifth combat 50; Third 44. Every skill 50.
- **132, live: more than one party at a raid** (`party.raidParties` 1 puts one party back). **The Fairy of 12-26 played
  as one party**: First + Second + Fourth won 3 (11 coins, 2 bags); Fifth + Third never fought — Third was inside a craft's
  15-minute cooldown (200 Cooked Salmon, taken 20:49) at the pull of 20:50, reached the tile 21:08:12, the pool was empty
  21:08:15 (as on 12-24: a party plays 3 there). **The queen 62 of 75**: 12-31 at 6 a window, 01-03 at 3. Also: the split
  is searched again each time a kept plan's piece leaves the bank (18 settlings, seven compositions) and the kit's asks
  follow; the kit is asked for 12 fights a party (the Fairy's Greater Health 704 wanted; First and Second 4.4 h on
  chickens and red slimes) — all four are 134's. The Sun: one party (First + Fifth + Fourth) until the second's kit and
  keys — 6 keys asked, **4 held**; two parties ~12-30: king_of_the_sun (6 of 100) ~01-15, ultimate_rune (9 of 150) ~01-13.
- The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri (12-25: 6 wins, 9 coins, 17 min).

## Next
- **134** (written 12-26, `tasks/134-a-party-is-free-at-the-pull.md`): A no action whose cooldown ends after a raid's
  pull, a closed window no block; B the kit's worth without its floor of 12; C the split holds still; D the boot's read
  again in a minute. Then the Fairy of 12-27 21:00 UTC: its `raid` record says `parties` 2.
- **~12-30, the totems in**: the Empress's lines above, the third aura rune; then a_peaceful_island (the snakes first),
  carnivore when 100 scorpion meats are banked, draconic_harvest (each with its `alone`; the algae bounds the potions); the
  day the gate closes welcome_to_hell and `hell_reaper`.
- **135** to write: the `use` path (teleports); the fennecs behind the Sun's key. Also seen: a step whose objective left
  the list runs on; a listed `use` food becomes every fight's food; a worker's monsters task draws a monster it cannot
  reach (a 6 h block).
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. **12-24 (Alex): the gold's limits and the bank are the chat's to set as needed, without asking** (he does
  not watch the bank or its gold). 128-132 are live; 133 waits for its restart.
- 12-24 (Alex): 50 gems held, one spawn — kept for the tail and the fleet made ready for it (210's section 3; 129 B says what
  an hour brings). The star dust is kept: stars only, never sold; a Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no cap
  of its own; the workers' food bought inside the day's ceilings.
