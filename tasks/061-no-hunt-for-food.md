# 061 — No hunt for food: the kitchen cooks what the bank and the fishing lane bring

Read first: `docs/arch/planner/order.md` (a worker's order, rules 2–5, 8, 10, 13; the guards: the cooking holder
hunts nothing), `docs/arch/planner/food.md` ("The kitchen", "The fighters fight fed"),
`tasks/060-food-table.report.md`, `tasks/055-fed-first.report.md`, `docs/decisions.md` ("Food and potions").

## Why
Alex, 11-30, on 060's table: the food rule goes — "we lose time and the fleet does not develop; the main thing is
the development of the key skills". What 060 measured: the fighters burn 104.6k HP an hour; all three workers' whole
time on their best rows brings 63% of it, so the stock never passes the 3 h burn and since 055 the workers do food
only; a worker's second buys 0.4–0.7 of a fighter's (resting heals 10–12 HP a second, the best chain 7.7 HP a
worker-second). On the board the fighters at 45–48 carry no food in 295 of 467 reads, and every fleet of our shape
holds a fisher at 38–50; ours stands at 24.

So: the workers' hours go to the stage's crafts and gathering numbers. The fighters eat what the kitchen has and
rest for the rest. The chat's estimate is a fighter about a third slower (about 60k XP a day, the plan's target).

## Where this starts
The top of `origin/rework`: `060: the food table` — name it. The working tree may hold the planning chat's files
(`docs/state.md`, `docs/decisions.md`, `tasks/061-no-hunt-for-food.md`): they are not yours, leave them as they are.

## What is
- A worker's rule 5 (055 A): under the 3 h burn a worker's food step — a hunt, a gather — goes before `gate` and
  `tool`. Its rule 8 takes the kitchen's ask's field leaves (`Candidate.fed`; task 038) before `train` and `need`,
  and with `KITCHEN` rule 10 holds the road's food need.
- On 11-30 (the digest; 060 B): 23 of the workers' 39 hours run were the fighters' food — Second 3.7 h at the wolf
  and 2.8 h at the trout, Fourth 5.5 h at the wolf (3.3 HP a worker-second as run); the gearcrafting training ended
  empty at 15:39 for want of a drop nobody was free to hunt.
- Fishing is Third's lane (24, the stage's number 45). Second (24) fished beside it: by the Worlds of 00:00 and
  12:54 Second took 10.3k fishing XP and Third 2.6k.
- Third, the cooking holder, hunts nothing while its fishing is under the stage's (`pick.ts noHunt`, task 048) and
  fishes at rule 8.
- 055 B (a piece the bank feeds is made right after the cook), the cook behind a hungry fighter, the cook ahead and
  `noCookAhead` are as built.

## A. No step for food alone
- Rule 5 goes: its place in the order, the rank of the free workers, its why, and what only it used.
- The kitchen's ask opens no field leaf: no kill and no gather is taken for the fighters' food — not at rule 8, not
  as the road's food need, not by a fighter, not in any tier. A candidate whose only reason is the fighters' food
  is no candidate, unless it is a cook step.
- What the kitchen still does, unchanged: the cook behind a hungry fighter; the cook ahead while the cooked stock is
  under the burn; `noCookAhead`; 055 B; the fighters' shares and takes; a worker's kill sent with no food under the
  burn.
- The raw comes from the fishing lane (B) and from what other work drops beside it (beef with a need's cowhide,
  chicken with the eggs). Nothing asks for more.
- The fighters' side is as it is: with less food a step rests, and the pick is priced with the food it has.
- What this leaves dead goes with it — code, a switch, a check's case. The report lists it. `FOOD_FISHING`: say
  whether it still decides anything; if not, it goes too.

## B. Fishing is a lane, and its holder's alone
- Third keeps it. Second and Fourth fish nothing: no fish leaf is theirs.
- Third fishes as a miner mines: to the stage's `gathering.fishing`, on the node that gives it the most fishing XP an
  hour at its level (the trout now, the bass from 30, the salmon from 40), a chunk a step, whatever the kitchen's
  stock holds. The fish is banked and the cook cooks it.
- Its place in Third's order: after the cook, a piece the bank feeds, the gate and a tool — as its rule 8 is now.
- Third's hours are shared between its lanes under the stage's numbers — fishing, alchemy (its batch and its
  plants), the gearcrafting train step: none of the three stands still for a model day. If the order as it is
  already shares them, nothing is built for it; if fishing takes every free hour (or never gets one), build the
  simplest share that holds — a turn each by the chunk is enough — and say which.

## C. The proof
1. Checks. `check-fed-first` becomes the new rule's check, on 055's World
   (`scripts/fixtures/world-2026-11-30-1254.json`) and on one with the stock at zero: no worker takes a kill or a
   gather for food; Second's and Fourth's next steps are the gate's leaves, a tool, a piece or their lanes; the cook
   still cooks the banked raw; Third fishes, and Second does not. The cases that tested 055 A go; red on
   `origin/rework`'s top before the change: show it.
2. Six days by the forward model from the live World (as 055's `gc-before` / `gc-after`), before and after, one
   table: each fighter's combat 45 and 50, its XP a day and seconds a win; gearcrafting 35 and 36; fishing 30; at the
   end of the six days the levels of weaponcrafting, jewelrycrafting, alchemy, mining and woodcutting; each worker's
   hours by purpose (food, the gate, a tool, pieces, training, its lanes, coins, the rest).
3. Three things must hold in "after": no worker-hour on food but the cook's; each of Third's three lanes moves on
   every model day it is under its number; no fighter's road strands for want of food (it rests and goes on).
4. The live plan lines from a zero-call scratch service on the live World: each worker's next step and its why.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/order.md`,
   `food.md`, `core.md` (a switch that went), `docs/arch/checks.md`; `check-docs` green.
6. One commit, staged by path, pushed: `061: no hunt for food`.

## Report
`tasks/061-no-hunt-for-food.report.md`, **at most 50 lines**: Summary (A, B, what was deleted; the table of C.2; the
three of C.3; the gate's line; **restart needed: yes**) · Decisions for Alex · How Alex verifies (after the restart:
the whys to look for, and what the next digest's rule tables should show) · Files.
