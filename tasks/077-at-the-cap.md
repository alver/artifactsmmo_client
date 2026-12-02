# 077 — At the cap: the fighters hunt for the crafts and work their tasks; the crafts reach the kit

**Dated: First reaches 50 about Sat 12-05 02:00 UTC, Fifth about 13:00 (the whys of 12-02 16:30); stage 5 is in force
from then, and the raid's window of Sat 21:00 UTC is the first at the cap. Medium.**

Read first: `tasks/074-stage-5-rehearsal.report.md` (A's oddities, B's sums, D.2 and D.4) and its table
`tasks/074-stage-5-rehearsal.points.md`, `docs/arch/planner/order.md` (a fighter's order, rule 10 `free`; the
guards), `docs/arch/planner/training.md` (the picker, `supplierSec`), `docs/arch/planner/tasks.md`,
`docs/arch/planner/needs.md` (the gating craft), `docs/arch/planner/stage.md`, `docs/arch/planner/bank.md` (the
tidy), `docs/arch/planner/money.md`.

## Why
- **At the cap a fighter does a worker's work.** It has no XP pick, so every step is the `free` pass, which turns its
  role's filters off. In 074's 14-day road the two 50s spent 45% of their hours on obsidian bars for a 2-point
  achievement, 39% on the tasks filler and the rest on gold ore; neither stood at a boss. The road made +27 points
  (59 → 86). The board's capped accounts made 17 to 44 in five to ten days (074 C).
- **What stands before the next points is the level-40 kit, and the crafts under it did not move**: weaponcrafting
  32 and gearcrafting 36 flat for 14 days, jewelrycrafting 38 → 40; Second got no weaponcrafting step at all. The kit
  takes the orc, the cultist alchemist and the emperor from 0% to 100% (074 B: 10 points alone); the Cultist Cloak
  opens the lab, the lab opens Rosenblood's house (7 points, and 808 XP a fight for the party's third) and the
  alchemist's dark essence (the mithril rings).
- **The kit is made of what a capped fighter brings.** Most of its drops are monsters the fighters win now (goblin,
  goblin guard, wolfrider at 100%, the bat at 83%; cyclops, bandit lizard, imp, owlbear, vampire); the hellhound's
  and the orc's wait for the first pieces. Both swords, the helms, the platebody and the mithril boots also take
  tasks coins — astralyte crystal 12, prime fabric 14, jasper crystal 8, magical cure 8: 24 to 40 coins a piece —
  and so does every weaponcrafting recipe of level 35 (`public/data/items.json`, `npc_items.json`).
- **The board does it this way.** uaprsf/frtCraft: 1,764 task kills for the crafter while its crafts went 41/46/40 →
  50/50/50 (11-22 → 11-30). A craft from 31–33 to 40 is 150–280k XP and one to seven days on the board
  (`logs/board/derived/summary.json`: weaponcrafting ShadyBliss/Shady3 and br_lemes/br1 in a day, _zero_/Zero three,
  Turbofish/Dorothy six, Alrick00/Astrid seven; gearcrafting krolov/Karina and automode/daemon three); Second makes
  13–19k weaponcrafting XP a day.
- The rules that kept a fighter off these kills ("no fight without XP", "a training's kills are the workers'") were
  made for a fighter that loses XP by them. At the cap it loses none (the planning chat, 12-02; `docs/decisions.md`).

## Where this starts
The top of `origin/rework`: 076's commit — name it. The working tree holds the planning chat's files: `stage.json`
(**stage 5 now lists its `pieces` and `achievements`**, written 12-02 on 074; `party.runes.healing_aura_rune` stands
at 1 until D is live), `docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`, this file.
074's scratch is in `D:\Temp\ammo-074` (`mkworld.mts` → the 50-World, `seed.mts`, `svc.sh`, `raid-mock.mjs`,
`road.mts`; its worktree is brought back as its report's last lines say). Use it; build a fresh 50-World from a new
copy of the storage and name the copy (the newest `log` line's time, the gold, the fighters' levels and XP).

## A. A fighter at the cap
For a fighter whose combat level is the cap, in whichever stage is in force. A fighter below the cap decides as
now, the `free` pass with no fight admitted included.
- **It stays a fighter**: a fighter's candidates only — no gather, no smelt or craft, no worker's leaf, no filler
  but its own task. The no-XP guard has nothing to guard.
