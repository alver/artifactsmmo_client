# The plan file: how season 10 tells the engine what to do (S10-18)

A design against the code of `origin/rework` 6384dfd (12-30), with no `src/` change. Its trials ran on a patched copy
in `D:\Temp\s10-18`. The examples are `plan/opening.json` and `plan/to-35.json`, beside the same content in today's
shape (`plan/*.today.json`).

**What changes.** `stage.json` gets a second reading, behind `"v": 2`. Season 9's file, with no `v`, is read as
today until the reset.
1. **A line prefers.** `pieces` narrows a slot only while a listed piece of it can be had, and `train` a craft only
   while a listed recipe can be made. `crafts` is a floor with no cap. Every open achievement stays an objective unless
   `skip` names it; the listed ones are preferred. `gathering.fishing` no longer keeps the cook off every hunt.
2. **Every line ends itself.** A stage ends by its `until`: a level, an achievement done, or a count held. No stage is
   read past the last. A hand's line carries its own `until` and its `from`.
3. **Two layers in one file.** `stages` are the book's, from the page's `next-stage.json` through a script. `lines`
   are the hand's, laid over the stage in force: a key wins, a list adds.
4. **One budget.** A reserve, a day's gold, the most one purchase, the worth floor, the free slots, and an order of
   spending. It replaces `priorities`' gold keys, `bank.slots`, `worthFloor` and the gold caps on single codes.
5. **Played before it is live.** A script plays the outlook from the current World with the file in force and with
   the new one. It refuses the new file if any hero's milestone inside the horizon comes later, or if the points are
   fewer.

**Why.**
- S10-16 and 16b: files written by rule stop the fighters at 18. The best one stops at 30 on pieces nobody can make.
  With no file, the 1st reaches 30 on day 8.5.
- Season 9 lost 571 of 3,135 hero-hours to rules that turned. Every list was an allow-list, so a forgotten line
  failed toward a wall, not toward the engine's road.

**What the trials showed** (B; day 0, 28 days, `defaults`):
- **The wall at 18 is the `achievements` list.** "to 20" names no combat gate (`adept` is combat 25), so past 10 the
  fighters' road has no gate and asks no gear. With no list, v3 and v4 pass 18 on today's engine.
- **The stop at 30 is the `pieces` list.** A slot with no listed piece in reach is left to the engine (17 lines in
  scratch). With that, the kept file goes on to 35 on day 14.0. With `achievements` read as a preference too, S10-16's
  v3 ends with 46 points against no file's 44.
- **Season 9's own stages, read so, beat no file past 30.** po30n (no stage to 30, then stages 1–4) reaches 39 by day
  28 against 36, with 46 points against 44. Under the gate's test every file is later at some hero's milestone, this
  one by Second's 20.

**In what order** (E): v2's reading, the budget, the gate and its script, the card and the records: four tasks of a
day or less, each rehearsed on the sandbox from 01-04. **Not built** (F): a new core, a scheduler, a rules language,
dates, a second solve at each decision. `src/plan/s10/` goes after the sandbox's opening.

## A. The inventory

Every key `stage.ts parseStages` reads, plus `engine`, which `state/stage.ts` reads.

**Read by**: the main reader (`stage.md` lists them all). **Does**: n narrows (forbids what it leaves out), a allows
(opens what the engine would not do), o orders (ranks or times what it does anyway), g holds gold. **Season 9**: the
ledger (`own/rules.md` R:line, `own/cost.md`; a cost is hero-hours under a rule). **Fate**: the key's place in v2.

