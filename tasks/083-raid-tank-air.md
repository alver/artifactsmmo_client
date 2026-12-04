# 083 — The raid's tank against the air: an Air Res Potion and the pieces that carry air res

**Dated: the next window's pull is Sat 12-05, 20:45 UTC, and whatever this changes has to be brewed and made
before it — run it now. A table first (A); then only what the plan lacks to choose its best row (B).**

Read first: `tasks/082-raid-potions-a-proc.report.md` (the replay, the table of kits),
`tasks/073-raid-kit.report.md`, `tasks/069-raid.report.md` (B and C: the board's kits),
`docs/arch/fight.md` (potions in a fight, the effects' readings), `docs/arch/planner/party.md` (the raid's plan,
`raidBetter`, the kit), `docs/arch/planner/needs.md` (the raid's kit), `docs/arch/planner/stage.md`,
`logs/raw/2026-12-03/21.log` (the two fights turn by turn), `stage.json`.

## Why
- **Thursday's two fights, turn by turn** (`logs/raw/2026-12-03/21.log`, 21:00:01 and 21:03:14). The Pixie hit
  First 23 and 25 times at 432 a hit: 675 at air res 36 (its set, the `step` record of 20:53:11: goblin_guard_shield
  15, gold_boots 8, gold_platelegs 7, royal_skeleton_armor 6). With the mirror First took 10,812 and 12,507. It was
  healed by its Greater Health 4,200 and 4,800 (21 and 24 units), the Health Splash 1,800 and 2,850, the two auras
  3,528 a fight and its own rune 592.
- So a point of air res is 6.75 HP a hit, about 160 HP a fight, and ten points are about 1,600 HP: 8 Greater
  Health of the 21 to 24. The kit asked for a window is 626 Greater Health (`logs/status.json`, 12:19 UTC); its
  hours are the eggs' (one egg for two potions, the chicken's 1 in 12).
- **Air Res Potion** (`public/data/items.json`): alchemy 40 (Third is 46), 2 green slimeballs, 1 maple sap and
  1 glowstem leaf for two; +10 air res, one a fight. Nobody brews it: `stage.json` `potions` does not list it.
- **The board's raid tanks** (the reads on the raid's tile, map 769, `logs/board/`):
  - hunter2's Pablo (47), 11-28 and 11-29: mithril_shield, leather_hat (+4), snakeskin_armor (+10),
    mithril_platelegs, gold_boots — air res 44 worn — and an Air Res Potion; its two strikers an Air Res Potion and
    a Health Splash each, on all seven of the account's reads there;
  - _zero_'s Zero (48), 12-01: air res 36 worn, an Air Res Potion, a Protection Rune; 18, 28 and 16 fights in its
    three windows at 14,730 damage a fight (069's measure);
  - brinko's Botvinnik (50), 12-01: snakeskin_armor, a Health Boost and an Air Res Potion;
  - br_lemes' br1 (43), 12-01: snakeskin_armor, snakeskin_boots, gold_shield — air res 35, no potion of it; 69
    fights in five windows at 42 to 45;
  - 069 B counted an Air Res Potion in 11 of 32 reads and said in C that it is what our kit lacks.
- **082's table** had one row for "Enhanced Health and Air Res" (about 795 h to lay in — Enhanced Health's
  hours) and in it the Air Res sat on Fifth. The tank with an Air Res Potion was not a row, and the tank's set is
  searched in the stage's `pieces` only: no snakeskin_armor, no leather_hat.
- **Alex, 12-04**: the raid stays first; every fight of a window is played (the queen's 75); read again after the
  window of 12-10.

The arithmetic above is the planning chat's, from one log. The solver decides.

## Where this starts
The top of `origin/rework`: 082's commit (`8062499`, the running service's) or later — name it. The working tree
holds the planning chat's files (`stage.json` edited 12-04 12:45 UTC, `docs/state.md`, `docs/decisions.md`, this
file and `tasks/084-gold-order-cap-hands.md`). Stage 5 comes into force when Fifth reaches 50 (about 19:30 UTC):
every row is computed with stage 5 in force and both fighters at 50, the Amulet of the Grand Master in the bank
(five of them, claimed 09:43 UTC). Every proof on the live World names its copy.

