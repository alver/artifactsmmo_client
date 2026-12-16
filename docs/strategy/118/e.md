# 118 E — the portal in the forward model

**What the code does: the forward model plays no merchant's calendar, so a named shortfall waits there; nobody hunts it.**
`road.ts` hands the model a World with no `merchants` (and no market). `supply.ts billOf`'s `named`, with no merchant to come, puts
the code out of the bill ("Piece of Obsidian: the stage's purchase, 410 at the Gemstone Merchant's next visit (no merchant comes in
the model)"): the objective is no parent of supply (`objectiveParents` skips a bill with something out), no leaf opens, and its own
step is no field work (`inStep` false for a named objective), so it takes only what the bank feeds.

- `e.mts` on the copy's World under the scratch stage — the runtime's World: `namedBuys` 410 at 350, the waiting list "in reach";
  the model's World: `namedBuys` none, the line out; **the waiting list's row (what the outlook shows for the portal): "the
  stage's purchase" — "Piece of Obsidian: the stage's purchase, 410 at the Gemstone Merchant's next visit (no merchant comes in
  the model)"**; Fourth's first decision in both: `[short]` the portal, 38 bars from the bank (0.1 h).
- 117's `road.mts`, two days, `LIST=D:/Temp/ammo-118/patch.json` (D:/Temp/ammo-118/road-e.jsonl, 327 s): Fourth smelts the 38 bars
  on 12-16 20:36 (109 → 147); the portal stays at 147 of 250 at each midnight (12-16, 12-17) and to the road's end (12-18 20:13);
  1,019 steps, **none kills an Imp or hunts, gathers or buys a Piece of Obsidian**; points 98 → 104 in the two days.
- So the outlook counts the portal's +2 nowhere until the purchase is made in play; after it the bank feeds the 141 bars and the
  model smelts them (`short`'s whole-now, about an hour of Fourth).
