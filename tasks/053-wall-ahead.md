# 053 — The wall ahead: a road that ends asks now for what opens it

Read first: `CLAUDE.md` (gear by need and its bounds, the XP pick and the road, the stage and its lists, the merchant's
order), the header of `src/plan/planner/gear.ts` (the bounds), `tasks/051-past-44.report.md` (D, T1, T2),
`docs/season-plan.md` (stage 3: the check of 11-30), `stage.json`.

## Where this starts
The top of `origin/rework`: 052's commit (`tasks/052-brake-bags-bank.report.md` names it). If 052's report is not in
the tree, say so and stop. The working tree may hold the planning chat's files: `docs/season-plan.md`, `stage.json`,
this file. Anything else uncommitted: say so and stop.

## What is (11-30, 09:20 UTC)
- First is 42, Fifth 41. Both whys read "its road ends at 45 (no XP source there; 130 h to the gate at the pace before
  it)". First is 45 about 12-01 11:00 UTC.
- `stage.json` lists the board's wolfrider set for stages 3 and 4 since 09:19 UTC (the season plan, stage 3). The Stage
  card of 09:20:21: `obsidian_battleaxe`, `stormforged_armor`, `topaz_amulet`, `dreadful_shield` — **"not asked by the
  road"**; asked: `royal_skeleton_ring` (First), `jester_hat` (Fifth), `ancient_jean` (First), `conjurer_cloak`.
- 051: at 45 nothing the fleet owns pays; the axe alone opens the Goblin Guard (93%, 4.2k an hour); the axe with
  `dreadful_shield` and `ancient_jean` holds the Goblin Wolfrider to 50 (5.3–7.8k). The axe lacks 40 obsidian: the
  Gemstone Merchant (350 each; last came 11-29 15:53 UTC, every 28.5 h; the purse is 20,000 a purchase since 09:13) or
  27 hero-hours at the Imp.
- `gear.ts`, the bounds: (a) solves the current pick and the flips of monsters at most two levels above the character.
  So a wall is solved only when the fighter stands at it — a merchant's gap and a craft away from the piece, with no XP
  source meanwhile.
- The board: the axe is on 83 characters, first worn at a median level 40; 24 of the 30 intervals at the wolfrider at
  44–48 and 16 of the 19 at the Goblin Guard at 45 wear it.

## A. The wall is solved from where the road sees it
When a fighter's road ends below its gate for want of an XP source, at a level L, the gear work solves L now: the
fighter as it will be at L, every reachable monster that pays XP there, the stage's listed pieces as candidates (made
or bought, as today), the set with the least G that passes the floor. That set is a need now, for each fighter the
wall stands before. It ranks ahead of a speed-up of the current pick, and its why says what it is ("the wall at 45:
the Goblin Guard opens with an Obsidian Battleaxe"). Its materials open as any need's — the obsidian is bought at the
merchant by 049's rule, nobody hunts for it while gold buys.

## B. The next wall
With A's need counted as worn, the road is walked on, and the next level it ends at is solved the same way (46, by
051: `dreadful_shield` and `ancient_jean`; the craft's road is part of G) — until the road reaches the gate or no
listed set opens a source; then the why names the level and says so. The road's line on the card ("its road ends at
…") counts the needs in flight.

## C. A fighter at a wall
Say what a fighter does today when it stands at a wall whose piece still waits (a merchant, a craft's level). From
now it is not idle: it takes its own piece's drops first, also at 0 XP (Alex, 11-29: a fight brings XP or a listed
piece's key resource) — the Imp for the axe's obsidian, until the merchant sells it — then whatever of the stage's
needs it can do. The workers still do not hunt what gold buys.

## D. A reading, nothing built
For every listed piece still "not asked by the road" after A and B (`stormforged_armor`, `topaz_amulet`, …): the hours
it would save a fighter over the road to 50 with the walls' pieces worn, against its G and its tasks coins. A table.

## Proof
1. Checks red first: a fighter three levels under a wall, the listed weapon that opens a monster there is a need now
   and its material is on the merchant's order when the merchant is up; two walls in a row (B); a fighter at a wall
   takes the piece's drop (C).
2. The live state (the service's `/events`, no game request), before and after: the card's lines for
   `obsidian_battleaxe` (asked by First and Fifth; "40 Piece of Obsidian (buy: Gemstone Merchant …)"),
   `dreadful_shield` and `ancient_jean`; the fighters' whys; the first three steps each. **The fighters' XP steps of
   today must not change**: no fighter leaves its pick for a material while it has an XP source.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory; `CLAUDE.md` follows. Commits, staged
   by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they differ from `HEAD`,
   then `053: the wall ahead`.

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- **A is what play waits for**: the Gemstone Merchant may come tonight (about 20:30–22:00 UTC by its mean gap), and
  the axe's obsidian has to be on its order by then. If B or C grows past a small change, ship A, leave the rest as
  a reading, and say so.
- Everything you write is in English.

## Report
`tasks/053-wall-ahead.report.md`, **at most 60 lines**: Summary (A to D; the card's lines after; what is committed; the
gate's line; **whether a restart is needed**) · D's table · Decisions for Alex · How Alex verifies · Files.
