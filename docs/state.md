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

## Now (2027-01-02, 14:45 UTC)
- Live: run `be6g`, `d1af280` (146, S10-23), up 01-02 10:45 UTC. **147 landed 01-02 13:48 UTC (`189e65f`, gate 316 of
  316) and waits for its restart** (Alex's; 01-02 and 01-03 at any hour). A restart is never 20:30-22:30 UTC on a listed
  raid's night, nor in the two hours before a Sun window. **172 points**.
- **The bank: 230 slots, 26 free; gold 107k.** The expansion was bought 01-01 20:53 UTC for 448,000 (8 free, under
  `expansionCap` 450,000); the next is 448,000 too and, under 10 free, would hold the gold back again: the chat's to set
  before then. The market 80,000 a day and 45,000 a purchase, `goldDay` 150,000.
- **Alex, 12-24: the past tasks' tails are set aside.** 38 points open, nine rows listed. Soon: corruption_eradicator
  (754 of 800; Fourth at the Grimlet: forecast 98%, won 5 of 8 with the Sanguine Edge), draconic_harvest (379 of 450: 71
  red scales). **The five totems are held.**
- **The Sun sets the end.** king_of_the_sun 22 of 100 — fights won, one a fight whatever the party's size; ultimate_rune
  41 of 150 coins. `party.raids` is the Sun alone, two parties. **The Sun of 01-01: 5 won of 5** in 9 min 21 s, four
  calls a party (162 s). First + Fifth + Third 4; **Second + Fourth 1**: its plan drank 30 Greater Health a fight with
  36 to take (the Red Dragon of 12:06 had drunk 343 down to 78) and ran dry; the plan on Enhanced Health Splash that
  paid seven fights was taken at 21:07, too late. At 5 a window the row ends ~02-08, at 8 ~01-25, at 12 ~01-18, at 20
  ~01-11. The next: 01-04; its kit: Enhanced 362 of 425.
- **The magic row**: magic_harvester 299 of 500, magic_lumberjack 2,343 of 3,000.
- **The Empress's three (13 points)** (145's verdict; the lines of 12-31 stand). **8 pages of 24.** The farm stands
  since 01-01 23:03 UTC: a plan "held" at 77% (the morning's: 91-97%), the gate's 75%, and First, Second and Fourth
  blocked for a day, the farm's potions unasked. **147 (to restart)**: the farm's search had never run in play (it
  returned while the raid's split ran: no kept sets since 12-26); a trio's plan is the better of "held" and kept, rated
  as the gate's mean of 8 samples; the farm takes the trio of the least chain a won fight whose plan clears the floor by
  6 points (`FARM_MARGIN`), else waits, said; a `kill:` block holds its set only; the farm's asks outlive it. On the
  13:00 World: **Fifth + Second + Fourth 97.2%, 13.6 Health Splash a win, 155 s**; First + Second + Fourth 57.4%; the
  two-fighter trios 80.3%. ~300-340 wins a day on the banked Algae (1.7 days), then 60-80; **the 24th page ~01-03
  07:00-10:00 UTC** for a restart at 15:00.
- **magic_power**: 2 fennec ears short; the Fennec's belt waits for 101 Greater Health (93 banked, the Sun's): 146's C
  opens its brew. Its Alexandrite is bought.
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back). The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **148, written 01-02 14:45 UTC, is Alex's to run** (`fleet`; wanted before the Sun of 01-04): A, a raid party's plan
  by the fights its stock wins in the window; B, parties of one read and, where a lone hero passes, allowed under
  `party.raidParties` (the chat raises the line after the report); C, the coins. No restart 19:00-22:30 UTC on 01-04.
- **To see after 147's restart**: the farm at once (Fifth + Second + Fourth), the three blocks holding nobody, the
  search's lines in the raw log; a farm step ending "ran dry" before its first fight (147's left: a take past a stack
  crowds out the food).
- **After them**: a rule that buys the Powerful Rune at 150 Sun coins (**ultimate_rune is unhandled**, `targets.ts`);
  the least chain to rule the farm's trio only while a listed drop is open (147 asked: yes); the Grimlet's forecast
  against Fourth's losses; 146's left (the Algae bounds the farm once the banked are spent: Third's fishing gives 22 an
  hour).
- **144 live**: `merchant.champagne` `{ "count": 2000, "keep": 0 }` — 800 held; 451 dust banked for the merchant's next
  visit (the last 12-31 13:54 UTC); `alone` + `champagne` at `sandwarden` and `red_dragon`.
- **The market** (`priorities.market`: 80,000 a day, 45,000 a purchase): `bids.nettle_leaf` and `bids.sunflower` stand;
  no leaf is on sale. `bids.recall_potion` and `bids.forest_bank_potion` are spent: to clear at the next edit.
- **137, live**: `fallbacks`, `bids.algae`.
- Also seen: a step whose objective left the list runs on; a listed `use` food becomes every fight's food.
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- **12-29 (Alex): the chat decides by itself how it is best done; he is not asked.** But the 50 gems' one spawn is kept
  for the tail, the end of January (Alex, 12-29): not spent now. The chat's pick then: the Magic Apparition or the Red
  Dragon, whichever row is last. 150 points gave a bag of 25 more.
- 12-24 (Alex): the gold's limits and the bank are the chat's. The star dust: stars first, never sold; the Champagne is
  his yes of 12-30.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no
  cap of its own; the workers' food bought inside the day's ceilings.
