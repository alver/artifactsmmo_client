# 052 — The brake against the floor, the bags, the bank's old gear, the pick's fed price

Read first: `CLAUDE.md` (the brake and the fight blocks, the XP pick and the fed plan, the tidy, the kitchen and
`noCookAhead`, the atlas), `tasks/051-past-44.report.md` (A, A.3, decisions 4 and 5), `tasks/049-bought.report.md`
(decision 3), `docs/season-plan.md` (the daily log's line of 11-30).

## Where this starts
The top of `origin/rework`: 051's commit `79644a3`; if it is not there, say so and stop. The live service runs it (run
`txzb`, up since 08:49:57 UTC on 11-30). The working tree may hold the planning chat's files: `docs/season-plan.md`,
`stage.json`, this file. Anything else uncommitted: say so and stop.

## A. The brake looks at the floor
**What is.** `src/state/exec.ts` `braking()`: three losses or more whose tail at the forecast's p is under `BRAKE_TAIL`
block the monster for 24 h. It never looks at the floor (`config.risk.minWin`, 0.75). On 11-30 at 03:24 UTC Fifth was
blocked at the Cursed Tree: "forecast 99%, won 49 of 52" — 94% played. 051's A found that forecast right (98.6% against
166 of 170): at that loss rate a step of 52 fights shows three losses in 13% of cases, so about one step in eight takes
the best XP source away for a day. Fifth has stood at the Cultist Acolyte since (0.73 XP/s in its why of 07:37; First's
Cursed Tree 0.91 at 08:39). From 46 the plan has one XP source (the Goblin Wolfrider, forecast 97–100%; 051, T2): there
such a block leaves a fighter with none. Alex, 11-23: small failures are no reason to stop; do not over-insure.

**Wanted.**
1. The brake blocks only while play is not credibly above the floor: today's test, **and** that few losses or fewer in
   that many fights is not unlikely at the floor's loss rate (1 − `minWin`, the same `BRAKE_TAIL`). It must hold these:
   49 of 52 → no block; 1 of 4, 2 of 6 and 48 of 76 (the Goblin Guard's night) → block. Another test that holds them
   is fine: say why.
2. Play against the forecast but above the floor: no block, the step goes on, and one journal record an item with the
   tally, so a forecast's miss stays visible to the chat.
3. A stored brake block the new rule would not write does not survive the boot (Fifth's `kill:cursed_tree@Fifth`, until
   12-01 03:24; its why carries the numbers). The Goblin Guard's block (2 of 6) stays.

## B. The bags are opened at once (Alex, 11-30)
**What is.** The bank holds `small_bag_of_gold` ×2 since at least 11-25 and `small_bag_of_gems` ×1 since 11-29
(`logs/world/*.json`), two slots of a bank with five free. `items.json`: type `consumable`, subtype `bag`, one effect
each — `gold` 1,000, `gems` 25 (`bag_of_gold` 2,500, `bag_of_gems` 50). Nothing in the engine uses them.

**Wanted.** A consumable of subtype `bag` whose every effect is `gold` or `gems` is used as soon as the fleet holds it:
in a character's bag, before its next deposit; in the bank, by the next character that stands at the bank — riding on
that visit, no step of its own, no walk for it. The gold then goes the way pocket gold goes. It is on no sell list and
no tidy keeps it. A journal record a use (the code, the count, the gold or gems). The gems only arrive: the planner
still spends none (005's decision). Read the `use` action's conditions in `docs/api` first.

## C. The tidy's margin counts the fighters
**What is.** `src/plan/planner/bank.ts` `tidyVerdicts`: a piece is kept while `level > minCombat − TIDY_MARGIN`, with
`minCombat` over everyone that is on — Fourth's 29, and the workers do not level combat (the plan, section 3). So
nothing of level 20 is ever outdated: the midnight snapshot of 11-30 holds 13 such codes, 120 pieces, kept by that
clause alone (Battlestaff ×37, Steel Battleaxe ×18, Skull Ring ×17, Steel Ring ×14, Shuriken ×10, …). The bank: 145 of
150, stuck at 00:59 and 06:34 UTC on 11-30 (the journal's `bank` records), the next expansion 112,000 against the cap
of 60,000.

**Wanted.** The margin counts the lowest combat level of the fighters (the roles). What a worker wears, a running
step's `wear` and today's solves keep their pieces by the clauses that follow, as now. Into the report: the codes that
go on the live state, the slots freed, the codes a worker's solve still holds.

## D. The pick prices the step it sends (051's A.3, decision 5)
**What is.** `src/plan/planner/consumables.ts` `fedPlan` prices a chunk fed only as far as the fighter's share of the
bank's food goes and resting after that; play sends every step from the bank fully fed. The pick's XP a second ran
15–40% under the steps' (the acolyte quoted 1.17–1.43 against 1.68–1.98 measured, the tree 0.74–1.12 against
1.10–1.20), and one why reads both "45 s a win" and 0.91 XP/s (69 s a kill). It is uneven by what a win eats: the
Goblin Wolfrider eats more than the Cursed Tree, so the chunk's price can hold the pick at the tree at 43–44 and at the
Goblin Guard at 45 where 051's table has the wolfrider at 8k an hour against 5.6k and 4.2k.

**Wanted.** While the bank feeds the step the pick would send, the pick prices the monster at that step's seconds a win
(`sentSec`'s reading); food that does not last the day is the kitchen's ask, not the pick's price. **Proof**: over the
journal's fed fight steps of First and Fifth from 11-29 13:29 to 11-30 08:39 the quoted XP a second is within 10% of
the measured. If the change moves more than the pick (the roads, the gear's payback, fixtures beyond re-recording),
stop at a reading: what moves, by how much, and the one-place change you would make.

## E. A road's food honours `noCookAhead` (049's decision 3)
**What is.** In the night of 11-29/30 all 3,052 chicken were cooked "as a need" of First's road; at 08:38 UTC Third
began `mat:cooked_gudgeon` ×1,080 (1.6 h): "worker, a need: … Cooked Gudgeon ×1557 for First's road to combat 50
(Cursed Tree, the raw in the bank)". On gudgeon First's trip is 9 kills ("9 Cooked Gudgeon a kill"), on trout 27.

**Wanted.** A road's food need names no `noCookAhead` food while a food off that list can be had — cooked in the bank,
its raw banked, or a source a worker reaches now; with none, as today. Third's first three steps on the live state,
before and after, in the report.

## F. The atlas (051's decision 4)
Regenerate `public/data/atlas.json` on the final tree. Into the report: how many leaves move, and the ten largest moves
among monsters of level 28 and over.

## Proof
1. A check red first for each of A, B, C and E (A: the four cases and the dropped block; B: a scenario on the fake — a
   bag in the bank is used at the next bank visit, one in a bag before the deposit); D's numbers with the command that
   prints them.
2. The live state (the service's `/events`, no game request): the first three steps each, before and after, as 049 and
   050 did.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory; `CLAUDE.md` follows. Commits, staged
   by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they differ from `HEAD`,
   then `052: the brake against the floor, the bags, the tidy's margin`.

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- **The order is A to F. A, B and C are what play waits for:** if D or E grows past a small change, leave it as a
  reading and go on.
- Everything you write is in English.

## Report
`tasks/052-brake-bags-bank.report.md`, **at most 60 lines**: Summary (A to F, a line or two each; what is committed;
the gate's line; **whether a restart is needed**) · Decisions for Alex · How Alex verifies · Files.
