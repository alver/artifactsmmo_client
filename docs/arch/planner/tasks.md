# The planner: tasks and coins

## A fighter's task (`tasks.ts`)
- Coins are no limit: they are earned by doing tasks (task 027d).
- A fighter holds a monsters task: its kill step (an objective, a level or supply) starts with a `task-visit` item at
  the master when it holds none or a finished one — turn in, take one; an items task is cancelled there for a coin
  (`tasks.ts startVisit`) — the walk in the step's hours (`tasks.ts visitSec`). A party's step makes no visit.
- Its kills count for the task whatever the fight is for; the held task's monster joins `pickMonster`'s ×1.25 bonus,
  so of near-equal fights the task's wins.
- A worker holds no task by this rule, only one whose step works the coins (below) or its free hours' (next); `startVisit`
  does not ask the role, its callers do.

## A worker's task (rule `task`, `decide.ts rank`'s `tasked`)
- In the fallback's place, nothing wanting its product (`docs/arch/planner/farm.md`), while an achievement whose objective is
  tasks done is open: the capped fighter's standing step (`coinCand` with no parent) — a visit to the master where it holds none
  or a finished one, else the held task's kills, turned in at the step's end — "worker, its free hours: its monsters task, …;
  nothing asks its Maple Wood". Fed from the cooked stock above the fighters' day, as its lone fight.
- It pays no fare. A dead task — one it is not admitted to, one behind a fare or one of more than `TASK_FREE_H` (12 h of kills: the
  potions' monsters) — is cancelled for one coin at the master and another taken (`coinCandFor`'s `dead`: the visit a capped
  fighter's, "cancels task 0 of 196 Desert Scorpion for a coin (not admitted to Desert Scorpion) …; 1 of 3 cancels today") while the
  bank keeps `COIN_FLOOR` (`stock.ts available`) and the coins the decision's needs ask, at most `MAX_CANCELS` (3) a UTC day
  (`World.cancels`: the journal's `step` records with a `cancel`, `state/income.ts cancelDay`; the forward model's own count); else the
  fallback, as long as it is held. A task it can finish is never cancelled; a held items task is left alone.

## Items tasks from the bank (rule `task`, its first branch)
- One worker at a time holds them (`decide.ts itemsHolder`): one whose running step works them, else of the workers at rule `task` (the
  one deciding there, those whose running step is the rule's) the one whose pool the bank fills best (the share of its draws, below; a tie
  to the more tasks an hour, then the name); none where the bank fills no draw of theirs. A worker busy elsewhere holds none. Not on the island.
- The pool (`tasks.ts itemsPool`, a guess: the game's docs state none for `task/new` at the items master): every items task of
  `public/data/tasks.json` whose `skill` the character holds at the task's `level` or above — a woodcutter of 50 with its other skills
  under 30 draws from 29: 14 of woodcutting, the rest the low tasks of the others. The fake draws from the same model (`scripts/harness/fake.mts`).
- What the bank fills (`tasks.ts itemsFill`): of each code of the pool, what `available` leaves above what it keeps, then its one craft
  (`itemsMade`: a plank or a bar — woodcutting's or mining's — of a lane the worker holds at the recipe's level; nothing is cooked or
  brewed) from the bank's materials, what that craft may make passed on as `make`. Kept (`decide.ts taskKept`): all of a code it never
  trades — a leaf of a listed piece nobody has made yet (`bank.ts unmadeLeaves`, as the tidy keeps it), a food, a raw the kitchen cooks
  into one (the fighters' day) and a potion (a belt's) — else the stage's `taskKeep` on top of what the open parents, the brews (a listed
  potion's inputs: the glowstem leaf, the torch cactus flower) and the objectives' inputs keep (`consumables.ts parentMats`) or this
  decision's needs ask (`askedOf`): the surplus is traded.
- Its rate (`tasks.ts itemsRate`): `share` the pool's draws filled at their mean quantity; a task's seconds — a filled draw's
  bagfuls (a withdrawal, the walk to the items master and back, the trade; a craft's runs and the workshop's walk), its turn-in and
  next draw, plus the draws given back ((1 − share) ÷ share a task: the cancel and the next draw) — or the measured mean (`task:items`,
  three steps); coins a task: its coins less the draws given back — negative where few draws fill, so the coins bound the rule.
- Taken where its tasks an hour beat its monsters task's (`tasks.ts monstersHours`: a fresh draw's hours) and either the held items
  task is filled or a coin can give a draw back: the coins above `COIN_FLOOR` and those the needs ask — they bound the draws;
  `MAX_CANCELS` counts none of them. A held monsters task whose kills left take less than an items task is finished first (its kill
  step without the visit: "finished first: …, the items step turns it in"), else given back for a coin (`items.cancel`).
- The step: `src:tasks_coin`, `work: { kind: "task", items: { fill, coins, cancel?, make? } }`, as many tasks as a chunk holds — "worker, its
  free hours: items tasks from the bank: 17 now (1.5 h): holds no task; the bank fills 5 of its pool's 29 (…), a draw it does not
  fill given back for a coin (33 above the floor and the needs); 11.7 tasks an hour against its monsters task's 1.2, -1.0 coins a task".
  It compiles to [deposit-all, `task-bank`, deposit-all] (`docs/arch/runner.md`).
- The forward model counts an items step's tasks and coins only at the measured seconds (`task:items`, three steps); before that it
  counts none (its hours pass) — a held task it gives back costs its coin, and it ends holding none.

## Coins a bill lacks
- They are one supply leaf, `src:tasks_coin` (`supply.ts billOf`), priced as `cost.ts codeSec`'s coin: a task's seconds
  (measured, else `TASK_SEC` 1.95 h) ÷ `COINS_PER_TASK` 3.69, the mean coins a task pays (`public/data/tasks.json`).
- With no fighter on, coins are out of reach: "tasks coins: N of M".
- The step (`decide.ts coinCand`): the kills of the held monsters task, a chunk at a time, the step that finishes it
  turning it in (`visit` at its end: [reset, fight, task-visit, deposit-all]); a visit alone where it holds nothing to
  work (none, a finished task, an items task, or one the cancel rule drops).
- A fighter's only where its held task's monster is its XP pick (the coins ride on the pick), else a worker's while no
  fighter's held task is its pick (`rides`) and no fighter at the level cap is on; the rules that take it:
  `docs/arch/planner/order.md`.
- A fighter at the level cap takes it in its rules `kit` and `train-kill` wherever its task is, and with nothing asked
  works its monsters task as the standing work (rule `task`: the same step with no parent short, "its monsters task, the
  standing work"), the cancel rule below holding — whether or not `tasks_coins_fan` is listed. Its kills left are whole (the
  forward model counts a drop's kills by expectation: 224.6 of 225 is one kill and the turn-in).
- The others' steps that turn a task in count its coins in flight (`tasks.ts coinsInFlight`).
- `COIN_FLOOR` 5: the coins the bank keeps from a purchase (`stock.ts floor`) — a cancel a character (task 046).

## Cancel (`tasks.ts cancelOf`)
- Only where a task is worked on purpose (`src:tasks_coin`, the filler `tasks_coins_fan`, a capped fighter's standing
  task), at the master before the work: the character is not admitted to its monster, or its hours left exceed a fresh draw's
  hours V plus a coin's ("cancels task 0 of 298 Orc for a coin (2.2 h left, a fresh draw 0.9 h + a coin 0.5 h)").
- A fresh draw (`tasks.ts drawHours`): the monsters tasks at or below its combat level (the game's rule as read: its docs
  state none), each at its mean quantity and the character's seconds a win, a bad draw given back as this rule gives it back —
  V = the pool's mean of min(its hours, a coin's + V), one it is not admitted to given back; solved as the least over k of
  (the k shortest's hours + (n − k) coins) ÷ k. A pool with a few draws of hundreds of hours (the potions' monsters) keeps
  V near the short tasks' (a level-50 fighter's: about 0.9 h, given back over about 1.4 h).
