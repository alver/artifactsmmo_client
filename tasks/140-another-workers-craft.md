# 140 — Another worker's craft: the Magic Sap from the banked wood, the pants' planks

**Two needs stand on a craft that another worker's lane makes from the bank's raw, and neither is made. The Sun's
potions: 139's D found that a Magic Sap is a woodcutting-35 craft of 15 Magic Wood, that the bank's 1,748 wood is 116
sap or 232 Enhanced Health Splash, and that the planner never makes it — so the Sun of 12-30 (21:00 UTC) is one
party's 3 fights where two parties of 5 fit. The Red Dragon's pants: `make.enchanter_pants` 2 has waited since 12-29
12:24 UTC on 16 Magical Planks "(craft: Second, Fourth)" while Second and Fourth fished on `fallback` for 19 hours.
This task makes such a craft the lane holder's step. C goes first: it is what tomorrow's window plays. A cap: three
hours. An engine change: a restart (Alex's) — for the Sun of 12-30 by 17:00 UTC that day (the craft and the brew take
about two hours), never after 19:00 UTC.**

Read first: `tasks/139-…report.md` (D: `targets.ts sourceFor`, `inputsOf`, what was tried and taken back),
`tasks/138-…report.md` (B: `make`, the `stage-make` scenario), `docs/arch/planner/needs.md` (a need's inputs, the
supply, who a craft falls to), `docs/arch/planner/order.md` (`fed`, the dated work, the fallback),
`docs/arch/planner/raid.md` (the kit, `raidStock`), `docs/arch/planner/stage.md` (`make`, `fallbacks`),
`docs/arch/planner/farm.md` (the lanes).

## Why
- **The sap.** `magic_sap`: woodcutting 35, 15 Magic Wood. `enhanced_health_splash_potion`: alchemy 50, two potions
  from a Torch Cactus Flower, a Coconut, a Magic Sap and a Lava Fish. The bank on 12-29 00:00 UTC: Magic Wood 1,748,
  Torch Cactus Flower 5,837, Coconut 206, Lava Fish 170, the potion 66, the sap none. Second holds woodcutting 50,
  Fourth 35; the brewer (Third) 21.
  - `targets.ts sourceFor` takes a material's field source and never a craft; the sap's is the Magic Apparition's
    tree, down (one spawn in six days), so the kit asks the market: "Magic Sap ×78 wanted: no sell order stands" — no
    order for it stands in any read since 12-23. 139 tried `inputsOf` alone (the sap as a craft's input): no worker
    got a candidate, because the supply opens a craft input through the bank only for the decider's own crafts.
  - On the 12-29 World the split search fields one party at the Sun of 12-30, First + Fifth + Fourth, 3 fights: the
    Enhanced Health Splash caps it (Fourth's 46 and First's 4); Second's pair drinks 32 a fight. king_of_the_sun is 14
    of 100 and sets the season's end; with 139's loop two parties fit 5 fights each in an 11-minute pool.
- **The planks.** `magical_plank`: woodcutting 35, 4 Dead Wood and 6 Magic Wood; the bank holds 3,442 and 1,748. Stage
  5's `make.enchanter_pants` 2 went live with 138 on 12-29 12:19 UTC; Third bought the four capes at 12:24. At 22:18
  UTC the status's piece still reads: asked "the stage's make ×2", waits "16 Magical Plank (craft: Second, Fourth)";
  the day's digest has Second 19.0 h and Fourth 19.4 h on `fallback:fishing` ("nothing else is open to Second"). 138's
  `stage-make` plays the planks as Fourth's `fed` step on the fake.
- Both woods are the same stock: the planks' 96 Magic Wood are kept before the sap's.

## Where this starts
The top of `origin/rework` (139's landing, plus the chat's notes) — name it.

## The change
- **C. The sap (first).** A potion's leaf that a gathering skill's craft makes (woodcutting, mining) is made from the
  bank's raw where the bank holds it: the craft is the step of a worker that holds the lane and the level, for the
  units the potion's ask is short of — the kit's, a stock's, a belt's — dated as its parent is (the Sun's window), and
  the brewer's brew follows as today. The market is asked only for what the raw does not cover.
  - Bounds: the wood a listed or `make` piece's planks ask is kept first; no more sap than the asks take; while the
    leaf's event is up the gather goes on as today (its gathers count for magic_harvester and magic_lumberjack; a
    crafted sap counts for neither).
  - Say which rule the step rides (`fed`, as a plank's?) and where it stands in a woodcutter's order: before the
    fallback, and before the kit's other gathers where the window is the nearer date.
- **A. Say (30 minutes at most): why the planks were no candidate of Second's or Fourth's.** On the 12-29 World with
  stage 5 as it stands: each worker's candidates, the first rule that drops the plank, and what differs on the fake.
- **B. The planks, closed.** A listed or `make` piece that waits only on a craft another lane makes from the bank's
  raw gets that craft as the lane holder's step, ahead of its fallback. If A finds C's cause, one repair closes both.
- **D. Say: what the Sun of 12-30 plays after it** on the latest World: the split, each party's fights paid, the sap
  and the wood it takes; the Magic Wood a full window burns and how many windows the bank pays; what a Magic
  Apparition brings toward it (12-27: about 254 wood and 42 sap gathered).

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written.
  `stage.json` is read, not edited (the chat's). No whole-road run. `decide()` stays pure on the World.
- A hunt for a cause has its cap (A: 30 minutes): past it, say what was read and repair by the rule.

## Proof
1. A check on the 12-29 World (or the latest), red on the start: a woodcutter's decision is the Magic Sap's craft for
   the kit's short units, Third's the brew after it; nothing is asked of the market that the wood covers; the planks'
   wood is kept.
2. A scenario on the fake, red on the start: the kit short of Enhanced Health Splash, the wood banked, the event down
   — the sap crafted by the woodcutter, the potion brewed, the party's take paid.
3. The planks: the check or scenario that is red on the start for A's cause — a woodcutter on `fallback` while a
   `make` piece waits on its planks — and green after.
4. `s9-decisions --compare`: say every row that moves and why. The gate; the reference follows:
   `docs/arch/planner/needs.md`, `order.md`, `raid.md`, `stage.md`; `check-docs` green.

## The report
`tasks/140-another-workers-craft.report.md`, its row in `docs/tasks.md`: C — the rule and where the step stands; A —
the planks' cause; B — its repair; D — what the Sun of 12-30 plays, the wood a window burns; what was left; whether a
restart is needed and by when for the Sun.
