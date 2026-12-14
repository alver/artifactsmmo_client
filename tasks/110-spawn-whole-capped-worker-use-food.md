# 110 — A spawn used whole; the workers at a spawn; a worker at the cap; the foods an achievement asks

**After 109 (`c879541`, live since 12-14 13:31 UTC, run `4gld`). Alex opened his one Attacking The Island (50 gems,
13:03–14:03 UTC): 33 kills — First 19 in two trips, Fourth 8, Fifth 6 — 51 of secure_the_island's 50 by the fights'
count. It took the chat's hand on `stage.json` and a restart to get them, and three of the five stood by for parts
of the hour. Part A repairs what the hour showed; B puts the workers on a spawn after the fighters; C is due before
Second is 50 (about 12-17); D is the `use` food path 106 sized. No refactor. Nothing heavy runs, and the restart is
not due, inside a raid's window (the next: 12-15, 20:30–22:15 UTC).**

Read first: `tasks/108-farm-holds.report.md`, `tasks/106b-party-road.report.md` with `docs/strategy/106b/engine.md`
(part 4), `tasks/106-points.report.md` with `docs/strategy/106/use.md`; `docs/arch/planner/events.md` ("The members
of a live spawn", "One stock for a member's take", "A member stays until covered"), `farm.md` ("Under an event's
order"), `docs/arch/fight.md` (the gate, `ranDry`, the brake), `docs/arch/planner/core.md` (the achievements' reads,
the blocks, what the boot drops), `order.md` ("A fighter at the cap", "A worker's order", rule 13a), `training.md`,
`food.md` (the kitchen's order, `stockCook`), `stage.md` (`party.third`).

## Why (`logs/journal/2026-12-14.jsonl`, `logs/raw/2026-12-14/13.log`, runs `9rkn` and `4gld`)
- **The farm's members stayed** (13:04:50, run `9rkn`, booted 12:59:43 with `party:rosenblood@First#1` re-attached):
  "members: Fourth (≈7 kills …); not: First — in a party's step, Second — in a party's step, Fifth — in a party's
  step". `farm.md`: a farm's member a spawn asks is not busy; `events.md`'s "free to come … in no party's or raid's
  step (`Step.party`)" reads against it. The chat freed First and Fifth by hand (13:08:01, `priorities.on` off and on);
  they joined at 13:09:08.
- **A loss ended Fifth's hour** (13:21:17, its 6th fight, p 0.945: "lost a fight (1 of 6; forecast 92%, won 5 of 6) —
  back, recover, fight on", then "skipped: Fight (∞) Sea Marauder — no sea_marauder reachable … (from (0, 0)
  overworld)"): home 13:26:04 with 10 Greater Health and 6 Small Health in its bag, 37 minutes of the spawn left,
  about 230 Greater Health banked, 10 kills still asked; from 13:28:04 "not: Fifth — its trip to this spawn ended
  early" (`done:<key>`: "a loss behind a fare", `events.md`). Alex restarted the service at 13:31 so that it went
  again (`sent` lives in the process): 13:36:41 "Fifth (≈4 kills in 6 min …)", one win, then its second loss
  (13:42:24, p 0.965). **Alex, 12-14: a spawn — a paid one above all — is used to its end.**
- **A short stack read as a verdict** (`fight.md`: `ranDry` ends with no block, a gate's refusal blocks 24 h).
  First's first trip: "ran dry after 9 fights vs Sea Marauder: its potions or food are gone and the fresh forecast is
  no win" (13:25:29; 87 of 94 Greater Health, 73 of 73 Small Health drunk), and it went again (108 E). Fourth's
  (13:26:40; 8 wins, 86 of 92 Greater Health and 8 of 9 Fire Res drunk: 6 and 1 in hand) and First's second
  (13:42:56; 10 wins, 82 of 87 drunk: 5 in hand) ended "forecast 0% at the gate vs Sea Marauder, below the floor 75%
  — the item ends, Sea Marauder blocked": `kill:sea_marauder@Fourth` to 12-15 13:26, `@First` to 12-15 13:42, and
  "not: Fourth — its trip to this spawn ended early" with 33 minutes left.
- **The demand stood still**: 13:28:04 and 13:30:04 still read "demand: 32 Sea Marauder kills" after 22 kills; from
  13:36:41 (the boot's read) "10", and 13:47:18 and 13:49:27 still "10" after 11 more — "not: First — too far: 12 min
  would be left" was all that kept a 2,000 fare and a stack from kills nobody asked. `core.md`: an achievements read
  follows an objective's or a filler's step; an event's trip is neither.
- **The workers stood by**: "Second — a worker: a fighter at the cap is admitted (the hunter)", Third and (13:36:41)
  Fourth the same, the demand at 32 and the fighters' first trips bringing 19 (`events.md`: where an objective's item
  is left, no worker is a member). Fourth, 40, sent at 13:04 only because no fighter was free, won 8 of 8.
- **Fifth's forecast**: at the Sea Marauder Fifth lost on 12-12 (a 96.5% set, `events.md`) and 2 of 8 on 12-14 (turn
  29 with 12 Greater Health and 10 Small Health drunk; turn 34 with 13 Greater Health and 1 Fire Res); 10 of 10 on
  12-13. First 27 of 27 on the two days, Fourth 8 of 8.
- **By hand**: `"third": []` (the chat's way to stand the farm down for the hour) was refused — "left out: … party.third
  (not a name or a list of names)" (13:08:59, 13:31:37). After each loss the reset's unequip failed once: "Fifth
  unequip: The character does not have enough HP to unequip this item" (13:22:43, 13:43:57).
- **Second at 50** (43 now, ~12k XP an hour as the farm's third; 50 about 12-17, Fourth by 12-27 in 108's rehearsal):
  rule `lone` ends at the cap ("at the cap …: the fallback") and nothing asks its Maple Wood (27,327 banked). 106b C
  and E.4: the capped fighters spend 355 h in 14 days on the trainings' kills, 300 of them the ring's
  (jewelrycrafting is 41: the Mithril Ring ×21 a level — the crafts' last 50).
- **`use`** (106 D): gourmet_chef 3 (Fish Soup 300 left, Mushroom Soup 121) and eat_the_forbidden_fruit 3 (Corrupted
  Fruit 100; 51 Corrupted Gems banked). Listed, `cost.ts unitSec` prices a `use` target ∞; the runner already eats
  with `use` (`exec.ts healOnce`). Alex, 12-13: the points are worked beside the crafts' last levels.

## Where this starts
The top of `origin/rework` (`c879541`, 109) — name it. The working tree holds the planning chat's files (this task,
`stage.json`, `docs/state.md`, `docs/decisions.md`): commit them first as `Rework notes`.

## The work
A. **A spawn used whole.**
   1. A farm's member is a spawn's member, after a restart as before one: say which the code did at 13:04:50 (the
      re-attached step without its `farm`, or `eventMembers` reading `Step.party`); `events.md` and `farm.md` say one
      thing after it.
   2. A stack too short for one more fight is dry, not a verdict: an item whose take passed the gate and whose stack
      in hand no longer pays a fight at its plan's use ends as `ranDry` — no block, its member a candidate for the
      next trip (108 E). Say why Fourth's and First's second ended at the gate and First's first as dry. The gate's
      block stays for a set that fails with its take whole. At boot a stored `kill:` block of that kind is dropped
      with a raw line (today's two, where still stored).
   3. A trip a lost fight ended is no `done`: its member is a candidate again as a dry one's (`again:`) — "its second
      trip (after a loss): ≈N kills …" — while the spawn's time and the stock pay `SLIVER` kills, the demand is open
      and the fare fits the day's gold. One sailing after a loss a spawn: a second loss, or the brake's tally at that
      monster (`fight.md`), ends its spawn. What it carried home is banked and taken by the new reset (023's guard
      stands: no second take while a trip runs); the fare in its pocket counts toward the new one.
   4. The demand is counted as it is made: a live spawn's demand is the read's less the kills its trips won since
      that read (the echoes), and the end of a trip whose demand held an `ach:` item asks an achievements read
      inside `READS_AN_HOUR`. Covered, the trips end and nobody is sent ("its demand is covered, the trips end").
   5. `"third": []` is read as no third: no farm, no left-out line (`stage.md`).
   6. One line if it is one: after a loss the reset rests before it unequips.
   7. A read, no repair unless it is one misread effect: Fifth's fights at the Sea Marauder — the journal's `loss`
      records (the set, p, the turns, what was drunk) and its trips' `won` and `drunk` of 12-12, 12-13 and 12-14 —
      against the sim on the sets it wore (the turns, the potions a fight), and the chance of its losses in its
      fights at the forecast's p (`docs/strategy/110/fifth.md`).
B. **The workers at a spawn, after the fighters.** Where the capped fighters' trips (a second one counted) leave
   demand of a listed objective's item, a worker that is on, free to come and admitted on the pool the fighters left
   — the gate at the floor as any member's, the `alone` potions and the fare as theirs — is a member for what is
   left, the most kills first; its line says "after the fighters". The stays stand (the raid's member, a worker on
   dated work), and a worker is held where its trip would cost the fighters their food (say what holds Third: on
   12-14 "gate: no admitted win on the pool the members before it left above the raid's window"). The emperor's
   spawn follows the same rule (its_malefic 12 of 24): name who it takes now. A farm's third is free for a spawn as
   a farm's fighter is (A.1).
C. **A worker at the cap** (106b E.4). It stays a worker — its role, its lanes, the kitchen, the ore, the farm's
   third while a listed drop of the boss is open — and where rule `lone` stood (13a: its fallback's lane at the
   stage's number, its product asked by nothing) it takes the capped fighter's kill rules in their order: the kit's
   kill, a listed objective's kill, a training's kill, a kill one gate ahead, a training's kill ahead (`order.md` 2,
   3, 4, 4a, 4d) — never their gathers (4b, 4c: its own lanes' are its rules already) nor the standing task. Its
   why: "worker, at the cap: a training's kill ahead: …". Several on one leaf share it as the capped fighters do
   (the leaf's short counts the others' steps). Its set from the bank at its step's reset, after the fighters'
   steps in flight; a way in is counted as the farm counts it (the alchemist's house: a cloak a member, three in
   all — say who stands outside). Fed as its lone fight is (`World.own`, the food bought for it, the stock above
   the fighters' day). A spawn's membership is B's. The forward model plays it from the day a worker is 50.
D. **The foods an achievement asks** (106 D's food path; the potion path is not this task's).
   1. A listed `use` objective whose item is a food (gourmet_chef: Fish Soup, Mushroom Soup; eat_the_forbidden_fruit:
      Corrupted Fruit; carnivore stays locked) is a target with inputs — the food, the units left — and
      `cost.ts unitSec` prices it at the item's `codeSec` and its eating.
   2. The food is a need of that objective, a counted one (the units left less the banked and the bagged; not the
      cook ahead's stock): cooked by the kitchen in its order, its raw sourced as a craft's leaves — the Milk Bucket
      (the Cow, 1 in 12), the Trout, the Salmon the kitchen fishes, the Mushroom (name its source; the tidy keeps a
      `drop` code a need asks: 108's `dropAsks`) — a gather by the workers' rules, a kill by a capped fighter's
      rule 3 or C's worker. The fruit by its trade (the Cultist Wizard: a Corrupted Gem each; 51 banked, the rest a
      kill leaf at the monsters `use.md` names) — say first what else of the stage asks a Corrupted Gem.
   3. Eaten: while the objective is open the eaters take the listed food ahead of the others (`plan/consumables.ts
      biteOf`; a step's and a trip's take), a unit only where the fight's loss covers it as any food's — none eaten
      on a full bar; the count is the read's, between reads the `use` echoes'.
   4. The forward model counts an eaten listed food.
   The table first (`docs/strategy/110/use.md`): for the two achievements, the hours by character, what they take
   from the trainings and from the kitchen, the day each is done if listed today.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs hold. The live World
  from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp` (never opened in place; `ammo:v1:token` never
  printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited. D is proved on a scratch
  stage that lists the two achievements; the chat writes the real line after the report. Nobody's role changes.
- The heavy runs keep out of a raid's window (12-15, 20:30–22:15 UTC).

## The proof
1. A.1 (`check-farm` or `check-cap-spawn`, a new case; red on the start's commit): 13:04:50's World, the farm's step
   re-attached — First and Fifth are members, their step's end named.
2. A.2 (`check-island-bank`; a scenario, `island-secured`'s or a new one): Fourth's trip replayed — 92 taken, 6 in
   hand after 8 wins — ends "ran dry …", no block, a candidate again; a set that fails with its take whole still
   blocks 24 h; the boot's line for a stored block of the kind.
3. A.3: Fifth's 13:21 replayed — "its second trip (after a loss): …", the fare paid inside the day's gold; a second
   loss: none; the brake's tally: none; the day's gold short of the fare: the line.
4. A.4: with 22 of 32 won the line reads "demand: 10"; at 32 the trips end with the raw line and nobody is sent;
   the read asked at a trip's end, six an hour kept.
5. A.5 (`check-priorities` or `check-party-third`): `[]` — no farm, no left-out line.
6. B (`check-cap-spawn`): 13:28:04's World — the workers after the fighters, each with its line; the emperor's spawn
   on today's World: its members.
7. C (`check-cap`, `check-free-hours`; a scenario): today's World with Second at 50 — its first decisions (its
   lane's dated work first, then "worker, at the cap: …"), First's and Fifth's beside it (the shared leaf), the
   farm with a listed drop open; a worker under the cap decides as on the start's commit.
8. D (`check-use-food`; a scenario `use-food`): listed — the need, the kitchen's steps, the leaves, the eaters'
   take, the count to done; unlisted — the five first decisions equal the start's.
9. The rehearsal (the forward model from the copy, 14 days), one table: the stage as it stands on the start's
   commit · the same on this task's · this task's with gourmet_chef and eat_the_forbidden_fruit listed — the points
   by day, the crafts' days at 50 (the ring's above all), the five combat levels, the trainings' kill hours by
   character, Third's kitchen hours, the gold and the fares.
10. The live lines from a zero-call scratch service on the copy: the boot's dropped blocks, the five first
    decisions, every difference against the start's commit named A–D.
11. The gate: `npm run typecheck`, `npm run check` whole; the reference follows (`docs/arch/planner/events.md`,
    `farm.md`, `order.md`, `core.md`, `food.md`, `needs.md`, `stage.md`, `docs/arch/fight.md`, the checks' and
    scenarios' files); `check-docs` green.
12. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then
    `110: a spawn used whole, a worker at the cap, the foods an achievement asks`.

## Report
`tasks/110-spawn-whole-capped-worker-use-food.report.md`, **at most 40 lines**: Summary (A: each of 1–6 before and
after, 7's table in two lines; B: who goes now, at the island's and the emperor's spawn; C: Second's first
decisions at 50; D: the table's lines; the rehearsal's table; the live lines; the gate's line; **restart needed:
yes — not inside a raid's window**) · The stage's line the chat is to write (D) · Decisions for Alex (only what is
his: what a spawn may take in a day with the second sailings and the workers — fares, Greater Health —, and the
Corrupted Gems traded if anything else asks them) · How Alex verifies (after the restart: the boot's lines; at the
next spawn with an objective's item, its "demand: N" falling and "after the fighters"; Second's card at 50) · Files.
