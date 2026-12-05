# 087 — The emperor's spawn is fought, a member goes fed, the crafts reach 40 one at a time; the road past 40 read

**After 086. Medium: one defect found and fixed (A, dated — the next cult of darkness), one take fixed (B), one
order built (C), one table read (D). The raid's windows (12-05 and 12-06, 21:00 UTC) are not touched.**

Read first: `docs/arch/planner/events.md` (the members of a live spawn, one stock for a member's take, an event's
fight has its stock), `docs/arch/planner/order.md` (a fighter at the cap: rule `kit`, "among the gates"; a worker's
rule `gate`), `docs/arch/planner/training.md` (the picker, `supplierSec`), `docs/arch/planner/food.md`,
`docs/arch/planner/stage.md`, `tasks/079-the-emperors-potions.report.md`, `tasks/080-first-the-level.report.md`
(B, C), `tasks/084-gold-order-cap-hands.report.md` (D), `logs/journal/2026-12-04.jsonl` and `2026-12-05.jsonl`
(the `event`, `int-end`, `step` records), `logs/raw/2026-12-04/23.log`.

## Why
- **The emperor, 12-04 23:13 UTC** (`logs/raw/2026-12-04/23.log`, line 524): cult of darkness up for an hour, the
  demand 1 kill for cult_destroyer, 24 shards, the cloth of two gates — "members: none; not: First — gate: no
  admitted win, … Fifth — gate: no admitted win" at every poll for 43 minutes, then "too far". Both fighters stood
  at 50 (Fifth since 19:38). The stock asked that evening: "Enhanced Health Potion ×200 for the Cultist Emperor's
  spawn (… ~56 kills), brewed by Third — 0 held of 200" — Fifth's chickens for its eggs at 20:24 (1,052) and 22:05
  (444), First's at 21:07, Fifth's again 12-05 05:22 (1,052; "1,248 actions short"). **Nothing was brewed, and from
  07:00 UTC 12-05 no line names the stock**: `logs/digest/needs.json` is empty since 08:58, `logs/status.json`
  `stage.asks` is empty, the outlook still expects cult_destroyer today (18:20 UTC). An Enhanced Health Potion
  (alchemy 45) is 2 Glowstem Leaf, 1 Egg, 1 Magic Sap, 1 Enchanted Mushroom for two: 100 Magic Sap and 100
  Enchanted Mushrooms for the stock. 079's plan on its 50-World was Air Res and Earth Res, 162 each, 90%.
- The platelegs, the Bloodblade, the cloak and its_malefic all stand behind this fight (`docs/decisions.md`: the
  kit's order). A spawn missed is about nine hours.
- **A member's food, 12-05** (the journal's `int-end` of corrupted_ogre): 08:19 — First went "with 16 Cooked Wolf
  Meat", fought 81, rested 1,333 s of 3,643 (37%); Fifth "with 65 Cooked Porkchop", fought 90, rested 647 s (18%).
  10:09 — First "with 2 Cheese", Fifth "with 7 Cooked Beef". The bank held Cooked Bass all morning: Fifth's task
  step of 07:04 took 106, of 10:08 76, Fourth's cyclops step of 10:12 89.
- **The crafts** (`logs/digest/days.md`, 12-05 10:05): weaponcrafting 36 at 34.6k XP a day, gearcrafting 38 at
  16.1k, jewelrycrafting 39 at 41.6k — all three creep at once. To 40 they lack 118,464, 63,821 and 28,571 XP:
  about 97, 52 and 23 runs of a level-30 recipe (1,220 XP a run; ours of 12-04: the Elderwood Staff 1,222, the
  Royal Skeleton Ring 1,213, the Gold Platelegs 1,259).
- **The board** (the chat's reading of 132 reads, 12-05): no other way to train a craft exists there. The steep
  lines of the Roads view are a stock crafted in one sitting — ShadyBliss weaponcrafting 31 → 40 in one read's
  four hours, 272,334 XP = about 222 Elderwood Staffs, the account's recycling counter +214, 52 character-hours at
  the cyclops in the two days before. A level-30 recipe pays the same XP a run from 31 to 41; a level-40 one about
  1,800, a level-45 one about 1,950. Our craft XP a day over 10.5 days (85k, three lanes) is the first six's (52k
  to 120k). What differs: the fleet feeds one craft to its next gate, then the next; and most of the board's
  crafts at 40–44 have stood there 5 to 12 days — the level-40 recipes ask drops of monsters of 35–45.
