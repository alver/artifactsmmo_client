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

## Now (2026-12-30, 21:05 UTC)
- Live: run `lcbs`, `79a86d5` (140), up 12-30 09:24 UTC, clean. **141 and 142 landed (`b60e59b`), not live: a restart
  after 22:30 UTC of 12-30, before 20:30 UTC of 12-31.** A restart is never 20:30-22:30 UTC, nor in the two hours before
  a Sun window. **154 points** (the gate, 12-30).
- **The bank**: 210 slots, 32 free. **Gold 469k**: the market 40,000 a day and 20,000 a purchase, `goldDay` 150,000,
  `expansionCap` 450,000.
- **Alex, 12-24: the past tasks' tails are set aside.** 16 open, 56 points. Soon: a_favored_champion (the outlook: 12-31
  ~01:40 UTC, the five totems), the queen (73 of 75: 12-31), welcome_to_hell (the book held: listed after the Sun of
  12-30), art_of_teleportation (64 of 400), corruption_eradicator (622 of 800).
- **The Sun sets the end.** king_of_the_sun 14 of 100; ultimate_rune 26 of 150 coins. **139**: 5 fights a party in an
  11-minute pool, 7 in 17. **140**: a Magic Sap is a woodcutter's craft of 15 Magic Wood for the kit's Enhanced Health
  Splash. **The Sun of 12-30: one party, Third + Fourth** (90%, 6 fights, 222 of the 352 potions); Fifth + Second waited
  on the kit; First under the window's Greater Health (205 held, 276 kept: the morning's dragon). The wood is the cap: a
  full window burns 1,300-1,800, a Magic Apparition gives two-thirds of one; the bank's is spent.
- **The magic row**: magic_harvester 247 of 500, magic_lumberjack 2,004 of 3,000; only Second and Fourth gather. 12-30:
  two spawns, one lost to the owlbear's trip, one 34 sap, 256 wood. **141's A**: a later spawn takes a hero off an
  earlier trip by a row's whole (the tree: Second and Fourth).
- **draconic_harvest**: red scales 14 of 100, bones 182 of 250. **The Red Dragon of 12-30**: 82 kills, 12 scales, 707
  Greater Health. **141**: a spawn's stock to the fewest potions a kill; the belt's eggs a capped fighter's. **142's
  E.1**: on three slots a spawn of First and Fifth is 101 kills on 304 Greater Health (578 on one slot): ~30 a scale,
  the 86 left ~2,600, nine spawns, ~16 days.
- **The Empress's three (133's report)**: every member of a party rolls a boss's drops: 24 pages are 400 wins of a trio,
  the coins ~550. **One trio passes — First + Second + Fifth, no Lava Fish, a third Healing Aura Rune (25,000 gold); no
  pair, no second party.** **142's E.2, the totems in**: 70% and ~49 splash a win on one slot, 94% and ~8.5 on three —
  **listed with 143 live**. **The lines**: `achievements` + `secrets_in_the_sand`, `sandwhispers_hidden_treasure` (not
  coin_collector: its listing sends belts to the Sea Marauder; its coins count anyway); `party.farm`: `{
  "sandwhisper_empress": ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"] }`;
  `party.runes.healing_aura_rune` 3. With 133: a farm chunk is a stay, its keys bought at the trader, the bag at 230
  coins.
- **Off the list still**: a_peaceful_island and carnivore — **142's E.3, three slots**: the sand snake is open to all
  four (First 39 s), the desert scorpion and the sandwarden to Fifth alone (99%, 236 s; 95%, 1 Health Boost a win).
  **magic_power**: 2 fennec ears short, behind the Sun's key; Third brews its belt; `bids.fennec_ear` places nothing.
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back). The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **141 and 142, once live**: to be seen — the guides and maps banked at each hero's first solo reset; fights in star +
  totem + a third, gathers in doll + star + pearl; First and Fifth on the belt's eggs. Then `bids.glowstem_leaf` (24 a
  leaf; 1,622 held).
- **143 (written 12-30): a party's three slots.** 142 left a party on the pin "as worn": once the guides are banked its
  plan moves with what the members wear, on no check. One rule, checks; E: the raids' splits and kits. A restart by
  19:00 UTC of 01-01.
- **144: the Champagne** (Alex's yes): a buy for dust at the Nomadic Merchant and a price or named monsters (142's E.4:
  priced 0 s, it is drunk in every fight). 898 dust; the five stars are made.
- **137, live**: `fallbacks`, `bids.algae`; the teleports wait on Third's hours (the outlook: 01-03).
- **The totems in**: the Empress's lines above (143 live), the third aura rune (the first 200 Sandwhisper Coins: two
  Greater Healing Runes, then the bag); a_peaceful_island (the snakes first), carnivore at 100 scorpion meats.
- Also seen: a step whose objective left the list runs on; a listed `use` food becomes every fight's food.
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- **12-30 (Alex): the dust may go on Champagne**: 144.
- **12-29 (Alex): the chat decides by itself how it is best done; he is not asked.** But the 50 gems' one spawn is kept
  for the tail, the end of January (Alex, 12-29): not spent now. The chat's pick then: the Magic Apparition or the Red
  Dragon, whichever row is last. 150 points gave a bag of 25 more.
- 12-24 (Alex): the gold's limits and the bank are the chat's. The star dust is kept: stars only, never sold; a
  Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no
  cap of its own; the workers' food bought inside the day's ceilings.
