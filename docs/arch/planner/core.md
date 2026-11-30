# The planner: core and runtime

Design: `docs/design/planner.md`. **Core** `src/plan/planner/` (pure): `decide(name, world)` picks the next ~90-minute
step for one free character (rules 1–5 of A.2; since task 011 rule 4 ranks `config.first`, then a real candidate —
objective, level, supply — that fits the deadline, then a filler that fits, then real by points per hour, then filler by
points per hour, so a road that fits nothing takes the fallback's hours, never a fitting filler's; it always returns a
step, else the fallback gather, passing over a blocked `fallback:<skill>`); `itemsOf(step, ch)` compiles it to ≤ 4 queue
items with ids `pl:<step.key>:<i>`; `forward` plays the rule to the deadline — the outlook's child runs it through
`road.ts` (task 019; task 020: a character that is off is not played — no decision, no step, its gear stays on it;
`outlook()` is deleted). **Runtime** `src/state/planner.ts` (server-only, key `ammo:v1:planner`, the SYNCED `planner`
signal: `current`, `costs`, `blocked`, `strikes`, the config **patch** over `DEFAULTS`, `achievementsAt`).

- **Who is on**: `config.on`, `DEFAULTS.on = { Fifth: true }`; `setPlannerConfig(patch)` (guard + expose; a hero card's
  🧭 switch). `isOwned(name)` lives in `store.ts` (`plannerOn`) so queue.ts / eventorders.ts can read it without
  importing planner.ts. With nobody on the runtime does nothing. Switched on: the queue's items are logged and dropped;
  switched off: the `pl:` items go, the queue is left empty and stopped, and nobody writes to it (task 018). Task 019:
  `PlannerState.optedOut` (the hive's opt-out list) left the type; a stored one is dropped at load.

- **One writer.** The planner is the only automatic writer of an owned queue; it writes through `insertItem`,
  `dropItem`, `runQueue`, `haltQueue`, `resetQueue` (queue.ts, not exposed). What else can write (`addItem` and
  `startQueue` for the harness, the fold's `queuePrepare`) refuses an owned character with one log line;
  `queueOfferings` issues the planner's offering interrupt. Anything ahead of a step goes through **`interrupt(name,
  cls, items, what)`**: ids `pl:int:<cls>:<what>:<i>`, ahead of the head, behind an interrupt of the same or a higher
  class (`group` › `event` › `merchant` › `bank` › `offering` › `claim`). The offerings (`setOwnedOfferings` hook), the
  event standing orders (`reactToEvents`; task 013: for a monster or resource spawn, every member the core's
  `eventMembers` names) and the `claim` item (a new achievement completion → pending rewards → claim at the bank,
  deposit) come in that way. A step is never inserted ahead. **Offerings (task 010)**: the planner keeps per owned
  character the offerings day (the date of the most recent 00:05 UTC) whose interrupt it issued (`PlannerState.offered`)
  and catches up — at boot, at switch-on and on the five-minute tick (`catchUpOfferings`; task 018 deleted the 00:05
  trigger); a removed offering interrupt comes back an hour later, at most three times a day; the panel's "＋ Queue" / "＋
  Queue for all" and the altar drawer's button issue the interrupt for an owned character (`queueOfferings` → the hook,
  before `refused`), and the panel shows the bracket `offeringPick` will take (run in the tab, memoised per bank
  snapshot).

- **The loop**: `resumePlanner()` after `resumeQueue()` (re-attach by ids / take over / decide after the first
  achievements read, ≤ 5 min wait); one microtask tick per queue write and a 5-minute heartbeat. A step ends when no
  `pl:<key>:` item is left → sample (`running s ÷ units` into `costs`; `level:` keys hold hours) → an achievements read
  after an objective's or filler's step (≤ 6 reads an hour) → decide. A paused step item, a stall (counter still for
  `max(20 min, 5 × unit)` of running time; task 027f: a level step's counter is its own work — any XP, kill, gather or
  craft its items metered, `journal.ts meterWork` — and its bound `LEVEL_STALL_SEC` 60 min; the clock, `run` and
  `movedAt`, is kept with the step and summed over restarts, the meter's first look after a boot a baseline; the block's
  why says what stood still and for how long, "stalled: no XP, kill, gather or craft of its own for 61 min of running
  (…)"; **task 047**: no shorter than two of the step's longest calls with their trip as the planner prices them —
  `cost.ts callSec`: a bagful's craft, a bagful's recycle, a training's half-bag batch at `CRAFT_SEC` a run, plus
  `stepSec`'s round trip — the cook's bagful of 154 trout 842 s, so 28 min, a tidy's bagful 27–31 min on the World of
  21:07 on 11-28; and a re-attached step's stall clock, but a level step's, starts again at the boot — an item's `done`
  lands after its call's cooldown, so the call in flight at a restart moves nothing: its cooldown is waited out and its
  bagful banked uncounted; at boot a standing block whose why begins "stalled: its counter still" on a craft's target —
  `mat:` with a recipe, `gear:`, `cut:`, an `ach:` crafting objective — is dropped with its target's strikes, a raw line
  each, `dropCraftStalls`; scenarios `stall-bagful-restart`, `stall-bagful`, `stall-craft-still`, `stall-boot-drop`;
  **task 047b**: a craft's, a recycle's, a training batch's and a sale's units are now counted at the call's echo,
  before its cooldown — `StepCtx.crafted` beside `bought`, the recycle and sell items inside `step()` — so a restart
  loses no call and makes none twice: the bank's exact stock suffices, `stall-bagful-more`, `recycle-restart`; a fight,
  a gather and a task-loop's turn-in still count after the cooldown, and a restart there repeats one harmless call) or a
  step that ended with no unit → `blocked["<target>@<name>"]` 6 h (third time running: everyone, until the next UTC day
  or a level-up); a paused interrupt is removed. Brake (task 010, per target): a target this character started 6 times
  within 10 min is blocked for it for 30 min and the decision is made again (at most three times in one `start()`); 20
  starts of any kind within 10 min block every candidate (the ceiling) → fallback.

- **Dev log** (the raw log, `logs/raw/<day>/<HH>.log`; the journal records beside these lines: `docs/journal.md`): `plan
  <name>: <step.key> (<as>, <units> units, <h> h) — <why>`, `plan <name>: interrupt <cls> — …`, `blocked <target> 6 h —
  <why>`, `sample <key> <s> s (n=…, estimate … s)`, `took over — dropped [<id>] …`, `re-attached …`, `handed back …`,
  `offering interrupt comes back at <hh:mm>Z (n of 3 today)`, `offering interrupt issued again (n of 3 today)`; defects:
  `queue found stopped — started`, `flapping — <target>: n starts in 10 min, blocked 30 min` (the ceiling: `flapping —
  20 starts in 10 min, every candidate blocked …`); `plan: completed …`, `plan: slower than expected — …`, `claim
  <name>: …`.
