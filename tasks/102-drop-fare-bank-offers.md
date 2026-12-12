# 102 — Repairs after the four days: a dropped code a need uses, a fare's trip, the bank to a number, a stale offer

**After 101 (`f7632a5`, live since 12-09 15:51 UTC: 3 days, no restart, no lost fight). Five small changes of the
engine and one of the bank watch's script, each with its check; no refactor, nothing else riding along. Alex is
back (12-12). C ships dark: the planning chat writes the `bank` field after this task's report (the stage is
watched, no second restart). Nothing heavy runs, and the restart is not due, inside a raid's window: 20:30–22:15
UTC on 12-12 and on 12-14.**

Read first: `docs/arch/planner/bank.md` ("The stage's drop", "The delete step", "The expansion"),
`docs/arch/planner/bids.md` ("An offer"; `bidsOf`), `docs/arch/planner/money.md` (the reserves, the fares),
`docs/arch/planner/party.md` ("The raid's kit", the way in), `docs/arch/planner/needs.md`,
`docs/arch/planner/stage.md` (the top-level lists; how a bad line is named), `docs/arch/planner/training.md`,
`tasks/101-drop-list.report.md`, `tasks/100-offers.report.md`, `tasks/097-expansion-outside-the-day.report.md`,
`tasks/095-train-list-island.report.md` (its Decision 5), `watch/README.md`, `watch/bank.py`.

