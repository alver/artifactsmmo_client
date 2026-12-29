# 139 — A raid's window used whole: no second lost between two fights, a take one fight past the record, the Magic Sap

**The Sun sets the season's end: king_of_the_sun stands at 14 of 100 and a window gives 8 wins, so it closes about
01-22. The pool lasted 11 min 06 s on 12-28 (17 min on 12-25) and a fight is 100 turns — 162 s of cooldown at haste 19
— whoever fights it, so a window's wins are the fights that fit into it. Ours did not fit as many as they could: in
the three windows read below 19 fights were played where 23 fit (the Sun of 12-25: 6 of 7; the Fairy of 12-27: 5 of 6;
the Sun of 12-28: 8 of 10). The seconds went to food eaten in two calls before every fight, to rests of 39–63 s by
members that carry no food, to potion top-ups and to a first call up to 35 s after the opening. On 12-28 Turbofish's
pair made 5 fights in the same pool where every trio of the board, and both of our parties, made 4. This task makes
the party's loop spend between two fights only what the next fight needs, lets a party's take reach one fight past the
record, and lets the stage bid for the Magic Sap the second party's potions are made of. A cap: four hours — B and C
whole (they are what the next window plays), then A's table, then D. An engine change: a restart (Alex's), not inside
20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC); to play the Sun of 12-30 it has
to be done before 19:00 UTC that day.**

Read first: `docs/arch/planner/party.md` ("The runner"), `docs/arch/planner/raid.md` (the runner, "What rides", "The
raid's parties": `raidFights`, `raidAfter`), `docs/arch/runner.md`, `tasks/132-…report.md` (B and "Live side
effects"), `tasks/134-…report.md`, `docs/arch/planner/bids.md` ("The price"), `docs/journal.md` (the `party` and
`raid` records), the raw logs of the windows (`logs/raw/2026-12-25/21.log`, `2026-12-27/21.log`, `2026-12-28/21.log`,
and the Fairy's of 12-24, 12-26 and 12-29), `logs/board/counters/intervals.csv` (the leaders' kills an interval).

## Why
- **The Sun, 12-28** (run `vmix`; the pool 21:00:00 → 21:11:06.4, 666 s). Both parties stood on the tile from 20:54.
  Fifth + Third + Fourth fought at 21:00:01.8, 21:02:50.8, 21:05:40.2 and 21:09:10.4; its fifth call, at 21:13:00.9,
  got the 567. First + Second fought at 21:00:04.9, 21:02:54.0, 21:05:43.3 and 21:08:47.8, then "First ran dry". Every
  member's cooldown after a fight was 161.7–161.8 s (the 499s' "seconds remaining").
  - A cycle was 169 s where the tank ate: Fifth `use` ×2 then `use` ×1 of Cooked Hellhound Meat (two calls, 3 s each),
    First `use` ×1 twice. Fifth once rested for 60 HP after eating.
  - The third cycle of Fifth's party was 210 s: Third ended the fight at 958 of 1,550 HP, holds no food, and rested
    592 HP (its next call came 39 s later); then it topped up 45 Health Splash from its bag (a slot under 50), the
    leader waiting. First's third cycle was 185 s: a rest of 313 HP.
  - With no wait: 21:00:01.8 + 4 × 162.3 s = 21:10:51, inside the pool by 15 s: five fights a party, 10 where 8 were
    played. With one `use` call a cycle (about 3.4 s) and the first call at the opening, the fifth still lands about
    two seconds inside. The window's count turns on single seconds.
- **The Sun, 12-25** (run `iw1t`; one party, First + Fifth + Fourth; the pool 21:00:00 → 21:16:59.8, 1,020 s): six
  fights, 169–171 s apart, the first at 21:00:05; the seventh call at 21:17:02.2 got the 567, 2.4 s late. First ate
  two `use` calls before every fight. With no wait the seventh lands at 21:16:16.
- **The Fairy, 12-27** (run `venb`; the pool 21:00:00 → 21:08:07.9, 488 s). Fifth + Second: three fights (21:00:05,
  21:03:12, 21:06:01) — all that fit. First + Third + Fourth: the first fight at 21:00:36 (Fourth withdrew its
  Enchanted Potion at 21:00:15, drank it at 21:00:20 and reached the tile at 21:00:33), the second at 21:04:36 (Fourth
  ended the first at 625 of 1,650 HP, no food: a rest of 1,025 HP, 63 s; First ate and rested 51 HP), the third call
  at 21:08:18.6 got the 567, 10.7 s late. Fourth's cooldown was 172 s against the others' 162. With no wait: three
  fights, 6 where 5 were played.
