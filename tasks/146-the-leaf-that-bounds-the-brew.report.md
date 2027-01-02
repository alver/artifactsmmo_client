# 146 — A potion's leaves, the one that bounds the brew first: the report

Start: `2f0f73f` (the top of `origin/rework`: `c924bc0`, S10-22's landing, plus the chat's notes). A, B and C are in; D is read.

The World is the 00:00 snapshot of 01-01 (`logs/world/2027-01-01.json`, read from the live folder, copied as
`scripts/fixtures/world-2027-01-01-0000.json`) with the bank of 13:38 UTC the task gives:
- Nettle Leaf 1,534 (205 more in Second's and Fourth's bags), Algae 3,638, no Sunflower.
- Health Splash 320, Greater Health 78, Glowstem Leaf 962, Egg 46.
- The Enhanced Health Splash at the kit's 520, so the Sun's kit is short of Health Splash alone.
- The stage's drop codes are deleted (the day's tidy done). Nobody wears a Health Splash, no step is in flight, no market.

D's latest World is the same snapshot with the bank and the characters of a token-less copy of `.ammo/storage.db` (about 19:55
UTC: Nettle 3,713, Algae 3,634, still no Sunflower, Health Splash 524). No request was made to the game. `stage.json` was read, not
edited. The copy was deleted at the end.

## Summary
- **The order's rule, in one sentence.** A potion's leaves are taken in the order of the brews the fleet's held units of each pay,
  the fewest first, with the brew itself first whenever the held leaves pay a run. A leaf that already pays more brews than the
  fewest other leaf of its recipe is not gathered, so the leaves rise together. Among the farm's potions, the one whose stock
  pays the fewest wins goes first.
- **B.** A leaf the farm shares with a dated parent (the kit's window, a spawn's stock) is dated for that parent's own units
  only, under its label. On the 13:38 World, Second's and Fourth's decision is "worker, the raid's kit: supply: Sunflower: 111
  actions short for the raid's kit: Health Splash Potion ×222 …". Nobody's is the Algae. Past those 111 units, the Sunflower is
  the farm's (rule `farm-kit`).
- **C.** What held the Fennec's belt at 13:38 was the raid's window. `eventStockParents` opens a belt to the workers only once
  the Sun's kit is held whole, and the kit (320 of 542 Health Splash) waited on the Sunflowers nobody gathered, which is A's
  cause.
  - **Repair:** a belt whose next trip the bank's leaves pay whole, after what the window's brews take of them, opens at once.
    Its brew is the brewer's after the window's own dated work.
- **D.** On the latest World every worker's next step is the kit's last 9 Sunflowers. The three sustain about 4,400 Health
  Splash a day beside Second's and Fourth's seats, with the farm about 14 hours a day, until the banked Algae is spent (about
  1.6 days). After that the Algae, a by-product of Third's fishing (22 an hour), bounds the farm to about 3.5 hours a day.
- **Restart: needed** (`src/plan/planner/` changed). It is Alex's to do, and never 19:00–22:30 UTC on a Sun day. 01-01 is one:
  its window is 21:00Z.

