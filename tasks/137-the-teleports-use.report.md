# 137 — The teleports' `use`; the algae: the report

Start: `47b320a` (the top of `rework` when the task began: `a233d10`, plus the chat's notes of 12-28 that list
`art_of_teleportation` on stage 5). A, B, D and E are in; C is said below. The live World is the snapshot of 12-28 00:00 UTC
(`logs/world/2026-12-28.json`, kept as `scripts/fixtures/world-2026-12-28-0000.json`). The snapshot's stages predate the chat's
line, so the checks add `art_of_teleportation` to its stage 5. No request was made to the game, and no storage copy was needed.
`stage.json` was read and not edited.

## A — the four needs and how each is met

**The input** (`targets.ts`): a listed `use` objective whose item is a consumable with a `teleport` and a recipe gets the potion
itself as its input. Its source is a craft. This follows task 110's foods, and like them it applies only where the stage lists
the achievement.

**The parent** (`supply.ts objectiveParents`):
- It asks the units left, less the banked and the bagged (`billOf`).
- It is brewed by its recipe (`Parent.made`, as the raid's way in is). The Enchanted Potion is also a Dryad's drop. Without
  this the bill hunted it: 4,400 Dryad kills for 44 potions.
- The Enchanted Potion is asked above what a listed raid keeps (`reach.ts raidKeep`: 2 × `RAID_WAYS` + 1 = 13, the raid's
  way-in parent's stock). Its demand is 44 + 13 = 57; with 13 banked, 44 are brewed.
- The keep is asked once. Where the brewer's decision also holds the raid's own way-in parent (fewer than 7 banked), the row's
  demand gives up that parent's 13. With 5 banked, Third asks 27 Salmon: the row's 39 (20 runs) and the raid's 13 (7 runs), not 33.

**The price:** `cost.ts unitSec` already gave a `use` with an input the item's `codeSec` and its eating. It is finite now for
all four, so the row has an hour's worth and a place among the objectives.

**The buy step** (`market.ts`, rule 1):
- The potion's own `mat:` leaf is judged by rules 2–4 against its brew (`MarketNeed.drink`: rule 1 lifted for it alone).
- Its ingredients stay under rule 1, as any potion's are (`decide.ts consK`): the Swordfish is fished, never bought.
- Who brews: alchemy is a gathering skill's recipe, so anyone with the level may brew; the workers' lanes leave it to Third (the
  stage's alchemy).

**The four on 12-28** (`check-teleport-use` 2–4):

| potion | asked | how it is met |
|---|---|---|
| Recall | 100 | brewed: 50 runs, Sunflower 50 gathered, Gudgeon from the 173 banked. Buying is refused by rule 2: ×54 at 35 = 1,890 gold, 0.4 h at the fleet's 4,734 gold an hour, against 0.2 h to make |
| Forest Bank | 100 | brewed: 50 runs, Nettle Leaf 42 (8 banked), Trout 50 fished. Buying is refused by rule 2: ×100 at 159 = 15,900 gold, 3.4 h, against 0.8 h to make |
| Enchanted | 44 above the raid's 13 | brewed: 22 runs, Salmon 22 fished, the mushroom from the 30 banked |
| Sandwhisper | 100 | brewed by Third alone (alchemy 50): 50 runs, Torch Cactus Flower from the 5,854 banked, Swordfish 50 fished by Third (fishing 50) |

- The task expected the Recall and the Forest Bank to be bought. The rule it set ("where that is cheaper than its making at the
  gold's hour") says brew, on that day's book and income.
- With a cheap ask the same rule buys: at 5 a unit, with a reference of 6, Second's market step buys Recall ×54 (case 4).
- Unlisted, nothing is asked (case 1).

## B — the step

**Who drinks: a free hero** (`decide.ts drinkStep`, rule `drink`).
- A capped worker, when today's rule leaves it on its fallback. It comes before its free-hours tiers (`hand`, `lone`, 13b,
  `task`).
- A capped fighter only with no capped worker on, in the place of its standing task.
- One hero a row: another's drink step in flight on the same objective takes it out. A drink step that ended empty (a refused
  use) is blocked as any step, and no drink of that row is built while the block holds.
- The farm stands above it (`party.ts FARM_PULLS`): a third on a drink step comes to the farm as from its fallback.

**What it takes:** the potions banked above a listed raid's keep, plus those in its bag. A bagful at most, and at most the row's
units left. It is one queue item: `use` ×n (`compile.ts`; `queue.ts` `use`, modelled on `delete`):
- A bagful is withdrawn, then one `use` a call. Each is counted at the echo, with `echo("use")` for the achievements' count until
  the next rationed read; the step does not wait for that read.
- The echo lands the hero, and the next potion is used from there.
- The hero stays where its last landing left it (`Step.place` is the landing; the forward model puts it there and counts the uses).

**What the game's documents say of a `use` on the landing tile:** nothing. `docs/api/openapi.json` lists 200, 404, 476, 478, 486,
496, 498 and 499 for `/action/use`, with no 490 ("already at destination", the move's code). So the step is written for both cases:
- A 490 on the landing sets `off`: the item walks to a tile beside the landing (`loopkit.ts besideOf`) between two uses, with one
  line.
- A 404, 476, 478 or 496 ends the item with one line. What is left in the bag is banked at the next reset.
- A landing behind a paid way (the Sandwhisper's: the island, the boat 1,000 each way) gets the way back's fare in the pocket first,
  as the island's own workers hold it (scenario `teleport-use-isle`).

**The raid's pull:** the step is no fight and no trip. Its calls are 3 s (`cost.ts callSec` 0), so 134's pull drops it as it drops
a kill (`pulled` leaves it whole, `raidPull` drops the running step). Case 6 shows this on the snapshot two minutes before the Sun's
pull. The fake scenario does not run a pull: no scenario sets one up today.

**Proven:**
- `check-teleport-use` 5: with 103 Recall banked, Second drinks 100 (one `use` item, landing on (0, 0)), and Fourth takes no Recall
  beside it. The 13 Enchanted the raid keeps are never drunk.
- Scenario `teleport-use` (on the fake):
  - 100 Recall drunk, one a call, by one drink step.
  - Halfway the fake refuses the landing tile (490, `useLandingRefused`): one line, then 50 moves off, one before each of the 50
    uses left.
  - At the hundredth use the hero is on (0, 0), with none in its bag or the bank. The step ends done, and no second drink step
    follows (the echoes count the row).

## C — the Sandwhisper Potion as the island's way in (said, not built)

The potion lands on the Sandwhisper Isle bank (map 1234, (−2, 19)). That tile is `conditional` (secure_the_island, done), not
`restricted`. The island's way in is the boat at (2, 16), 1,000 gold each way. The Enchanted Potion is the Fairy's way in because
everything about teleports is keyed to restricted landings. The Sandwhisper would need five changes:
1. `reach.ts teleports()` admits a landing that only a paid transition reaches from the city (`travel(CITY, landing)` undefined
   without the fare), not only a restricted one.
2. `reach.ts wayIn` / `nearestSpot` and `fareWay` price the way in by the potion (its brew's seconds plus a use) against the fare
   (1,000 gold at the gold's hour plus the walk to (2, 16)). It is taken where it is banked, as the Enchanted is.
3. `loopkit.ts teleportFor` (`moveTo`'s first leg) takes a target behind a fare, not only one on restricted tiles. The toll's take
   carries one potion in `keep` in place of the fare's gold, as the Fairy's does.
4. The way back stays the boat's fare, which the pocket keeps (`wayBackFare`). A Recall Potion would be a second change of the same
   kind.
5. A keep for the island's trips, as `RAID_WAYS` keeps the Fairy's. Today the island's members (the Empress's farm, its kills from
   ~12-30) would drink the row's potions, and each such use counts for art_of_teleportation.

The brew is Third's alone (alchemy 50), and the Swordfish behind it is on the island too. Each potion saves 1,000 gold and the walk
to the boat; two are made a run.

## The gold and the hours the row costs

- **Gold:** none on 12-28. Nothing is bought, because the brew is cheaper by rule 2. If the book changes and buying wins, the
  Recall's 100 would be about 3,500 gold and the Forest Bank's about 15,900, inside the purse's rules.
- **Third's hours** (the parents' chain hours on the snapshot):
  - Recall 0.38 h, Forest Bank 0.82 h, Enchanted 0.29 h, Sandwhisper 0.41 h: about 1.9 h in all.
  - What that is: brewing 172 runs, fishing Trout 50, Swordfish 50 and Salmon 22, gathering Sunflower 50 and Nettle Leaf 42.
  - Its candidates score 2.4–6.8 points an hour (Salmon 6.8, Sunflower 5.2, Swordfish 4.9, Nettle and Trout 2.4). On 12-28 00:00
    its step was a kill's belt (dated work), so they wait behind its dated work.
  - Second and Fourth see the Sunflower and the Nettle as outside their lanes.
- **The drinking:** about 0.1 h a row (4 s a use and a bank trip), taken by Second or Fourth in the hours they stood on their
  fallback (4–6 h on each of the last two nights).
- **To the row's end:** about 1.9 h of Third's time where its order reaches the leaves, plus four short steps of the capped workers.
  No road was run, so the date depends on when Third's dated work leaves it room.

## D — a worker's fallback by the stage

- Stage field `fallbacks`: `{ "<worker>": "<gathering skill>" }` (`stage.ts`; a name that is no hero, or a skill that is no
  gathering one, is named and left out).
- Where today's rule leaves the worker on `fallback`, it gathers at the best node of that skill it meets (`decide.ts fallback`'s
  `staged`). If it meets none, its lane's fallback.
- Every rule above stands. The free hours' tests (`lone`, 13b, `task`) still read the lane's fallback.
- On 12-28 (`check-teleport-use` 7): Second, with its tasks blocked, gathers Maple Wood without the line and Trout at fishing 26 with
  it ("the stage's fallbacks"). Fourth's open objective (Tasks Coins Fan) stands with the line.
- **The line for the chat** (stage 5): `"fallbacks": { "Second": "fishing", "Fourth": "fishing" }`.
  - Both fish Trout (fishing 26 and 20; the best node either meets).
  - Each brings about 156 fish an hour and 15.6 Algae an hour (1 in 10).
  - Their 4–6 idle hours a night would bring about 125–190 Algae and 1,250–1,900 Trout, banked for the kitchen.
  - That is about a third of one Red Dragon hour's Algae (~430, 136) a night.

## E — a `bids` line for a potion's leaf

- A code on `bids` with a `count` that is a leaf of a potion this decision's stocks, belts and kits ask (`decide.ts potionLeaves`:
  its `cons:`, `stock:`, `farm:` and `offer:kit:` parents; the Algae) asks the count less the held, "for the potions' leaves".
- A code that is both a listed objective's leaf and a potion's keeps "a listed objective's bill" as its label.
  - It does ask the line's count, as E says.
  - Stage 5's `lava_fish` (count 50) would be such a code where a stock asks the Enhanced Health Splash. On the 12-28 snapshot 187 are
    held, over the count, so its line is closed either way.
- Its need sits beside the decision's leaves (`MarketNeed.bid`: rule 1 lifted). The buy step takes an ask at the line's `max` at
  most; above it, a bid by the bid rules (`market.ts bidsOf`).
- With no potion asking it, nothing.
- On 12-28 with `bids.algae` `{ "max": 30, "count": 3000 }` (`check-teleport-use` 8):
  - Second's market step buys "Algae ×4 at 16 (the stage's bids line, at most 30 each) … for the potions' leaves".
  - The bid line wants 966 (3,000 less the 2,030 banked and the 4 bought). No reference has been read yet, so no bid is placed.
- With the fighters off, no raid and no stock: "the need has closed" for it, nothing bought.
- **The line for the chat:** `"algae": { "max": 30, "count": 3000 }` under stage 5's `bids`.
  - The 7-day trades were at 16–17 (17 on sale at 16 on 12-28, 79 the day before).
  - The count is the stock to hold: about 7 Red Dragon hours, or the Empress's farm (~1,170) and one dragon hour beside the kits.

## The proofs
1. `check-teleport-use` 1–4 (red on the start: cases 2–8 fail on `47b320a`, since no input, rule, field or line exists there).
2. Scenario `teleport-use`: a hundred uses one a call, the landing refused halfway and a tile off between two. Scenario
   `teleport-use-isle`: the Sandwhisper's landing behind the boat, the fare held. The raid's pull is case 6 of the check, at the
   decision.
3. On the 12-28 World, above (A, the gold and the hours).
4. `check-teleport-use` 7 (D) and 8 (E).
5. `s9-decisions`, the start (`47b320a`) against `36631c5` and again against `eb7b6fb` (the review's repairs), every row compared
   without its timing: the 220 decisions of the start's 44 fixtures are all identical. The 5 rows more are the new 12-28 fixture's. Its stage does not list the row and writes no
   line, so it shows what the row-less World decides. Nothing moved.

## What was left
- **Buying anyway:** the Recall and the Forest Bank are brewed because brewing is cheaper by rule 2. Buying them regardless of rule 2
  would need a stage line honoured for a potion (a `buy` of a consumable), which was not built.
- **The keep against a race:** the drink step's units are counted above the raid's keep at the decision. Its item then withdraws
  what the bank holds up to that count, so a raid member taking Enchanted potions between the two could leave the keep one or two
  short until the raid's parent brews them again.
- **C** (above): not built.
- **A fighter named in `fallbacks`** is left out at the decision, where it has no lanes, without a line. The parser may not read a
  role (`.claude/rules/planner.md`), so it names only a name that is no hero and a skill that is no gathering one.
- **A capped fighter drinks only with no capped worker on,** even when every capped worker is busy. This is a plain reading of "a
  capped worker before a fighter", and it keeps the fighters on their work.
- **The scenario has no raid's pull:** no scenario sets one up today, and building one is a scenario of its own. The pull is
  case 6 of the check, at the decision, and 134's `raidPull` drops any running step.

## The review
Two rounds, a fresh agent each time, given the task and the diff (`D:/Temp/137-review-1.md`, `D:/Temp/137-review.md`).

**Round 1** (on `36631c5`): 13 findings, 9 repaired and 4 answered. The missing report and row were not counted: they came after it.
- **Repaired:**
  - **A refused `use` could loop.** `drinkStep` did not read `blocked`, so a step that ended empty was built again from the potions
    in the bag. It now skips a blocked row.
  - **The Enchanted keep was asked twice** by the brewer when the raid's own way-in parent stood beside the row (fewer than 7
    banked). The row now gives that parent's 13 up (`decide.ts`; check case 4: 27 Salmon, not 33).
  - **The farm could not pull a third off a drink step.** `drink` is now in `party.ts FARM_PULLS`, and a `use` work counts.
  - **E was wider than asked.** The potions' leaves are now those of the `cons:`, `stock:`, `farm:` and `offer:kit:` parents, not the
    objectives'. A code that is also a listed objective's leaf keeps that label.
  - **A blocked fallback of the stage's skill** was taken as "ends first". The lane's fallback is taken instead.
  - **The doc trim dropped a true clause:** `money.md`'s "out of reach, priced so too" is restored. The links shortened for the
    30,000 budget lose no fact.
  - **The capped fighter's `drink`** is now in its own list in `order.md`.
  - **`DRINK_SEC`** is gone; the step uses `bis.ts USE_SEC`.
  - **A fighter named in `fallbacks`** was named by the parser ("not a worker"). Round 2 took this back.
- **Answered:**
  - The raid's pull in the scenario: in What was left.
  - "A capped worker before a fighter" as no capped worker on: in What was left.
  - The drink before the free hours' tiers (`hand`, `lone`, 13b, `task`): kept. It is a few minutes that end a listed row's units,
    and those tiers are the free hours' fillers.
  - The Recall and Forest Bank not bought: in A, and the Forest Bank's rule-2 refusal is now in check case 4.

**Round 2** (on `eb7b6fb`, after the `src/` repairs): 12 findings, 4 repaired and 8 answered.
- **Repaired:**
  - **A Sandwhisper drink would leave the hero on the island with no fare home.** The `use` item now puts the way back's fare in the
    pocket before using a potion that lands behind a paid way (`loopkit.ts fareBack`: the boat's 1,000). That is the island's own
    rule: no deposit sweeps the fare there, and a worker on the island with its way back held works as at its bank. Scenario
    `teleport-use-isle`: 1,000 withdrawn before the first use, ten drunk on (−2, 19), the fare still held, then its next step (the
    island's palms) runs, with nothing skipped.
  - **The raid's keep was 0 until the raids' read** (not persisted), so a drink in that window could take the raid's Enchanted.
    `raidKeep` now reads the stage's list alone.
  - **The parser read a role** (`DEFAULTS.roles`, against `.claude/rules/planner.md`: a role is read in `roles.ts roleOfCh` alone).
    That is taken back. A fighter named in `fallbacks` is left out at the decision, where it has no lanes.
  - **`food.md` still said the raw comes only from the fishing holder.** It now names the stage's `fallbacks`.
- **Answered:**
  - The raid's pull in the scenario, the Recall and Forest Bank not bought, and "a capped worker before a fighter": as in round 1.
  - The fallback at the raid's pull (`pulled`'s third try) and after a defect ignore the stage's line. They are fallbacks of a
    refusal, not "nothing else is open".
  - The runner.md line taken out of "Gone, not to come back" named the same item kinds that the line two above it names
    (`droppedAtLoad`).
  - The drink before the free hours, and the doc links shortened: as in round 1.
  - `cons:` among the potions' leaves: those are the fighters' own potions for the road's fights, their belts.

No third round was run (the skill's limit is two).

## Restart
Needed: the planner, the queue's vocabulary (a new `use` item) and the runner changed. Not inside 20:30–22:30 UTC, nor in the two
hours before a Sun window (Mon, Wed, Fri 21:00 UTC).

Run: 10:21–11:57 (local, 12-28) · claude-opus-5-5 · gate 1 run, 615 s · review: 25 findings in two rounds, 13 repaired / 12 answered