- **Every fight starts at full HP** (`party.md`: "heal to full (the food in hand, else rest)"). The tank ends a fight
  at 40–60% (First 856–1,130 of 1,840, Fifth 758–1,218 of 2,060); the others at full, but for the one the boss strikes
  by its lowest-HP rule (Third 958 and 552 of 1,550; Fourth 625 and 889 of 1,650).
- **The board, the same windows** (`intervals.csv`, sonnengott kills a hero): 12-28 — Turbofish's pair Jade +
  Turbofish 5, its trio 4; Fox___, TheCarriedOne, _zero_ and aropan 4; hunter2 3. 12-25 — Turbofish 6 + 6 (and Dorothy
  alone: 1 win, 1 death; on 12-28 it fields no loner), Fox___ and uaprsf 6, hunter2 5. A party of one is 0% for each
  of ours (132's A): no third party is asked here.
- **The take.** `raidFights` is the most a party played in the last three windows; `raidChoice` caps a party's fights
  by it. Played counts are what the waits left: a loop that fits a seventh fight finds its take paid for six, runs dry
  and walks out on a key (132: "a window longer than the record runs a party dry").
- **The second party runs on Magic Sap.** On 12-28 Second drank 128 Enhanced Health Splash and 74 Health Splash in
  four fights (32 and 18.5 a fight), First 22 Greater Health. An Enhanced Health Splash brew takes one Magic Sap for
  two potions. Held on 12-29 00:00 UTC: 66 potions, no sap; the kit asks 222 more ("Magic Sap ×78 wanted: no sell
  order stands", 12:24 UTC). The Magic Apparition came once in 5.5 days (12-27: 42 sap from about 254 gathers, Second
  175 and Fourth 79). No order for the sap or the potion stands in any market read since 12-23, so a `bids` line
  places nothing: "no other bid and no reference" (`bids.md`, "The price": the bid at the `max` is a listed piece's or
  objective's leaf's alone).
- **The same runner fights the bosses.** The Empress's farm starts with the totems (~12-31): about 550 trio wins, some
  37 trio hours by 133's count. A second saved a fight there is 9 minutes of three heroes; a rest avoided, more.

## Where this starts
The top of `origin/rework` (`99500e0`, 138, plus the chat's notes) — name it.

## The change
- **A. Say (read-only): where a window's seconds went.** For each raid window on record since 12-24 (the Fairy 12-24,
  12-26, 12-27, 12-29; the Sun 12-25, 12-28), from the raw log: each party's fights by the clock; for each cycle the
  seconds between the slowest member's cooldown end and the fight's call, by cause — the first call after the opening,
  `use` calls (how many, of how many units), a `rest` (the HP, the seconds), a top-up, a member not yet on the tile,
  the leader's wait; the fights played; the fights a loop with no wait fits; the board's count in the same window. The
  chat's reading above is the start: correct it where the log says otherwise.
- **B. The party's loop (`queue.ts runParty`), a raid's and a boss's alike.**
  - **The first fight.** Every party's first call goes out at the opening's instant, not on the waiting tick (12-28:
    1.8 s and 4.9 s after it; 12-25: 5 s). Say what clock decides it and what a 567 just before the opening costs (its
    retry's pace and bound: no burst of calls).
  - **A member on the tile at the opening.** A member's way in (its potion withdrawn and drunk, its walk) ends before
    the opening, as 134 meant it: say why Fourth was 33 s late on 12-27 (run `venb`: was 134 in it?) and close it.
  - **Food in one call.** The HP a member lacks is eaten in one `use` of the units that cover it, counted once. No
    second call for the remainder and no rest for the last HP.
  - **No rest inside a window while the bank had food.** Every member's take holds food for its fights — a worker's
    too, sized by what the boss's strikes cost it a fight in the plan's rolls (say the rule and the units; the food
    comes off the fighters' burn as the tank's does). A rest stays what a member does with no food left.
  - **Only what the next fight needs.** The gate reads the party as it stands — say whether today's reads the members'
    HP as they are or full. Where the party holds the floor at the HP it stands at, it fights at once; where it does
    not, each member that lifts it eats, in one call. Say the margin you keep over the floor and why: a lost raid
    fight costs a key, the walk back and a fight or two of the window; a boss's, its keys. The simulator reads the
    Sun's hits apart from the game's (the raw log's "sim check: 101 of 125 hits …"): say what that does to a forecast
    below full HP; if it cannot be trusted there, the tank keeps its food (one call) and the report says so.
  - **A top-up when the stack would not last the next fight** (its drink a fight in the plan, `MARGIN` kept), not
    under `SHORT_STACK`; in the same breath as the other members' calls.
  - **Side by side.** Each member's call goes out when its own cooldown ends; the leader fights the instant the last
    member is off cooldown.
  - **The record.** Each `party` record says the seconds between the slowest member's cooldown end and the fight's
    call and what filled them; the window's `raid` record their sum and the fights a loop with no wait would have
    fitted. The digest's raid line shows both.
  - A loss stays an outcome and the brake stays as it is. Nothing here lowers play under the floor.
- **C. The take.** A party's fights a window are one more than `raidFights`' record where its bank pays it
  (`raidChoice`, `raidAfter`, the kit's window), so a tighter loop does not run dry at the old count and the record
  can grow. Where the bank pays fewer, as today.
- **D. The Magic Sap (repair if it is a rule's line; else say what it takes).** A potion's leaf on `bids` (137's E)
  that nobody trades — no other bid, the reference read and none — and whose only source of ours is an event that is
  down gets a bid at the line's `max` for the line's count less the held, judged as any purchase (the floor on worth,
  the market's day, the purse); taken back while its event is up or the need has closed. The chat's line after the
  report: `"magic_sap": { "max": 400, "count": 100 }` on stage 5's `bids` (not there yet). Say that a bought or banked
  sap takes nothing off magic_harvester's demand at a spawn (the achievement counts the game's gathers), and what the
  Sun's split plays on 12-30 with 66 Enhanced Health Splash held: each party's fights paid, and whether another split
  plays more.
- No request to the game beyond what the service already makes; no poll added.

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written. A
  live World where one is needed: `logs/world/2026-12-29.json`, or a copy of `.ammo/storage.db` and its `-wal` in
  `D:\Temp\ammo-139` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the
  end.
- `stage.json` is read, not edited (the chat's). No whole-road run. `decide()` stays pure on the World. The runner
  makes no GET after a write: a member's HP and cooldown come from the action echoes.
- A hunt for a cause (Fourth's 33 s) has a cap of 30 minutes: past it, say what was read and go on.

## Proof
1. A scenario on the fake, red on the start: a raid's window of a set length, two parties; a tank that ends each fight
   at half its HP with food in hand, a member struck that had no food on the start, a slot that falls under 50 and
   still lasts the next fight. The fights' clock: the first within 1 s of the opening; each next within 1 s of the
   slowest member's cooldown end where nothing is needed, within one call (4 s) where a member eats; no `rest`; no
   top-up before it is due; the fights played are the fights that fit.
2. The three windows above as fixtures (the pool's seconds, each member's cooldown, the HP after each fight as the
   `party` records hold them): the loop's fights against the played 6, 5 and 8 — and, for each fight it starts below
   full HP, the gate's forecast there.
3. The take on the 12-29 World: a party's fights one past the record where the bank pays them; the kit's asks that
   follow.
4. A boss's party on the fake (the farm's scenario): a win's seconds before and after.
5. D: the check of a potion's leaf nobody trades — the bid at the `max`, taken back with its event up.
6. `s9-decisions --compare`: say every row that moves and why. The gate; the reference follows:
   `docs/arch/planner/party.md`, `raid.md`, `bids.md`, `docs/arch/runner.md`, `docs/journal.md`, `docs/digest.md`;
   `check-docs` green.

## The report
`tasks/139-a-raids-window-whole.report.md`, its row in `docs/tasks.md`: A — the table, window by window; B — what the
loop does now between two fights, the margin over the floor and why, Fourth's 33 s; C — the take; D — the bid, and
what the Sun plays on 12-30; the fights a window the chat should now expect at an 11-minute and a 17-minute pool; what
was left; whether a restart is needed.
