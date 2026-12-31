# 145 — The Empress, read only: how the board fought her, and what our farm needs to pass

**The Empress's three — secrets_in_the_sand (5), sandwhispers_hidden_treasure (4), coin_collector (4): 13 points — were
planned on 133's number: one trio at 97% on about 6 Health Splash a win once the totems are in. The totems are in, the
slots are three, and the numbers no longer agree. 143's E.2 has the trio at 94% but on 18.8 Greater Health and 8.5
Enhanced Health Splash a win (7,538 and 3,390 for the 24 pages: more than the fleet brews in a season). 144's C has no
plan passing on the farm's four potions, 46% with a Champagne, and the farm's own choice returning none. Before a line
is listed, this task reads what the accounts that closed the pages did and measures our farm by its own path. Read
only: no engine change, no restart. A cap: three hours — A first, then B, C, D.**

Read first: `tasks/133-the-empress-farm.report.md`, `tasks/143-a-partys-three-slots.report.md` (E.2),
`tasks/144-the-champagne.report.md` (C.1, "What was left"), `tasks/142-the-three-artifact-slots.report.md` (E.2, E.4),
`docs/arch/planner/party.md` (the farm), `docs/state.md` (the Empress's lines), `logs/board/derived/summary.json`
(`sets`, each account's `chars.<name>.<day>`), `logs/board/roads/milestones.csv`, `logs/board/counters/`.

## Why
- **The board**: secrets_in_the_sand was closed by uaprsf 12-04, Wudagem 12-11, Fox___ 12-14, Turbofish and Alrick00
  12-25, Trobyss 12-26, hunter2 and Elaus_ 12-27, brinko 12-28, br_lemes and aropan 12-29 — coin_collector within a day
  of it for nine of the eleven. Their totems (a_favored_champion) came one to two weeks before; uaprsf closed the
  pages four days before its totems. Alex, 12-27: before a row or a fight is planned, what the others had and did is
  read first.
- **Ours** (12-31): pages 0 of 24, Sandwhisper Coins 6 of 500, two Healing Aura Runes (a third is 25,000 gold), five
  Altar Totems, five New Year's Stars, three slots a hero (142, 143 live), 966 Star Dust for the Champagne (144).

## Where this starts
The top of `origin/rework` (144's landing, `df1584f`, plus the chat's notes) — name it.

## The work
- **A. The board.** For each account that closed secrets_in_the_sand inside the watch: the days from its first day at
  the Empress to the pages' close; who fought (the party's size, the heroes, their levels); the sets of those days
  (weapon, shield, armour, runes, artifacts, and the utilities where the board shows them); the kills a day by member
  (the counters); what else the account ran beside it. One table. Then: the pieces they wore that we do not hold, each
  with what it takes us to make or buy; and their pace in wins a day.
- **B. Ours, by the farm's own path** (`farmSearch` → `partyChoice`, the kept parties rated) on the day's World, three
  slots, the five totems, with two and with three Healing Aura Runes. Every party that passes the floor: p, seconds a
  win, the potions a win by member — on the line's four potions (Health Splash, Health Boost, Fire Res, Air Res); with
  Greater Health added to the line; with the Champagne named; and with each missing piece of A added, one at a time
  (as if banked). Say in one paragraph why `partyChoice` returned none on 144's probe (a cap of 30 minutes).
- **C. The cost** of B's best two plans: the wins for the 24 pages (the drop's chance, every member rolling) and for
  230 and 500 coins; the kit for each; Third's hours to brew it (each potion's chain to its leaves) against the hours
  of a day; the trio's hours and the days to the pages and to the bag; what it takes on the same days from the Sun's
  kit (Health Splash, Greater Health; a window of 14: 251 and 141).
- **D. The verdict**: the stage lines to enter if a plan is worth it (with the pieces to make first), or the sentence
  that none is — either way with its points an hour beside the open rows' (the island's, the Red Dragon's, the Sun's).

## Rules
- **Read only.** No request to the game. The logs, journals, `logs/board/` and `logs/world/` are read from the live
  folder, never written. `stage.json` is read, not edited. No `src/` change; no whole-road run.
- The probe is kept as a script under `docs/strategy/145/` with the World and the commit it ran on, so its numbers
  can be had again.

## Proof
Each table names its World, its commit and its command. A's rows carry the board's days they were read from. The gate
is the task's own: `npm run check -- check-docs` green (the report's row).

## The report
`tasks/145-the-empress-read.report.md`, its row in `docs/tasks.md` (restart: no): A's table and its two lines, B's
table, C's costs, D's verdict with the lines; what was left.
