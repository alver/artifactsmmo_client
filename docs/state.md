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

## Now (2027-01-01, 13:45 UTC)
- Live: run `f59d`, `5ea5c2b` (141-144), up 12-31 12:56 UTC, clean (01-01 to 13:40: no error, no block but the
  Grimlet's, nobody standing); S10-21 and S10-22 landed after it (no restart). A restart is never 20:30-22:30 UTC, nor
  in the two hours before a Sun window. **170 points, 12th** (brinko 169 behind, Trobyss 178, TheCarriedOne 180 ahead).
- **The bank**: 210 slots, 13 free. **Gold 476k**: the market 80,000 a day and 45,000 a purchase, `goldDay` 150,000,
  `expansionCap` 450,000. The island's fares: ~26,000 a night.
- **Alex, 12-24: the past tasks' tails are set aside.** 40 points open, ten rows listed. Soon: corruption_eradicator
  (723 of 800; **Fourth is blocked at the Grimlet to 01-01 21:53**: forecast 98%, won 5 of 8 with the Sanguine Edge),
  draconic_harvest, art_of_teleportation (67 of 400). **The five totems are held.**
- **The Sun sets the end.** king_of_the_sun 17 of 100; ultimate_rune 29 of 150 coins. The Sun of 12-30: one party, 3 won
  of 5. The Fairy of 12-31: one party, 3 won of 3, the queen closed. `party.raidParties` is off, `party.raids` is the
  Sun alone (12-31 22:41). **The Sun of 01-01, the plans kept 13:07**: Fifth (Fire Res, Health Boost) + Third (Health
  Splash, Greater Health) + Fourth (Health Splash), 99.75%; First (Greater Health, Fire Res) + Second (Enhanced Health
  Splash, Health Boost), 100%. The kit at 13:38: Health Splash 320 of 542, Enhanced 418 of 520 (no Magic Wood), Greater
  Health 78 (72 kept), 96 keys. A short stock caps a party's fights, it does not bench it; the most played is 6.
- **The magic row**: magic_harvester 299 of 500, magic_lumberjack 2,343 of 3,000; only Second and Fourth gather.
- **draconic_harvest** 374 of 450. The Red Dragon of 01-01 12:06: 91 fights (Fifth 50 on 76 Champagne, First 30 on 193
  Greater Health, Fourth 11 on 72), 6 scales, 19 bones; Greater Health 343 → 78. About 12 such spawns are left.
- **The Empress's three (13 points)** (145's verdict; the lines of 12-31 stand). The farm ran 12-31 23:16 to 01-01 10:09
  UTC: **8 pages of 24**, 1.2 coins and 19 Health Splash a win. **It stands since: no Sunflower.** The bank at 13:38:
  Nettle 1,534, Algae 3,638, Sunflower 0, Health Splash 320 (the Sun's). No brew since 06:57; the workers gather nettle
  and algae, nobody a sunflower (the bids gave 100): `fed`'s dated leaves and `farm-kit` pick **by key** (`decide.ts`
  `offerC`, `fk0`), and the Sun's short kit dates the farm's leaves. **Task 146 repairs it.** The trios: Fifth + Second
  + Fourth 18.2 Health Splash a win, First + Second + Fourth 17.2, First + Fifth + Second 31.6 at 83-85%.
- **magic_power**: 2 fennec ears short; the Fennec's belt waits for 74 Greater Health (6 of 80 free; 46 eggs pay 92) and
  Third does not brew them behind the farm's day (146's C). Its Alexandrite is bought.
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back). The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **146, written 01-01 13:50 UTC, is Alex's to run** (`fleet`): a potion's leaves by the brews they bound, a leaf dated
  only by its dated parent's own shortfall, the belt's brew. A restart after it — not 19:00-22:30 UTC on 01-01.
- **To see**: the Sun of 01-01 21:00 UTC with two parties (the split, the fights, who drank what).
- **The engine task after it**: a rule that buys the Powerful Rune at 150 Sun coins (**ultimate_rune is unhandled**,
  `targets.ts`: the Sun's coin has no source); the farm's trio while its potions bind (145's left: the held plan before
  the kept sets, a stay one chunk); the Grimlet's forecast against Fourth's losses; 143's left (other gear in a party's
  solve counts against its holder; the Sun's splits churn); the Red Dragon's Greater Health against the Fennec's belt.
- **144 live**: `merchant.champagne` `{ "count": 2000, "keep": 0 }` — 840 held; 208 dust banked for the merchant's next
  visit (every ~30 h, the last 12-31 13:54 UTC); `alone` + `champagne` at `sandwarden` and `red_dragon`.
- **The market** (`priorities.market`: 80,000 a day, 45,000 a purchase): `bids.recall_potion` and
  `bids.forest_bank_potion` bought 100 each for art_of_teleportation. `bids.nettle_leaf` and `bids.sunflower` stand
  (at 12 and 9); no leaf is on sale.
- **137, live**: `fallbacks`, `bids.algae`; the teleports wait on Third's hours.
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