- Its coin (`tasks.ts coinFor`): for a need's coins short (its own `src:tasks_coin` step) any coin in the bank; for the
  standing task and the filler one above `COIN_FLOOR` and the coins the decision's needs ask (`decide.ts askedOf`), as a
  worker's dead task's — the draws never eat a listed piece's coins; kept so, the step says it ("kept though 9.0 h left, …:
  the coins are kept (63 banked: 5 the floor, 58 the needs ask)"). A running cancel holds its coin from the others'
  decisions (`stock.ts reserved`), so two decisions in a row spend one. The runner pays with one in the bag, else withdraws one
  (`queue.ts cancelTask`). A capped fighter has no count a day (a worker's `MAX_CANCELS`).
- A held task nobody works is never cancelled.

## The forward model and the runner
- The forward model throws no dice (`tasks.ts playVisit`): the fleet's n-th draw (`World.drawn`) takes the pool's task
  n × 0.618… (mod 1) of the way through it, by level, at its mean quantity (`tasks.ts drawOf`: a Weyl sequence, so the
  draws spread over the levels as dice do); coins are banked and `task:` counted at a turn-in.
- The runner's `task-visit` (`state/queue.ts`): a finished task turned in, the step's cancel while it is the task held,
  a monsters task taken when none is held; `cancelTask` is shared with the dead-end cancel (`docs/arch/runner.md`).
- Neither reads a role.
- Checks: `check-tasks`, `check-draw` (V on the copy of 12-22, the coins kept), `check-cap`, `check-only-hand`, scenarios `task-visit`,
  `items-task` and `items-task-floor`, `check-stay-eats` (4: the holder at rule `task`, what is never traded).
