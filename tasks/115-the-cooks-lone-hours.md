# 115 — The cook's combat: a few lone hours a day

**After 113 (`fe38192`, the service runs it). Small: one field of the stage, its count of a day, the rule `lone`
opened to the cook inside that count, their checks and lines. No refactor. Dated: nothing heavy and no restart
between 20:30 and 22:15 UTC on 12-17, 12-19 and 12-20 (the raid's windows).**

Read first: `docs/arch/planner/farm.md` ("The workers' free hours (rule `lone`)"), `docs/arch/planner/order.md`
(the worker's order: 0 `isle`, 13, 13a, 13b), `docs/arch/planner/food.md` ("No step for food alone", "A worker's
own food", "The fighters fight fed"), `docs/arch/planner/stage.md` (the fields and their warnings),
`tasks/107-workers-combat.report.md` (A, B) with `docs/strategy/107/solo.md`,
`tasks/110-spawn-whole-capped-worker-use-food.report.md` (C).

## Why
- 107 B gave a worker's free hours to its combat, but not the cook's: "a worker whose fallback's product is asked
  (Third's Salmon) keeps its fallback" — `decide.ts freeHours`: no food the fighters eat. Since then Second went
  40 → 48 and Fourth is 42 from the farm; **Third stands at 36** (19,925 of 29,300 XP on 12-16).
- Its fallback is not idle (the chat's read of 12-15's journal and World): Third fished Salmon for 12.0 h and
  cooked it for 2.1 h; First, Fifth, Fourth and Second ate 1,284 Cooked Salmon (400 HP each) — about 10 hours of
  their rest saved, at 1% of the max HP a second. An hour of the cook's fish is about an hour of the eaters' rest.
  The exchange holds no fish to buy (no ask for salmon, trout or bass on 12-15 and 12-16).
- 107 A: alone at the floor Third makes 3.6–5.7k XP an hour, 130–202 h to 50.
- **Alex, 12-16: Third is to be levelled, bit by bit** ("потихоньку") — not instead of the kitchen. So: a count of
  hours a day, a number in `stage.json` the chat changes without a task (Alex, 12-14: a control is a field there).
- Since 12-16 10:50 UTC stage 5 lists master_fisherman and catch_and_cook: for some days Third is on the island
  for its swordfish (rule `isle`); the lone hours are for its days at home, now and after.

## Where this starts
The top of `origin/rework` — name it (113's `fe38192`, or 114's commit if it ran). The working tree holds the
planning chat's files (this task, `stage.json`, `docs/state.md`): commit them first as `Rework notes`.

## The change
- **A. The field.** A stage's `lone`: `{ "<worker>": <hours a UTC day> }`. For a worker it names, the lone fight
  takes the fallback's place **though its fallback's product is asked**, until its lone steps of the UTC day have
  run that many hours; then the fallback as today. A worker it does not name, a 0, or no field: today's rule (Second
  and Fourth as they are: their own test, no count). A name that is no worker that is on, or a value that is no
  number ≥ 0: left out with the reader's warning, as the other fields' ("<stage>: lone.<name> (not a worker)",
  "(not a number)").
- **B. The day's count.** The seconds the worker's `lone` steps ran since 00:00 UTC — from the journal's records
  (the World carries it as it carries `merchants.heal`; a restart loses nothing), the running step's seconds with
  it; the forward model and the outlook count their own steps. A step is cut to what is left of the day's hours
  (never a chunk past it).
- **C. The fight** is 107 B's as it stands: its XP pick alone, its set from the bank at the step's reset, the
  fighters' floor, no fare and no teleport item, fed from its own food whole (its lone kills' drops, which it
  cooks itself as the kitchen's "own" step) and from the cooked stock above the fighters' day; unfed it rests; it
  calls no cook and buys nothing beyond 108 D's asks. Every rule above the fallback stands (the offerings, the
  raid's kit and way in, a spawn's stock, the cook steps, `farm-kit`, `isle`): from the island no lone fight.
- **D. The lines.** Its why: "worker, its free hours: combat 36 → 50: <monster>, N XP a kill …; 1.5 of 4 h today
  (the stage's lone)"; the fallback's why after the count: "…: Salmon at fishing 50, 203 now; its lone hours are
  spent (4 of 4 h today)". The digest's hero table shows the rule as it shows Second's.
- **E. The table for the number** (`docs/strategy/115/hours.md`, the forward model from the copy, 14 days, the
  stage as it stands on the copy with `lone.Third` 0, 2, 4, 8 and 24): Third's combat level by date and its day
  of 50; the fighters' and the thirds' rest hours a day; the crafts' dates; the points; the fisherman's two's
  day. One line: what an hour a day costs and gives.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited: the chat writes the field after the restart.
- Second's and Fourth's decisions read the same on the start's commit and on this task's, with no `lone` field and
  with `{ "Third": 4 }`; so do the raid's party, kit and pull.

## The proof
1. Checks, red before the change (show it) — Third at home, its fishing at the stage's number, the fighters eating
   its Cooked Salmon, nothing dated:
   - no field, and `{ "Third": 0 }`: the fallback, as today;
   - `{ "Third": 4 }`, 0 h run today: the lone fight, its why's count; a chunk of at most what is left;
   - 3.5 h run: a step of half an hour at most; 4 h run: the fallback with D's line; past 00:00 UTC: the lone
     fight again;
   - dated work, a cook step or `isle` open: that step, not the lone fight;
   - Third at combat 50: 110 C's capped rules in the same place, inside the same count;
   - `{ "Second": 2 }`: Second's own test still opens its lone fight with no count (the field only widens).
2. A scenario: a day of Third at home with `{ "Third": 4 }` on the fake — its lone steps sum to 4 h (± a kill),
   the rest of its free hours fish, the count survives a restart at mid-day.
3. The live lines from a zero-call scratch service on the copy with a scratch stage holding `{ "Third": 4 }`:
   Third's decision and why, the fighters' first decisions unchanged.
4. E's table.
5. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/farm.md`, `order.md`, `stage.md`, `docs/arch/checks.md`,
   `docs/arch/scenarios.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `115: the cook's lone hours`.

## Report
`tasks/115-the-cooks-lone-hours.report.md`, **at most 30 lines**: Summary (the checks red and green; the live
lines; E's table; the gate's line; **restart needed: yes — not inside a raid's window, 20:30–22:15 UTC on 12-17,
12-19, 12-20**) · The stage's line the chat is to write · Decisions for Alex (the number, by E's table) · How
Alex verifies (after the restart and the chat's line: Third's card "worker, its free hours: … of 4 h today"; the
digest's row `lone` under Third) · Files. Its row in `docs/tasks.md`.
