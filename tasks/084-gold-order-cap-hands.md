# 084 — Gold: the floor 5,000 and named reserves, the purse served by worth; the raid kit's kills at the cap

**After 083 (that one is dated). Medium: three rules change (A, C, D), one is checked (B), one is read (E).**

Read first: `docs/arch/planner/money.md` (the purse, the floor, rules 1–4, the reservation of a rune),
`docs/arch/planner/order.md` (a fighter's order at the cap, the hunter), `docs/arch/planner/needs.md` (the
raid's kit), `docs/arch/planner/tasks.md`, `tasks/077-at-the-cap.report.md` (A: `ORDER.cap`, the hunter, the
coins' price), `tasks/079-the-emperors-potions.report.md` (a stage's `buy`), `tasks/082-raid-potions-a-proc.report.md`
(D: the kit bought), `logs/journal/2026-12-04.jsonl` (the `step`, `spend` and `market` records of the day).

## Why
- **12-04, 06:53 and 07:36 UTC** (the journal's `buy:jasper_crystal` steps): 3 and 2 Jasper Crystals at 5,000 on
  the exchange, 25,000 gold of the day's 34,393, "for weaponcrafting 35 → 36 (Greater Dreadful Staff ×30)". The
  why: "15,000 gold is 9.7 h with the trip against 12 h to make" — 2.3 h saved for 15,000 gold. The five Dreadful
  Staffs gave 4,705 weaponcrafting XP; the level is 27,500. A Jasper Crystal is 8 tasks coins at the Tasks Trader.
- That was 2.5 hours before First's cap (09:21 UTC). Since 077 a coin is priced at the capped fighter while one
  is on; before the cap it was a worker's half hour.
- **After it** (the digest of 10:05, "most wanted, failed only the purse"): Lizard Skin ×25 at 175 — 4,375 gold
  that saves 26.2 h (6 h a 1,000 gold; the jasper saved 0.15) — and Wolf Bone ×46 for 1,196. The bank stood at
  26.7k over a floor of 20,000.
- **The floor** (`docs/decisions.md`, 11-18): 20,000 gold that no purchase, fare or expansion touches. Nothing
  is named behind it: a rune keeps its own gold aside, the next expansion (224,000) is over its cap, the fares are
  small. **Alex, 12-04: the floor is 5,000; what waits for gold is reserved by name.** On a ban of coin materials
  for gold: no hard ban — it has to balance by itself, with its exceptions.
- **The cap's hands** (`logs/status.json`, 10:04 and 12:19 UTC): First, at the cap, works its task as the
  standing work (224 Skeletons, 191 Green Slimes, 395 Skeletons) while Second — the weaponcrafter, the longest
  lane, 6.3 days to 40 — hunts chickens: "Egg: 2,496 actions short for the raid's kit", then Third nettle and
  Fourth sunflower for the same kit. 077 A left the raid kit's eggs and the consumables' kills to the workers.
  **Alex, 12-04: the raid is first.**
- **The level-50 resources wait** (Alex, 12-04, on the board: a master_ achievement is held by 2 of 49 accounts,
  a professional_ one by 23 to 27). The planning chat took shining_secrets, adamantite_mastery and catch_and_cook
  off stage 5's list (12-04 12:45 UTC) and left the four master_ as the lanes' far gates (`stage.json` `about`,
  036 D.4: without a far gate a lane's tool does not pay). What they cost in the road is not known: E.

## Where this starts
The top of `origin/rework` after 083 — name the commit. The working tree holds the planning chat's files
(`stage.json`, `docs/state.md`, `docs/decisions.md`, this file). Every proof on the live World names its copy
(the newest `log` line's time, the gold, the eggs, each fighter's level).

## A. The purse is served by worth
- At a market decision the wanted lines that the rules admit are served in the order of hours saved a gold, the
  best first — not in the order they were seen. A line is not bought while a better one that is on sale now
  would then fail the purse.
- The report carries the week's table from `logs/journal/` (11-28 → 12-04): every exchange and merchant purchase,
  its gold, the hours its why said it saved, hours a 1,000 gold; and the lines that failed only the purse in the
  same hours. The planning chat reads from it whether a floor on worth is needed; none is built here.

## B. A coin's price at the cap (a check; built only if it fails)
- On the live World with a capped fighter on: the line for Jasper Crystal ×3 at 5,000 — its chain's hours, the
  gold's hours, the verdict. Expected: refused, the coins are the capped fighter's.
- If it is still bought: the coins a capped fighter earns on its standing task cost the fleet nothing (the task
  is the last rule of its order); a coin material is bought for gold only where the coins on hand and the
  fighters' measured take a day do not cover the bill by the time its other leaves stand. The why says which.
- No ban is written: with no capped fighter on, or a bill waiting on the crystal alone, the purchase passes as
  any other.

## C. The floor is 5,000; a reserve has a name
- The bank keeps 5,000 gold and 5 tasks coins (`money.md`; the switch or constant named in the report).
- Beside it the purse leaves alone only what is reserved by name: a wanted rune (as now), a stage's `buy` whose
  `when` holds (two Mithril Rings: 40,000 once a Cultist Cloak is held), an expansion due under its cap. Each
  reserve is a line of `marketState` and of the page's market card: the name, the gold, why.
- A purchase's why names the reserve that refused it, not "the floor".

## D. At the cap the raid kit's kills are the capped fighters'
- In `ORDER.cap` the kill leaves of the raid's kit (today the chicken for the eggs; whatever 083 adds) and of a
  spawn's stock stand with `kit`, before the objectives, the trainings and the task. The hunter's rule holds for
  them: a worker takes such a kill only where no capped fighter that is on is admitted or free (in the party, at
  an event); `supplierSec` prices it at the capped fighter.
- Gathers stay the workers' (the glowstem, the algae, the nettle, the sunflower): a capped fighter gathers only
  a gate's leaves, as now.
- The kit's stock is dated: with a window within 36 hours its kill leaf goes before the level-40 kit's.

## E. The master_ on stage 5's list (read-only)
The 14-day road from the live World, twice: `stage.json` as it stands, and with the four master_ off stage 5's
list. For each: the points by day, each worker's hours on a level-50 resource (swordfish, palm, adamantite,
torch cactus), the gathering levels by day, the lane tools made or not, what the hours go to instead. The
planning chat decides from it; nothing is changed.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further).
- The day's purse and a purchase's cap stay Alex's numbers (50,000 and 20,000). No buy order is placed and
  nothing is sold on the exchange.

