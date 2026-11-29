# 050 — The cheese loop, the cook's next food, no hunt while gold buys

Read first: `tasks/049-bought.report.md`, `CLAUDE.md` (the craft batch and its bag, the stall guard of 047, `stockCook`
and the kitchen's ask, 049's hours to buy), `src/plan/planner/{consumables,supply}.ts`, the craft step's script.

## Where this starts
The top of `origin/rework`: 049's commit `763d580`; if it is not there, say so and stop. The live service runs it
(run `pexz`, up since 13:01:48 UTC on 11-29). The working tree may hold the planning chat's files: `docs/rework.md`,
`docs/season-plan.md`, `stage.json`, this file. Anything else uncommitted: say so and stop.

## What is (`logs/raw/2026-11-29/11.log`, `12.log`; the journal of run `sjba`)
- **The cheese cook loops and makes nothing.** `mat:cheese@Third#1`, 11:52:00–12:28:51: withdraw 191 Milk Bucket (the
  whole bag), move to (1, 1), `crafting {"code":"cheese","quantity":191}` → **497 "The character's inventory is
  full"**, "→ bank (full)", deposit 191, withdraw 191, the same craft — every 38 s, 46 times in hour 12 alone. 0 of
  1,222 made, 1,650 s walked; 047's guard blocked `mat:cheese` after 37 min, until 18:28. `items.json`: cheese is 1
  milk_bucket → **2** cheese. One other recipe makes more than it takes: cookie (2 → 4).
- **With cheese blocked nothing is cooked.** 12:28–13:01: Third made the skirt, brewed alchemy to 40, crafted to
  gearcrafting 31 and went fishing ("the kitchen to 30"), with raw_beef 1,542 and shrimp 1,720 in the bank. `stockCook`
  returns the list's first food that has a run — cheese (150 HP, ahead of cooked_beef by its code) — and no other
  when that one is blocked. The fighters' steps of 12:28 and 12:51 took 34 and 37 Cooked Wolf Meat for 58 and 48
  kills; the two before rested 61% (First 3,372 of 5,524 s, Fifth 3,156 of 5,157). Nothing was cooked since 09:26.
  The restart of 13:01 cleared the block: the loop comes back at the kitchen's next cook.
- **Second still hunts the Imp** (`src:piece_of_obsidian@Second#2`, 101 s a win resting; the step before: 50 kills,
  1 piece). 049 counts the wait for the Gemstone Merchant (a mean gap of 30.2 h) in the hours to buy, so one need's
  hunt (20–23 h) is "faster" between visits (049's report, decision 1). Alex's rule compares the time to **earn the
  gold** with the time to get the material, and he agreed on 11-29 that Second leaves the Imp.
- 049's report, decision 3: the kitchen's ask counts the raw chicken and gudgeon (≈400k HP) as food, so no trout is
  asked for while they wait, though `noCookAhead` keeps them out of the cook ahead.

## A. A craft fits what it makes
1. A craft's batch is sized so that the bag holds what the run makes: a recipe that gives more than it takes
   (cheese, cookie) takes fewer materials a trip. Find the game's rule for the room a craft needs (`docs/api`, the
   497s in the raw logs); where it is not written, take the safe one — the materials and the products both fit.
2. A craft answered 497 while the bag holds only its own materials is never repeated as it was: the batch is
   re-sized by A.1, and a second 497 ends the step blocked at once, not after the guard's minutes.

## B. The cook takes the next food
A food whose cook is blocked is passed over: `stockCook` goes on to the next food of its list (beef, shrimp), for a
hungry fighter and for the cook ahead alike.

## C. No hunt while gold buys
1. The wait for an event's merchant is not counted in the hours to buy: they are the hours to earn the gold the bank
   lacks. Where that is no more than the hours to hunt, the material is bought at the merchant's next visit and
   **nobody hunts it**; the need waits, as 049 built for a merchant that is up. What the demon's hour gives counts first.
2. The Stage card says when the merchant last came and its mean gap.

## D. The kitchen's ask
The ask (`fedNeed`) leaves out the raw of a food `noCookAhead` names: it is not food to wait for, and the fighters'
raw (trout) is asked for and fished while it lies in the bank.

## Proof
1. Checks, red first on `763d580`:
   - a bag of 191 and a cheese cook → at most the milk whose cheese fits (by A.1's rule), cheese made, no 497 in
     the mock; a 497 with only the materials in the bag → re-sized once, then blocked at once;
   - `mat:cheese` blocked, raw beef and shrimp banked, the fighters hungry → the cook's step is Cooked Beef;
   - the Gemstone Merchant not up, the gold banked, a listed piece short of obsidian → nobody hunts the Imp, the
     card says "buy: … not up" with its last visit; the bank's gold too little and the income small → hunted;
   - raw chicken and gudgeon the bank's only raw, `noCookAhead` naming them → the ask asks for trout.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five. One
   line a step.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
4. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/rework.md`,
   `docs/season-plan.md`, `stage.json`) if they differ from `HEAD`, then `050: the cheese loop, the cook's next food,
   no hunt while gold buys` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- **The order is A, B, C, D.** A and B are the urgent ones: if C or D is more than a change to the rule that exists,
  build A and B, say what is left, and stop.
- Everything you write is in English.

## Report
`tasks/050-cheese.report.md`, **at most 25 lines**: Summary (Proof 2 first; what is built; what is committed; the
gate's line) · the game's rule for a craft's room, as found · Decisions for Alex · How Alex verifies · Files.
