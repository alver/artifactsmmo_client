# 099 — A marked code not worth a merchant's trip is deleted

**Small: one test moved in three places, its check, its lines. Not dated: Alex may run it on 12-09 before he leaves
(away 12-10 → 12-14, nobody watching) or leave it for his return. The restart is not due inside the raid's window
(12-10, 20:30–22:15 UTC). Nothing else is touched: no refactor, no second repair riding along.**

Read first: `docs/arch/planner/bank.md` ("Alex's mark", "The Bank tab's verdicts", "The delete step", "What is
sold"), `docs/arch/sync.md` (the merchants' order), `docs/arch/ui.md` (the Bank tab's 🗑 confirm),
`tasks/063-full-bank-trainings.report.md` (E: the delete step).

## Why
- Alex, 12-09: a marked code is to be destroyed, not carried to a merchant — waiting for the merchant and carrying
  it there by the bagful is a lot of time for nothing.
- Today a marked code that is no gear and has a buyer for gold waits for its buyer (`bank.ts deleteStep`:
  `!npcForSell(c)`; `letGoSales`; `bankFates`: "goes: sold to … at its next visit"), and every buyer for gold is an
  event's merchant. Copper Ore (5,526 banked) and Iron Ore (1) were marked on 12-07 and still hold two slots on
  12-09: the Gemstone Merchant pays 1 gold a unit — 5,526 gold for 26 bagfuls carried — while a slot costs 22,400
  gold at the expansions to come (448,000 for 20).
- The bank on 12-09 11:21 UTC: 162 codes of 170 slots, the next expansion 224,000.

## Where this starts
The top of `origin/rework`: 098's commit (`e3ee883`) — name it. The working tree holds the planning chat's files
(this task, `docs/decisions.md`, `docs/state.md`).

## The change
`bank.ts`: one constant, `SALE_WORTH` 10 (gold a unit), and one test, "a sale worth the trip": the code's buyer
(`npcForSell`) pays at least `SALE_WORTH`. For a **marked code that is no gear** the three places that ask "has it
a buyer" ask that test instead:
- `deleteStep`: a marked code whose buyer pays less is deleted as one with no buyer — the same step, rank, `as`,
  reservation and blocks; its why says so ("marked; its buyer pays 1 gold a unit: not carried").
- `letGoSales`: it is left out, so a merchant's visit never sells it by the bagful.
- `bankFates`: "goes: deleted" with `noWay`, so the Bank tab's 🗑 confirm says the code will be deleted.

Unchanged, every line as on the start's commit: a gear code (recycled, else sold, else deleted — the cheapest
marked gear sells at 100 gold); a marked code whose buyer pays `SALE_WORTH` or more (sold whole at its next visit);
every unmarked code (the `sell` list, the tidy — the planner deletes nothing unmarked); `soldKept`.

Not in this task: a standing rule that lets a cheap code go without a mark (its own task, after 12-14); deleting
from the bag instead of the bank; the exchange; `stage.json`; the stored config (`letGo` is Alex's).

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-10 (the raid's window).

## The proof
1. The check that holds the delete step's cases (`check-tidy`; if they live elsewhere, there — name it), red
   before the change (show it):
   - Copper Ore ×5,526 marked (the Gemstone Merchant, 1 gold): a delete step for it on a character that is on,
     "frees 1 bank slot"; `letGoSales` without it; its fate "goes: deleted", `noWay`;
   - Small Pearls marked (the Fish Merchant, 250 gold): no delete step; `letGoSales` holds it; "goes: sold to
     Fish Merchant at its next visit";
   - Highwayman Dagger marked (gear, the Nomadic Merchant, 350 gold): as on the start's commit;
   - Copper Ore unmarked: kept, no step.
2. Scenario `bank-delete` gains the cheap marked code (or `bank-delete-cheap` beside it): the bank holds none of
   it at the end, a `delete` record a call, nothing sold.
3. The live lines from a zero-call scratch service on the copy (the stored config as Alex set it: `letGo` holds
   copper_ore and iron_ore, and whatever he marked on 12-09): the delete steps and their whys, the Bank tab's
   fates of the marked codes; no step sells a code under the worth.
4. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/bank.md`, `docs/arch/sync.md`, `docs/arch/ui.md`,
   `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `099: a marked code not worth a merchant's trip is deleted`.

## Report
`tasks/099-cheap-marks-deleted.report.md`, **at most 25 lines**: Summary (the check red and green; the live lines —
the delete steps and what they free; the gate's line; **restart needed: yes — not inside the raid's window
(20:30–22:15 UTC on 12-10)**) · Decisions for Alex (none is expected) · How Alex verifies (after the restart: the
Bank tab shows Copper Ore and Iron Ore "goes: deleted"; within the hour the activity log's delete lines and two
codes fewer in the bank; a marked code a merchant pays 10 gold or more for still reads "goes: sold to …") · Files.

## For the record: the marks the chat named on 12-09
Not this task's work — the planning chat's note, kept here so it is on disk. Alex's rule of 12-09: what the road
needs nowhere and a hero gets again in minutes is destroyed; no stock is kept for the offerings (the `offering`
item takes a requirement from the bank, else from the field: `docs/arch/runner.md`). Seventeen codes of the bank
of 12-09 11:21 UTC fit it and have no buyer, so a mark deletes them at once, today's engine included:
- no recipe on the road uses them: cowhide, flying_wing, green_cloth, skeleton_skull, rat_hide, spruce_plank,
  snakeskin;
- used only by level 25–30 pieces the fleet already holds: wolf_bone, skeleton_bone, pig_skin, ogre_skin,
  ogre_eye, spider_leg, dead_wood_plank, hard_leather, vermin_leather;
- used only by a weak food: mushroom.
With a buyer at 1 gold, waiting for this task: coal (4,069), copper_ore, iron_ore, gold_ore (52).
Not to be marked (the chat first named them, then took them back the same hour): iron_bar (50), steel_bar (29),
gold_bar (37) — the exchange's lowest asks on 12-09 are 242, 248 and 238 gold a unit (`logs/market/`), some 28,000
gold at the asks; they wait for a sale there (the client has no sell order and no fill yet: a task after 12-14).
