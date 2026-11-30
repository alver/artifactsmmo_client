# The planner: tasks and coins

- **Tasks and coins (task 027d, `tasks.ts`; Alex: coins are no limit, they are earned by doing tasks)**: a **fighter
  holds a monsters task** — its kill step (objective, level or supply) starts with a `task-visit` item at the master
  when it holds none or a finished one (turn in, take one; an items task is cancelled there for a bank coin), its walk
  in the step's hours (`visitSec`); its kills count for the task whatever the fight is for, and of near-equal fights the
  task's monster wins (it joins `pickMonster`'s ×1.25 `bonus`). A worker holds none by this rule — task 033 (A.2): but
  one whose step works the coins (below). **Coins a need's bill lacks** are a supply leaf `src:tasks_coin` (`supply.ts
  billOf`, priced as `codeSec`'s coin) for a fighter: kills of its held task's monster a chunk at a time, scored as the
  parent, the step that finishes the task turning it in (`visit` end: [reset, fight, task-visit, deposit-all]) — a visit
  alone where it holds nothing to work; with no fighter on, task 017's wall and its text. **Task 033 (A.2; Alex: a
  fighter's level is a goal in itself)**: a fighter takes no step for coins on a task whose monster gives it no XP —
  `src:tasks_coin` is a fighter's in (3) only where its held task's monster is its XP pick (the held task's ×1.25 among
  the pick's bonus: the coins ride on the pick), else a worker's by today's rules for a worker's need (its tier by the
  leaf's parents) while no fighter's held task is its pick (`decide.ts` `rides`): the same `coinCand` — its held
  monsters task's kills, or a visit that takes one (`tasks.ts startVisit` no longer asks the role: its callers do) or
  cancels its items task for a coin (`cancelOf`); the forward model and the runner's `task-visit` read no role. A
  fighter's free pass (5) keeps its coins candidate. **Cancel** only where a task is worked on purpose
  (`src:tasks_coin`, the filler `tasks_coins_fan`), at the master before the work: not admitted to its monster, or its
  hours left over a fresh draw's mean hours plus one coin's (`cancelOf`: the monsters tasks at or below the character's
  combat level — the game's rule as read, docs/api states none — at their mean quantity and its seconds a win, a draw it
  is not admitted to a coin's hours more); the fee from the bank, none without a coin. The forward model plays it
  without dice (`playVisit`: the fleet's n-th draw (`World.drawn`) takes the pool's task n × 0.618… (mod 1) of the way
  through it, by level, at its mean quantity — a Weyl sequence, so draws spread over the levels as dice do; coins banked
  and `task:` counted at a turn-in). The runner's `task-visit` (`state/queue.ts`, `cancelTask` shared with the dead-end
  cancel); the fake answers `task/new` (the scenario's `draws`), `complete`, `cancel`. `scripts/check-tasks.mts`,
  scenario `task-visit`.