## Why
- **12-11, 00:01–00:40 UTC: 15,000 gold of fares for one batch of potions** (`logs/journal/2026-12-11.jsonl`).
  `enchanted_mushroom` stood on `drop` (the bank watch's entry of 12-09 19:44 UTC: "1.0 actions a unit" — its tile
  is behind a 5,000 gold fare; 332 banked were destroyed that day). The trace:
  - 00:01:11 Third, `src:enchanted_mushroom`: "Enchanted Mushroom: 4.0 actions short for the raid's way in:
    Enchanted Potion for the enchanted fairy — 6 held of 13 (two windows of 6 and the gatherer's next trip) … 4
    gathers now (0.0 h) — the round trip through 1 conditional transition takes 5000 gold"; the fare 00:03:19.
  - 00:18:46 First: "tidy: Enchanted Mushroom ×4 (drop) deleted" — four the bank held before Third came back
    (Third's deposit is 00:24:31): the need said 4 short with 4 banked, and the delete took them.
  - 00:24:32 the same step again, the fare 00:25:57, 4 banked 00:28:48; 00:33:28 Fifth: "tidy: Flying Wing ×44
    (drop) and Enchanted Mushroom ×4 (drop) deleted".
  - 00:33:52 the third trip, the fare 00:35:29, 4 banked 00:38:20; 00:38:20 "Craft 8× Enchanted Potion" (4
    mushrooms, 4 salmon).
  So 101's "kept while a need of the decision asks the code" did not hold for a leaf of the raid's way in, and the
  banked copies were not counted as that need's stock. The chat took the code off `drop` on 12-12 18:59 UTC and
  put it into `watch/keep.json`; the defects stay.
- A trip behind a 5,000 gold fare gathered 4 units: 625 gold a potion, 3 potions a window, a window every two days
  to 2027-02-24.
- Alex, 12-12: the bank goes to 190 slots now (340,655 gold banked, 26 of 170 slots free, the next expansion
  224,000, his cap 250,000) and nothing more is saved for the bank; the gold is for other purchases. The engine
  buys an expansion only under `EXPAND_BELOW` 10 free slots.
- The offers stand unsold (`logs/status.json` `market.offers`, `watch/log/`): Iron Bar ×50 at 240 since 12-09
  15:24 UTC, Steel Bar ×29 at 200, Skeleton Bone ×64 at 61 (248 more banked), Lizard Skin ×100 at 112 since 12-10
  12:31 (352 banked; the trades of those days 100–109, its `min` 112), Full Moon Vampire Cape ×92 at 58 (140
  banked). Three days brought about 8,600 gold. "A standing order is left alone: never re-priced, never taken back."
- `bidsOf` counts a training's runs past the levels its recipe gives XP at (095's report, Decision 5): the Gold
  Mask and the Elderwood Staff give none from 41, yet 186 and 374 runs were bid for. No bid goes back on `bids`
  before it counts right, and the gold is now there for bids.

## Where this starts
The top of `origin/rework`: 101's commit (`f7632a5`) — name it. The working tree holds the planning chat's files
(this task, `stage.json`, `watch/keep.json`, `docs/state.md`, `docs/decisions.md`) and the bank watch's
(`stage.json`'s lists, `watch/log/`): commit them first as `Rework notes`.

## The change
A. **A code on `drop` that a need uses stays, and is that need's stock.** Find why the delete took the mushrooms
   (the trace above: the first four went while the need was open and said "4.0 actions short") and say it in the
   report. As built: a code on `drop` is kept while it is a leaf, at any depth, of a need of any character's
   decision — the raid's way in and kit among them (`train.ts raidKitParents`) —, not only of the deciding
   character's; the banked copies free to the planner count toward that need before a trip is planned; the fate
   says "kept: a need asks N (on drop)". With no such need it goes as today.
B. **A gather behind a fare is sized by the fare.** Where a step's round trip pays a fare (a conditional
   transition's gold), it gathers what its need asks to the deadline — for the raid's way in: the windows left
   (the raids' read gives the period) × `RAID_WAYS`, in the leaf's units — at most a bagful a trip, not the two
   windows' shortfall. The potion itself is brewed as today; the leaf waits in the bank (A keeps it). A leaf with
   no fare on its way: as today. The why names it ("… a bagful behind the fare: 111 for the 37 windows left").
C. **The bank's slots by the stage's word.** A top-level field `bank` of `stage.json`, `{ "slots": 190 }` (the
   planning chat's; read and named as `drop` is; a number under the bank's slots or no number: named, left out).
   While the bank has fewer slots than it, the next expansion is due at any number of free slots and whatever is
   left to tidy; bound as today by `config.expansionCap` and the floor, reserved by name while the gold is short,
   outside the day's gold, one `expand` item, never inside a raid's pull. At the number or past it, and with no
   field: every line as on the start's commit (`EXPAND_BELOW`). The Season card's line and the reserve's why name
   it ("due: the stage asks 190 slots").
D. **A stale offer steps down.** An order of ours with no unit sold for `OFFER_STALE_H` 48 hours is taken back
   and the code offered again by today's rule (`offerPrice`); when that gives our own price or more, at 10% under
   ours; never under its `min`. At its `min` and stale again it stands, and its `offerLines` line says so
   ("stale at its min 112 since 12-10: the trades 100–109") — the bank watch and the chat read it. One offer step
   at a time and one an hour as today; the taken-back units are banked before the new order. Read what a sell
   order costs to place and to take back (`docs/api/openapi.json`, `docs/game-actions.md`) and count it: a step
   down that the tax eats is not made. No second order a code.
E. **`bidsOf` counts a recipe only for the levels it gives XP at** (`xp.ts craftXpOf`: none ten levels above the
   recipe's), as the picker does: the runs to the craft's number are those of the levels the listed recipes
   cover, each by the recipe the picker would take there.
F. **The bank watch's "cheap to get again"** (`watch/bank.py actions_a_unit`): a monster or a resource whose
   every tile stands behind a conditional transition is no plain source (the catalog's maps; add the file to
   `watch/README.md`'s staging list, step 1); an ingredient of an item whose effect is a teleport is listed as
   needed ("a way in's ingredient"). `enchanted_mushroom` then reads "no plain source" with `keep.json` emptied
   of it in a scratch copy. Nothing else of the script or the README changes.

Not in this task: a kill step's hours with the potions' chain (094); the raid kit's window (12-10: 5 fights of
14 planned — the window closed in 15 minutes; the potions keep); a jewelrycrafting training (the chat's, with
what is bought for it); `secure_the_island` and the master_; the second raid.

## Rules
- **No request to the game from the task** beyond its public documentation. The live World from a copy of
  `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed,
  logged or copied further); deleted at the end.
- `stage.json` and `watch/keep.json` are the planning chat's: not edited; a proof uses scratch copies. This task
  may edit `watch/bank.py` and the one line of `watch/README.md` (F). The stored config is not edited.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-12 and on 12-14 (the raid's windows).

## The proof
1. Checks, each red on the start's commit (show it), on the live copy's World unless said:
   - A (`check-drop`): the bank holds 4 Enchanted Mushrooms, the code on a scratch `drop`, the raid's way in short
     as on 12-11 00:01: no delete step for it from any of the five, the fate "kept: a need asks …", Third's need
     counts the four (no trip while they cover the batch); the way in covered: it goes. 101's seven cases hold.
   - B: the same World with none banked: one trip, its units and its why; 5,000 gold of fares for it, not a
     trip a batch; a leaf with no fare: the step as on the start's commit.
   - C (`check-goldday` or `check-gold`): `bank.slots` 190 at 26 free slots and 340,655 gold: due, bought now,
     the day's gold unmoved; at 190 slots: not due, nothing reserved (the next above the cap); the gold short:
     reserved by name; the cap under the price: not due; no field: every line as on the start's commit; a bad
     value named. Scenario `bank-expand`: a run with the field buys at 26 free.
   - D (`check-offers`): an order 49 h old with no fill — taken back, offered at the step down; the same at its
     `min` — stands, its line; one 47 h old, and one with a fill in the 48 h — left alone; the tax counted.
     Scenario `market-offer`: a stale order stepped down once, then sold.
   - E (`check-bids`): the Gold Mask and the Elderwood Staff at 41 — no run counted; stage 5's lists as they
     stand: the counts, before and after.
   - F: `python3 -I watch/bank.py report` on a scratch root: `enchanted_mushroom` no drop-candidate and why.
2. The live lines from a zero-call scratch service on the copy: with the stage as it stands — the first decisions
   and the steps as on the start's commit but for D's and A's lines, each difference named; with a scratch stage
   carrying `"bank": { "slots": 190 }` — the expansion's line, the `expand` item, the reserves after it.
3. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/bank.md`, `bids.md`, `money.md`, `needs.md`, `party.md`,
   `stage.md`, `gold.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`, `docs/journal.md` where a record
   changes; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
   `102: a dropped code a need uses, a fare's trip, the bank to a number, a stale offer`.

## Report
`tasks/102-drop-fare-bank-offers.report.md`, **at most 35 lines**: Summary (A's cause in two lines; each change
as built with its red and green; the live lines; the gate's line; **restart needed: yes — not inside a raid's
window (20:30–22:15 UTC on 12-12 and 12-14); the bank is bought only once the chat writes `bank`**) · Decisions
for Alex (none is expected; a rule above that could not be built as written is named here) · How Alex verifies
(after the restart and the chat's `bank` line: the activity log's "bought a bank expansion for 224,000 gold:
slots 170 → 190"; the market's reserves without the expansion; within two days a `market` record of an order
taken back and offered lower; no "Enchanted Mushroom … deleted") · Files.
