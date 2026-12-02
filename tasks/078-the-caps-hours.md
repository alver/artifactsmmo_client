# 078 — The cap's hours: weaponcrafting by coins and events, the gate's gathers

**Dated: First reaches 50 about Sat 12-05 02:00 UTC, Fifth about 13:00. Medium.**

Read first: `tasks/077-at-the-cap.report.md` (B's weaponcrafting, the road, "What still holds the kit", decisions
1–3), `docs/arch/planner/training.md` (the picker's candidates, an event's drop, the coins),
`docs/arch/planner/order.md` (a fighter at the cap, the hunter), `docs/arch/planner/events.md`,
`docs/arch/planner/tasks.md`.

## Why
- **077's road ends at 84 points on 12-16** (074's 86, HEAD's 74). The 50s give 93% of their hours to the standing
  task and bank 1,194 coins nothing asks for; of the kit only two Mithril Platelegs are made.
- **Weaponcrafting stays at 33.** At 32 the picker has four candidates and each takes an event's drop (the Demon Horn;
  the Lizard Skin of the Bandit Camp); the nine coin recipes are no candidates because their product is not recycled;
  every recipe of level 35 holds a cure or a crystal. 32 → 35 is 72,600 XP.
- **Gearcrafting reaches 40 on 12-07, three days after HEAD's road**: the 50s no longer mine its gold, Fourth does —
  83 h at 0 mining XP, off its lane.
- **The exchange does not sell the way out** (the book of 12-02): no sell order for a Demon Horn, an Echoless Bat Wing
  or a Malefic Cloth (bids only, at 28, 35 and 60), 8 Lizard Skins at 175, no sword.
- Settled (`docs/decisions.md`): tasks coins are no limit (Alex, 11-24), so a coin recipe is trained; at the cap the
  fighters are an event's members; a capped fighter with only its task left takes the gate's gathers (the planning
  chat, 12-02, on 077's decisions 1 and 3).

## Where this starts
The top of `origin/rework`: 077's commit — name it. The working tree holds the planning chat's files: `stage.json`
(the aura rune listed at 2 again), `docs/state.md`, `docs/decisions.md`, `docs/season-plan.md`, this file.
077's scratch is in `D:\Temp\ammo-077` (`mkworld.mts`, `road.mts`, `diag.mts`, `hold.mts`, `svc.sh`): use it, with a
fresh copy of the storage, named as 077 named its own.

## A. A coin recipe is trained
- A lane's recipe that holds a coin's material (a cure, a crystal, a fabric, or a piece made of one) is a candidate
  of the picker like any other, its coins a supply at a task's seconds — a capped fighter's while one is on.
- Its product is the training's own: recycled by the loop where the game recycles it (`autoRecyclable`'s guard is
  for gear the fleet keeps, not for a run's product), the coin material counted as spent; if it cannot be recycled
  it is banked and the tidy's. Say which it is, and what a run costs in coins either way.
- The picker's rule does not change (the fewest fleet-seconds an XP); an event recipe wins while the bank covers it.
- Say what the picker takes at 32, 33, 34 and at 35 → 40, the coins and the other materials a level, and where the
  road to 40 would stop again (a level-35 recipe's Strangold or Magical Plank: the bank's Strange Ore and Magic Wood).

## B. At the cap the fighters are an event's members
- While an event's spawn is up, a capped fighter admitted to its monster is its member for the drop a listed piece
  or a gating training asks (the Demon Horn, the Lizard Skin; the Echoless Bat Wing and the Malefic Cloth once it is
  admitted) — before its other steps, as an event is. A worker is a member only where no capped fighter that is on
  is admitted (the hunter's rule).
- The demand at the spawn is the road to the gate, not the level in hand: the drop for the runs to the craft level
  the listed piece waits on, and the listed pieces' own. The spawn's hour comes once in about 29.
- A listed objective's event (cult_destroyer, its_malefic) as now.

## C. A capped fighter takes the gate's gathers before its task
- Between rule 4 (`train-kill`) and rule 5 (`task`): a gather or smelt leaf of a listed piece or of a gating
  training that its skill allows (the gold of gearcrafting 36 → 40). Never a lane's gather, an objective's, a
  cook's or a filler. The worker that held the leaf goes back to its lane.
- The why "fighter, at the cap: the gate's gather: …".

## D. Read on the 50-World (a paragraph each, no code)
- **The kit's order.** For the cultist emperor, the cultist alchemist and the echoless bat, each 50 with the cap's
  amulet: the smallest set of stage 5's pieces that admits it at the floor, and what each piece of that set waits on
  (a craft level, a drop and its monster or event, the raid's coins).
- **Where the road's points come from**: the achievements done in the 14 days, each with its day.

## Rules
- `stage.json` is the planning chat's: not edited; a proof may use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- If A's recycle question needs a request to the game to answer, do not make it: bank the product and say so.

## The proof
1. Checks, red before the change (show it): at weaponcrafting 32 with coins banked and no event up, the holder's
   train step is a coin recipe; with none banked and a capped fighter on, the coins are the fighter's leaf; with an
   event's batch banked, the event recipe; a spawn up — the capped fighter is the member and no worker, the demand
   the road's; a gate's gold short and nothing above — the capped fighter mines it and the worker keeps its lane;
   below the cap all three as before.
2. The 50-World, `stage.json` as it stands: each character's plan lines; **the 14-day road against 077's** — points
   by day (077: 59 → 84), the three crafts by day and the day each stands at 40, each kit piece's day made and worn,
   the days the orc, the hellhound, the echoless bat, the emperor and the alchemist are admitted, the coins earned
   and spent, each 50's hours by rule, Fourth's hours on its lane.
3. The gate: `npm run typecheck`, `npm run check` whole, a UI build into a temp directory if the page changes; the
   reference follows (`docs/arch/planner/training.md`, `docs/arch/planner/order.md`, `docs/arch/planner/events.md`,
   `docs/arch/checks.md`); `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `078: the cap's hours` (this task with it).

## Report
`tasks/078-the-caps-hours.report.md`, **at most 60 lines**: Summary (A, B, C as built; the road's table against
077's; D's two paragraphs; the checks red and green; the gate's line; **restart needed: yes**) · Decisions for Alex ·
How Alex verifies · Files.
