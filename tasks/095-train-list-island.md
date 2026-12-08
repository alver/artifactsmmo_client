# 095 — The crafts' recipes past 40 by the stage; the island: the Sea Marauder, an event behind a fare, the island's bank

**After 094 and 096 (094's B is the ground of E3; 096's day's gold bounds E2's fare). Medium to large. D: a stage
names the recipes a craft trains on (built), with the gearcrafting table (read-only). E: the island — the Sea
Marauder's table (read-only), an event behind a fare has members (built), the island's bank is a bank once
`secure_the_island` is done (built), what it pays (read-only). F: a bank expansion stands outside the day's gold
(built; small). Alex is away 12-10 → 12-14: with the stage as it
stands (no `train`, `secure_the_island` not listed) this task changes no step of play, F aside — its switches are
the chat's to turn. Dated: the raid's windows (12-08, 12-10, 21:00 UTC; the pull 20:45) keep their party, take and pull.**

Read first: `docs/arch/planner/training.md` (whole), `docs/arch/planner/bids.md`, `docs/arch/planner/stage.md`,
`docs/arch/planner/money.md` ("The market beside a source", "Conditions as the game gives them", "A tolled step"),
`docs/arch/planner/events.md` ("Who can ever be a member", "The members of a live spawn", "An event's fight has its
stock"), `docs/arch/planner/order.md` ("A fighter at the cap": rules 2–4b; "A worker's order": 5, 8, 12),
`docs/arch/runner.md` ("Movement: layers and transitions": `nearestBank`), `docs/arch/planner/bank.md`,
`docs/arch/fight.md`, `tasks/087-emperor-food-gates.report.md` (D), `tasks/091-hunter-set-planks.report.md` (the XP
formula), `tasks/093-lab-door.report.md` (the hellhound's table as the form; F), `tasks/094-island-worker-door-solve.report.md`,
`tasks/096-a-days-gold.report.md` and `docs/arch/planner/gold.md` (the day's gold, `stock.ts dayLeft`; no filler behind a fare),
`logs/board/counters/counters.md`, `logs/board/derived/summary.json`, `logs/journal/2026-12-08.jsonl` (the `market`
records 00:32–01:39; the `event` records), `logs/market/`.

## Why
- **The picker's roads past 40 are bought ones.** At gearcrafting 40 (12-08 00:13 UTC) the skins' and horns' bids
  opened "for gearcrafting 40 → 50 (Mithril Shield: 277 runs to the gate)" and "(Gold Mask: 266 runs to the gate)":
  191 Lizard Skins and 40 Demon Horns, 49,907 gold, the day's purse gone by 01:20; 549 skins at 157 and 418 horns
  at 473 were still wanted (about 284,000 gold). Weaponcrafting 40 → 50 stands on the Elderwood Staff (1,209 XP a
  run, 398 runs, 1,931 Dead Wood Planks wanted).
- **Alex's word covered the bids for weaponcrafting to 40** (12-06). `dead_wood_plank` left stage 5's `bids` on
  12-07, `lizard_skin` and `demon_horn` on 12-08 08:55 (Alex); the bank keeps 254 skins and 66 horns.
- **The board buys nothing for it** (092's counters, 23 members): gearcrafting 40 → 50 on mithril_platelegs (6 of
  7), weaponcrafting on mithril_pickaxe, mithril_axe and mithril_gloves, jewelrycrafting on mithril_ring — mithril
  bars and common drops; the pickaxe, the axe and the ring take 3 Dark Essence a run (the cultist alchemist's,
  behind the cloak). The bank: 8,198 Mithril Ore, 11 bars.
- 087 D: gearcrafting on the Mithril Platelegs at 8.4–13.6 h a level. 093 F: the Dark Essence recipes at 18–28 h of
  a 50 a level (23–35 runs), beside the Mithril Sword's 435–553 h and the Malefic Ring's 1,700–2,200 h.
- Alex cannot re-check the picker's sums: what the board's accounts did is the check (11-27).
- **The island costs 2,000 gold a bag.** Master Miner (Adamantite: 3,646 left on 12-08 08:12, 18 bags) and Master
  Lumberjack (Palm Wood: 5,601 left, 28 bags) are gathered a bag a round trip to the mainland's bank: 17,000 gold
  of fares on 12-08 from 00:00 to 08:15, about 60,000 a day with both there, against some 44,000 a day from the
  fights. Master Fisherman's Swordfish stands at (−4, 19) on the same island.
- **Its bank** at (−2, 19) asks `achievement_unlocked secure_the_island`: "Defeat 50 Sea Marauders to secure the
  island … and unlock access to the bank", 3 points. The Sea Marauder is the event Attacking The Island's ((−4, 17)
  and (−3, 17), an hour): level 45, 2,900 HP, fire 190 and air 190, 10% of every resistance, berserker rage (+20%
  damage under a quarter of its HP). It came on 12-07 and on 12-08 at 07:03: "nobody needs it: no open objective
  …" — the achievement is on no stage's list.
- **The code leaves both out**: `nearestBank` never picks a conditional bank and "the island's conditional bank
  is never a reset's"; `possibleMembers` asks a free route from the city ("Events keep `eventMembers`' free
  routes"), so an event on the island has nobody.
- The capped fighters are not admitted to the island's standing monsters today (their tasks' cancels of 12-08:
  "not admitted to Dusk Beetle", "… to Sandwarden").
- **Alex, 12-08**: `secure_the_island` goes on stage 5's list once the count says the fighters win ("I think we
  manage"); the skins' and horns' bids are off; the four master_ left stage 5's list at 10:56 UTC until the
  island's bank is open; a day's gold (096) is 20,000 while he is away, the raid apart.
- Since the bids left, the picker itself trains gearcrafting on the platelegs (Third, 12-08 10:44: "craft to 50:
  gearcrafting 40 → 50: Mithril Platelegs ×8 (1658 XP a run)").

## Where this starts
The top of `origin/rework`: 094's commit or later — name it. The working tree holds the planning chat's files.

## Found first (in the report, with the lines)
- **The gearcrafting table, 40 → 50** (091's XP formula, the craft set's wisdom), a row a recipe the holder makes
  at 40 — Mithril Platelegs, Shield, Helm, Platebody, Boots, the picker's Gold Mask, and what the picker ranks
  first today with the two bid lines out: the runs a level and to 50, the materials against the bank, who supplies
  each and at what seconds (the capped fighters' kills, Fourth's bars of the ore held), the fleet's hours a level,
  the gold where a material is only bought; the board's median runs beside. Why the picker's first is not the
  platelegs.
- **Weaponcrafting and jewelrycrafting**: the same row for the Elderwood Staff as it stands (planks made, not
  bought) beside F's pickaxe and axe; jewelrycrafting's pick today beside F's ring.
- **Whether the picker can train on the Mithril Pickaxe, Axe and Ring at all** (`trainRecycles`: a tool, a rare
  ingredient, the catalog's `recyclable`), and what a run gives back.
- **The Sea Marauder's table** (E1).

## D. A stage names the recipes a craft trains on
- `stage.json`, a stage: `"train": { "<gear craft>": ["<code>", …] }`. While the stage is in force the craft trains
  on the listed recipes only, from the level the first of them is craftable at: `trainPick`'s candidates are the
  list's (its own order among them: the bank's cover, then the rate), and the training parent, the train step,
  `bidsOf`'s count, `trainRoad` and the forward model follow. A craft the field leaves out, or a holder below
  every listed recipe's level: today's picker.
- A listed recipe is trained whatever `trainRecycles` says of it: the product recycled where the game recycles it,
  banked where not (a tool: a copy for its lane's holder first); a rare ingredient counted as spent.
- None of the list can be made now (the Dark Essence before the lab is open): the first's materials are the
  training's leaves by the rules that stand (a capped fighter's `train-kill`, the workers' gate and need), the
  holder works its other lanes, no recipe off the list is taken, and the Stage card's craft row says it
  ("weaponcrafting 40 → 41: Mithril Pickaxe — Dark Essence 0 of 3: the Cultist Alchemist, behind the cloak").
- Parsed as the stage's other fields; left out and named: a key that is no gear craft, a code that is no recipe of
  that craft ("<stage>: train.<craft> <code> (…)").
- A training still buys only what `bids` lists; with `train` set no bid is counted for a recipe off the list.

## E. The island
1. **The Sea Marauder's table** (read-only), First and Fifth on the copy's World, as 093's for the hellhound: what
   is held; with `brewedPlan`'s potions (the Fire Res and Air Res banked are the emperor's and the raid's: said
   apart); with each listed 40s piece the fleet can make now added one at a time; p, the seconds a win, the potion
   and food units a win, the kills in a spawn's hour after the trip. The event's calendar from the journal's
   `event` records and `logs/raw/`, and the spawns 50 kills take.
2. **An event behind a fare has members.** Where the demand holds a listed objective's item, `possibleMembers` and
   `eventMembers` take the route a tolled step takes (`reach.ts mayOf`: a fare the gold budget covers with the way
   back, inside what is left of the day's gold); the trip withdraws the toll and carries it, and the member's line
   names it ("… ≈N kills in M min …; the fare 2,000"). A character already on the island comes by its free route. A
   spawn's stock (the emperor's, 093 A's) holds for it as for any event's monster. An event on free tiles: every
   line as on the start's commit.
3. **The island's bank.** By 094 B's rule the tile is a place once `secure_the_island` is done. From then it is a
   bank for a character on the island: `nearestBank`, the reset, the bank-off, `homeBankOf` and `tollOf` take it —
   a step on the island from there carries no toll, and the fare is paid when the work changes sides, one way
   each, never a bag. Not done: every step as on the start's commit.
4. **What it pays** (read-only; the forward model, 7 days from the copy, `goldDay` 20,000: a scratch stage with
   `secure_the_island` and the four master_ listed against the stage as it is): the points, the day the achievement
   is done, the fares' gold, Second's and Fourth's hours by rule; the gold the two master_ still cost with the bank
   open and with it closed.

## F. A bank expansion stands outside the day's gold
- Alex, 12-08: the bank goes to 190 slots while he is away (the next expansion: 224,000 gold; he sets "a bank
  expansion may cost at most" to 224,000). 096 put the expansion inside the day's gold, so under a ceiling of
  20,000 it is "not due and reserves nothing" and can never be bought.
- `bank.ts expansionOk` and `expansionDue` read the gold with the ceiling lifted (`stock.ts unbound`), as the raid
  does: an expansion is bound by `expansionCap` and the floor alone, due and reserving by name as before 096. Its
  gold is counted and shown apart ("the day's gold: N of M — …; the raid d; an expansion e") and takes nothing from
  what is left of the day.
- With `goldDay` 0, or the expansion's price above `expansionCap`: every step and line as on the start's commit.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is the planning chat's: not edited. The `train` lines and `secure_the_island` are the chat's to
  write after the report; a proof uses a scratch copy.
- **With the working tree's `stage.json` every step and every line reads as on the start's commit, F's expansion
  aside** (a check and the live lines show it): nothing this task builds plays until the chat writes `train` or lists the achievement.
- Nothing is bought that the stage's `bids` and `buy` do not list; an event's fare is the toll's rule (the gold
  budget above the floor and the reserves by name) and counts in the day's gold as any fare.
- The raid goes first and is not changed: its members stay off a spawn that overlaps its window, as today; its
  party, sets, kit, take and pull read the same on the start's commit and on this task's.
- The floor stays `config.risk.minWin` (75%).
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day (12-08, 12-10).

## The proof
1. Checks, red before the change (show it):
   - The stage as it stands: every character's step and why, the market's and the events' lines as on the start's
     commit.
   - D: a scratch stage with `train.gearcrafting ["mithril_platelegs"]` on the copy's World — the training parent,
     the train step and `bidsOf` name the platelegs; a list whose recipe cannot be made now (Dark Essence 0) — no
     train step, its leaves asked, no recipe off the list; no `train` — every step as on the start's commit; a bad
     code left out and named.
   - E2: a spawn of `attacking_the_island` on the fixture, `secure_the_island` listed — the members the table
     gives, the fare in the take; the gold budget under the fare — none, and the line says so; not listed —
     "nobody needs it" as today; a spawn on free tiles — as on the start's commit.
   - F: `goldDay` 20,000, `expansionCap` 224,000, under 10 slots free and nothing left to tidy — with 229,000 gold
     banked the expansion is bought and the day's sum of the other channels does not move; with 100,000 it is due
     and reserves by name; `expansionCap` 120,000 — "not due — above its cap" as today.
   - E3: the achievement done in the fixture — Fourth's Adamantite step carries no toll and resets at (−2, 19); a
     mainland step from the island pays one fare; not done — as on the start's commit.
2. A scenario on the fake: the spawn, a capped fighter's trip with the fare, 50 kills over the spawns it takes,
   the achievements' read, then a worker's next bag banked on the island with no fare.
3. The live plan lines from a zero-call scratch service on the copy, as it is and with a scratch stage (`train`:
   gearcrafting the platelegs, weaponcrafting the pickaxe and the axe, jewelrycrafting the ring;
   `secure_the_island` listed): each character's step and why; the Stage card's craft rows; the market's lines (no
   bid for a skin, a horn or a plank).
4. The forward model, 7 days from the copy, on the start's commit and on this task's with that scratch stage: the
   points by day, the three crafts' levels by day, the alchemist's kills, the fares' gold, the capped fighters'
   hours by rule.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/training.md`,
   `docs/arch/planner/stage.md`, `docs/arch/planner/bids.md`, `docs/arch/planner/money.md`,
   `docs/arch/planner/events.md`, `docs/arch/planner/order.md`, `docs/arch/planner/bank.md`,
   `docs/arch/planner/gold.md`, `docs/arch/runner.md`,
   `docs/arch/planner/needs.md`, `docs/arch/outlook.md`, `docs/arch/checks.md`, `docs/arch/checks-cap.md`,
   `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files), then `095: a stage's
   training recipes; an event behind a fare; the island's bank` (this task with it).

## Report
`tasks/095-train-list-island.report.md`, **at most 60 lines**: Summary (the gearcrafting table and the row to take;
whether the three Dark Essence recipes train; D as built; the Sea Marauder's table and the row taken; E2 and E3 as
built; what the bank pays; F; the live lines; the 7-day roads; the checks red and green; the gate's line; **restart
needed: yes — not inside a raid's window (20:30–22:15 UTC on 12-08 and 12-10)**) · Decisions for Alex (only what
is spent or what the game is played for: a recipe past 40 that costs gold; a piece or potion the Sea Marauder asks
that would be bought; whether Master Lumberjack waits for the island's bank) · How Alex verifies (after the restart
and the chat's `train` and `secure_the_island` lines: the Stage card's craft rows; at the next Attacking The
Island an event line with members and "the fare"; at 50 of 50, Fourth's step with no "round trip … takes 2000
gold") · Files.
