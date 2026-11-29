# 048 — The demon's hour, fed fighters, the workers in their lanes

Read first: `docs/season-plan.md` (sections 4–6 and the daily log's line of 11-29), `CLAUDE.md` (the events, the
kitchen and "the stock first", the fighter's XP pick, the roles, 035's "no XP, no fight"), `src/state/events.ts`,
`src/plan/planner/consumables.ts` (`fedNeed`, `foodShare`, `fedPlan`), `decide.ts`, `cost.ts` (`measuredFor`).

## Where this starts
The top of `origin/rework`: 047b's commit `69df3d4`; if it is not there, say so and stop. The live service runs it
(run `stj7`, up since 22:51:53 UTC on 11-28, no restart, block or stall since). The working tree may hold the
planning chat's files: `docs/rework.md`, `docs/season-plan.md`, `stage.json` (emerald_ring taken off the pieces on
11-29), this file. Anything else uncommitted: say so and stop.

## What is (the journal of run `stj7`, 22:52 UTC on 11-28 to 08:39 on 11-29; `logs/status.json` of 08:39)
- **The fighters level fast and rest half the night.** First 53.5k combat XP (37 → 39), Fifth 55.7k (35 → 37).
  First rests 54% of its time, Fifth 45%. At the Cultist Acolyte, fed against unfed:
  - First, `lvl:combat:45@First#5`: 26 kills with 94 Cooked Trout (the bag's cap), fight 796 s, rest 205 s: **46 s
    a win**. `#6`, the next step: 60 kills "with 50 Cooked Trout from the bank", fight 1,835 s, rest 3,474 s: **92 s**.
  - Fifth, `lvl:combat:45@Fifth#3`: 18 kills with 89 trout, 53 s a win. `#6`: 48 kills with 55, rest 3,012 s, 107 s.
- **The kitchen cooks late and the workers eat the fighters' food.** Third cooked 1,095 trout (01:47–03:17, 04:07)
  and 1,080 wolf meat (04:13–05:38), each time after "their fight steps rest or take too little food". The fleet ate
  1,891: First 509, Fifth 839, **Second 246, Fourth 177, Third 120** at the Imp and the Ogre. From 06:20 no fighter's
  step got its bag's cap; at 08:33 Fourth's Imp step took the bank's last 19. No cook ran after 05:38: Third's
  `src:piece_of_obsidian@Third#2`, begun at 06:16, was still running at 08:39.
- **Raw the kitchen did not touch** (`logs/world/2026-11-29.json`, 00:00 UTC): raw_beef 1,542, shrimp 1,720,
  raw_chicken 2,916, gudgeon 2,193, milk_bucket 611, apple 1,025; of raw_wolf_meat 369 are left.
- **All three workers stood at the Imp for obsidian**: 559 kills in 17.5 hero-hours for 24 pieces. Seconds a win:
  Second 74–96, Fourth 166–168, Third 130–226. **A step is sized at another's pace**: Third's "51 kills now (1.5 h)"
  carries a verdict of 222 s a win (3.1 h); Fourth's 49 and 44 kills "(1.5 h)" ran 8,112 s and 7,402 s. Fishing got
  no hour (Third 23, the stage asks 40), mining and woodcutting 0.5 h between them, for a need's material.
- **The demon is where the obsidian is, and nobody is sent.** `monsters.json`: the Imp drops piece_of_obsidian 1 in
  50 (1–2 a drop), the Demon (level 30, the event `portal_demon`) **1 in 12**, and demon_horn 1 in 10. The portal
  opened twice on 11-28, 04:28–05:28 and 18:29–19:29 UTC at (-1, 5); both verdicts: "nothing to do — nobody needs
  it: … no open parent is short of its drops". In the first, First fought there as its XP pick (46 kills, "wins 99%
  of fights, 50 s a win" at level 34); in the second the fighters stood at the Imp for obsidian. At 08:39 the stage
  card reads: gold_shield, asked by First, "waits: 4 Demon Horn (kill: nobody)"; obsidian_helmet, asked by Fifth,
  waits for 15 pieces of obsidian. conjurer_cloak (6 obsidian bars, 4 demon horns) is not asked at all.
- The board at 40–44 (55 characters, `logs/board/derived/summary.json` of 11-29 08:02): conjurer_skirt on 28,
  gold_shield 22, conjurer_cloak 11, obsidian_helmet 10. Our fighters reach 40 on 11-29 and 11-30.

## A. The demon's hour
1. **An event is a need while a listed piece is short of what its monster drops** — the drop itself (demon_horn)
   or a recipe's way to it (piece_of_obsidian → obsidian_bar). The event's verdict names the piece and who goes.
2. **Who goes**: every character whose forecast against the monster is at or over the floor in its best set, by
   the event rule that exists (013). It stays until the event ends or the listed pieces' needs are covered.
3. **A fighter goes too, also at a level where the demon gives it no XP.** This is the one exception to 035's
   rule (Alex, 11-29: a fighter's fight brings XP or key resources): it holds for an event's hour only, never for a monster that is always
   there. A fighter the demon still gives XP may also take it as its pick, as on 11-28.
4. A listed piece that needs an event's drop is asked for and waits for the event (the cloak, the gold shield);
   its other materials are not hunted ahead of the horns. The stage card says "event: Portal (Demon), not up" and
   who would go, not "kill: nobody".

## B. The workers in their lanes
1. **A worker's kill is priced by its own seconds**, as a fighter's is since 038: the score and the step's size
   use the seconds a win of its verdict, with the rest it will take. A step sized 1.5 h runs about 1.5 h.
2. **One hunter a drop.** Among the workers, a kill for a listed piece's drop belongs to the one that makes the drop
   in the fewest seconds. A slower worker takes it only when its own lanes stand at the stage's levels.
3. **The cooking holder does not hunt** while the stage's fishing level is not reached: its order is the cook, the
   fighters' raw (the fishing lane, its own level and the food in one), its craft's pieces from banked materials,
   its alchemy lane.

## C. Food
1. **The fighters first.** A worker's fight step takes cooked food only from what the bank holds over the fighters'
   burn of the kitchen's horizon (`fedNeed`); under that it is sent with none and priced resting.
2. **The cook runs ahead.** It is due when the bank's cooked food, in HP, is under the fighters' burn of that
   horizon — not after a fight step has been sent short.
3. **Every raw the fighters can eat counts**, the most healing a unit first: after trout and wolf meat the beef,
   the shrimp, cheese, apple pie where the eggs are, then chicken and gudgeon. If the kitchen leaves one out on
   purpose, the report says which and why.

## D. Read-only, into the report
1. The demon: each of the five's forecast and set at today's levels, its XP a kill, the level at which that XP
   ends, the pieces and horns an hour it brings. Since 11-21 (the journal's `event` records): how many times the
   portal opened and what the fleet did each time. What `price` and `cooldown` in `events.json` mean — can an
   account open an event, and for what; nothing is built on it.
2. The food's bill: the bank's raw by food in HP, the hours of both fighters it feeds at the fed burn, and what the
   kitchen asks for, from whom, once it runs out.

## Proof
1. Checks, red first on `69df3d4`:
   - the portal up, a listed piece short of horns or obsidian → the admitted go, a fighter at 0 XP among them, and
     the verdict names the piece; no listed piece short → the verdict of today;
   - two workers at 80 s and 190 s a win for one drop → the faster hunts, the slower takes its lane; with its lanes
     at the stage's levels the slower may hunt; a worker's kill step of N kills is priced N × its own seconds a win;
   - the cooking holder with fishing under the stage's level and a drop to hunt → the cook or the fishing lane;
   - the cooked stock under the horizon's burn and raw beef, shrimp and chicken in the bank → the cooking holder's
     next step is the cook, whatever the last fight step took;
   - a worker's fight with the stock under the fighters' burn → sent with no food; over it → with its share.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five,
   decided one after another; then the same with `portal_demon` up. One line a step.
3. One road of one day from that state, before and after: each fighter's combat XP and share of rest, the pieces
   of obsidian and the horns, fishing, mining and woodcutting. One line each.
4. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
5. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/rework.md`,
   `docs/season-plan.md`, `stage.json`) if they differ from `HEAD`, then `048: the demon's hour, fed fighters, the
   workers in their lanes` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies, no new constants: the floor is the risk's, the horizon the kitchen's. Do not edit
  `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- **The order is A, B, C.** If the whole is more than these rules wired into what exists, build A and B, say what
  is left of C, and stop; do not widen.
- Everything you write is in English.

## Report
`tasks/048-demon-food-lanes.report.md`, **at most 40 lines**: Summary (Proof 2 and 3 first; what is built; what is
committed; the gate's line) · D.1, D.2 · Decisions for Alex · How Alex verifies · Files.
