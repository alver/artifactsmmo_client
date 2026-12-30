# 140 — Another worker's craft: the report

Start: `968c438` (the top of `rework`: `549459d`, 139's landing, plus the chat's notes). C, A and B are in; D is measured.

The live World is the 00:00 snapshot of 12-29 (`logs/world/2026-12-29.json`, read from the live folder and copied as
`scripts/fixtures/world-2026-12-29-0000.json`, its `t` and `world`, as 138 did for 12-28). Stage 5 is taken as the live file
stood after 12:19 UTC: the snapshot's stages plus 138's `make.enchanter_pants` 2, with the four capes bought at 12:24 banked. No
request was made to the game, no storage copy was needed, and `stage.json` was read, not edited.

## Summary
- **C, the sap.** While the Magic Apparition is away, the Sun's kit no longer asks the market for Magic Sap. A woodcutter crafts it
  from the banked wood for the units the kit is short, as rule `fed`'s "the raid's kit" (the dated kit's leaf). The brewer then brews
  the splash as before. The wood a listed or `make` piece's planks ask is kept first.
  On the 12-29 World: Second's decision is "Magic Sap ×55" (the kit's 110 splash short, 55 runs of 15 wood).
  On the fake: 110 sap, 16 planks, 220 splash brewed, and the Sun's party takes 170 + 192.
- **A, the planks.** A Sunflower of the Sun's kit held the `make` leaf back for Second and Fourth. The Sunflower is an alchemy
  gather, outside both workers' lanes, and no rule of theirs takes it. **B:** such a leaf no longer holds the `make` leaf back.
  With the kit's sap covered, Second and Fourth make the planks.
- **D.** With the kit's 55 sap made (176 splash held), the Sun of 12-30 fields two parties: Fifth + Second + Third and First + Fourth.
  A full window of two parties burns about 1,300–1,800 Magic Wood. The bank pays one window. A Magic Apparition pays about
  two-thirds of one.
- **Restart: needed** (`src/plan/planner/` changed). It also brings 139, which is landed but not live. For the Sun of 12-30 (21:00
  UTC): by 17:00 UTC that day, never after 19:00 UTC (the sap and the brew take about two hours behind the running steps).

