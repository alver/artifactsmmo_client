# 141 — A spawn's hands: the Magic Apparition before another trip, the Red Dragon's potions

**The night of 12-30 showed two losses at the spawns that hold the season's long rows. A whole Magic Apparition
(05:07–06:06 UTC) passed with nobody at the tree: all five were on the Corrupted Owlbear's trip, and a hero on a trip
is not taken for a later spawn. And the first Red Dragon since 12-27 (08:40–09:39) ran its fighters dry ten minutes
before its end while a worker took 208 of the 707 Greater Health for 10 of the 82 kills. This task lets a spawn take
the hands that are worth more there than where they stand, keeps a potion-bound spawn's potions for those who kill
most on them, and says what the Red Dragon's row costs and who stocks it. A cap: four hours — A and B whole, then C.
An engine change: a restart (Alex's), not before the Sun of 12-30 is over (after 22:30 UTC), and never in the two
hours before a Sun window.**

Read first: `docs/arch/planner/events.md` (who goes to a spawn, "Two spawns at once", a spawn's stock: `eventStocks`,
the workers after the fighters), `docs/arch/planner/order.md` (the interrupts, rule `kit`),
`docs/arch/planner/food.md` (a spawn's take, `alone`), `tasks/110-…report.md`, `tasks/136-…report.md`,
`tasks/138-…report.md` (A: the pieces' table), the journal and raw logs of 12-30 (`logs/journal/2026-12-30.jsonl`,
`logs/raw/2026-12-30/05.log`, `07.log`–`09.log`), `logs/world/2026-12-30.json`.

## Why
- **The Magic Apparition is the scarce spawn of three rows.** magic_harvester stands at 247 of 500 sap and
  magic_lumberjack at 2,004 of 3,000 wood; the same wood is the Sun's second party's potions (140: a full window burns
  1,300–1,800). Only Second (woodcutting 50) and Fourth (35) can gather there; a spawn with both brings about 250
  gathers. It came three times in the last week (12-27, and twice this night).
  - **05:00 the Corrupted Owlbear, 05:07 the Magic Apparition** (run `6gi7`). The owlbear took all five; the
    apparition's line read "members: none; not: … Second — on the trip to corrupted_owlbear, … Fourth — on the trip to
    corrupted_owlbear", and at 06:03 "too far: 0 min would be left". The owlbear's hour: 376 kills for 24 Corrupted
    Gems (First 119, Fifth 99, Second 59, Fourth 59, Third 40); Second's and Fourth's 118 kills banked 9 gems of the
    230 the row still asks. The same hour at the tree is about 250 gathers: some 34 sap of 253 and 250 wood of 996.
  - **07:51 the second apparition.** Second went at once (176 gathers: 176 wood, 20 sap). Fourth stayed "on the trip
    to portal_efreet_sultan" where its forecast was 76%: one win and three losses in 23 minutes, then the brake; it
    reached the tree at 08:15 for 34 minutes (81 gathers: 80 wood, 14 sap).
- **The Red Dragon, 08:40–09:39** (the first on 136; draconic_harvest's red scales 2 → 14 of 100). First 33 kills,
  Fifth 39, Third 10 and two losses (p 0.84–0.91): 82 kills, 12 scales. The takes: First 33 Fire Res and 260 Greater
  Health, Fifth 40 and 239, Third — "after the fighters" — 13 and 208. Third ran dry at 09:23, First at 09:28, Fifth
  at 09:30: the spawn's last 9–11 minutes went unfought. The bank's Greater Health: 781 at 00:00, 81 after it.
  - About 8.5 Greater Health a kill and 58 a scale: the 86 scales left are some 5,000 potions — 2,500 eggs (a chicken
    drops one in about 12 kills: Fifth's step at 09:40 was "Egg: 744 actions short … Greater Health Potion ×123"),
    5,000 Glowstem Leaves (1,622 banked; 300 on sale at 24) and 2,500 Algae (3,713 banked). Third's 208 potions bought
    10 kills; on First's 7.9 a kill they are 26.
- First is "at the cap: its task: the standing work" about 20 hours a day since tasks_coins_fan closed (12-28): hours
  nothing asks.

## Where this starts
The top of `origin/rework` (140's landing, plus the chat's notes) — name it.

## The change
- **A. A later spawn takes a hero off another spawn's trip.** A hero on an event's trip is a candidate for a spawn
  that opens meanwhile. It leaves — its fight or gather item ended, the reset for the new spawn — where what it brings
  there is worth more than what it still brings where it stands, by the measure `eventPlans` already orders two spawns
  by; the spawn's member rule holds as it is (the gate, 15 minutes left after the walk and the reset, the pool). Say
  the measure in words and in the night's numbers (a row's share a member brings an hour, its points).
  - A boss's party at a spawn loses a member only where the party still holds the floor without it; a raid's member at
    its pull and a worker on dated work stay, as today.
  - No ping-pong: a hero that left a trip for a spawn does not go back to the first while the second is up.
  - On the night's Worlds: at 05:07 Second and Fourth leave the owlbear for the tree and First, Third and Fifth stay;
    at 07:51 Fourth leaves the efreet's portal at once.
- **B. A potion-bound spawn's potions go to those who kill most on them.** Where the members' takes come out of one
  stock that does not pay every member's whole time, the stock is shared by kills a potion: a member whose kill costs
  more potions than another's takes only what the others' whole time leaves. On 12-30's World: First and Fifth fight
  to the spawn's end before Third takes a potion.
- **C. Say, and repair what is a rule's line: the Red Dragon's stock between spawns.** What the planner asks today for
  the next Red Dragon (`eventStocks`): the potions, for how many kills, dated how; who hunts the eggs and gathers the
  Glowstem, and on which rule. The aim: a spawn finds full belts for First and Fifth to its last minute (about 700
  Greater Health and 80 Fire Res at the night's burn), stocked in hours nothing asks — the eggs by a fighter at the
  cap ahead of its monsters task, the leaves by the brewer or bought where that is cheaper than its hour.
  - The row's bill, for the chat: Greater Health and Fire Res a kill for each of the five on the full solve, on
    today's sets, with two Enchanter Pants, and with an Altar Totem each (banked ~12-31); the kills and scales a spawn
    then; the eggs, leaves and brews a spawn takes and the hours they cost; what stage lines (`bids`, `potions`,
    `alone`) would shorten it.

## Rules
- **No request to the game.** The logs, journals and `logs/world/` are read from the live folder, never written.
  `stage.json` is read, not edited (the chat's). No whole-road run. `decide()` stays pure on the World.
- A hunt for a cause has a cap of 30 minutes: past it, say what was read and repair by the rule.

## Proof
1. A check on the night's Worlds (fixtures from the journal's records and `logs/world/2026-12-30.json`), red on the
   start: 05:07 — the Magic Apparition's members are Second and Fourth, the owlbear's the other three; 07:51 — Fourth
   is the tree's with Second. A scenario on the fake: a kill spawn up with all five on it, a gather spawn opens seven
   minutes later — the two gated hands leave, gather to its end, and nobody bounces.
2. B on the 08:40 World: the Red Dragon's takes — First and Fifth paid to the spawn's end, Third on what is left; the
   kills the same 700 potions then buy against the night's 82.
3. C: the planner's asks for the next Red Dragon on the latest World, before and after; the bill's table.
4. `s9-decisions --compare`: say every row that moves and why. The gate; the reference follows:
   `docs/arch/planner/events.md`, `order.md`, `food.md`; `check-docs` green.

## The report
`tasks/141-a-spawns-hands.report.md`, its row in `docs/tasks.md`: A — the measure and the night replayed; B — the
shares; C — what stocks the next Red Dragon, the row's bill and the lines the chat should set; what was left; whether
a restart is needed.
