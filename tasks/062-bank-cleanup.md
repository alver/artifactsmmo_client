# 062 — The bank's clean-up: outdated gear goes whatever it is made of, and Alex's mark lets a code go

Read first: `docs/arch/planner/bank.md` ("Outdated gear", "The tidy step", "No slot, nothing to tidy, no purchase",
"What is sold"), `docs/arch/sync.md` ("The merchants' order"), `docs/arch/planner/stage.md` (`sell`, `pieces`),
`docs/arch/planner/core.md` ("The switches": what the page writes), `docs/arch/ui.md` ("The page": the controls
left in the tab; "The other tabs": Bank), `docs/decisions.md` ("Gold, the market and the bank").

## Why
The bank is full and it costs the fleet its hours. On 12-01 it stood at 150 codes of 150 slots from 02:02 UTC
(`bank` records `stuck` at 02:02, 03:04, 05:43, 06:47, 07:52, 08:53; 149 of 150 at 09:05). The next expansion costs
112,000 against the cap of 60,000, and the tidy says "nothing to tidy". That night Third's cook steps ended
`noslot` from 02:17 to 07:21 (Apple Pie ×150, Cooked Beef ×213, Cooked Trout ×465 waited five hours), the raw log
holds 158 "bank full — … ends" lines in the hour of 03:00 alone, and the fighters rested 54–57% of their time.

Alex, 12-01:
- **The bank is cleaned; no expansion at 112,000** (his word of 11-28 stands).
- **The rule "gear with a rare ingredient is kept" (11-21) is revised: a piece of an old level that is needed
  nowhere ahead as a component is recycled or sold.** He named the Forest Ring, the Forest Staff, the Wooden Staff,
  "everything outdated by level".
- **A mark on the page** — on the bank's tiles or the Items table — by which he says himself, by hand, that a code
  may be recycled or sold.

## Where this starts
The top of `origin/rework`: `061: no hunt for food` (`06bae05`) — name it. The working tree may hold the planning
chat's files (`docs/state.md`, `docs/decisions.md`, `docs/parked.md`, `docs/season-plan.md`, `stage.json`,
`tasks/062-bank-cleanup.md`): they are not yours, leave them as they are.

## Rules
- The live World may be read from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in
  place; `ammo:v1:token` never printed, logged or copied further). No request to the game.

## What is
- `bank.ts tidyVerdicts` keeps a gear code for one of a dozen clauses (`docs/arch/planner/bank.md`), and the tidy
  step runs only under `TIDY_BELOW` 40 free slots. Since 02:02 it has found nothing, with these in the bank (the
  storage's copy of 09:05; 149 codes): forest_staff ×18, skull_ring ×17, wisdom_amulet ×15, skeleton_helmet ×10,
  spruce_fishing_rod ×5, iron_axe ×5, iron_pickaxe ×5, mushstaff ×5, mushmush_bow ×5, ring_of_the_adept ×5,
  skeleton_pants ×4, iron_shield ×4, hard_leather_helmet ×4, skeleton_armor ×3, magic_wizard_hat ×3,
  snakeskin_boots ×3, lost_amulet ×3, wooden_staff ×2, forest_whip ×2, wooden_club ×2, dreadful_amulet ×2,
  emerald_amulet ×2, goblin_guard_shield ×2, forest_ring ×2, and single steel, dreadful and piggy pieces — about
  fifty gear codes. The chat's reckoning, for A to settle: some thirty of them stand under level 33 (the lowest
  fighter is 43, `TIDY_MARGIN` 10) and nobody wears them.
- Six codes of `stage.json`'s `sell` list stand unsold in the bank: shell ×87, forest_staff ×18, golden_egg ×3,
  forest_ring ×2, wooden_club ×2, highwayman_dagger ×1. The merchants' order sells only at a merchant's spawn and
  only above `MIN_SALE`.
- The page writes `on`, `first`, `exclude`, `weight`, `risk` and `market`; nothing on it speaks of a banked code's
  fate, and the Bank tab shows no verdict.

## A. The table before
On the live World: every gear code of the bank with its verdict and the clause that decided, and whether the sell
list holds it. The report gives the counts by clause and names the clause for each code Alex named and for the ten
largest stacks. This table decides nothing; it says what B must undo.

## B. Outdated gear goes
A gear code (as `tidyVerdicts` defines gear) is outdated when all of these hold:
1. its level is under the lowest fighter's combat level less `TIDY_MARGIN` (as now);
2. nobody wears it and no running step's `wear` names it (as now);
3. no recipe uses it as an ingredient;
4. no open objective's inputs, no bill and no asked gear piece needs it (as now);
5. neither the current stage nor a later one lists it in `pieces` — a clause of its own: the list is the planning
   chat's word on what the fighters wear, and a piece leaves it there first;
6. no solve of today picks it (`solvePicks`, as now).

