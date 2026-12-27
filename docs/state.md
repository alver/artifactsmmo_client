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

## Now (2026-12-27, 15:40 UTC)
- Live: run `venb`, `60678e7` (135), up 12-27 15:17 UTC. A restart is
  never 20:30-22:30 UTC, nor in the two hours before a Sun window. **144 points** (12-26 07:05 the trio killed the
  Sandwhisper Empress: +8).
- **The bank**: 210 slots, 20 free. **Gold 172k**: the market 40,000 a day and 20,000 a purchase, `goldDay` 150,000,
  `expansionCap` 450,000.
- **Alex, 12-24: the past tasks' tails are set aside.** 19 open, 66 points. The long ones: the raids' 12; the
  Empress's 13; corruption_eradicator (479 of 800); draconic_harvest.
- **12-27, what sets the end**: the Sun (94 wins left, ~12 a window with two parties: ~01-13) and two rows bound by
  spawns. **draconic_harvest is out of reach as the fleet fights** (135's report): 100 red scales, 1 in 10 a Red Dragon
  (a spawn in 42.6 h); nobody is admitted today, Fifth alone with a totem — 26 kills a spawn at 7 Greater Health a win,
  2.6 scales, 38 spawns where 33 are left: 136. **The board there** (the counters, 11 spawns 12-08 → 12-25): uaprsf
  57-75 kills a hero a spawn on Fire Res and ~1 food a kill (Greater Healing Rune, 100 Sandwhisper Coins: the board's
  order has the dragons after the Empress's farm); Fox___ 760 kills over 9 spawns; Turbofish 195 a spawn with five on
  ~11 Greater Health a kill, stacks put on 23-42 times a hero. **The Sun's pool empties sooner each week**: every party
  took 6 on 12-25 (uaprsf 20-33 a window 12-07 → 12-11). magic_harvester: 287 sap; the spawn of 12-27 gave 42 (Second
  175 gathers, Fourth 79 with no axe: a Gold Axe is asked since 135). The gems' one spawn waits for 136's table.
- **The Empress's three (133's report)**: every member of a party rolls a boss's drops: 24 pages are 400 wins of a trio,
  the coins ~550. **One trio passes — First + Second + Fifth, no Lava Fish, a third Healing Aura Rune (25,000 gold); no
  pair, no second party.** Today a win drinks ~22 Health Splash (4,900 algae for the pages; 2,250 banked): **not listed
  before the five Altar Totems (~12-30)** — then ~6 a win, ~27 trio hours for the pages, ~37 for the coins. **The lines
  for that day**: `achievements` + `secrets_in_the_sand`, `sandwhispers_hidden_treasure` (not coin_collector: its
  listing sends belts to the Sea Marauder; its coins count anyway); `party.farm`: `{ "sandwhisper_empress":
  ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"] }`;
  `party.runes.healing_aura_rune` 3. With 133: a farm chunk is a stay, its keys bought at the trader, the bag at 230
  coins.
- **Alex, 12-26: eleven open achievements were on no list.** Listed: magic_power (2 fennec ears short, behind the Sun's
  key: the hunt is cut "by keys", the raid asks 12 and 10 are held; `bids.fennec_ear` 2 at 5,000 since 12-27) and
  tasks_coins_fan (913 of 1,000, ~4.7 an hour: ~12-28 10:00 UTC). a_peaceful_island and carnivore wait for the totems
  and the Hell Reaper (tried 12-26: 22 island kills drank 200 Greater Health). Waiting: welcome_to_hell (the gate's
  book), art_of_teleportation (137).
- **132 and 134, live: two parties at a raid, each member free at the pull** (`party.raidParties` 1 puts one party
  back); the kit is a window's worth (the Fairy 6 fights, the Sun 9). **The queen 62 of 75**: 12-31 at 6 a window,
  01-03 at 3. The Sun: 10 keys held of the 12 asked, so two parties may play 12-28: king_of_the_sun (6 of 100)
  ~01-15, ultimate_rune (9 of 150 coins) ~01-13.
- The Fairy: Tue, Thu, Sat, Sun 21:00 UTC; the Sun: Mon, Wed, Fri.

## Next
- **The Fairy of 12-27 21:00 UTC is 134's first window**: its `raid` record says `parties` 2.
- **136, written 12-27** (a restart after it): A the full solve where the planning look loses (First p 1.000 at the
  Red Dragon is not admitted); B a take past a stack (a trip ends at 100 of a restore potion: 13 Red Dragon kills, 6
  Fennec kills a key); C read-only, the set that kills the Red Dragon on little — the board's pieces one by one, the
  lines for `pieces`; D the Fennec's key. 135's `spawns: ["draconic_harvest"]` is live in stage 5.
- **~12-30, the totems in**: the Empress's lines above, the third aura rune; then a_peaceful_island (the snakes first),
  carnivore when 100 scorpion meats are banked, draconic_harvest listed whole (each with its `alone`; the algae bounds
  the potions); the day the gate closes welcome_to_hell and `hell_reaper`.
- **137** to write: the teleports' `use` (art_of_teleportation; the Sandwhisper Potion lands on the island's bank). Also
  seen: a step whose objective left the list runs on; a listed `use` food becomes every fight's food; a worker's
  monsters task draws a monster it cannot reach (a 6 h block).
- A task asks no whole-road run; a hunt for a cause gets a cap in hours.
- `drop` (12-22): a listed piece's leaf never goes there; dragon_bone and baby_red_dragon_scale are draconic_harvest's.

## Waiting for an answer (earlier: `docs/decisions.md`)
- Nothing is asked. **12-24 (Alex): the gold's limits and the bank are the chat's to set as needed, without asking** (he does
  not watch the bank or its gold). 128-135 are live.
- 12-24 (Alex): 50 gems held, one spawn — kept for the tail and the fleet made ready for it (210's section 3; 129 B says what
  an hour brings). The star dust is kept: stars only, never sold; a Champagne is asked of him first.
- 12-21 (Alex): the gate is the chat's; gold is not saved, it is spent for points as the chat sees best; the service may
  restart itself when wedged; small repairs stay in the chat.
- 12-16 (Alex): the teleport potions may be bought (19,400); no bids for raw fish. 12-14 (Alex): a spawn's take has no cap
  of its own; the workers' food bought inside the day's ceilings.
