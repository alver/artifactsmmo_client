# 091 — A training's kill is the hunter's inside the train step too; a craft in its set, its XP by the set; a plank is bought before its wood is cut

**After 090. Medium: the train step's own hunt (A), the set a craft is made in and the XP the model counts for a
run (B), an intermediate on sale and the plank's bid (C). Not dated; the raid's windows (12-08, 12-10, 21:00 UTC)
keep their party, take and pull.**

Read first: `docs/arch/planner/training.md` ("One picker": `supplierSec`; "The train step"),
`docs/arch/planner/order.md` ("A fighter at the cap", rules 2 and 4b; "The guards": the capped fighter is the
hunter, the gate's gathers), `docs/arch/runner.md` (the train item: `runTrainCraft`, `sourceOne`, its hunt),
`docs/arch/gear.md` ("A set for a job": a craft's set; "One verdict"), `docs/arch/planner/prices.md`,
`docs/arch/planner/money.md` ("The needs judged", rule 2, `ownHours`), `docs/arch/planner/bids.md`,
`docs/arch/planner/stage.md` (`gateOrder`, `bids`), `tasks/087-emperor-food-gates.report.md` (D: the road past 40),
`tasks/089-bids.report.md` (decisions 3 and 4), `logs/journal/2026-12-06.jsonl` and `2026-12-07.jsonl` (Second's,
Third's and Fourth's `step` and `end` records: `m.by`, `m.n`, `m.xp`, `made`, `wd`, `dep`),
`logs/raw/2026-12-07/08.log` (Second, 07:58 → 08:49 UTC), `logs/market/2026-12-06.jsonl` and `2026-12-07.jsonl`.

## Why
- **Weaponcrafting 38 runs on Second's own hours.** The skins and the horns are bought (about 330 Lizard Skins,
  36 Demon Horns, 12-06 → 12-07). An Elderwood Staff takes 5 Dead Wood Planks (50 Dead Wood), 4 skins, 5 Cyclops
  Eyes (a 1 in 6 drop), 3 Red Cloth, 3 Skeleton Skulls (1 in 12).
- **The eyes, by the crafter** (`lvl:weaponcrafting:50@Second#1`, 12-07 07:58 → 08:49): 5 staffs in 3,078 s — fight
  947 s, rest 1,722 s, craft 40 s; 57 fights at 54 s a win for 16 eyes ("the bank's part free, the rest sourced
  itself"). The same on 12-06 19:37 → 20:50: 10 staffs in 4,391 s, 58 fights. A capped fighter's win in those days:
  the rat 16 s, the skeleton 17 s, the spider 25 s.
- **The price says a fighter hunts them, the step does not**: `supplierSec` prices a training's kill at the
  quickest fighter at the cap ("it is the hunter"), and a worker takes no kill leaf a free capped fighter is
  admitted to (task 077). The train step's own `sourceOne` hunt is under neither. In the same hours First and
  Fifth stood on `gate-gather` `src:gold_ore` for gearcrafting, the first craft of `gateOrder` (First, 12-07:
  gather 78% of its metered hours; 169–198 gathers a step of 1.5 h).
- **A craft's XP, measured** against the why's "870 XP a run" (867–873 for every recipe below):
  - with no hunt in the step (a batch from the bank, or the crafter's own gathers) — Elderwood Staff ×5: 6,085
    (1,217 a run); Gold Sword ×11: 13,304 (1,209); Elderwood Staff ×8: 9,232 (1,154); Perfect Bow ×8: 9,704
    (1,213); Royal Skeleton Ring ×9: 10,350 (1,150), ×4: 4,844 (1,211), ×6: 7,254 (1,209); Gold Helm ×3: 3,771
    and ×8: 10,056 (1,257);
  - after a hunt of its own, in the fight's set — Elderwood Staff ×10: 9,800 (980); ×5: 5,020 (1,004). At 08:46 on
    12-07 Second crafted in the Perfect Bow, Dreadful Shield, Obsidian Helmet, Bandit Armor, Royal Skeleton Pants,
    Gold Boots, two Emerald Rings and the Masterful Necklace; its Wolf Ears, Piggy Armor, Old Boots, Wisdom Amulet
    and Altar Doll were banked at the step's start.
  So a run pays ×1.30–1.45 of the model's XP with no hunt before it and ×1.13–1.15 in the fight's set. The runs to a gate
  are counted a third too high (the bids' "Elderwood Staff: 76 runs to the gate" at 00:31 on 12-07; 089's decision
  4: 461 skins), and so, likely, are the hours past 40 (087 D; the board's 1,600–2,000 XP a level-40 run against
  the model's 1,148).
- **The wood**: `src:dead_wood@Second#1` … `#5`, 12-06 20:51 → 12-07 07:37 — 1,161 gathers in 26,894 s (7.5 h), no
  woodcutting XP at 48. The exchange held Dead Wood Planks all that time: ask 51, 80 units at it, 377 in 13 sell
  orders, no bid of anyone (`logs/market/2026-12-07.jsonl`, 00:12; 53 on 12-06). The five steps' whys carry no
  market line. The plank was judged twice: 12-06 18:45, "Dead Wood Plank ×4 at 51 wanted (… 0.61 h a 1,000 gold):
  5 of today's 50,000 left" (the bids had the day's purse), and 12-07 07:41, with 950 Dead Wood banked, "Dead Wood
  Plank ×56 at 51: 2,856 gold is 2.4 h with the trip against 0.2 h to make — more than to make". The 116 planks of
  that wood are 5,916 gold: about 5 h at rule 2's rate against 7.5 h of gathers and their crafts.
- **Alex, 12-07**: yes to this task; a buy order for Dead Wood Planks, at most 60 a plank, inside the day's purse.

## Where this starts
The top of `origin/rework`: 090's commit (`2ce7bb0`) or later — name it. The working tree holds the planning
chat's files.

## Found first (in the report, with the lines)
- The train step of 12-07 07:58 as decided and as run: what `trainPlan` counted for "the rest sourced itself",
  what `supplierSec` priced a Cyclops Eye at and for whom, why no `src:cyclops_eye` leaf stood for First or Fifth
  (the `gateOrder`'s hold, another guard), and which leaves gearcrafting's gate had for them through that night.
- The game's XP for a craft against the crafter's wisdom: the formula that fits the runs above with the set worn
  at each (the raw log's equip lines), where the model's 870 is read (`xp.ts`), and what the same formula gives a
  level-40 run.
- Why 1,161 Dead Wood were cut with 377 planks on sale: what `marketOffers` judged at 12-06 23:23 and 12-07 02:07
  (the journal's World of those hours, or the copy with the bank's Dead Wood and planks taken out), and what
  `bidsOf` does today with two listed codes of one recipe (the skin and the plank of an Elderwood Staff).

## A. A training's kill is the hunter's, inside the train step too
- **The crafter hunts nothing a capped fighter is the hunter of**: a kill the guard of task 077 gives a capped
  fighter (on, free, admitted, reaching it) is not sourced inside the train step. The step's runs are those the
  bank covers and those whose shortfall is the crafter's own gather or sub-craft; the drop stays the training's
  kill leaf (the capped fighter's rule 2 where a listed piece waits on the level, rule 4 otherwise).
- **No such fighter** (none on, every one in a party or on a trip, none admitted): the crafter sources the kill
  itself, as today.
- **A gather never holds a kill back**: in a capped fighter's order a later gate's kill leaf waits only behind an
  earlier gate's kill leaf, not behind its gather or smelt (rule 4b). The gate ahead keeps every leaf of its own;
  with only gathers open there, the hunter hunts for the next gate first, then gathers.
- The why says it: the train step, "… the eyes are the hunter's (First)"; the fighter's, "fighter, at the cap: the
  kit's kill: … Cyclops Eye ×N for weaponcrafting 38 → 39 (Elderwood Staff ×M)".
- Nothing else of the two orders changes: the holders keep their train steps, their gathering lanes and their
  dated work; the raid's kit and a spawn's stock go first as today.

## B. A craft in the craft's set; its XP by the set
- **The model**: a run's XP counts the wisdom of the set the holder crafts in (the craft's set from the bank's
  pool, `gear.md`) by the formula found — in the picker's rate, the runs a level and a gate take (the training
  parent's bill, `bidsOf`'s count, an event's demand), the train step's runs and the forward model. The why's
  "(870 XP a run)" shows the counted XP.
- **The executor**: the train loop's craft is made in the craft's set. Where the loop has hunted or gathered in
  another set, it wears the craft's set before the batch's craft when the XP gained pays the swap's seconds at the
  level's XP an hour; no swap otherwise, and never a bounce (the harness's rule). The recycle wears whatever is on.
- The far road past 40 (`craftTrain` × `config.craftK`, `config.craftAbove40`) is not re-fitted here: the report
  gives what weaponcrafting 41 → 50, gearcrafting 40 → 50 and jewelrycrafting 41 → 50 read with the formula.

## C. A plank is bought before its wood is cut
- **An intermediate on sale is judged beside its raw leaf**: a bill's material one craft above a gather (a plank,
  a bar) with a sell order of another account is a market need for the units that neither its own stock nor the
  bank's raw covers — rules 2 to 4 and the floor on worth as any leaf's, its own chain the gather and the craft.
  Units bought or in flight close the raw's leaf for as many (no wood is cut for planks on their way). Units the
  bank's raw covers are made, as today ("more than to make").
- **The bid**: a stage's `bids` may list an intermediate; the report gives the line and the chat adds it
  (`"dead_wood_plank": { "max": 60 }`). Its count: the runs left to the gate of the recipes that take it, less the
  held planks, the bank's Dead Wood ÷ 10, the purchases in flight and a fair ask's units — a fair ask is bought
  first, as for any listed code.
- **Two codes of one recipe**: "each run counted once across the listed codes" holds between recipes (the skin's
  Elderwood Staff against the horn's Gold Sword); a recipe's own codes (its skins and its planks) are each counted
  for all of that recipe's runs.
- The purse, the floor, the reserves, the raise and the 6 h hold are 089's, unchanged.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted
  when the task ends.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy with the plank's `bids` line.
- The raid is not changed: its party, sets, take and pull read the same on 090's commit and on this task's. A
  party's and a raid's fights, the kitchen and 090's heal are not touched.
- If the 7-day roads (the proof's 4) put gearcrafting 40 more than 6 h later than on 090's commit, A's third rule
  (a gather never holds a kill back) is left out of the commit and the report says so with both roads.
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day.

## The proof
1. Checks, red before the change (show it):
   - A, the check that holds `trainPlan` and the capped fighter's order: the copy's World with the bank's Cyclops
     Eyes at 5 and First free — Second's train step is the one run the bank covers, no hunt in it; First's step is
     the eyes' kill; First and Fifth in a party's step — Second sources the eyes itself; gearcrafting's gate with a
     kill leaf open — the eyes wait behind it; with only its gold ore open — the eyes go first, then the ore.
   - B: the check that holds a craft's XP — the runs above within 2% at the sets worn; `trainPick`'s runs to
     weaponcrafting 39 and 40 on the copy beside 090's. A scenario on the fake: a train loop that hunts, then
     crafts — the craft's set worn before a batch of 5, not before a level's last single run, no bounce.
   - C, `check-bids` and the market's check: the copy with no Dead Wood banked and the book of 12-07 00:12 — the
     planks bought at 51 for the level's runs and no `src:dead_wood` step for them; 950 Dead Wood banked — 95
     planks made, the rest bought; the asks gone — a bid at the reference, at most 60; skins and planks both listed
     — the skins' count as on 090; no plank line in `bids` and no sell order — every step as on 090.
2. The night replayed on the fake from the journal's World of 12-06 20:51 (or the copy set back to it), 12 hours,
   on 090's commit and on this task's with the scratch `stage.json`: Second's staffs made, its weaponcrafting XP,
   its gathers and fights; First's and Fifth's kills and gathers; the gold spent on planks.
3. The live plan lines from a zero-call scratch service on the copy: each character's step and why; the market's
   lines (bought, wanted, bid, refused and why); the stage's skills with their runs to the gate.
4. The forward model, 7 days from the copy, on 090's commit and on this task's (it has no market: C is not in it —
   say so): the points by day, the days weaponcrafting and gearcrafting stand at 40, woodcutting and mining at 50,
   the capped fighters' hours by rule.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/training.md`,
   `docs/arch/planner/order.md`, `docs/arch/planner/prices.md`, `docs/arch/planner/money.md`,
   `docs/arch/planner/bids.md`, `docs/arch/planner/stage.md`, `docs/arch/runner.md`, `docs/arch/gear.md`,
   `docs/arch/outlook.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `091: a training's kill is the
   hunter's; a craft in its set; a plank bought before its wood is cut` (this task with it).

## Report
`tasks/091-hunter-set-planks.report.md`, **at most 50 lines**: Summary (the three findings; A as built, with the
third rule in or out; B's formula, the runs to 39 and 40 before and after, the hours past 40; C as built and the
`stage.json` line; the night replayed side by side; the live lines; the 7-day roads; the checks red and green; the
gate's line; **restart needed: yes — not inside a raid's window**) · Decisions for Alex · How Alex verifies (after
the restart and the chat's `bids` line: a train step of Second's with no fight in its `end` record and a run's XP
over 1,150; a capped fighter's step for the eyes; a `spend` `market` record for Dead Wood Planks) · Files.
