# 113 — A backpack for the fighters too, bought outside the day's gold

**After 112 (`ea8735a`, the service runs it). Tiny: the wishlist's one line and one bound, their checks, their
lines. No refactor. Dated: the raid's windows (Tue 12-15, Thu 12-17, Sat 12-19, Sun 12-20, 21:00 UTC; the pull
20:45) — nothing heavy and no restart between 20:30 and 22:15 UTC on those days.**

Read first: `docs/arch/sync.md` ("The merchants' order"), `docs/arch/planner/gold.md` (whole), `docs/arch/gear.md`
("Artifacts, the bag, the rune"; "What a planner's kill step wears beside its set"), `docs/arch/planner/needs.md`
("The bag"), `tasks/044-wears.report.md` (A), `tasks/097-expansion-outside-the-day.report.md`,
`tasks/098-party-bag-in-its-set.report.md`.

## Why
- First and Fifth (both combat 50) wear a Satchel (+15: 213 items); Second, Third and Fourth a Backpack (+35).
  Alex's rule of 11-28 (the backpacks to the crafters first, the fighters do without for now) is `src/plan/events.ts
  WISHLIST` (one backpack a worker that is on, none for a fighter) and `planner/wears.ts lacking` (a banked backpack
  out of a fighter's pool while a worker that is on wears none). All three workers wear one, so today the rule only
  stops the fighters' purchase.
- **Alex, 12-15: buy the two, 100,000 gold, outside the day's 30,000.** The rule of 11-28 ends.
- The Backpack is sold only by the Nomadic Merchant, 50,000 gold (no sell order in the market's reads 12-10 → 12-15;
  the merchant came 12-14 08:47 UTC). The merchants' order spends inside the day's ceiling (`merchantOrder`'s
  `spend`, task 096) and its wishlist stops at the first wish it cannot pay whole: at `goldDay` 30,000 a 50,000
  backpack is never bought, so lifting the role rule alone buys nothing.
- What it gives (the chat's read of the journal, 12-13 and 12-14): +20 items a fighter (213 → 233); First's bag
  binds the raid's entry ("the bags carry 11 fights (First: 101 worn + 196 in a bag of 213)", report 098); First
  spends 1.2% of its metered time at the bank and 5.9% walking, Fifth 1.8% and 6.7%. The gold: 297,543 banked at
  09:05 UTC 12-15 (+76,000 on 12-14); the next expansion, 448,000, is above `expansionCap` 250,000.

## Where this starts
The top of `origin/rework`: 112's commit — name it. The working tree holds the planning chat's files.

## The change
- **A.** The wishlist wishes one backpack for every character that is on and may wear one, the fighters included;
  the count stays against the copies the account holds (bank, bags, worn); the maps' wish stays first. The caller
  (`state/eventorders.ts`) passes the characters that are on, not the workers alone. `wears.ts lacking` keeps its
  workers-first order: with every worker in a backpack, a banked one goes to the fighter that lacks one, worn at its
  next kill step's reset (`kitOf` → `bestBag`); two fighters never book the same banked copy.
- **B.** The wishlist's backpack stands outside the day's ceiling, as a bank expansion does (097): it reads the gold
  with the ceiling lifted (bound by `GOLD_FLOOR` and the reserves by name, `party.ts reservedGold`); its gold is
  counted and shown apart — the status's `gold.day`, the digest's and the page's line ("the day's gold: N of M —
  fares a, the exchange b; the raid c; a backpack 50,000"); it takes nothing from what is left of the day. The rest
  of the merchants' order (the sales, the planner's purchases, the maps) stays inside the ceiling as it is.
- No new field in `stage.json`. The forward model still buys no backpack (044's D4).

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- The raid is not changed: its party, sets, kit, take, way in and pull read the same on the start's commit and on
  this task's, for the bags as they stand on the copy.

## The proof
1. Checks, red before the change (show it) — a merchant up, `goldDay` 30,000 with 3,700 spent, First and Fifth in
   satchels, the three workers in backpacks, no backpack banked, the maps all held:
   - 297,000 gold banked: the order buys 2 Backpacks (100,000); the day's sum does not move, what is left of the day
     is as before it;
   - 60,000 banked: it buys 1 (the floor kept); the second waits for the next visit;
   - a reserve by name (an expansion due, a stage `buy` whose `when` is held) leaves under 50,000: none is bought;
   - `goldDay` 0: the same two;
   - one backpack banked, both fighters lacking: one kill step's `wear` names it, the other's does not.
2. The live lines from a zero-call scratch service on the copy (the stored config as Alex set it), a Nomadic
   Merchant spawn faked in scratch as 044's proof did: the order's line ("… · buy 2 Backpack"), the day's gold line,
   and, with two backpacks put in the copy's bank, each fighter's next kill step's `wear.bag`.
3. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/sync.md`, `docs/arch/planner/gold.md`, `docs/arch/gear.md`,
   `docs/arch/planner/needs.md`, `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `113: a backpack for the fighters, outside the day's gold`.

## Report
`tasks/113-backpacks-for-the-fighters.report.md`, **at most 25 lines**: Summary (the checks red and green; the live
lines; the gate's line; **restart needed: yes — not inside a raid's window, 20:30–22:15 UTC on 12-15, 12-17, 12-19,
12-20**) · Decisions for Alex (none is expected) · How Alex verifies (after the restart, at the next Nomadic
Merchant: the activity log "buy 2 Backpack", two `spend` records of 50,000; the digest's day's gold line shows "a
backpack" apart; First's and Fifth's next kill steps wear `bag: backpack`; the raid's line "in a bag of 233") ·
Files.
