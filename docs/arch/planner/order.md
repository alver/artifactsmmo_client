# The planner: roles and the two orders

**Two fighters, three workers again since task 043** (Alex, 11-28 evening: the party waits; Second goes back to the
workers; the bosses' achievements are taken later, without XP): Second `"worker"` with its lanes of before 039b
(weaponcrafting; woodcutting — Fourth holds mining only); `check-alchemy` case 6. **Task 039b's rule for a fighter that
holds a craft stays in the code, unused** (`check-third` pins 039b's roles, `ROLES_039B`): Second was a fighter with
`craft: ["weaponcrafting"]` — woodcutting Fourth's (`rolesOf`); its weaponcrafting trained only in whole batches from
the bank: `train.ts trainParents` takes a fighter holder (its materials stay the workers' needs; a fighter's road kill
in (3) still leaves a training's leaf out), and the fighter's order gets rule `train`, "a batch from the bank", after
forging and a need's kill and before the XP pick — `trainPlan`'s step only when `covered`, its work `bank: true`,
compiled to a `train` item with `bank`, whose loop (`queue.ts runTrainCraft`) withdraws from the bank and never gathers
or hunts: short, the item ends (scenario `train-bank-only`); the stage's number bounds it as a worker's; a third fighter
holds the stage until it too reaches the stage's `fighters` (`stageOf` reads every fighter). The mechanism checks whose
fixtures assumed Second a worker pin 038's roles (`ROLES_038`: `check-boss`, `-bought`, `-fed`, `-fighters`, `-market`,
`-stage`, `-train` — DEFAULTS' again). Before 039b, and from 043: **Two fighters, three workers** (Alex, decisions 63,
64): `DEFAULTS.roles` — First and Fifth `role: "fighter"` with no lane; Second `"worker"` (woodcutting, weaponcrafting;
task 029, B.4: its `fighterFrom` went — it stays a worker, two fighters until the planning chat says otherwise); Third
`"worker"` (alchemy, fishing, gearcrafting); Fourth `"worker"` (mining, jewelrycrafting, cooking — task 029, B.2: 027g's
Third cooked 328 h while the fighters waited for its potions; woodcutting is pinned too) — `KITCHEN` off (task 031's
value); on (B.1, committed by task 031b): Third `"worker"` (gearcrafting, cooking; fishing) — the kitchen; Fourth
(jewelrycrafting; mining, woodcutting); **alchemy is nobody's lane** (`rolesOf`: with the kitchen, alchemy nobody pins
goes to nobody) — task 043: unless the stage names it (`gathering.alchemy`; "The stage"): then it is the highest
alchemy's of the workers, Third's. `fighterFrom` stays a mechanism of `RoleConfig` (`check-roles` case 5). The role is
read in one place, `roles.ts roleOfCh` (a fighter: `role`, or a worker past its `fighterFrom`); a character with no
`role` is neither (the rule before 027 — the made-up worlds). `rolesOf`: a fighter holds no gathering lane, and a
gathering lane pinned to several workers is the first one's (one owner a gathering skill) — so Fourth holds woodcutting
from the moment Second is a fighter; a craft stays with its pin (Second keeps weaponcrafting as a fighter, and forges
with it by need — task 027b, below).

- **`decide`** (`decide.ts rank`; no new scoring term — a candidate the role forbids is not one; task 027e, Alex: "a
  fighter's level is a goal in itself, even if points come slower; the workers level the crafts that make weapons and
  armour" — an order of existing candidates): a **fighter**, no gathering, supply-gather or filler step, in this order:
  (1) an achievement on `config.first` ("fighter, first: …"); (2) **forging by need** (027b: a fighter that holds a gear
  craft, for its own craft only — the `gear:` piece a fighter needs or a lane holder's tool (027c) with its materials in
  the bank, the craft level such a piece asks (the `train` item), the tidy recycle of an outdated piece of it (`bank.ts
  tidyStep`); today's scoring among them; its craft rises no further than a needed piece asks; "fighter, forging: …");
  (3) **a kill a need of a fighter's road asks** — a `src:` kill or 027d's coins (`src:tasks_coin`) for a piece of gear
  work (a) or for the road's consumables (consumables work (a)), by any parent the leaf serves (`supply.ts
  SupplyNeed.via`; `Candidate.road`), today's scoring among them ("fighter, a need's kill: …") — task 027g (Alex: the
  workers hunt the materials, at the price of their craft hours): a `src:` kill only when no worker that is on is
  admitted for it and reaches it (`workerHunts`), and never one of its XP pick's monster; the coins stay a fighter's —
  task 033 (A.2): only where its held task's monster is its XP pick, else a worker's ("Tasks and coins") — task 033b
  (`docs/season-plan.md` 6: in stages 1–2 a fighter fights for XP or for a piece of its own stage set): a craft's
  training is no parent of the road here (`Candidate.road` leaves `train:` out), so a leaf that serves a training alone
  is never a fighter's, whether or not a worker is admitted (one that serves a road piece too is, as above, "a need's
  kill"; "its own road" read as 027g's: either fighter's piece — First hunts Cyclops Eyes for Fifth's Greater Dreadful
  Amulet); with no worker admitted such a leaf has no hunter of ours: the market buys it by 032's rules — task 036
  (B.2): rule 2 void, "no source of ours" — else the training takes its next recipe (task 036, B.1: `train.ts
  supplierSec` prices a training's kill at a worker; "The stage"); (4) **the XP pick** (`pickMonster`'s monster, a
  chunk; the ×1.25 of an open objective's monster and of the held task's stays, so kill achievements come along — 027g:
  and of a road need's `src:` kill monster, by its own `pickSource`, so within 25% of the pick's rate the pick is that
  monster and its drops come along; rule 3 runs after the supply loop for it; "fighter: the XP pick: …"); task 029 (A.3,
  `TRAIN_HUNT` on — **off since task 033**, Alex: a fighter's level is a goal in itself, the market sells the level-30
  pieces now, and an hour of a fighter is worth more as XP than as wool; `config.trainHunt` overrides it for the roads
  and the checks only): a craft's training's `src:` kill is a fighter's in (3) whoever else is admitted and whether or
  not it gives the fighter XP ("fighter, a training's kill: …", rule `train-kill`; off: a worker's by 027g's
  `workerHunts`, never a fighter's — 033b), and its monster joins the pick's bonus as a road kill's does; task 053 (C):
  at its wall (the first wall at its level, its piece not made), its wall piece's drops first, after ⭐ first and the
  market (rule `wall`, also at 0 XP — "The planner", gear by need (g)); (5) only with no admitted fight that gives XP,
  or at the level cap (50: docs/api's `level` maximum, where the atlas's `xpNeeded` ends), today's rule over the whole
  candidate list, kill objectives included (`rank(name, world, true)`: the role's filters off — its task visit and coin
  candidates stay, `holder`; "fighter, no fight admitted: …", "fighter, at the level cap: …"). So a kill objective's
  materials, a tool's kill materials and its coins wait for a fighter's fifth tier, or a worker admitted to the fight
  (027g: every one is a worker's then). A **worker**, in this order (after the market's purchase): (0) task 031
  (`KITCHEN`, on since 031b): **the stock's cook step** while a fighter rests (rule `cook`, the consumables paragraph);
  task 055 (B): **a listed piece the bank feeds** — a stage piece asked, its materials banked, its crafter at the
  recipe's level (the card's "it can be made now"; the staged `gear:` craft) — right after the cook (before the cook
  ahead: 049's piece), rule `fed`, "worker, a piece first (the bank holds its materials): …" (the Royal Skeleton Rings
  of 11-30 waited from 09:20 in the fed tier, behind `gate` and `tool`, under the food leaves' score); task 055 (A;
  Alex, 11-29: the fighters' food is the workers' first job): **under the burn, the food first** — while the fighters'
  cooked food (`fedNeed`'s stock: the bank's cooked and what its raw makes; plus what the others' food steps in flight
  bring — a running `src:` step under a `cons:<food>:fed` parent — and the bags' of the ask's food and raw, which its
  leaves count) is under their burn of the kitchen's horizon, the food step (the fed rule's own food leaves,
  `Candidate.fed`; the cooking holder's `fishStep`) goes before `gate` and `tool` (the walls' coins with them): of the
  workers free now (no step in flight), by the HP a worker-second they bring of the ask's food (its raw at their own
  `pickSource` seconds; a tie by name), a better one's chunk (`CHUNK_SEC`) counted first, only those that close the gap
  — "worker, the fighters' food first: the stock 235k HP is under their burn of 3 h (314k): …"; over the burn the order
  is as before (`scripts/check-fed-first.mts`: the live World of 12:54 UTC on 11-30,
  `scripts/fixtures/world-2026-11-30-1254.json`, with its steps in flight, and 054's World of 11:35); task 054 (B):
  **the craft level an asked piece waits on** (rule `gate`, gear by need's task 054 paragraph); task 046 (B; Alex, 11-24
  and 11-28: the simple tools that speed gathering first): **a lane holder's tool** — the piece's craft and every leaf
  of its chain (a material, a purchase, its coins, a kill the worker is admitted to: `Candidate.tool`, by any parent the
  leaf serves), a craft the bank covers first (the weaponcrafter's next step), today's scoring else (rule `tool`,
  "worker, a tool: …"); task 038: **the fighters' food** — the kitchen's ask for raw, a stage piece beside it (rule
  `fed`, "The fighters fight fed"); task 029 (A.4): **its gear craft's train step when the bank covers a batch**
  ("worker, a batch from the bank: …", rule `train`; before 038 it came first, the cook after it); (1) **a need of the
  fighters' road** — gear work (a), the craft level such a piece asks, the consumables of the road (the XP pick's among
  them), task 029: a craft's training (below) — or a lane holder's tool (027c; task 046: its own rule `tool`, before)
  (`gear:`, `mat:`, `src:`, by any parent the leaf serves — `Candidate.need`), today's scoring; then, last of the tier,
  its own craft's train step the bank does not cover (it sources what the bank lacks itself, a chunk) — task 030 (Alex:
  weapons and armour before potions; `GEAR_FIRST` in `config.ts`, **`all`**, `config.gearFirst` overrides it for the
  roads and the checks only): the tier in two halves, **(1a)** weapons and armour — gear work (a) of a piece that is no
  tool, the craft level such a piece asks, a craft's training's leaves (`Candidate.gear`, by any parent the leaf serves)
  — task 031 (`KITCHEN`, on since 031b): and the road's food need (its cook step) —, today's scoring among them, its own
  train step last — and **(1b)**, only when (1a) has no candidate, the road's consumables ("worker, a need
  (consumables): …", rule `need-cons`; task 046: a tool has its own rule, above); `pick` puts the consumables of a
  fighter's XP pick of today (the monster its pick fights now, `along`'s) into (1a); `off` is 029's one tier (report
  030: First and Fifth at combat 50 / 50 on day 42 under `all`, 46 / 46 under `pick`, 45 / 45 under `off`); a kill or
  drop objective's needs (work (b)) and their consumables, and an event's, rank in (4); (2) an objective whose
  achievement completes within `WORKER_SHORT_H` 6 hours of its work (`achHours`; any lane, never a kill); (3) **its gear
  craft ahead of the fighters**: to the tier they wear next — the highest fighter's (on) combat level + 5, down to a
  multiple of 5, at least `WORKER_CRAFT` 30, at most the level cap (26 → 30, 30 → 35, 36 → 40; `lvl:<craft>:<N>`, the
  `train` item; task 036: with a stage that names crafts, its number — "The stage") — task 031 (`KITCHEN`, on since
  031b): beside it the kitchen's fishing and cooking to the next food tier, today's scoring among them ("worker, the
  kitchen to 30: …"); (4) today's rule inside its lanes (a work of no lane — a task, a trade — included; `Candidate.out`
  marks the rest), its fallback in its own gathering lanes. Never a combat level or a kill objective; task 048 (B.2):
  **one hunter a drop** — a kill for a listed piece's drop (`Candidate.staged`) is the worker's that makes the drop in
  the fewest seconds (`pickSource`'s seconds an item, its own price: B.1), a slower one's only when its own lanes stand
  at the stage's levels (`crafts`, `gathering`); (B.3) **the cooking holder hunts nothing** while the stage's
  `gathering.fishing` is not reached (no kill leaf, no task's coins): its order is the cook (ahead too, C.2), then —
  when the kitchen asks for raw — its fishing lane (a fed leaf it fishes or cooks, else `lvl:fishing:<the stage's>` on
  the best node: "worker, the fighters' raw: fishing 23 → 40 (the stage's), its level and the food in one"), its craft's
  pieces from banked materials (only a craft step of the fed rule's staged pieces), then the rest of the order (its
  alchemy lane's batch next); a `src:` kill (027g) whenever `pickSource` admits it — but one of a monster another
  fighter's XP pick fights now (`along`: each fighter's pick with its road kills in its bonus): its drops come along
  with that pick, nor (task 029, `TRAIN_HUNT` on) a training's kill a fighter that is on is admitted to; it wears,
  drinks and eats as any fight step. **Task 033 (A.3): a fighter's weapon stays a fighter's** — a worker's pool
  (`stock.ts poolBank`, the hook `setPoolOut` set in `decide.ts`) leaves every piece a fighter's solved set for its XP
  pick holds and it does not wear or hold (the fighters' picks first: `pickMonster` on their own pools with the kill
  objectives' monsters and the held task in the bonus — a road need's kill monster is not, a shortcut), as it leaves a
  piece a running step booked; so a worker's fight step never plans the Perfect Bow the fighters' Imp needs, and the
  fighter's next pick step wears it. The executor's own solves (a train loop's hunt, an offering's, a task's: `exec.ts
  freeQty`) do not read it. The why starts with the role: "fighter: …", "worker, a need: …", "worker, done within 6 h:
  …", "worker, craft to 35: …", "worker: …". The steps in flight at a restart end as they are; the role acts from the
  next decision. `scripts/check-level.mts`; task 027g: `scripts/check-seconds.mts` (A, B and C on made-up worlds, the
  World of 11-25 — `scripts/fixtures/world-2026-11-25.json` — and the two invariant-3 Worlds of row E,
  `scripts/fixtures/inv3-*.json`).

- **No XP, no fight (task 035; `docs/season-plan.md` 6, Alex: a fighter never takes a fight that gives it no XP, whoever
  asks for the drop)**: a guard on the outcome, not a filter on a path — three times on 11-27 the King Slime (0 combat
  XP a kill at 31) came back by another path (a training's kill with `TRAIN_HUNT` on, the training's leaf before 033b's
  filter, then a leaf the training shares with Fifth's own Greater Dreadful Amulet). Where a fighter's step is chosen
  (`decide.ts rank`, the fighter's branch, after every rule) a candidate whose work is a kill this fighter gets no
  combat XP from (`decide.ts noXp`: fight XP's gap rule, more than 10 levels above the monster — the "0 combat XP a
  kill" of the why) is no candidate of rule (1) or (3) — whatever asked: a training, a need, an objective, a task — so
  the next one by the order is taken, down to the XP pick (which never fights such a monster: `pickMonster`). It holds
  wherever the fighter has an XP pick; rule (5) (no admitted fight that gives XP, or the level cap) stays as it was. No
  exception, not even for a fighter's own piece: a no-XP drop with no worker admitted has no hunter: the market buys it
  by 032's rules (task 036, B.2: rule 2 void — no source of ours), else a training takes its next recipe (B.1); nothing
  is built there. The forward model decides through it too. `check-fighters` cases 6–8 (the three steps of 11-27 on the
  World of 16:35).

- **UI**: each hero card shows the role under its name and, in Why, the role's order with the rule that took the step
  (task 028; task 029 added `train-kill` and `train` to `decide.ts ORDER`; task 030 `need-cons`: with `GEAR_FIRST` on,
  the worker's tier (1) is two rules; task 031 `cook`: with `KITCHEN` on, the stock's cook step before (1a); task 046
  `tool`, after `cook`; task 054 `gate`, between them; task 055: `fed` takes a step ahead of `gate` under the burn and
  right after `cook` for a piece the bank feeds — its label says so).