## A — why the planks were no candidate (30 minutes, a scratch probe on the 12-29 World)
- **The candidates.**
  - **Second** has `mat:magical_plank` ×16: inside its lanes (woodcutting is Second's), `staged`, `make`, score 0.
  - **Fourth** has the same candidate with `out`. `config.roles` pins woodcutting for both, but `roles.ts rolesOf` gives a gathering lane
    two workers pin to the first of them, Second. An `out` candidate still reaches rule 7 (`decide.ts`'s `all`). That is why 138's
    check had Fourth make them.
- **The rule that drops it: rule 7 `fed`, its `fedC` filter.** Task 138 made a `make` leaf wait "while this worker has a leaf of the
  kit or a stock's" (`kitHere`), and `kitHere` was any candidate with `kit`.
  - Both workers had the Sun kit's **Sunflower** (`src:sunflower`: `kit` 2, `offer`, an alchemy gather, so `out` for both). It is
    scored 5.2 through art_of_teleportation, so it is no unscored kit leaf.
  - No rule of theirs takes it: rule 7's first pool takes only the unscored ones, it carries no `need`, and rule `today` takes only
    candidates inside the lanes.
  - So the plank waited on nothing. Rules 8–13 had nothing either: `fallback:fishing`, "Trout at fishing 26, 188 now". That is the
    live digest's 19 hours.
- **What differs on the fake (`stage-make`):** no raid is listed, so there is no kit leaf at all, `kitHere` is false and the planks
  are made.

## B — the repair
`decide.ts`: a kit leaf counts for `kitHere` only where a rule of this worker takes it. That is a leaf inside its lanes, or a need
(rule `need` takes those from any lane). On the 12-29 World with the kit's sap banked, Second and Fourth each decide "Magical Plank ×16
[fed] worker, a piece of the stage's set". On the start both fish on `fallback`.

## C — the rule and where the step stands
- **The rule** (`supply.ts supplyNeeds`, after every parent's bill; `rawCraft`, `rawMade`):
  - **Which leaf:** a `src:` leaf whose field source waits on its event, and that event is down. A gathering skill's recipe must make
    it of gathered raws (`market.ts rawOf`), and a worker that is on must have that recipe's level. In the catalog only the Magic Sap
    is both.
  - **What it becomes:** a `mat:` leaf, the craft, for the units that the raw left in the virtual bank makes, less the craft already
    in flight. The rest stays the `src:` leaf: the market's line, the event's calendar.
  - **The bounds:**
    - The wood a listed or `make` piece's planks ask is kept first: that piece's bill took its wood before the conversion. With 500
      wood on the 12-29 World the sap is 26, (500 − 96) ÷ 15.
    - No more sap than the asks take: the craft is at most the leaf's short.
    - While the event is up nothing changes: the gather goes on as today. Its gathers count for magic_harvester and
      magic_lumberjack; a crafted sap counts for neither.
  - **What does not move:** the bills' prices.
  - **`market.ts kitBuy`**, the five-minute tick's kit purchases, asks only for what the raw does not make. On the start its line
    read "Enhanced Health Splash Potion ×110, Magic Sap ×22 wanted: no sell order stands"; now the sap is not in it.
    Shortcut: there the planks' wood is not kept (said in the code). No sell order for the sap has stood since 12-23.
- **Where the step stands.** The kit's parent is unscored, so the sap's `mat:` leaf rides **rule 7 `fed`'s first pool**: "worker, the
  raid's kit: supply: Magic Sap: 55 short for the raid's kit: Enhanced Health Splash Potion ×110 …".
  - That pool goes by key, after the cook, the gate and the tool. It comes before the `make` leaf, the stage's pieces, every later
    rule and the fallback.
  - `mat:` sorts before the kit's `src:` gathers, so it goes before them whatever their window. That covers the nearer-date case the
    task asks for.
  - A stock's or a belt's sap (a `stock:` parent) goes where that parent's other leaves go: rule `need` (10) when scored, ahead
    of the fallback. Only the kit's case was played here.
  - The brew stays the brewer's rule 7, once the sap is banked.
- **Who takes it:** Second (woodcutting 50) and Fourth (35). Any worker with the level may make a gathering skill's recipe
  (`mayCraft`), and the steps in flight split the units. On the 12-29 World both decide the sap. With Second's in flight, Fourth
  makes the planks.

## D — the Sun of 12-30 after it
The 12-29 World moved to the pull (12-30 20:50 UTC); the split search (`raidSplitSearch`) was run to its end. `raidFights` is 7 (the
record 6, one more), and the kit's window is 11 fights.

| the bank at the pull | the split | each party's fights paid (p; splash a fight) |
|---|---|---|
| as on 12-29: 66 splash, no sap | First + Fifth + Fourth | 3 (0.998; Fourth 12.7, First 1.1) — 139's |
| the kit's 55 sap made: 176 splash, 827 wood left after the planks | Fifth + Second + Third · First + Fourth | 7 (1.000; Second 11.7) · 2 (0.887; Fourth 29.9) |
| all the wood but the planks': 110 sap, 286 splash, 2 wood | Fifth + Second · Third + Fourth | 7 (0.925; Second 13.0) · 6 (1.000; Fourth 21.2) |

- **The kit's 55 sap take 825 of the 1,748 Magic Wood.** The planks take 96.
- **The wood a full window burns.** Two parties drink about 13 + 21 splash a fight between them.
  - An 11-minute pool fits 5 fights a party (139): about 171 splash, 86 sap, **≈ 1,300 wood**.
  - A 17-minute pool fits 7: about 240 splash, 120 sap, **≈ 1,800 wood**.
  - The `MARGIN` on the takes is left out of both.
- **How many windows the bank pays.** After the planks, the 1,652 wood make 110 sap and 220 splash. With the 66 held, that is
  **one full window** (about 1.3 of the 11-minute kind), not two.
- **A Magic Apparition** (12-27: about 254 wood and 42 sap gathered) is 42 + 16 = 58 sap, so 116 splash. That is about two-thirds of
  an 11-minute window, or half of a 17-minute one.

## Proof
1. **`check-sap-craft`** (new; the 12-29 fixture, the `make` line, the capes banked):
   - case 1: Second's and Fourth's decision is "Magic Sap ×55 [fed] worker, the raid's kit"; with Second's in flight, Fourth's is the
     16 planks;
   - case 2: with the sap banked, Third brews the splash (the market's line aside);
   - case 3: the kit's wanted lines name no sap while the wood covers it; with no wood they do (×22); with 500 wood the sap is 26;
   - case 4: proof 3 below;
   - case 5: the bounds. With the Magic Apparition up, no sap is crafted. With no woodcutter at 35 on, none is crafted either and
     the market is asked for it.
   - **Red on the start in 1, 3 and 4.** Case 2 (the brew of banked sap) and case 5 (the bounds) hold there too.
2. **`sap-from-wood`** (new scenario; the 12-28 fixture's five on the fake, the planner on for all, the Sun opening at +2 h, no sap
   banked, the `make` line with its capes):
   - With no window on record the kit is 33 fights: 568 splash for 160 held, more than the wood makes.
   - Second crafts 110 sap, leaving the planks' 96 wood, and the 16 planks are made of it. No sap is bought.
   - Third brews 110 runs. At the pull the Sun's party takes the splash: First 170, Fourth 192. Its members withdraw it from the
     bank (380 → 18) and fight from the opening.
   - No bounce.
   - **Red on the start:** no sap, no brew, no splash in any take (313 s; 334 s on the start, its first version).
3. **The planks:** `check-sap-craft` 4. On the 12-29 World with the kit's sap banked, Second and Fourth make the 16 planks (rule
   `fed`). **On the start both fish on `fallback`.**
4. **`s9-decisions --compare`** (base `968c438` in a scratch worktree, the new fixture copied in): **226 of 230 rows identical**.
   All four that move are C's: the kit's sap on the two Worlds whose Sun kit is short of it with wood banked.
   - 12-28 00:00 Second: its free hours' items task → "Magic Sap: 1.0 short for the raid's kit … ×35" (17 banked of 18).
   - 12-28 00:00 Fourth: Tasks Coins Fan (`today`) → the same.
   - 12-29 00:00 Second and Fourth: `fallback:fishing` ("Trout at fishing 26/21, 188 now") → "Magic Sap: 55 short for the raid's kit:
     Enhanced Health Splash Potion ×110 … for the window of 12-30 21:00Z".
   - B moves no row: no fixture's stage has a `make` line.
   - Run again after round 1's repairs: the same four rows. Round 2's narrow the rule (a woodcutter at its level on) and were not
     run through it again.
- **Two checks moved, both on the 12-28 World.** There the kit was 1 sap short (17 banked of 18), so the woodcutter now crafts that
  sap first. Both checks bank the 18th sap so that they test their own subject:
  - `check-stage-make` 3, the planks;
  - `check-teleport-use` 5–7, the drink step and the fallback.

## The gate
One run on `8bde4df`, after both reviews' repairs: **299 of 299** in 887 s, noted for the landing. `check-docs` green.

## The reviews (a fresh context each)
**Round 1** (12 findings; no hard rule broken, no hero left standing).

Repaired:
- The report and its row.
- `stage.md`'s `make` paragraph.
- `order.md`'s wording of the new test.
- `raid.md`, which said the exchange's line keeps the planks' wood. It does not; that is the shortcut, now said the right way in the code.
- A sap purchase in flight was taken off twice. It is now taken off once: the `src:` rest adds back its own in-flight units, which
  the final subtraction then removes.
- `kitHere` also counts an out-of-lane leaf that rule `farm-kit` takes.
- A listed piece whose only event material the bank's raw makes no longer waits for the event (`gear.ts pieceParent`), so the craft
  reaches it too. Today only the Mithril Cleaver uses the sap outside the potions.
- `needs.md`'s farm sentence "86,400 s over the cycle × its units a win" is restored. A dated example (12-07) was cut instead.

Answered:
- **The window's date:** by key, the sap's `mat:` goes before every `src:` gather of any window. The nearer-date case holds. Where
  its window is the farther one it still goes first; that costs a step of minutes (55 crafts, 0.2 h).
- **Every parent's sap converted:** every ask of the sap is a potion's — the kit, a stock, a belt, the farm, the road's, a potion
  objective's. No farm plays today, and none drinks the Enhanced splash. A farm that did would share the wood as any ask does.
- **Every bill's raw kept first,** not only the planks': that is the safer reading. Today only the planks ask the Magic Wood.
- **Check case 2 runs without the market:** rule 1 (the market) goes before every rule for the nearest free worker. On the 12-29
  World Third's step is its Algae bid; the brew follows at its next decision.
- **The cut wording** (the outrun detail, the fishing node): `order.md` holds the first; the second is shortened, not changed.

**Round 2** (on the repaired diff; one hard rule, no hero left standing).

Repaired:
- **The hard rule:** `needs.md` and `stage.md` still said that a piece short of an event's drop always waits. They now name the
  exception.
- **No woodcutter on:** the sap was counted as made even with no woodcutter at its level on, so it was neither made nor asked of
  the market. Now `rawCraft` needs a worker that is on with the level; else the sap stays the market's and the calendar's
  (`check-sap-craft` 5: "Magic Sap ×18 wanted" with Second and Fourth off).
- **`kitBuy`'s raw:** it counted the wood afresh for each potion. It now counts it once for all of them.
- **The event up:** `check-sap-craft` 5 has the Magic Apparition up: no sap crafted, the gather the event's as before.
- **Proof 2:** it now runs past the opening. The party's members withdraw the splash (362 of 380 banked) and fight from the opening.
  The scenario's bounce check is on again: no bounce.

Answered:
- **A waiting piece's planks' wood:** a piece that waits opens no leaf and asks nothing of the bank for steps (task 048's rule), so
  its planks wait with it. The bound holds for an open piece, as the `make` line's is.
- **`pieceParent`'s raw test reads the bank alone:** only the Mithril Cleaver, which is not listed, uses the sap outside the potions.
  Where the wood is short, its sap's rest stays the event's.
- **The date order; every parent's sap:** as in round 1. A scored merged leaf goes to rule `need` or `today`, still ahead of the
  fallback.
- **The two checks with changed inputs:** said under Proof.
- **No check covers a piece that stops waiting:** no listed piece asks the sap today (the Cleaver is not listed). The reference now
  says it.
- **The planks' step in flight:** while it runs, its 96 wood count twice (the step's reservation and the bill's ask), so the sap is
  short by about 6. That lasts the minutes of that step.

## What was left
- `kitBuy` does not keep a listed piece's planks' wood (a shortcut in the code). The market can only be asked for sap it cannot
  sell, so a wanted line may read a few sap short where the wood is short.
- The kit's unscored leaves go by key, not by their window's date. The sap's `mat:` comes before every `src:` gather of any window.
- Fourth holds woodcutting by `config.roles` but not as a lane (`rolesOf` gives a gathering lane to the first worker pinning it). Its
  crafts reach it through rule 7 as before. Nothing here changes that.

## Restart
Needed: `supply.ts`, `market.ts`, `decide.ts` and `gear.ts` changed. The restart also brings 139 (landed, not live). It must not fall in
20:30–22:30 UTC, nor in the two hours before a Sun window.

For the Sun of 12-30 (21:00 UTC) it should come by 17:00 UTC that day, and never after 19:00 UTC. After it, Second's next decision
is the sap (55 crafts, minutes, behind its running step, a 1.5 h chunk at most), then Third's 55 brews, then the planks.

## Decisions for Alex
None.

## How Alex verifies
- After the restart, `logs/status.json`'s Second (or Fourth) reads "worker, the raid's kit: supply: Magic Sap: … short for the
  raid's kit: Enhanced Health Splash Potion …".
- Then Third reads "… Enhanced Health Splash Potion …", then a woodcutter reads "Magical Plank ×16 … a piece of the stage's set".
- The day's digest no longer has Second and Fourth on `fallback:fishing` while the pants wait.
- The Sun's raid line: two parties.

## Files
- `src/plan/planner/supply.ts` — `supplyNeeds`' conversion, `rawCraft`, `rawMade`.
- `src/plan/planner/market.ts` — `kitBuy` less the raw's units.
- `src/plan/planner/decide.ts` — `kitHere`.
- `src/plan/planner/gear.ts` — `pieceParent`: no wait for a sap the raw makes.
- `scripts/check-sap-craft.mts`, `scripts/scenarios/sap-from-wood.mts`, `scripts/fixtures/world-2026-12-29-0000.json` (new).
- `scripts/check-stage-make.mts`, `scripts/check-teleport-use.mts` — the 18th sap banked.
- `docs/arch/planner/needs.md`, `order.md`, `raid.md`, `money.md`, `stage.md`; `docs/tasks.md`; this report.

Run: 23:31–01:05 (local, 12-29 23:31 – 12-30 01:05) · claude-opus-5-5 · gate 1 run, 887 s · review: 26 findings in two rounds, 14 repaired / 12 answered
