# 045 — Teleport potions, the offerings' misses, a craft's walks, the party's potions kept

Read first: `docs/season-plan.md` (section 8, packages 2 and 7), `tasks/043-alchemy-lane.report.md` (decision 1, the
`USED` list), `tasks/037-listed-piece.report.md` (B: a craft step's walks), `CLAUDE.md` (the runner's walks, the
interrupts and the `offering` class, the kitchen, the alchemy lane).

## Where this starts
The top of `origin/rework`: 044's commit; if it is not there, say so and stop. The working tree may hold the planning
chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, another chat's task files). Anything
else uncommitted: say so and stop.

## What is
- **Teleport potions: the engine does not know them.** forest_bank_potion (alchemy 20: 1 nettle, 1 trout; or 200
  gold at the herbal merchant) sits in a bag in 1,686 of 11,169 character-reads of the board (16 accounts),
  recall_potion (alchemy 5: sunflower, gudgeon) in 1,638 (17 accounts). Using one also counts for
  art_of_teleportation (2 points). Our craft steps walk 59% of their time (037: the planks of 11-27 16:40 — craft
  348 s, walk 600 s), a fight step 5–10%. Alchemy has a holder since 043, and both potions are on its `USED` list.
- **A craft step's walks are priced once a step** and walked once a bagful (037's B: plan 532 s, ran 1,022 s).
- **The offerings**: the daily round does 8 of 15 (11-28). Open: four alchemy ones "can't get 10× Minor Health
  Potion or any lower bracket's item", three combat ones asked at 00:05 for 6 owlbear hair the fighters dropped
  later that night. 500 favors also pay five altar totems (a level-40 artifact).
- **Fighters drink the bank's restore potions when alone** (031's rule; 043's road: 72 brewed Health Potions fell
  to 3, 45 Greater Health Potions to 0) — the potions a party will run on (042).

## A. Teleport potions
1. Read what each does from `public/data` and the docs (where it lands, its cooldown, its level).
2. **The runner uses one where it saves more seconds than it costs**: a step's walk to the forest bank (or to the
   spawn, where that is the way) is replaced by using the potion when the walk it saves is longer than the potion's
   own cost — its brewing chain's seconds a unit as the alchemy lane makes it — and the bag has room. The planner
   prices the step with it.
3. A stock is a need of the alchemy holder: a day's use ahead, brewed in the lane's batches (it trains alchemy too).
4. In the report: for the five on the live state, the seconds a day the potions save and the units a day they take.

## B. A craft step's walks
`stepSec` counts a craft step's round trips as it will walk them: once a bagful. Say what that does to the chains'
hours of three recipes (planks, steel bars, an emerald ring).

## C. The offerings' misses
1. An offering left open at the daily round is tried again that day when its item is in the bank or can be had
   within the hour (a brew of the alchemy holder, a drop the fighters bring) — not only at 00:05.
2. The alchemy offering's potions are a need of the alchemy holder for the day's round.
3. In the report: what 11-28's round would have done with this.

## D. The party's potions are kept
The restore potions a party's kit names (042: health_splash_potion, greater_health_potion, health_boost_potion, the
boosts) are not taken by a fight alone, whatever `POTIONS` says; the small ones (minor and plain health potions)
stay as 031 left them. `USED` moves into `stage.json` (top level `potions`, beside `sell` and `cut`) — name the
change, the chat makes it.

## Proof
1. Checks, red first: a step whose walk to the bank is longer than a potion's cost uses the potion and one whose
   walk is shorter does not; a craft step of three bagfuls is priced with three round trips; an offering open at
   00:05 is done at 03:00 once its item is banked; a fight alone leaves the greater health potions in the bank.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
4. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `045: teleport potions, the offerings, a craft's walks` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- If the whole is more than one task: B, C and D first, and say that A is left.
- Everything you write is in English.

## Report
`tasks/045-carries.report.md`, **at most 35 lines**: Summary (Proof 2 first; A.4's, B's and C.3's numbers; what is
committed; the gate's line) · Decisions for Alex · How Alex verifies · Files.