| key | read by | does | season 9 (ledger) | fate |
|---|---|---|---|---|
| `stages[].name` | `stage.ts stageOf`, `state/stage.ts stageTick` | — | — | as it is |
| `fighters` | `stage.ts stageOf` | o: which stage is in force | gear.stage3-no-lists 8.5 h, a stage with no lists (cost.md) | an until: `{ "level": N }` |
| `crafts` | `train.ts craftTarget`, `decide.ts ranked` (levelCand's cut) | n+o: trained to N, never past it; an unnamed gear craft 0 | gear.craft-to-stage R:265; "31 → 35 costs about 1,519 h" R:273 | a preference: a floor |
| `gathering` | `pick.ts noHunt`, `stage.ts stageCraft` (alchemy), `decide.ts ranked` (one hunter) | n+o: the cook hunts nothing under `fishing`; alchemy capped | fleet.cook-hunts-nothing R:141, fleet.alchemy R:118 | a preference: `fishing`'s hold gone |
| `pieces` | `gear.ts candidatesOf`, `bank.ts tidyVerdicts`, `consumables.ts pieceWaits` | n: only a listed wearable is a fight candidate | gear.ancient-jean 8.2 h; gear.stage3-no-lists 8.5 h (both ways) | a preference: per slot |
| `achievements` | `targets.ts targetsOf`, `pick.ts pickMonster` (the bonus) | n: only a listed one is an objective | the lists ended aim.points-an-hour, 81.0 h (cost.md); left off: the portal's 290 h | a preference, beside `skip` |
| `spawns` | `targets.ts spawnTargets`, `events.ts eventDemand` | a: demand at a spawn alone | — (after 12-17) | until |
| `party.third` | `stage.ts thirdOf`, `stage.ts thirdsOf` | a: a worker in the party | party.third R:689 | until |
| `party.raidThird` | `stage.ts thirdOf` | a | party.farm-thirds R:699 | until |
| `party.raids` | `party.ts raidChoice` | a+o: attended every window | party.raid-attended R:659 | until |
| `party.runes` | `party.ts listedRunes` | g: a count held, bought | party.aura R:673; "30,000 gold for 0.1 h a window" R:679 | budget (`runes`), its count an until |
| `party.raidPieces` | `party.ts kitPieces` | a | food.raid-kit R:373 | until |
| `party.raidParties` | `party.ts raidSplit` | n: the most parties | — | as it is |
| `party.farm` | `party.ts farmHeld` | a: potions a farm win drinks | — | until |
| `buy` | `gear.ts stageBuys`, `market.ts purseOf` | a+g: bought though made | gear.board-mass R:311 | budget: `count` an until, `when` gone |
| `make` | `gear.ts makeShort` | o: made though unasked | — (12-28) | until (`count` is held) |
| `worthFloor` | `market.ts marketOffers`, `market.ts bidsOf` | g: hours a 1,000 gold | gold.worth-floor R:441 | budget (`worth`) |
| `short` | `decide.ts ranked` (rule `short`) | o | work.short-window R:819 | as it is |
| `merchant` | `supply.ts namedBuys`, `plan/events.ts merchantOrder` | a+g+n: bought at a visit, never hunted | gold.obsidian R:488; its forerunner 32.1 h (cost.md) | budget: `for` an until |
| `gateOrder` | `stage.ts gateRank`, `train.ts stageGates` | o | gear.gates-one-at-a-time R:279 | as it is |
| `bids` | `market.ts bidsOf`, `supply.ts billOf` | a+g | gold.bids-trainings R:506: "49,907 gold, the day's purse gone by 01:20" | budget: `count` an until |
| `offers` | `market.ts offersOf`, `bank.ts bankFates` | a: the only codes sold | gold.exchange-shortfall R:494 | budget (the bank's side) |
| `train` | `train.ts trainPick`, `train.ts trainScore` | n+a: only the listed recipes; asked on the stage's word | gear.train-past-40 R:277 | a preference: per craft |
| `alone` | `stage.ts soloKept`, `consumables.ts potionSet` | a | food.party-potions-kept R:363 | until |
| `lone` | `stage.ts loneOf`, `decide.ts ranked` (rule `lone`) | a+o | fleet.cook-lone R:132; its forerunner 194.8 h (cost.md) | until |
| `hands` | `decide.ts ranked` (rule `hand`) | o | — | as it is (its level is its end) |
| `fallbacks` | `decide.ts fallback` | o | — | until |
| `engine` | `state/stage.ts engineNow` | the core that decides | — | gone, with `src/plan/s10/` |
| `sell` | `state/stage.ts sellNow`, `plan/events.ts merchantOrder` | a+n: only these sold to merchants | gold.sell-list R:519 | budget (the bank's side) |
| `taskKeep` | `tasks.ts itemsFill` | n | — | budget (the bank's side) |
| `cut` | `bank.ts cutStep` | o | gold.cut R:583 | as it is |
| `potions` | `stage.ts usedPotions`, `stage.ts partyPotions` | n+o: the party's stock, the brewer's choice | food.raid-potions-need R:370 | as it is |
| `noCookAhead` | `consumables.ts stockCook` | n | food.no-cook-ahead R:385 | until |
| `drop` | `stage.ts dropOf`, `bank.ts deleteStep` | a: destroyed | gold.drop R:544 | budget (the bank's side) |
| `bank.slots` | `stage.ts bankAsk`, `bank.ts expansionDue` | g | bank.expansion R:551 | budget (`free`) |
| `priorities.minWin` | `stage.ts withPriorities` | n: the fights' floor | fights.floor R:150 | as it is |
| `priorities.market` | `market.ts purseOf` | g: a day, a purchase | gold.day R:448 | budget (`day`, `piece`) |
| `priorities.goldDay` | `stock.ts dayLeft` | g | gold.day R:448 | budget (`day`) |
| `priorities.expansionCap` | `bank.ts expansionOk` | g | bank.expansion R:551: the raise of 12-06 "held the evening's raid" R:574 | gone: the order holds it |
| `priorities.raidGold` | `party.ts raidChoice` | g | party.no-toll R:692 | budget (`raid` in the order) |
| `priorities.on` | `stage.ts withPriorities` | who is played | page.all-five R:731 | as it is |

**The fates, counted** (41 rows): 9 as they are; 5 a preference (`crafts`, `gathering`, `pieces`, `achievements`,
`train`); 12 with an until (`fighters` becomes the stage's own, the rest are mostly hand lines); 13 into the budget;
2 gone.

**The ledger, read for this table.** Two measured costs come from a stage field, and they point opposite ways:
gear.stage3-no-lists (8.5 h without lists) and gear.ancient-jean (8.2 h under one). The other fields have no cost key:
the journal does not record the stage's lists at a step (S10-01). The large costs were config rules that outlived
their condition: fleet.no-worker-combat 194.8 h (a lane at 50), work.tasks-filler 127.6 h (the cap),
food.potions-for-fights 79.3 h (the board's sets). That is the case for `until`, not for any one field.

## B. The six points, against the code

Every run: `node --import tsx scripts/season/day0.mts --shape defaults --days 28 --world
G:/alex/projects/artifactsmmo/logs/world/2026-12-27.json --stage <file> --out D:/Temp/s10-18/<run>` (the base: no
`--stage`). A plain name ran on today's engine from this copy. **p** ran on the patched copy `D:\Temp\s10-18\eng`,
three changes against 6384dfd, 17 lines:
- `gear.ts candidatesOf`: a slot with no listed piece in reach takes the engine's own candidates;
- `train.ts trainPick`: with none of the list to be made, the engine's own picker;
- `pick.ts noHunt` never holds.

The files are S10-16b's (`D:\Temp\s10-16b`). **n**: no `achievements` in any stage, which is every open one. **s**:
v7's moves written as skips, so each opening stage lists every achievement but the skipped. Days are the 1st's to
10·20·25·30·35 and the 3rd's and the 5th's to 20.

| run | 1st to 10·20·25·30·35 | 1st on day 28 | 3rd·5th to 20 | points d28 | sha256 |
|---|---|---|---|---|---|
| base: no file (pbase the same) | 1.6·3.7·5.5·8.5·13 | 36 | 12.7·13.6 | 44 | 35c7dca1 |
| v3: S10-16's file | 1.4·—·—·—·— | 18 | —·— | 17 | c06fd2ad |
| pv3 | 1.4·—·—·—·— | 18 | —·— | 17 | 140957c1 |
| v3n: v3, no `achievements` | 1.5·3.4·5.9·10.6·— | 30 | 13.6·— | 41 | 93e3052a |
| pv3n | 1.5·3.4·6.3·9.2·13.6 | 36 | 8.7·17.8 | 46 | 1ab29b6d |
| pv4: v4 (v3, no `pieces`) | 1.5·—·—·—·— | 18 | —·— | 18 | edbfcc4c |
| v4n | 1.6·4·6.1·9.3·— | 30 | 12.4·17.8 | 42 | a8d51a8c |
| pv4n | 1.5·3.8·6.6·10.6·15.6 | 36 | 12.8·18.4 | 44 | b5b2d522 |
| v6: the kept file, then season 9's stages 1–4 | 1.6·3.5·5.6·8·— | 30 | 26.1·26.9 | 34 | 2d1bf77f |
| pv6 | 1.6·3.6·5.6·8.5·14 | 36 | 10.7·13.6 | 34 | d9bc73c8 |
| pv6n | 1.6·3.6·5.5·8.3·13.4 | 36 | 10.9·13.9 | 44 | dd942e4a |
| v7: v5 with one line moved | 1.4·—·—·—·— | 18 | —·— | 17 | ab17e08d |
| pv7 | 1.6·3.5·5.3·8.1·21.7 | 36 | 21.3·— | 35 | 9f184f8f |
| pv7s | 1.6·3.7·5.9·8.6·13.6 | 36 | 8.3·— | 35 | 11bb7019 |
| o30: no stage to 30, then season 9's stages 1–4 | 1.6·3.7·5.5·8.5·— | 30 | 25.5·28 | 30 | cc1effb3 |
| po30 | 1.6·3.7·5.5·8.5·— | 31 | 26.5·— | 30 | 53be0014 |
| po30n: o30, no `achievements` | 1.6·3.7·5.5·8.5·13.1 | 39 | 10.2·20 | 46 | 0ba696d7 |

Today's engine gives S10-16b's roads byte for byte: base, v3, v6, v7 and o30 have the sha256s of S10-16b's runs, so
tasks 137–141 moved nothing there. The patch moves nothing without a file: pbase is the base.

### 1. A line prefers; it does not forbid: held, for five fields
- **Today, five fields forbid** (A's n rows). `gear.ts candidatesOf` skips a wearable off `pieces`. `train.ts
  trainPick` skips a recipe off `train` (with none to be made, the first listed waits). `targets.ts` makes only a listed
  achievement an objective, and only an objective's combat level is a fighter's gate. `stage.ts stageCraft` gives 0 to
  a gear craft `crafts` does not name, and `decide.ts ranked` cuts a level above the number. `pick.ts noHunt` is
  `gathering.fishing`'s hold.
- **The change** (phase 1, ~40 lines in five files): `pieces` per slot, `train` per craft, `achievements` as the
  preferred (`pick.ts pickMonster`'s bonus, the bundles' list) with `skip` to remove, `crafts` a floor (the six readers
  of `stageCraft` read a v2 number so; the cut and the 0 for v1 only), `noHunt` for v1 only. No check of today's moves:
  they play v1 files or none.
- **The wall at 18 is `achievements`.** The opening's "to 20" lists no combat gate: `novice` is combat 10, `adept`
  combat 25 from "to 25". After 10 a fighter's road has no gate, no bundle, no need.
  - v4 has no `pieces`, and pv4 lifts `noHunt` too: both stand at 18. In v4, First on day 6.2: "no fight admitted …
    fallback (nothing else is open to First)".
  - With no list (v4n, today's engine), First on day 3.1 at 12: "a need's kill: Cowhide … for Adventurer Vest for
    First (king_of_the_forest)". The 1st reaches 30 on day 9.3.
- **The stop at 30 is `pieces`.** v4n stops at 30 on season 9's stage 1, whose nine pieces are made of drops nobody
  holds.
  - pv4n opens the slots with nothing in reach: 35 on day 15.6, then the engine's own wall at 36.
  - The kept file does the same. v6 stops at 30 from day 8.0, pv6 reaches 35 on day 14.0, and pv6n (no list) reaches
    35 on day 13.4 with the base's 44 points.
- **v7's wall was a slot.** Its listed legs could not be had. pv7 made `leather_legs_armor`, off the list, on day 3.1,
  and the 1st reached 30 on day 8.1.
- **po30 stands at 31.** Its stop is season 9's `achievements` list again. With no list (**po30n**) the 1st reaches
  35 on day 13.1 and 39 on day 28, past the engine's own wall at 36, with 46 points. Season 9's craft numbers give the
  training the score `train.ts trainScore` lacks, which is S10-05's finding.
- `noHunt` decides no run here (pv4 keeps v4's wall). `train`'s part is not separated.
- **Verdict: held.** 17 lines in scratch, with `achievements` read as a preference, turn S10-16b's walls at 18 and at 30
  into the base's road. The crafts' floor is phase 1's, and was not tried.

### 2. The engine's own road is the floor: changed
- **What holds.** Under point 1 a listed piece nobody can make leaves its slot to the engine. It is named already:
  `gear.ts candidatesOf` says why it was rejected, and the Stage card says "waits for: …" (`consumables.ts pieceWaits`,
  a `defect` record once a UTC day). A recipe works the same way under `train`, and `achievements` keeps the engine's
  objectives less `skip`. For the five fields the floor holds by construction.
- **What is dropped.** To set a line aside "for that decision" when it leaves a fighter with no XP source, the engine
  would solve every fighter's road twice at each decision, with the line and without (`gear.ts wallsOf`, `bundle.ts`).
  The service decides on one thread, and `scripts/serve.mjs` counts a block past 180 s (`HANG_MS`) as a hang. That
  cost would come at every decision, for a fault a file makes once.
- **What replaces it:** the preferences (1), the ends (3: nothing stands past its `until`, no stage past the last),
  and the gate (6), which plays the road with and without the file before it goes live. In play, the card names each
  line set aside, with its hours (phase 4).
- **Shown on v3** (S10-16's file). It has two walls, one field each:
  - **at 18, `achievements`**: v3n passes it, the 1st at 20 on day 3.4.
  - **at 30, `pieces`**: v3n's Fifth on day 10.6 is "at its wall (30): … the Ogre opens with a Skull Staff and a
    Skeleton Armor and a Skeleton Pants and 2 Steel Ring (+3 pts, chain ~1274 h)".
  - pv3n leaves the slots with nothing in reach to the engine: the 1st reaches 35 on day 13.6, the 3rd reaches 20 on
    day 8.7 (no file: 12.7), and it ends with 46 points (no file: 44). The gate still refuses pv3n (6).

### 3. Every line carries its end and its source: held
- **Today.** `stage.ts stageOf` takes the first stage whose `fighters` some fighter has not reached, and the last
  stays. The sources live in `about` texts (about 9,000 characters in `stage.json`) that no card shows.
- **The change** (~30 lines in `stage.ts`).
  - Each `until` is read on the World: the characters' levels, `targets.ts isDone`, and the bank, bags and worn.
  - The forward model reads the same World, so a road ends a line on the same step as the service.
  - `from` is a string that the card prints.
- **What it cures.** No S10-16b run: their walls stand inside a stage's span, and an end is no cure for a wall. It
  cures season 9's loss:
  - the last stage stood from the cap (12-04) to the end, and 347 of the 369 h that moved nothing asked came after the
    cap (S10-01);
  - each of the three costliest rules outlived a condition of the three kinds: a lane at 50
    (`{ "level": 50, "skill": "mining" }`), the cap (`{ "level": 50 }`), a set held (`held`).
- **Of the ledger's 25 rules that ended**, none ended on a date: 19 on a decision, 6 on the condition.

### 4. Two layers, the book's and the hand's: held, in one file
- **Today there is one layer.** `book.mjs` writes the next road in `stage.json`'s words (`next-stage.json`), and the
  chat copies it by hand. The bank watch only adds to `drop` and `offers` (`watch/bank.py`). A hand's line and a
  book's cannot be told apart, and the next copy overwrites the hand's.
- **The change.**
  - `stages` are the book's: the script of phase 3 writes them, `from` "book <read>".
  - `lines` are the hand's.
  - `stage.ts stageOf` lays the lines in force over the stage in force (~25 lines). No reader changes.
- **S10-15's two repairs:**
  - "achievements should hold only those ours lacks" is no longer needed: in v2, an achievement that is done is no
    objective.
  - "a thin road floods `pieces`" stays a repair of `book.mjs`.
- **Shown on v7.** v7 is v5 with one line moved by hand: amateur_miner a stage later, and tasks_farmer and
  amateur_lumberjack out of "to 30". Read today, that drops the workers' gathering gates: no tool by day 4, the wall at
  18, 17 points.
  - Written as the hand's `skip` over the book's stages (**pv7s**), the 1st reaches 10·20·25·30·35 on days
    1.6·3.7·5.9·8.6·13.6, then the engine's wall at 36.
  - The 3rd reaches 20 on day 8.3 (no file: 12.7) and 25 on day 14.6 (no file: 25.2).
  - 35 points: season 9's stages 1–4 still narrow there, as v7 holds them.

### 5. Gold and the bank as one budget: held, as a reserve, a day, the free slots and an order
- **Today** there are nine limits in four places (D), and the order lives in who reserves whose gold
  (`party.ts reservesOf`, `market.ts`).
- The model (`road.ts` 87) has only the floor, `goldDay`, the fares and the runes. No run shows a limit at work, and
  nothing there spends the 58,000 of day 7.
- **The change** (phase 2, ~60 lines): one `budget` and an order, which `reservesOf` is given; a code's cap becomes
  an optional `max`; `stock.ts`, `market.ts`, `bank.ts expansionDue` and the parser read it. The gold and market checks
  move only for a v2 file.
- **Not tried**: the model has no market or bank slots. The sandbox has both (E).

### 6. A file is played before it is live: changed, to every hero's milestones and the points
- **The chat's test** refuses a file that is slower at the next milestone. From day 0 that is the 1st's 5, which every
  S10-16b file passes, the walls at 18 among them. It hides what a file does to the others and one milestone on.
- **The changed test.** A hero's milestones are its combat 5, 10, … 50. The new file is refused if a milestone the
  file in force reaches inside the horizon comes more than a tenth of a day later (or never), or if it has fewer points
  at the horizon's end. The refusal names the milestone and both days.
- **Tried** with `D:\Temp\s10-18\gate.mjs`. Each S10-16b run was set against the base (no file), from day 0, with
  horizons of 3, 7 and 14 days cut from the 28-day road (an approximation of a shorter run).
  - The chat's test accepts all nine. The changed test refuses all nine at every horizon:
    - v3, v7, v9 and v11: the 1st's 20 never comes (no file: day 3.8);
    - v4: the 1st's 15 on day 3.8, for 2.5;
    - v5: Second's 10 on day 4.3, for 3.5;
    - v6, v8 and v10: the 1st's 20 on day 4.1, for 3.8.

    That is S10-16b's finding after ten runs.
  - The best patched runs are refused on a worker's milestone, though pv3n ends with 46 points and pv6n with 44:
    pv3n on Second's 10 (day 3.7, for 3.5), pv6n on Third's 5 (3.1, for 2.3), pv7s on Second's 10 (3.9, for 3.5).
  - o30, po30 and po30n (no stage to 30) pass at 3 and 7 days. At 14, o30 and po30 are refused on the 1st's 35
    (never, for 13.8), and po30n on Second's 20 (day 20.0, for 13.6), though its 1st ends at 39 against 36.
  - So the gate keeps the opening on no file. It would have refused season 9's stage 1 once its horizon passed 30. A
    milestone of every hero weighs as much as the 1st's three levels: the chat sets the terms (report).
- **The change** (phase 3): a script, `scripts/season/plan.mts`, ~100 lines, with no `src/` change. From day 0 it
  plays as `day0.mts --stage` does, and from a snapshot as `outlook.mts` does, with the World's `stages` swapped for
  the new file's. It waits for the heavy lock. A 28-day day-0 run took 0.5–13 min here.

## C. The file's shape

```
{ "v": 2,
  "priorities": { "minWin": 0.75, "on": [...] },        Alex's, standing: no until
  "budget": { ... },                                   D
  "lines":  [ { <fields>, "until": {...}, "from": "chat <day>: <why>" }, ... ],   the hand's
  "stages": [ { "name": "...", <fields>, "until": {...}, "from": "book <read>" }, ... ]   the book's
}
```

**The stage in force** is the first stage whose `until` has not come. Past the last stage there is none, and the engine
plays its own road with the lines and the budget.

**A line** is read while its `until` has not come; its fields are a stage's fields.
- Over the stage in force, a line's map key or number wins, and a list adds.
- Between two lines, the earlier one in the file wins.
- A line has no start of its own: it is read from the moment it is written.

**`until` has three kinds**, with no `and`, `or` or dates:
- `{ "level": N }`: every fighter is at N (today's `fighters`).
  - With `"skill": "<skill>"`: the fleet's highest in that skill is at N.
  - With `"hero": "<name>"`: that hero's combat level is at N.
- `{ "done": "<achievement>" }`.
- `{ "held": { "<code>": N } }`: banked, in bags and worn together.

Each kind is a fact of the World, so the outlook ends a line on the same step as the service. A stage or a line with no
`until` is named and left out.

**`from`** is "book <read>" or "chat <day>: <why>". It is printed on the card and carried by the `stage` record of a
change. The script of phase 3 keeps every `chat` line.

**`skip`** names achievements not chased while the line stands: no objective, no bonus, no need. It is the only list
that removes, and only the hand writes it.

**Season 9's file** (no `v`) keeps today's reading: the last stage stays and the lists narrow. There, `lines`, `until`,
`from`, `skip` and `budget` are named and left out. The version key lets both readings live in the code until the
reset.

**The examples, beside today's shape:**

| file | lines | stages · lines | what moved |
|---|---|---|---|
| `opening.today.json` | 39 | 4 · 0 | — |
| `opening.json` | 56 | 4 · 2 | each stage lists only its new achievements (an earlier one not done stays an objective); the stage's `fighters` becomes `until`, with `from` the book's read; the top's `noCookAhead` becomes a hand line until cooking 20; a hand `skip` of amateur_miner until 20 (the board's fastest quarter takes it on day 5.2, ours on day 1.8); `bank.slots` 90 becomes `budget.free` 10 |
| `to-35.today.json` | 14 | 1 · 0 | — |
| `to-35.json` | 37 | 1 · 2 | the far gates leave `achievements` (every open one is an objective); the lich's four pieces and `lich_please` move to a hand line until `lich_please` is done (039's table, 11-26); a `skip` of the portal, palm_paradise and tasks_coins_fan until the cap (074 B's 290, 179 and 392 h); `priorities`' gold keys become `budget` |

## D. The limits

**How gold is held today** (`gold.md`, `money.md`, `bank.md`). The outlook has none of the market's lines
(`road.ts` 87).

| limit | where | what it holds | the outlook |
|---|---|---|---|
| `GOLD_FLOOR` 5,000 | `stock.ts floor` → `available` | the bank's gold never spent | yes |
| `goldDay` (config 0: none) | `stock.ts dayLeft` | a UTC day, all but the raid, the expansion, the bags and a `merchant` line | yes |
| `market.day` 50,000, `market.piece` 20,000 | `market.ts purseOf` | the exchange and merchants a day; one purchase | no |
| `WORTH_FLOOR` 0.5 (`worthFloor`) | `market.ts marketOffers`, `market.ts bidsOf` | hours saved a 1,000 gold | no |
| `expansionCap` (config 112,000) | `bank.ts expansionOk` | one expansion | no |
| `raidGold` (0: none) | `party.ts raidChoice` | a raid window's fares | no |
| `RUNE_GOLD` 50,000 | `consumables.ts judgeRune` | the healing runes | yes |
| `buy`, `bids`, `merchant` | `market.ts purseOf`, `market.ts bidsOf`, `supply.ts namedBuys` | a code's price, count, gold | no |
| the reserves by name | `party.ts reservesOf` | the due expansion, runes, a `buy`, a `merchant` line | in part |

**The order today** comes from who keeps whose gold, not from one list:
1. the floor;
2. the due expansion, kept from the exchange, the runes, the raid's fare and the merchants;
3. the bids and the raid's kit within 36 h, both ahead of the expansion;
4. the party's runes, kept from the exchange;
5. a `buy` or `merchant` line, kept from everything but its own purchase;
6. inside the exchange, worth, then `gateOrder`.

**The bank today.** A slot is a code. The tidy works below 40 free slots (`TIDY_BELOW`). An expansion is due under 10
free with nothing to tidy (`EXPAND_BELOW`), or at any count while the bank is under `bank.slots`. Failing all of these,
a candidate that brings a new code is refused (`bank.ts bankStuck`).

**The budget** (v2; read from phase 2):

```
"budget": { "reserve": 5000, "day": 30000, "piece": 20000, "worth": 0.5, "free": 10,
            "order": ["bank", "runes", "raid", "pieces", "materials", "food"] }
```

- `reserve` takes `GOLD_FLOOR`'s place. `day` is the only daily limit, the market's included. `piece` is the most for
  one purchase, unless a line writes its own `max`. `worth` replaces `worthFloor`.
- `free` is the free slots kept. Below it the tidy goes first, then the expansion at its place in the order. It
  replaces `bank.slots`, `EXPAND_BELOW` and `expansionCap`.
- `order` names the channels to spend on; one left off gets nothing (no `raid` is today's `raidGold` 0). When gold
  above the reserve is short, a channel keeps the due buys of the channels before it. That is `party.ts reservesOf`
  given the order instead of its four names.
- A line's `bids`, `buy` and `merchant` keep a code and an optional `max`; with none, the market's fair price
  (`market.ts marketQuote`).
  A count becomes a `held` until. `buy.when` goes: the line's place says when. `merchant.gold` goes: only the bank
  stands outside the day.
- `drop`, `sell`, `offers`, `cut` and `taskKeep` stay the bank's side, read as today.

**What it does with the runs' numbers:**
- **58,000 gold unspent on day 7** (146,000 on day 14) is the model's. `road.ts` has no market, bank slots, merchants
  or raids. In play, with no file, gold would still sit:
  no listed codes means no bids or offers; the market's rule 1 buys no potions or food; the expansion waits for 10
  free and 112,000; `raidGold` is 0. The budget puts the bank first and the pieces next. The sandbox says what they
  buy.
- **50 slots against 44, 66 and 95 codes on days 3, 7 and 14.** With `free` 10, an expansion is due at 40, 60, 80 and
  100 codes: four by day 14.
  - Season 9's third and fourth expansions cost 28,000 and 56,000 (the journal, 11-22 and 11-25), each double the one
    before.
  - If the first two follow that rule, the four cost about 105,000 against the base's 146,000 on day 14. That is an
    inference; the sandbox gives the prices.
- **The tidy's 40 is season 9's** (190–210 slots). At 50 slots it tidies from the eleventh code; `free` should set
  both.

## E. The phases

Each is one task of a day or less, in this order. None changes what season 9's file does.

| # | what changes | its proof | the sandbox from 01-04 |
|---|---|---|---|
| 1 | v2's reading (`stage.ts`, ~90 lines): `v`, `until`, `from`, `lines`, `skip`; the stage in force and the lines over it; none past the last. The preferences: `gear.ts candidatesOf` per slot, `train.ts trainPick` per craft, `targets.ts` every open achievement less `skip`, `crafts` a floor (`stageCraft`'s 0 and `levelCand`'s cut for v1 only), `pick.ts noHunt` v1 only. ~40 lines in five files | a check on the two examples: the stage in force and the lines merged at given levels, each kind of `until`, a v1 file read as before. The day-0 runs of B in v2 beside v1; the base's sha256 unchanged; the 12-30 snapshot's road on `stage.json` unchanged | the opening on an empty account with `opening.json` beside none: the days to 10 and 20, the wall or none |
| 2 | the budget: `budget` read; `stock.ts floor` and `dayLeft`, `market.ts purseOf` from it; `party.ts reservesOf` given the order; `bank.ts expansionDue` from `free`; `max` optional on a line | a check of the order (a short purse; who waits), `expansionDue` at `free`; the gold checks green on v1 | the real prices of the first expansions; gold and codes on days 3 and 7 against the model's 58,000 and 66 |
| 3 | the gate and the applier: `scripts/season/plan.mts` plays the outlook from the newest World with the file in force and with the new one (`--days 3`, the day-0 runs `--days 28`), refuses the slower with the days, and writes `stage.json` only then; `apply` puts the book's `next-stage.json` into `stages` (`from` "book <read>") and keeps every `chat` line | B's runs through it from day 0 against no file: each refused on the milestone and the days point 6 names, the base against itself accepted | the session applying the page's stage on the sandbox account; the gate's days against the account's |
| 4 | the card and the records: the Stage card's lines in force, ended, overridden ("chat over book") and set aside ("pieces · legs: nothing listed in reach, the engine's own"), each with its hours; a `stage` journal record when a line ends or is set aside; the digest's line | the card on the zero-call service (`verify`); the records from a day-0 run's ends | the card watched on the sandbox's page (port 5174) through the opening |

## F. What is not built

- **A new core.** `decide()` stays. Every reader of a stage reads `stage.ts stageOf`, which hands it the stage in force
  with the lines over it. Plan A (12-22) is not reopened.
- **A scheduler.** No milestone scheduler, no `W`, no hours-to-milestone unit. The book's stages are the schedule, and
  the gate is the only judge of a file.
- **A rules language.** `until` has three kinds and no expressions. Lines carry no weights and no start. A stage starts
  where the one before ends.
- **Dates.** No line ends on a date.
- **A second solve at every decision**, point 2's literal form (B).
- **Two files for the service.** The layers live in one file, kept apart by `from`; the script merges, not the service.
- **`src/plan/s10/`** (694 lines; read by `road.ts CORES`, `check-s10-core`, `day0.mts --core`/`--w`/`--ahead` and
  `rehearse.mjs`):
  - it is untouched by the four phases, and `engine` stays `s9`;
  - it goes in one commit after the sandbox's opening, with `engine`, `CORES`' `s10`, `check-s10-core` and day0's
    three flags, unless the chat keeps it;
  - nothing of it is carried over, since its `W` and its walls are what plan A dropped.
