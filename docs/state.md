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

## Now (2026-12-31, 12:55 UTC)
- Live: run `fyf0`, `cf2c51b` (141-143), up 12-31 09:39 UTC, clean. **144 landed (`df1584f`), not live: Alex restarts on
  12-31** (the Nomadic Merchant is overdue). A restart is never 20:30-22:30 UTC, nor in the two hours before a Sun
  window. **161 points**.
- **The bank**: 210 slots, 32 free. **Gold 469k**: the market 40,000 a day and 20,000 a purchase, `goldDay` 150,000,
  `expansionCap` 450,000.
- **Alex, 12-24: the past tasks' tails are set aside.** 14 open, 49 points. Soon: the queen (73 of 75: the Fairy of
  12-31), art_of_teleportation (64 of 400), corruption_eradicator (622 of 800). **The five totems are held.**
- **The Sun sets the end.** king_of_the_sun 17 of 100; ultimate_rune 29 of 150 coins. The Sun of 12-30: one party, 3 won
  of 5; First was out for Greater Health (none was made on 140). **143's split**: Fifth + Second + Third (99.3%, 7
  fights, no sap) and First + Fourth (99.5%; Fourth 32 Enhanced Health Splash a fight, First 9.5 Greater Health); other
  splits drink 0-3 sap a win. A window of 14 asks 448 Enhanced Health Splash, 251 Health Splash, 141 Greater Health, 28
  Health Boost (12-31: 270, 109, 132 and 152 eggs, 45). **The Fairy of 12-31: `party.raidParties` 1** (the chat): the
  queen lacks 2 wins and two parties' kit asked 291 Enhanced Health Splash. **The line comes off after that Fairy,
  before the Sun of 01-01**; `enchanted_fairy` leaves `party.raids` once the queen is closed.
- **The magic row**: magic_harvester 247 of 500, magic_lumberjack 2,004 of 3,000; only Second and Fourth gather. 12-30:
  two spawns, one lost to the owlbear's trip, one 34 sap, 256 wood. **141's A**: a later spawn takes a hero off an
  earlier trip by a row's whole (the tree: Second and Fourth).
- **draconic_harvest**: red scales 18 of 100, bones 220 of 250. **141**: a spawn's stock to the fewest potions a kill;
  the belt's eggs a capped fighter's. **142's E.1**: on three slots a spawn of First and Fifth is 101 kills on 304
  Greater Health (578 on one slot): ~30 a scale, the 82 left ~2,500, eight spawns.
- **The Empress's three (13 points): not listed.** 133's "97% on ~6 Health Splash" no longer holds: 143's E.2 — the trio
  94% on 18.8 Greater Health + 8.5 Enhanced Health Splash a win; 144's C — no plan passes on the farm's four potions
  (46% with a Champagne), the farm's own choice gave none. **145 (written 12-31, read only)**: how the board fought her
  (eleven closed the pages; uaprsf before its totems), our farm by its own path, the cost, the verdict. The lines, if it
  passes: `achievements` + `secrets_in_the_sand`, `sandwhispers_hidden_treasure` (not coin_collector); `party.farm` for
  `sandwhisper_empress`; `party.runes.healing_aura_rune` 3 (25,000 gold); the first 200 coins: two Greater Healing
  Runes, then the bag (230).
- **a_peaceful_island, listed 12-31: 580 of 1,000 at 12:38**, no potion drunk: Fifth's desert scorpion (142 left, 39 s a
  win with the new Moonlight Staff), the sand snake by First and Second (~125 left; 97%, ~420 s a win: second-best
  sets), the sandwarden Fifth's (169 left). **carnivore**: 84 cooked scorpion meats to eat, listed when the meats are
  banked. **magic_power**: 2 fennec ears short, behind the Sun's key; Fourth mines its Alexandrite.
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back). The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **141-143 live, seen**: the guides and maps banked at resets; fights in star + totem + crystal or pearl (a worker's:
  guide + star + totem), a gather in doll + star + pearl; First and Fifth on the belt's eggs, Second and Fourth on the
  baby dragons. **To see**: the Fairy of 12-31 as the parties' rehearsal for the Sun of 01-01.
- **143's left**: other gear in a party's solve still counts against whoever holds it; the Sun's splits churn (eleven
  changes in three hours on 12-30).
- **144, once live — the chat's lines**: `merchant.champagne` `{ "count": 2000, "keep": 0 }` (966 dust, ~150 a day; the
  merchant every ~30 h); `alone` + `champagne` at `sandwarden`, `desert_scorpion`, `red_dragon` (its C: 2,310, 760 and
  98-192 s saved a bottle; ~1,270 bottles to the rows' ends). Not the snake, the baby dragon or a `party.farm`.
- **137, live**: `fallbacks`, `bids.algae`; the teleports wait on Third's hours (the outlook: 01-03).
- Also seen: a step whose objective left the list runs on; a listed `use` food becomes every fight's food.
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- **12-29 (Alex): the chat decides by itself how it is best done; he is not asked.** But the 50 gems' one spawn is kept
  for the tail, the end of January (Alex, 12-29): not spent now. The chat's pick then: the Magic Apparition or the Red
  Dragon, whichever row is last. 150 points gave a bag of 25 more.
- 12-24 (Alex): the gold's limits and the bank are the chat's. The star dust is kept: stars only, never sold; a
  Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no
  cap of its own; the workers' food bought inside the day's ceilings.