- Ours of those today (`logs/status.json`, First's why): "Hellhound Collar — none on sale; … Orc Bone: no source of
  ours".
- **Alex, 12-05**: one task for the night's findings and the board's; the crafts go to 40 one at a time.

## Where this starts
The top of `origin/rework`: 086's commit (`d955b87`, the running service's, up 16:43 UTC 12-04) or later (085b's)
— name it. The working tree holds the planning chat's files (`docs/state.md`, `docs/decisions.md`, this file).
Every proof on the live World names its copy (the newest `log` line's time, the gold, each fighter's level, the
eggs, the potions held).

## A. The emperor's spawn is fought
1. **Found first, on the copy** (in the report, with the lines): what plan `brewedPlan` names for First and for
   Fifth at the emperor today and its win; what named Enhanced Health Potion ×200 on 12-04 and why the Air Res /
   Earth Res plan of 079 is not it; where the stock went after 05:22 UTC 12-05 (the need closed, the plan
   changed, the eggs taken by the raid's Greater Health, an ingredient with no source) — one cause, shown.
2. **The rule**: while a listed objective or a listed piece has open demand at an event's monster and a capped
   fighter is on, one of the two holds at every decision — a capped fighter is admitted with what the fleet holds
   now, or a stock is asked (`stock:<potion>`, rule `need`'s first tier) with a chain the fleet can walk. A plan
   whose potion has a leaf with no source of ours now (an event's node, a level-50 resource not reached) is no
   plan: the next one that admits is taken (the res potions). The raid's kit and a spawn's stock that share a leaf
   (the egg, the glowstem, the maple sap) are both served: the dated one first, the other stays open.
3. **At the spawn** a capped fighter that wins at the floor (`risk.minWin`, 75%) with the potions held is a
   member, with the kills its stacks buy — a stock short of its number shortens the hour, it does not close the
   gate. Alex, 11-23: a fight at 75–80% is taken; no over-insurance.
4. **Never silent**: with such demand open and neither a member possible nor a stock asked, the Stage card's line
   for the event and the digest's "Trouble" say what the fight waits for ("the Cultist Emperor waits for: Air Res
   Potion 0 of 162 — nobody asks it"). A `defect` record in the journal, one a day an event.

## B. A member goes fed
- Found first: what gave First 16 Cooked Wolf Meat and then 2 Cheese with Cooked Bass banked (`events.ts
  stockWorld`, `consumables.ts takeOf`, the reservations of the steps underneath, the food its set's solve chose).
- The rule: a member's food at a spawn is taken from every food the bank holds that its loss covers, best heal a
  second first, up to half its bag for the spawn's kills; a food reserved by a step that the trip itself
  interrupts (its own step underneath) is its own. The line names all of it ("with 60 Cooked Bass and 16 Cooked
  Wolf Meat").
- Nothing is cooked, fished or hunted for it (061 holds): with the bank short it goes and rests, as now.

## C. The crafts' gates in one order
- A stage field `gateOrder` (a list of gear crafts; the planning chat's). Stage 5 will carry
  `["jewelrycrafting", "gearcrafting", "weaponcrafting"]`; left out, today's rule (the craft more listed pieces
  wait on first).
- Where several trainings stand under a gate (a level a listed piece waits on), the supply of the first on the
  list that is still under its gate goes before the others' — for the capped fighters (rules `kit`, `train-kill`,
  `gate-gather`: it replaces the count of pieces in "among the gates") **and for the workers** (rule `gate`): a
  worker other than a later lane's holder serves the first gate's leaves; a later lane's own leaves wait while the
  first has a leaf this character can take. At an event's spawn nothing changes (a drop is taken while it is up).
- A lane's holder still runs its own train step whenever the bank covers a batch, and keeps its gathering lane
  and its dated work (the raid's kit, the kitchen, a stock) as today: the order moves the fleet's free hands, it
  stops no craft.
- The market serves the first gate's lines before the others' at equal worth; the floor on worth holds.
- The Stage card's skills row marks the gate in hand ("jewelrycrafting 39 → 40: the gate in hand, 23 runs").

## D. The road past 40 (read-only)
From the copy, for each gear craft, levels 40 → 45 and 45 → 50 (about 113 and 130 runs before recycling): every
recipe the picker may take, each drop's monster, and for First and Fifth today — admitted with the gear alone,
with the potions Third brews, in the party of three, or not (the win, the seconds a win); the kills and hours of
the level; what the picker takes and its hours; which monsters open with the Mithril Platelegs worn, and with the
whole listed kit. One table a craft, then five lines: the cheapest road today, what blocks the rest, what the
platelegs change. The planning chat decides from it (a stock ahead, the kit's order); nothing is built.

## Rules
- `stage.json` is the planning chat's: not edited; a proof uses a scratch copy with `gateOrder`. The report gives
  the line.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted when the
  task ends.
- 061 holds (no hunt for food); 080's "first the level, then the bill" holds; the purse, the floor and the
  reserves stay as 086 left them.
- **The raid is not changed.** The party's kept potions (`stage.json` `potions`, the raid's kit: Greater Health,
  Health Splash, Air Res) stay out of the emperor's plan, of a spawn's stock and of a member's take; a capped
  fighter is no member of a spawn that ends after a listed raid opens (as today); B's food take leaves the
  raid's members their plan's food.
- Nothing heavy runs between 20:30 and 22:15 UTC (the raid's pull and window, 12-05 and 12-06): `npm run check`
  whole and the forward roads start before or after — the live service shares the machine.

## The proof
1. Checks, red before the change (show it):
   - A: `check-emperor` — the live copy's World at a cult of darkness spawn: a capped fighter is a member, or a
     stock with a walkable chain is asked and the line says what it waits for; a plan with a sourceless leaf is
     passed over; the raid's kit inside 36 h and the emperor's stock both open on a shared egg; a stock half held
     — the member goes with the kills it buys.
   - B: `check-event-stock` — Cooked Bass ×200 banked, First's step underneath reserving 100: First's take at the
     ogre's spawn is bass up to half its bag; an empty bank — it goes and rests.
   - C: `check-gate-order` (new) — the three crafts at 36, 38, 39 with the list: First's and Fifth's `kit` leaf
     and Second's and Third's free hands are jewelrycrafting's until Fourth stands at 40, then gearcrafting's;
     Fourth's own train step runs when the bank covers a batch; the raid's kit inside 36 h still goes first; with
     the field left out every decision is as on 086.
2. The live plan lines from a zero-call scratch service on the live World (the copy named), the scratch
   `stage.json` with `gateOrder`: each character's step and why; a cult of darkness spawn assumed up — the plan
   line with its members and their takes; a corrupted ogre spawn — the members' food.
   The raid's lines on the same copy and the live `stage.json` (the kit's needs and what is held, the members,
   the pull, each member's take), on 086's commit and on this task's: the same, shown side by side.
3. C on the forward model, 7 days from the copy, with and without `gateOrder`: the day each craft stands at 40,
   the day the platelegs are made and worn, the points by day, the 50s' hours by rule.
4. D's tables.
5. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory (the Stage card); the
   reference follows: `docs/arch/planner/events.md`, `docs/arch/planner/order.md`, `docs/arch/planner/food.md`,
   `docs/arch/planner/stage.md`, `docs/arch/ui.md`, `docs/arch/checks.md`, `docs/arch/checks-cap.md`;
   `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they
   differ from `HEAD`), then `087: the emperor's spawn, a member's food, the gates' order` (this task with it).

## Report
`tasks/087-emperor-food-gates.report.md`, **at most 60 lines**: Summary (A's cause and the rule as built; B's
cause and the rule; C as built and the `stage.json` line; the 7-day roads side by side; D's tables and five
lines; the checks red and green; the gate's line; **restart needed: yes — not inside a raid's window**) ·
Decisions for Alex · How Alex verifies (after the restart: a worker's or a 50's why naming the emperor's stock,
or the next cult of darkness line naming First and Fifth as members; an event line with Cooked Bass in a
member's take; the Stage card's "the gate in hand") · Files.