- **Its order**, the why "fighter, at the cap: …":
  1. `first`, `market`, the raid and the party's first kill, an event that can still pay: as now.
  2. **The kit's kills**: a kill leaf (and the tasks coins) of a listed piece, of a tool, and of the training a
     listed piece waits on (rule `gate`'s leaves).
  3. **A listed objective's kills** it is admitted to (a kill or a drop objective), today's scoring.
  4. **The other trainings' kill leaves** and their coins.
  5. **Its monsters task**, the standing work: the held task's kills a chunk at a time, turned in, the next taken —
     the coins step, worked on purpose (the cancel rule of `tasks.md`), whether or not `tasks_coins_fan` is listed.
- **It is the hunter.** A worker takes no kill leaf that a capped fighter that is on is admitted to (the
  `TRAIN_HUNT` guard's shape, whatever that switch says), and `supplierSec` prices such a kill at the capped
  fighter's seconds: the picker sees a recipe as it will be supplied. The cooking holder's and the one-hunter rules
  stand among the workers for what no capped fighter takes.
- The party's boss after its first kill (rule 8) is left as it is: the next task's.
- If rules 2–4 can starve rule 5 of the coins rule 2 asks, say how the order answers it (the coins are rule 2's own
  leaf); do not add a share rule.

## B. The crafts move
- Say why Second had no weaponcrafting step in 074's road: on the 50-World at weaponcrafting 32 with stage 5's
  lists, the picker's candidates and each recipe's verdict. Then, with A, the training has a recipe: a recipe's
  coins are a supply in reach at the capped fighters' task rate, its kills at their seconds. If the cause is
  another, fix that cause and name it.
- Say the same for Third's gearcrafting (5 h in 14 days beside 154 h of fishing): which rule gave the turns away.
  Rule `gate` already ranks a craft a listed piece waits on as that piece; if the cooking holder's turn rule (061)
  hides it, the gating craft's train step is taken in any turn once its batch is banked.
- No new rule for the workers beyond these; no change to `stage.json`.

## C. Three things read on the 50-World (a paragraph each; a fix only where it is a line)
- **The raid**: with a window open, is it pulled under 075? 074 saw it dropped for a kit of 60 Earth Boost Potions,
  none held (which commit did 074's worktree stand on?). The plan's sets and potions at 50, p, the damage.
- **The tidy**: its margin is 40 with the fighters at 50, so stage 5 carries stage 4's whole list and the raid
  plan's gold_sword — the cap changes nothing. Say which of those old pieces a worker's set or the raid's plan
  still needs and which could leave the list, and what else the tidy lets go at 50.
- **The market**: would it buy a piece of stage 5's list on today's book, and which? A piece the fleet's own crafter
  makes within the stage's craft number is made, not bought (`docs/decisions.md`: only what the fleet cannot make;
  mithril rings are not bought). Say how the engine reads "cannot make" now; pin it by a check if it would buy.

## D. The salmon's stock is bought beside the runes' reservation (076's decision 1; do this first, it is a line)
- 076's proof: with an order of 100 at 2 the purse refuses the stock — "the bank's gold after it would not cover
  the floor, the fares, the next expansion and the party's runes (25,000)" — so 100 gold of salmon waits until
  about 45,000 is banked, and the raid's way in with it.
- `stockBuy`'s purchase counts the floor, the fares and an expansion due, not the runes' gold kept aside. Only the
  stock's: every other purchase keeps the reservation.
- A check, red first: 25,000 gold banked, the second rune wanted, an order of 100 at 2 — 50 bought; under the
  floor — refused. The planning chat then lists the rune at 2 again.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- If B's cause turns out larger than a day's work, stop on B and report it; A goes in alone.

## The proof
1. Checks, red before the change (show it): a capped fighter with a gather, a smelt and a filler candidate takes
   none; with a training's kill leaf a worker is also admitted to, the fighter takes it and the worker does not;
   with a listed piece short of coins, its task; with nothing asked, its task; a fighter at 49 and one with no
   fight admitted decide as before; `TRAIN_HUNT` off below the cap as before.
2. The 50-World, `stage.json` as it stands:
   - each character's plan lines from a zero-call scratch service;
   - a played day: each character's hours by kind — no fighter-hour on a gather or a bar;
   - **the 14-day road against 074's**: points by day (074: 59 → 86); the three crafts by day and the day each
     stands at 40; each kit piece's day made and day worn; the day the orc, the alchemist and the emperor are
     admitted; the tasks turned in and the coins earned and spent; each fighter's hours by rule (2–5 above);
   - what still holds the kit back at the road's end, in at most six lines.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes (the
   hero card's Why lists the cap's order); the reference follows: `docs/arch/planner/order.md`,
   `docs/arch/planner/training.md`, `docs/arch/planner/tasks.md`, `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `077: at the cap` (this task with it).

## Report
`tasks/077-at-the-cap.report.md`, **at most 60 lines**: Summary (D; A and B as built, or where B stopped; the road's
table against 074's; C's three paragraphs; the checks red and green; the gate's line; **restart needed: yes**) ·
Decisions for Alex · How Alex verifies (after the restart, once a fighter is 50: its why starts "fighter, at the
cap", no gather or bar among its steps, the tasks turned in a day, the crafts' levels on the Stage card) · Files.
