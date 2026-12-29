# State — what a fresh planning chat reads first

The planning chat's file, ≤ 150 lines and 10,000 characters: what no longer holds is deleted here, not kept.

## The goal
- The client plays the season by itself (Alex, 11-18); the season holds 210 points; member-only rewards don't matter.
- The working target is the most points by the season's end; the working deadline is 2027-02-24 (11-18).
- Levels first, then the achievements (Alex, 11-27, 11-28) — done: the group is at 50 in combat and every skill but
  Third's combat; what is left is the achievements, all of them, fast, as the board did it (Alex, 12-24).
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
- Alex cannot re-check the chat's calculations: what the board's accounts did is the check (11-27). **Before a row or
  a fight is planned the board is read first** (Alex, 12-27, "don't forget"): `logs/board/counters/` (`intervals.csv`,
  `totals.csv`: a hero's kills, uses, rests, equips an interval), the derived reads (sets, belts); a task that plans
  one opens with it.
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

## Now (2026-12-29, 13:15 UTC)
- Live: run `b9l6`, `99500e0` (138), up 12-29 12:19 UTC. A restart is never 20:30-22:30 UTC, nor in the two hours before
  a Sun window. **149 points**; the outlook: 173 by 01-19 (eight rows; it plays no raid).
- **The bank**: 210 slots, 24 free. **Gold 349k**: the market 40,000 a day and 20,000 a purchase, `goldDay` 150,000,
  `expansionCap` 450,000.
- **Alex, 12-24: the past tasks' tails are set aside.** 18 open, 61 points. Soon: pearl_fisher (491 of 500),
  a_favored_champion (471, ~11 a day: ~12-31, the five totems), the queen (67 of 75: 12-31), the gate (efreets 355 of
  500, the rest done: one or two portals), art_of_teleportation (56 of 400), corruption_eradicator (546 of 800).
- **The free hours** (12-29: 30 of 58 hero-hours "nothing asked"): First's monsters tasks (tasks_coins_fan closed
  12-28), Second's and Fourth's fishing. Nothing else is open before the totems.
- **The Sun sets the end, with the sap.** king_of_the_sun 14 of 100 at 8 a window: ~01-22; ultimate_rune 26 of 150
  coins. **No third party**: one alone is 0% (132), and Turbofish dropped its loner (12-28: a pair's 5 and a trio's 4).
  **A window's wins are the fights that fit** (162 s of cooldown a fight): 19 played where 23 fit in three windows —
  food in two calls, rests of 39-63 s by members with no food, top-ups, a late first call: **task 139**. **The second
  party drinks Magic Sap**: 32 Enhanced Health Splash a fight (a sap brews two); 66 held, no sap, none sold: about two
  fights on 12-30.
- **The magic row**: magic_harvester 213 of 500, magic_lumberjack 1,748 of 3,000. The Magic Apparition came once in 5.5
  days (12-27: 42 sap; Second 175 gathers, Fourth 79); the others are gated (woodcutting 35: 50-75 h each, not taken).
  7-11 spawns left: the other long row.
- **draconic_harvest**: bones 108 of 250 (Fifth, ~58 a day), red scales 2 of 100 (1 in 10 a Red Dragon; no spawn since
  12-27, so 136 and 138 are untried there): First + Fifth ~71 kills a spawn, 81 with two Enchanter Pants. 138's table:
  Medic Armor, the totem, the Codex and the Dust Amulet lift the two from 87 to 124 baby dragons an hour; only the
  totems are near. A Greater Healing Rune: 100 Sandwhisper Coins. **The Algae**: 3,393 held.
- **The Empress's three (133's report)**: every member of a party rolls a boss's drops: 24 pages are 400 wins of a trio,
  the coins ~550. **One trio passes — First + Second + Fifth, no Lava Fish, a third Healing Aura Rune (25,000 gold); no
  pair, no second party.** Today a win drinks ~22 Health Splash: **not listed before the five Altar Totems (~12-31)** —
  then ~6 a win, ~27 trio hours for the pages, ~37 for the coins. **The lines for that day**: `achievements` +
  `secrets_in_the_sand`, `sandwhispers_hidden_treasure` (not coin_collector: its listing sends belts to the Sea
  Marauder; its coins count anyway); `party.farm`: `{ "sandwhisper_empress": ["health_splash_potion",
  "health_boost_potion", "fire_res_potion", "air_res_potion"] }`; `party.runes.healing_aura_rune` 3. With 133: a farm
  chunk is a stay, its keys bought at the trader, the bag at 230 coins.
- **Off the list still**: a_peaceful_island and carnivore (the totems, the Hell Reaper), welcome_to_hell (the gate's
  book). **magic_power**: 2 fennec ears short, behind the Sun's key; Third brews its belt (19 Earth Res);
  `bids.fennec_ear` places nothing (no trade in 7 days).
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back). The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **139 (written 12-29): a raid's window used whole** — the party's loop (food in one call, no rest while food is
  banked, a top-up when due, the first call at the opening), a take one fight past the record, a bid at the `max` for a
  potion's leaf nobody trades. A restart before 19:00 UTC on a Sun's day. After its report: `bids.magic_sap` 400 / 100.
- **138, live**: `make.enchanter_pants` 2 — the capes bought 12:24 (240 gold), then the planks (Second, Fourth) and
  Third's craft. An event's drop on `bids` is bought while its event is down; a 486 is held two minutes.
- **137, live**: `fallbacks`, `bids.algae`; the teleports wait on Third's hours (the outlook: 01-03).
- **~12-31, the totems in**: the Empress's lines above, the third aura rune (the first 200 Sandwhisper Coins: two
  Greater Healing Runes, then the bag); then a_peaceful_island (the snakes first), carnivore when 100 scorpion meats are
  banked; the day the gate closes welcome_to_hell and `hell_reaper`.
- Also seen: a step whose objective left the list runs on; a listed `use` food becomes every fight's food.
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- **12-29 (Alex): the chat decides by itself how it is best done; he is not asked.** The 50 gems' one spawn: the Magic
  Apparition, not the dragon: its sap is magic_harvester's and the Sun's second party's potions; Alex spawns it by hand.
- 12-24 (Alex): the gold's limits and the bank are the chat's. The star dust is kept: stars only, never sold; a
  Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no
  cap of its own; the workers' food bought inside the day's ceilings.