## A and B as built
- **The leaves' brews** (`decide.ts brewOf`, `Candidate.brew`). The potions in question are those of the raid's kit
  (`offer:kit:`), a spawn's stock or belt (`stock:`) and the farm (`farm:`). For each leaf of such a potion's recipe, the leaf's
  brews are the bank's and the bags' units over its units a brew. The brew itself counts as -Infinity.
  - A leaf serving several potions (the Nettle of the Health Splash and of the Health Boost) takes the potion it bounds most.
  - The leaf is *over* where, in each potion it serves, it pays more brews than the fewest other leaf and no other parent asks it.
  - An *over* leaf is no candidate (cut `brew`), a worker's kill too (the Red Slimeball of the Fire Res). A fighter's *over* kill
    (the capped fighters' rule `kit`) is not cut: the egg of `check-emperor` 12 is the kit's dated kill.
- **The order.**
  - Rule 7's dated leaves go by brews, then by key.
  - Rule 11a goes by the potion's `wins` (`party.ts farmPotions`: its stock above what the farm keeps, over its units a win), then
    by brews.
  - Today's scoring breaks an equal score by brews, which orders a stock's leaves in `stockC` and in rule `need`.
  - The "step's batch" of the task: a leaf is eligible while it pays no more brews than the fewest other leaf, and its step
    gathers a chunk, so it ends at most a step above the bound. No step is cut short.
- **B.**
  - `supply.ts supplyNeeds` takes the farm's parents after every other parent of their score, so the raid's window and a spawn's
    stock take the bank first. On the start the key put `farm:` before `offer:kit:`, and the farm's bill took the 320 Health
    Splash the window keeps.
  - `SupplyNeed.own` is the first parent's own units, less the steps in flight on the key.
  - In the leaf loop, a leaf whose first parent is dated (`offer:` or `stock:`) and that the farm asks too is dated for `own`,
    under the dated parent's label. With `own` covered, it is the farm's: its label, the rest of the short, no dated flags.
- The lanes stay: the Algae is the fishing holder's. While the Algae is the fewest, Second and Fourth take none of the Health
  Splash's leaves and go to the next farm potion's. A leaf a bid stands for is gathered as before; no filter reads the bids.

## C — the belt's brew (the cause, then the repair)
- **Cause, on the 13:38 World.**
  - The Fennec's belt: Greater Health 6 held above the window's 72, a trip 95 on this World. The live why said 80: the stocks
    were rebuilt here by `stocksOf`.
  - The bank paid 92 (Egg 46, Glowstem 962, Algae 3,638).
  - `consumables.ts eventStockParents` gave the workers no `stock:greater_health_potion` parent. For a worker, a belt is closed
    while `raidAhead()` holds (the Sun's kit short of Health Splash: 320 of 542), and, not begun, while `farmAhead()` holds.
  - The belt was begun (6 held), so the raid's window alone held it. The window never closed because its Sunflower was never
    gathered (A).
  - In `decide.ts`, `stockC` was also undefined while any `offerOnly` candidate stood. All day those were the farm-merged leaves
    that B now splits.
- **Repair.** A belt whose kill's next trip (`beltTrip`, less what is held) the bank's and bags' leaves pay whole opens to the
  workers whatever the window and the farm's day say (`paid` in `eventStockParents`). The test counts the leaves on what the raid
  window's brews leave: each kit potion short, its runs × its recipe's units (`kitTake`).
- **What the repair leaves of "the raid's window first".**
  - The window stays first in the brewer's order: rule 7's dated kit leaves before `stockC`. At 13:38 Third gathers the kit's
    Sunflower first, and brews the belt once the kit's Sunflowers are in Second's and Fourth's hands (check case 5).
  - It stays first on the bank: a belt opens only on the leaves the window's brews leave (case 6: at 150 Algae the belt stays
    shut, at 200 it opens, and the kit's brew still goes first).
  - A belt the bank does not pay still waits for the window held whole, and, not begun, for a day of the farm's potions.

## D — say, change nothing (the latest World, about 19:55 UTC, after A–C)
**Each worker's next steps.**
- `rank` on the latest World: Second, Third and Fourth each decide the kit's last 9 Sunflowers ("worker, the raid's kit: …
  Health Splash Potion ×18 …", 524 held of 542). The first to take them covers the dated units, and the others then see the
  Sunflower as the farm's.
- First leads the farm (the Empress with Second and Fourth, 89%, 194 s a win, 17 wins now).
- Fifth runs its task. Its why: "the Fennec's kill waits for its belt: 95 more Greater Health". The belt is now open to the
  brewer (the bank pays its trip), behind the kit's dated Sunflower.
- The forward model, 4 hours from 19:55 on the final code (it plays the Sun's window of 21:00 with First and Second):

| worker | 1st | 2nd | 3rd |
|---|---|---|---|
| Second | the farm with First (19:55) | the raid with First (20:55, 21:22) | 21:43 the kit's brew ×244 (its alchemy risen to 30 in the model); 21:58 Sunflower ×231, the farm's (`farm-kit`) |
| Third | 19:55 Sunflower ×178, the kit's (the farm's running party holds 280 splash of the bank, so the kit's bill asks more than its label's 18) | 21:05 the kit's brew ×244 | 21:18 the tidy |
| Fourth | the farm with First (19:55) | 21:05 Sunflower ×213, the kit's | 21:18 and 21:22 Sunflower ×133, ×143, the kit's |

- No worker's step in those hours is a Nettle or an Algae.

**What an hour gathers** (the journal's `end` records, 12-30 to 01-01, wall seconds with walks and the bank):

| worker | Nettle Leaf | Sunflower | Algae |
|---|---|---|---|
| Third | 202 an hour (16 s a gather) | not measured (none gathered) | 22 an hour (146 of 989 salmon gathers) |
| Second | 97 (35 s) | 123 (27 s) | — (no fishing lane) |
| Fourth | 96 (35 s) | ~123, taken as Second's (none gathered) | — |

**A day of Health Splash beside Second's and Fourth's seats.**
- The inputs:
  - The plan's potions a win: Health Splash 16.5 (Second 5.0, Fourth 11.5), Air Res 1, Health Boost 2, at 194 s a win. That is
    306 splash an hour of farm.
  - A splash takes 1 Nettle, ½ Sunflower and ½ Algae, plus 2.5 s of brewing.
  - Third gathers Nettle. Second and Fourth gather Sunflower (and Nettle with the rest) in the hours the farm leaves them.
- The balance: x splash a day with the farm H hours.
  - x = 306 H.
  - Sunflower: x/2 = 246 × their Sunflower hours.
  - Nettle: x = 202 × (24 − x·2.5/3600) + 194 × their Nettle hours.

| | the farm's hours a day | splash a day | Nettle · Sunflower · Algae a day | how long |
|---|---|---|---|---|
| on the banked Algae (3,653) | ~14.3 | ~4,400 | 4,400 · 2,200 · 2,200 (the bank's) | ~1.6 days (the Algae) |
| then Third fishing Algae all day | ~3.5 | ~1,060 | 1,060 · 530 · 528 (22 an hour) | until Algae is bought or a better spot found |

- **The 24th page.**
  - 16 pages are left; at 8 pages a ~100 wins that is ~200 wins, 3,300 splash at 16.5 a win (the task's 3,900 was at 19).
  - The leaves: Nettle 3,300 (3,869 held, bags included), Sunflower 1,650 (none held), Algae 1,650 (3,653 held). The pages'
    bound is the Sunflower.
  - The three on Sunflower do ~446 an hour, so 3.7 hours. The wins are 10.8 hours of farm.
  - With the balanced day above, about 18 hours from the start: **01-02 around 14:00–16:00 UTC**. That leaves the Sun's window of
    01-01 21:00Z (First and Second in the raid) aside, and the pages are rolls (1 in 42–57 on the board).
- **The bag's coins** (145: 208 more held).
  - The farm paid 112 coins in 94 wins (1.19 a win). A stay of 17 wins costs 3 keys × 5 coins (0.88 a win), so about 0.31 net a
    win, and ~670 wins.
  - At ~266 wins a day while the banked Algae lasts (~425 wins), then ~65 a day: **about 01-06**, unless Algae is bought.

**The finished Health Splash on sale.**
- The kit's purchase (`market.ts kitBuy`), the 13:38 World with an order of 542 at 38, says: "Health Splash Potion ×12202 wanted:
  the ask 38 — 3,800 gold is 1.6 h with the trip against 0.4 h to make — more than to make".
- The 0.4 h is a hundred splash's Sunflowers (50 at 27 s) with the banked Nettle and Algae. The gold's hours are the fleet's
  measured income (`World.merchants.income`, ~2,400 gold an hour; `config.goldPerHour` only without it).
- No one line of the stage buys them:
  - A `bids` line names a potion's leaves (or a listed objective's leaf), never the potion. A `bids.health_splash_potion` line
    changed nothing (probed).
  - A `buy` line is a piece's; rule 1 turns a potion away.
  - The ask pays against the make at ~9 gold or less.
- While none was made, the 0.4 h was a make nobody ran. With A the Sunflower is gathered, and the judgment is a real one.

**First at the Red Dragon on Champagne in place of Greater Health** (the latest World, the spawn of small_becomes_great laid in).
- First's solo set already wears Champagne and Fire Res, not Greater Health: 94.5% (the stage's line names Fire Res, Greater
  Health and Champagne).
- The spawn takes Fifth: "≈58 kills in 56 min with 70 Champagne … and 70 Fire Res Potion".
- First is no member: "no admitted win on the pool the members before it left above the raid's window (Fire Res Potion: 153
  held, the raid's next window keeps 22 …)".
- With Greater Health out of the line, the verdicts are the same: 94.5%, Fifth 58 kills, First held out by the Fire Res.
- So the Champagne leaves every Greater Health to the Fennec's belt (95 more a trip) and to the Sun's 72. The Red Dragon's
  bound for First is the Fire Res.

## Proof 4 — `s9-decisions --compare` against the start
Base: `node --import tsx scripts/season/s9-decisions.mts` on a clean export of `2f0f73f`, with the new 01-01 fixture copied in so
both sides read the same 48 Worlds. The change: the same, `--compare`. **239 of 240 rows are identical.** The one that moves:
- **`world-2026-12-03-0000.json`, Fourth:** was "worker, the raid's kit: supply: Sunflower: 118 actions short for the raid's kit:
  Health Splash Potion ×364 for the enchanted fairy …"; now "worker, a piece of the stage's set: supply: Gold Ore: 359 actions
  short for jewelrycrafting 37 → 38 …".
  - That World banks no Nettle Leaf, 64 Sunflower and 681 Algae, so the Nettle (0 brews) bounds the splash. The Sunflower (64)
    is past it: cut `brew`.
  - Fourth has no Nettle source of its own that day and takes its next rule. A.

## The review (one round, a fresh context on the diff)
Repaired:
- **Rule 11a put the wins before a paid brew.** Any brew the bank pays now goes first (`byFarm`: brewed, then wins, then brews),
  as by key on the start.
- **C's brew could take more than the trip.** A belt open by `paid` alone now asks its next trip (the demand and the label). Its
  brew is paid on what the window's brews leave, and no leaf of it opens. This also answers "C opens too wide": the leaves of
  a belt the bank pays are none, so the other workers get nothing of it at rule `need`.
- **The `over` test read the key's shape.** It now asks that every parent be one of the potions the leaf serves by recipe, so a
  raid piece's or a door key's parent keeps the leaf.
- **A worker's kill past the bound** (found with the repair: the Red Slimeball of the Fire Res reached Second once kills were
  left uncut) is cut. Only a fighter's kill (rule `kit`) is left uncut, and the comment says so.
- **The stale belt statements** in `food.md` and `events.md` now say the paid belt opens at once. The cut `brew` is in
  `docs/journal.md`'s list. The checks are named in `farm.md`. The kit's "none in the forward model" is back in `needs.md`.
- **Smaller fixes:**
  - A made leaf's `own` is its units (`supply.ts`).
  - The farm's comment says `byFarm`, not "by key".
  - The scenario asserts a win's splash (17) brewed before the party's first fight, its `bounces` carries its reason, and its
    limits are 8,000 actions and 160 minutes.
- **The order's statement moved to `order.md`** (the planner rule: a role's order is told once there). `farm.md` keeps the
  brews, the cut and B.

Answered:
- **B dates the first dated parent's units only.** A second dated parent behind it (a kit behind a scored spawn's stock on the
  same leaf) rides `farm-kit` under the farm's label. No such leaf stands on the 01-01 World; left as a limit.
