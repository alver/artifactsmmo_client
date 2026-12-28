# 137 — The teleports' `use`; the algae: a worker's fallback, a bid for a potion's leaf

**art_of_teleportation (2 points) asks a hundred uses of each of four teleport potions — Recall, Forest Bank, Enchanted,
Sandwhisper — and stands at 56 Enchanted, all of them the Fairy's way in. The planner has no input for a potion's `use`
("no input yet, ∞"), so the row is on no list and nothing moves it, while two capped workers stand on a fallback for
hours a day and the bank holds 266,000 gold. This task gives the row its input — the potion bought or brewed — and its
step: a free hero drinks them. Beside it, two lines for the fleet's scarcest leaf: the Algae of every restore potion (136:
a Red Dragon's hour drinks ~430; 2,030 banked on 12-28, 17 on sale) — a worker's fallback that the stage may point at
fishing, and a `bids` line that may name a potion's leaf. A cap: three hours — A and B whole first. An engine change: a
restart (Alex's), not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00 UTC).**

Read first: `docs/arch/planner/food.md` ("No step for food alone": a listed `use` objective's food, its parent, its
price; the last line is this task's), `docs/arch/planner/needs.md` (the objectives' parents, a leaf bought),
`docs/arch/planner/money.md` (the buy step and its limits; "An item's way in"), `docs/arch/runner.md` (the teleport's
`use` as `moveTo`'s leg; a toll rides `keep`), `docs/arch/planner/order.md` (a capped worker's rules),
`docs/game-actions.md` (`use`), the game's public documents for what a teleport's `use` answers.

## Why (`logs/world/2026-12-28.json`, `logs/market/2026-12-28.jsonl`, `public/data/items.json`, the status of 12-28)
- **The row.** art_of_teleportation: recall_potion 0 of 100, forest_bank_potion 0 of 100, enchanted_potion 56 of 100,
  sandwhisper_potion 0 of 100. Alex, 12-16: the teleport potions may be bought.
- **The potions** (each craft makes two; Third is alchemy 50 and fishing 50):
  - Recall Potion (alchemy 5): Sunflower + Gudgeon; lands on the Spawn (0, 0). 103 on sale from 35 gold; 173 Gudgeon
    banked, the Sunflower field is at (2, 2).
  - Forest Bank Potion (alchemy 20): Nettle Leaf + Trout; lands on the Forest bank (7, 13). 152 on sale from 159 gold;
    Trout 508 on sale from 13.
  - Enchanted Potion (alchemy 40): Enchanted Mushroom + Salmon; lands in the Enchanted Forest (−5, 9). None on sale; 13
    banked and 30 mushrooms; the Fairy's windows drink five each, and `RAID_WAYS` keeps theirs.
  - Sandwhisper Potion (alchemy 50, secure_the_island done): Torch Cactus Flower + Swordfish; lands on the Sandwhisper
    Isle bank (−2, 19). None on sale; 5,854 flowers banked, no Swordfish (the island's spot at (−4, 19), fishing 50; 25
    on sale at 66).
- **The hands.** 12-28 08:53 UTC: Second and Fourth are on `fallback` ("nothing else is open": Maple Wood, Mithril
  Ore — neither is asked), and were for 4-6 hours of each of the last two nights. `docs/parked.md`: "Teleport potions
  are not used (recall_potion, forest_bank_potion only read…)".
- **The Algae.** Greater Health and Health Splash are two a craft on one Algae. Banked 2,030 on 12-28 00:00 UTC; on sale
  17 at 16 gold (79 the day before: it trades). What asks it: the Red Dragon's hour (857 Greater Health for First's 52
  and Fifth's 44 kills, 136), the raids' kits (the Fairy of 12-27: 68 Greater Health and 168 Health Splash), the Fennec's
  trip (252), the efreet's portal, the Empress's farm (~1,170 Algae, 133). Every fishing spot drops it 1 in 10 (gudgeon
  1, shrimp 10, trout 20, bass 30, salmon 40); only Third fishes. Gold is not short: 266,000, +60,000 a day.

## Where this starts
The top of `origin/rework` (`a233d10`) — name it.

## The change
- **A. The input.** A listed `use` objective whose item is a potion with a `teleport` has its need as a `use` food's
  has: the units left less the banked and the bagged; its parent's bill is the potion — bought on the exchange by the buy
  step inside the stage's limits where that is cheaper than its making at the gold's hour, else brewed by the alchemy
  holder from its leaves, each a leaf by the rules it already has (a gather by a worker, a fish by the fishing holder, a
  leaf bought). The Enchanted Potion's units are asked above what the listed raid's windows keep. Its price is the
  potion's `codeSec` and its drinking, so the row has an hour's worth and a place among the objectives.
- **B. The step.** A free hero — a capped worker before a fighter — takes the potions from the bank (a bagful at most,
  the row's units left at most) and uses them one a call: the echo moves it to the landing, and the next is used from
  there. Where the game refuses a `use` on the landing tile itself, the step walks one tile off between two uses; where
  it refuses for another reason, that is one line and the step ends with what is left banked at the reset. The step is
  no fight and no trip: it holds no raid member inside a raid's pull (134's rule), it is cut as any step, and the hero
  is where its last landing left it. The count moves by the rationed achievements read; the step does not wait for it.
- **C. Say, not build:** what it would take for the Sandwhisper Potion to be the island's way in place of the fare
  where it is banked (the Empress's farm and the island's kills start ~12-30: each use would count), as the Enchanted
  Potion is the Fairy's.
- **D. A worker's fallback by the stage.** A stage field `fallbacks`: `{ "<worker>": "<gathering skill>" }`. Where a
  worker falls to `fallback` (nothing else is open to it) and the stage names a skill for it, the fallback gathers at
  the best node of that skill it meets instead of its lane's — fishing: the fish to the bank's raw for the kitchen,
  the Algae with it. Nothing else changes: every rule above `fallback` stands, the lane's own fallback where the stage
  names none; a name that is no worker or no gathering skill is named and left out. The chat writes the line.
- **E. A `bids` line may name a potion's leaf.** As 136's D did for a raid's way-in key: a code that is a leaf of a
  potion the stocks, belts or kits ask (Algae) asks the line's count less the held, "for the potions' leaves"; the buy
  step takes an ask at or under the line's `max`, a bid is placed by the bid rules. The chat writes the line.
- No request to the game beyond the step's own `use` and the buys; no poll added.

## Rules
- **No request to the game** by the task itself. The live World: `logs/world/2026-12-28.json`, or a copy of
  `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-137` (never opened in place; `ammo:v1:token` never printed, logged
  or copied further); deleted at the end.
- `stage.json` is read, not edited (the chat's). It already lists `art_of_teleportation` on stage 5's `achievements`
  (the chat's line of 12-28: today's engine has no input for it); `fallbacks` and `bids.algae` the chat writes after the
  report. No whole-road run. `decide()` stays pure on the World.

## Proof
1. The targets' and the needs' checks, red on the start: with art_of_teleportation listed, each of the four potions is
   a need with its units; the Recall and the Forest Bank are bought inside the limits, the Sandwhisper is brewed with its
   Swordfish fished by the holder, the Enchanted asks only above the raid's keep; unlisted, nothing is asked.
2. A scenario on the fake: a capped worker takes 100 Recall Potions and uses them — a hundred `use` calls, the hero on
   the landing, nothing left in its bag at the reset; the same where the fake refuses a `use` on the landing tile (a step
   off between two); a raid's pull inside the step frees the member.
3. On the 12-28 World with the row listed: who drinks, what is bought and for how much, what Third brews and fishes,
   the hours to the row's end.
4. The fallback's check, red on the start: a worker on `fallback` with `fallbacks` naming fishing fishes at its best
   spot; with a need open it takes the need; without the line its lane's fallback. The bids' check: `bids.algae` asks its
   count less the held and buys an ask under `max`; without a potion that asks the leaf, nothing.
5. `s9-decisions --compare`: nothing moves on a World where the row is not listed and no line is written — or say what
   did. The gate.

## The report
`tasks/137-the-teleports-use.report.md`, its row in `docs/tasks.md`: A — the four needs and how each is met; B — the
step, what the game's documents say of a `use` on the landing tile; C; the gold and the hours the row costs; D and E
with the lines the chat should write (who fishes where, the Algae an idle hour brings); what was left; whether a restart
is needed.
