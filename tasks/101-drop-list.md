# 101 — The stage's `drop` list replaces Alex's marks

**After 100 (`d9ccbcb`, live since 12-09 14:39 UTC). Small: one list read, the mark's paths fed from it, one guard,
the Bank tab's checkbox out, their check. Alex is away 12-10 → 12-14; run it on 12-09 if he starts it, else on
his return — the marks work until it runs. The restart is not due inside the raid's window (12-10, 20:30–22:15
UTC). It ships dark: with no `drop` field in `stage.json` every step and fate reads as on the start's commit; the
planning chat writes the list after this task's report (the stage is watched: no second restart). No refactor,
no repair riding along. 099 is not run: this task takes its place.**

Read first: `docs/arch/planner/bank.md` ("Alex's mark", "The Bank tab's verdicts", "The delete step", "What is
sold"), `docs/arch/planner/stage.md` (`sell`, `cut`: the top-level lists; how a bad line is named),
`docs/arch/planner/bids.md` ("An offer": the need test `asked`), `docs/arch/ui.md` (the Bank tab),
`docs/arch/sync.md`, `tasks/063-full-bank-trainings.report.md` (E: the delete step), `tasks/100-offers.report.md`.

## Why
- Alex, 12-09: he is out of the loop of marking what is sold or dropped — the planning chat steers the fleet and
  keeps that list as it keeps the stage's others; the page only informs; a quick fix is a line of `stage.json`.
  And what is dropped is destroyed: waiting for a merchant and carrying it there by the bagful is time for nothing
  (Copper Ore, 5,526 banked, marked on 12-07, still waits for the Gemstone Merchant's 1 gold a unit).
- The lists as they stand after this task: `drop` — destroyed; `sell` — the merchants' order (task 041);
  `offers` — the exchange (task 100). A code stands on one of them or on none.
- The mark was the page's last manual control (`config.letGo`, the Bank tab's 🗑, tasks 062 and 063). Nothing
  protects a marked code a need asks: the rule "a training's material is never marked" was Alex's to keep.
- The bank on 12-09 14:41 UTC: 163 codes of 170 slots, the next expansion 224,000 gold.

## Where this starts
The top of `origin/rework`: 100's commit (`d9ccbcb`) — name it. The working tree holds the planning chat's files
(this task, `tasks/099-cheap-marks-deleted.md` as a stub, `stage.json`, `docs/decisions.md`, `docs/state.md`).

## The change
1. **The list.** A top-level field `drop` of `stage.json`, a list of item codes (the planning chat's), read as
   `sell` and `cut` are and put into the runtime's World (`World.drop`; none in the forward model). Named and left
   out, the rest kept: a code the catalog lacks; a code that also stands on `sell` or on the current stage's
   `offers` ("drop: <code> also on sell — left out").
2. **A code on `drop` leaves the bank** by the mark's paths (`tidyVerdicts`' marked, `deleteStep`, `bankFates`),
   at any number of free slots, and what reaches the bank under it later goes too:
   - a gear code: recycled by somebody that is on, as a marked one today; nobody recycles it: destroyed;
   - any other code: destroyed.
   It is never sold and never waits for a buyer, whatever a merchant pays: `letGoSales` and the merchants' order
   leave it out. The delete step's why names the list ("drop; nobody recycles it", "drop").
3. **Kept while** — the fate says which: somebody wears it (the worn copies stay, as today); a running step holds
   it (as today); **a need of the decision asks the code** (task 100's test, `decide.ts` `asked`: its leaves'
   shortfall and what its bills take from the bank) — "kept: a need asks 128 (on drop)". The need gone, it goes.
4. **The marks end.** With a `drop` field in the stage file, an empty one too, `config.letGo` is not read: one
   line at boot and at each read of the stage ("config.letGo: 34 codes not read — the stage's drop decides").
   With no `drop` field the marks work as on the start's commit. The stored config is not edited.
5. **The Bank tab only informs**: the mark's 🗑, its confirm and its write (`setPlannerConfig` of `letGo`) are
   removed; the fate column stays and names the list — "goes: destroyed (drop)", "goes: recycled by Second
   (drop)", "kept: a need asks 128 (on drop)", "goes: 12 sold to Fish Merchant at its next visit (sell)",
   "offered on the exchange from 200 (offers)". `noWay` goes with the confirm if nothing else reads it.

Not in this task: a rule that drops a code no list names (after 12-14); the tidy's clauses for unlisted gear;
`sell`, `offers` and their steps; deleting from the bag instead of the bank.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy with `drop`. The stored config is
  not edited.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-10 (the raid's window).

## The proof
1. The check that holds the delete step's cases (`check-tidy`; or a new `check-drop`), red before the change
   (show it), on the live copy's World with a scratch `drop`:
   - copper_ore (5,526; the Gemstone Merchant pays 1): a delete step, nothing sold, `letGoSales` without it;
   - cowhide (no buyer): destroyed; highwayman_dagger (gear, nobody recycles it, the Nomadic Merchant pays 350):
     destroyed, not sold; elderwood_staff (gear, Second recycles it): recycled;
   - gold_bar with a scratch need that asks it (Fourth's jewelrycrafting at 32: 128 asked): kept, the fate says
     so; the need gone: destroyed;
   - a worn copy and a running step's copies stay;
   - a code on `drop` and on `sell`, one on `drop` and on `offers`, an unknown code: each named, left out;
   - `drop` present with `config.letGo` holding wool and wool banked: wool is not touched, the line says the
     marks are not read; no `drop` field: every step and fate as on the start's commit.
2. Scenario `bank-drop`: the bank holds Copper Ore ×5,526, Cowhide ×215 and two Elderwood Staffs on `drop` — at the
   end none of them, a `delete` record a call, one recycle, nothing sold, three slots more.
3. The live lines from a zero-call scratch service on the copy with the scratch stage carrying the list below:
   the delete and tidy steps and their whys, the slots they free, the Bank tab's fates (the page: no 🗑, no page
   error); and with the stage as it stands: the steps as on the start's commit.
4. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/bank.md`, `docs/arch/planner/stage.md`, `docs/arch/sync.md`,
   `docs/arch/ui.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `101: the stage's drop list replaces Alex's marks`.

## Report
`tasks/101-drop-list.report.md`, **at most 25 lines**: Summary (the check red and green; the live lines — what the
list below frees; the gate's line; **restart needed: yes — not inside the raid's window (20:30–22:15 UTC on
12-10); nothing is dropped by the list until the chat writes it, the marks work until then**) · Decisions for
Alex (none is expected; a rule above that could not be built as written is named here) · How Alex verifies
(after the restart and the chat's list: the Bank tab shows no 🗑 and "goes: destroyed (drop)" on the listed
codes; within the hour the activity log's delete lines and the bank's codes down by about twenty) · Files.

## For the record: the list the chat writes first
Alex's rule of 12-09: what the road needs nowhere and a hero gets again in minutes is destroyed; no stock is kept
for the offerings (the `offering` item takes a requirement from the bank, else from the field:
`docs/arch/runner.md`). Of the bank of 12-09:
- no recipe on the road uses them: cowhide, flying_wing, green_cloth, skeleton_skull, rat_hide, spruce_plank,
  snakeskin;
- used only by level 25–30 pieces the fleet already holds: wolf_bone, skeleton_bone, pig_skin, ogre_skin,
  ogre_eye, spider_leg, dead_wood_plank, hard_leather, vermin_leather;
- used only by a weak food: mushroom;
- piles a merchant pays 1 gold a unit for: coal (4,069), copper_ore (5,526), iron_ore, gold_ore (52);
- Alex's marks that still reach the bank (the tasks' monsters' drops and the like), from `config.letGo`.
Not on it: iron_bar, steel_bar, gold_bar — they stand on `offers` (task 100).