## The proof
1. Checks, red before the change (show it):
   - A: two admitted lines and a purse that pays one — the better is bought whichever was seen first; the worse
     waits with the why naming the better; alone, each is bought.
   - B: the Jasper line with and without a capped fighter on.
   - C: 26,725 gold, nothing reserved — 21,725 spendable; a cloak held — the rings' 40,000 named and kept, a
     Lizard Skin order refused by that reserve; a wanted rune as before; the fares paid from above 5,000.
   - D: First at the cap on its task, the kit 2,496 chickens short — First takes the chickens, Second its own
     lane; First in the party or at an event — the worker hunts; a glowstem leaf stays Third's.
2. The live plan lines from a zero-call scratch service on the live World (the copy named): each character's
   step and why; the market's lines (wanted, reserved, refused and why); the raid kit's needs with their hunters
   and hours, and the hour the stock for the next window stands.
3. E's two roads, a table each.
4. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory (the market card); the
   reference follows: `docs/arch/planner/money.md`, `docs/arch/planner/order.md`, `docs/arch/planner/needs.md`,
   `docs/arch/ui.md`, `docs/arch/checks.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they
   differ from `HEAD`), then `084: gold by worth, the floor, the cap's hands` (this task with it).

## Report
`tasks/084-gold-order-cap-hands.report.md`, **at most 60 lines**: Summary (A to D as built, B's verdict; the
week's table of purchases; E's two roads side by side; the checks red and green; the gate's line; **restart
needed: yes**) · Decisions for Alex · How Alex verifies (after the restart: the market card's reserves; a capped
fighter on chickens while the kit is short, Second back on its lane; no coin material bought for gold) · Files.