## A. The table (first; nothing built)
Calibrate: Thursday's replay still reads 23.5 Greater Health a fight for First (082 A). Then, on the live World,
a window of 33 fights, a row each:
1. the plan as it is kept now;
2. row 1 with the tank's Health Boost Potion replaced by an Air Res Potion;
3. the best plan with `air_res_potion` added to `potions`, every member's two utility slots free (the search's
   own choice — and why it did not put the potion on the tank in 082's row, if it still does not);
4. row 3 with the tank's set searched for the fewest procs that still pass, over every wearable the bank holds
   or the crafters can make at their levels today, of any level — not only the stage's `pieces`
   (snakeskin_armor, leather_hat, snakeskin_boots, a shield with air res): the pieces named, what each takes to
   make and who makes it;
5. row 4 with a Protection Rune on the tank (30,000 gold, listed at 0: for information);
6. row 4 with an Air Res Potion on a striker too, if it changes a number (the Pixie hit Fifth twice in fight 1).
The columns, as 082's table: p, the damage a won fight, each member's units a fight potion by potion, the
potions' chain seconds a fight, the coins of a window of 17 and of 33 fights, the fleet's hours and the gold to
lay the window's stock in, the hours to make the pieces.

## B. What the plan lacks to choose the best row (only if a row wins)
A row wins if it lays in 33 fights in at least a tenth fewer fleet-hours than row 1, at p no lower than the
floor and no more than 5% under row 1's damage. If none does: nothing is built, the report says so.
- The plan chooses it by itself: where `raidBetter` already weighs the kit's chain hours, say why the row lost
  (the candidates, the slots, the price) and correct that; where it does not, it does.
- A piece off the stage's list: a stage field `party.raidPieces` (codes the raid's sets may ask beside `pieces`;
  empty by default, read like `runes`). A code on it is made, kept by the tidy and worn only where the raid's
  plan names it, by the plan's wearer. It opens nothing for a fight alone.
- `stage.json` is the planning chat's: the report gives the exact lines for `potions` and `party.raidPieces`;
  the chat adds them on the report.
- The kit's need then: who brews the Air Res (Third), who brings the slimeballs, the maple sap and the pieces'
  materials, the hours, and the hour the stock and the pieces stand if the lines are added at the report's time.

## Rules
- `stage.json` is not edited; a proof uses a scratch copy with the lines it proposes.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further).
- A boss's party fight and a fight alone are judged as they are now; every recorded plan of theirs stays.
- Nothing is bought here but what 082 D already buys (the kit's potions and their leaves on the exchange).

## The proof
1. Checks, red before the change where B builds: the tank's slot takes a res potion when it saves more chain
   hours than the boost; a code on `party.raidPieces` is asked, made and worn by the raid's wearer only, and the
   tidy keeps it; with the field left out nothing changes; a boss's party and a fight alone as before.
2. The live plan lines from a zero-call scratch service on the live World (the copy named): the table of A;
   with the proposed lines in the scratch `stage.json` — the raid's plan, each member's set and potions, the
   kit's needs with their hunters and hours, the step's line for a window assumed open on the whole stock.
3. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/fight.md`,
   `docs/arch/planner/party.md`, `docs/arch/planner/needs.md`, `docs/arch/planner/stage.md`,
   `docs/arch/checks-party.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they
   differ from `HEAD`), then `083: the raid's tank against the air` (this task with it).

## Report
`tasks/083-raid-tank-air.report.md`, **at most 50 lines**: Summary (the table; the row that wins or that none
does; B as built or not; the lines for `stage.json`; the needs and the hour the kit stands for Saturday; the
checks; the gate's line; **restart needed: yes or no**) · Decisions for Alex · How Alex verifies (after the lines
are in: the Air Res brewed in Third's why, the raid's why naming the potion and the pieces; Saturday 20:45 UTC:
"potions a fight" for First, the Greater Health drunk a fight in the `party` records) · Files.