What keeps a code no longer:
- **a rare ingredient that recycling would mostly lose** (`xp.ts autoRecyclable` in the tidy; the training picker's
  use of it is not touched);
- **"it has no recipe or is not recyclable" and "nobody that is on may recycle it"**: such a code is outdated all
  the same and leaves by sale (C);
- **the `sell` list**: an outdated gear code on it is the tidy's too. The tidy takes the sell-listed codes last, so
  with slots enough they still wait for their buyer and its gold.

"What comes back needs a new slot" stays as it is. `TIDY_BELOW`, `TIDY_MARGIN` and the step's shape stay. "A piece
needed again is made again" stands (`docs/decisions.md`).

## C. The way out: recycled, else sold
- A code somebody that is on may recycle is recycled by the tidy step, as now.
- A code nobody may recycle, or with no recipe, is sold for gold: to a buyer that always stands on the map by a
  step of the tidy's rank, now; to an event's merchant by the merchants' order at its next visit, as a sell-listed
  code kept at 0. Find in the catalog which buyers are which and say it in the report.
- `MIN_SALE` holds back no sale of an outdated or a marked code.
- A code with neither way stays and is named (E): deleting is Alex's word, not built here.

## D. Alex's mark
- `config.letGo`: a list of item codes, default `[]`, written by the page through `setPlannerConfig` with the whole
  new list, as `first` and `exclude` are.
- A marked code — gear or not, a material, a food, a potion — leaves whatever B says, every banked copy, at any
  number of free slots (not only under `TIDY_BELOW`): recycled if it is gear someone may recycle, else sold (C).
- Not touched by a mark: a copy somebody wears, and what a running step's `wear` or `withdraw` holds until that step
  ends. Nothing is made, hunted or gathered for a sale.
- The mark stays until Alex takes it off: what reaches the bank under that code later goes too.
- **The Bank tab.** Every tile says what the planner will do with its code, from a synced signal built by the
  service (nothing of it computed in the tab): "goes: recycled by <who>", "goes: sold to <buyer>" with "at its
  next visit" for an event's merchant, "kept: <the clause in a few words>", "no way out"; a material: how many
  recipes use it and the highest recipe level among them. A tile has the mark's toggle. The head gets a filter
  (all / goes / kept / marked / used by no recipe) and the list of the marks, each with ✕, also for a marked code
  the bank holds none of.
- If the Items table is the cheaper place for the same column and toggle, add it there as well; the Bank tab is
  the one that must have it.

## E. For Alex, in the report
- The codes with no way out (no recycle, no buyer).
- The bank's codes that are no gear and that no recipe uses, and those only recipes under level 20 use: the code,
  the quantity, the highest recipe level, a buyer and what the stack brings. These are his to mark on the page;
  nothing here sells them. The party's potions, the food and what `docs/decisions.md` keeps (sap, diamonds, small
  pearls, strange ore, wolf ears) are left out of the table.
- Read-only: how many codes the five wear that the bank holds no stack of — the slots a set swap needs free.

## Not in this task
Task 063 takes them, do not touch them here: a step that ends "the bag is full" with two pieces in the bag; the
same step taken again at once (145 `fallback:fishing` starts in nine minutes); the cook that does not cook the raw
in its own bag; a training that ends empty for an event's drop or stays blocked while its material is banked.

## F. The proof
1. Checks, red on `origin/rework`'s top before the change (show it): a piece with a rare ingredient under the
   margin goes; a piece a stage lists stays; a piece with no recipe is sold; a sell-listed outdated piece is the
   tidy's and is taken last; a marked material is sold; of a marked piece the worn copy stays and the banked ones
   go; a marked code a running step holds waits for it; `MIN_SALE` holds neither. `bank-tidy` and the merchant
   scenarios follow.
2. On the live World, one table before and after: the gear codes that go (the way, who), those kept (the clause),
   the free slots once the tidy has run with what recycling brings back. Name forest_staff, forest_ring,
   wooden_staff, skull_ring, wisdom_amulet, skeleton_helmet and the iron tools in it.
3. A zero-call scratch service on the live World (the `verify` skill): the Bank tab's verdicts and filter; a mark
   set on a material and on a gear code, then the plan line or the merchant's order that takes each; the mark off
   again.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory; the reference follows:
   `docs/arch/planner/bank.md`, `docs/arch/sync.md`, `docs/arch/ui.md`, `docs/arch/planner/core.md`,
   `docs/arch/checks.md`, `docs/arch/scenarios.md`; `check-docs` green.
5. One commit, staged by path, pushed: `062: the bank's clean-up`.

## Report
`tasks/062-bank-cleanup.report.md`, **at most 60 lines**: Summary (A's counts, B and C as built, the table of
F.2, what was deleted; the gate's line; **restart needed: yes**) · Decisions for Alex (E's two lists, in short) ·
How Alex verifies (after the restart: the tidy steps to expect and in what order, the free slots to expect by the
next digest, where the mark is and what a marked tile says) · Files.