- **The tie-break in today's scoring** is on purpose (A: "a stock"). It moves only candidates carrying `brew` at an equal score.
  Scores are floats from different parents, and the unscored are never `top`'s.
- **`check-emperor` 1 pools the three workers.** Under A, Third (the alchemy holder) has no leaf of the Emperor's stock: the
  Maple Sap at nil bounds both potions, and the glowstem held past it is cut. The case's note says so.
- **`check-raid-proc` 7** lays in the Greater Health's other leaves. Under A, 100 banked eggs make the Glowstem the bound, and the
  worker's egg hunt stops rather than shrinking.
- **`check-cap-hands` 4** (found by the first gate) now asks that Third hold a kit gather. On 12-04 the 62 eggs bound the
  Greater Health, so the glowstem held past them is cut and Third's is the Nettle of the splash. First still holds none.
- **The report and its row** were written after the review. **`check-onepage`** needed no re-record: the gate is green.
- **The stall by design.** While the Algae bounds the splash only Third gathers any of its leaves, and the others go to the
  farm's next potion. That is A's rule ("the leaves rise together"; the lanes stay).

## What was left
- B's second dated parent (above).
- The farm's potion `want` counts the raid's window too (`farmKept`), so beside the kit's own parent the window's units are asked
  twice: the farm's bill asks its whole want after the kit's bill. It is 542 of some 8,000, left as it was.
- Third's Sunflower rate and Fourth's were not measured: neither gathered one in the journal's three days.
- The live "6 of 80, a trip" of the Fennec was 95 on the rebuilt World (`stocksOf`, not the live `World.stocks`).

## Restart
Needed: `src/plan/planner/` changed (the order, the supply order, the belt's gate). It is Alex's. Never 19:00–22:30 UTC on a Sun
day; 01-01 is one (its window 21:00Z), so after 22:30 UTC tonight, or before 19:00 on the next.

## Files
- `src/plan/planner/decide.ts` (`brewOf`, `datedK`, the split, the cut `brew`, `byBrew`, `byFarm`, today's tie-break),
  `supply.ts` (the farm's parents last, `own`), `consumables.ts` (`kitTake`, `paid`, the trip), `party.ts` (`farmPotions`'
  `wins`), `types.ts` (`Candidate.brew`).
- `scripts/check-leaf-brew.mts`, `scripts/scenarios/farm-leaf-nil.mts`, `scripts/fixtures/world-2027-01-01-0000.json` (new).
- `scripts/check-emperor.mts` (case 1), `scripts/check-raid-proc.mts` (case 7), `scripts/check-cap-hands.mts` (case 4).
- `docs/arch/planner/order.md`, `needs.md`, `farm.md`, `food.md`, `events.md`; `docs/journal.md`; `docs/tasks.md`; this report.

Gate:
- The first run: 312 of 313 (`check-cap-hands` 4, above).
- The second, on `01bf976`: 313 of 313.
- The third, on `774d900` (`rework` merged in: S10-23's landing): 314 of 314.
- The first two waited about 25 and 20 minutes for the season copy's `npm run plan -- gate`, which held the machine's heavy lock.

Run: 20:53–00:32 (local, 01-01 20:53 – 01-02 00:32) · claude-opus-5-5 · gate 3 runs, 993 s, 1,039 s and 1,029 s · review: 19 findings, 13 repaired / 6 answered
