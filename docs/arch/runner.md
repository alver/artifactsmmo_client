# The runner: the queue

## The automation runner (the queue)

Exactly **one** per-character async runner executes everything: the **queue** (`src/state/queue.ts` + item vocabulary in
`src/plan/queue.ts`), driven entirely by action cooldowns (`setTimeout` chains) — **it runs in the local service;
closing the browser tab doesn't touch it.**

A queue is an ordered list of simple actions — fight ×N / gather ×N / craft ×N / withdraw / deposit-all / buy / sell /
recycle / train (a crafting level) / gear / task-loop / task-visit (task 027d: one visit to the tasks master) / offering
/ prepare / claim / expand — written by the planner and the Group fight fold only (see "Who writes a queue" below; the
tab edits nothing since task 018). `task-loop` chains accept → work the CURRENT task → turn in as ONE repeating item (×N
tasks, 0 = forever; `runWorkTask`): a bank-reset gear swap once per task (`geared` remembers it, re-armed per new task),
then fight the task monster, or acquire the task item in the field — gather it, or gather materials + craft — handing
bagfuls straight to the items master; task stock never moves through the bank — EXCEPT at a dead end (`giveUpTask`: no
field source, no winnable set): bank stock is handed over, then the task is **cancelled** for a tasks coin (fetched from
the bank when not in hand), and only with no coin anywhere does the queue pause; `done` counts turn-ins. Fight, gather
and craft items with a count of `0` run **forever** (craft ∞ = withdraw-a-bagful → craft → deposit cycles until the bank
can't feed the recipe); **task 050 (A): a craft fits what it makes** — the game checks the bag after the craft
(materials out, products in: on 11-28 a full bag of 152 trout cooked, on 11-29 191 milk → 382 cheese was a 497 every 38
s; docs/api says only "inventory is full"), so a bagful is ⌊bag ÷ the more of a run's materials and its products⌋ runs
(cheese and cookie give more than they take: 95 milk a trip in a bag of 191) — the craft item, `produceOnce` and the
planner's `cost.ts craftTrips`/`callSec`; a craft answered 497 while the bag holds only its own materials marks the item
`full` (runLoop banks the bag; the next batch takes the room of both, 63 milk) and a second ends it paused — the planner
blocks the step at once (scenarios `craft-fits-products`, `craft-full-twice`); a craft with `wait` (the deleted hive's
pipelining, written by nobody now) holds and re-polls instead of pausing when bag + bank can't feed one run. Every item
is skip-if-satisfied, so reloads resume mid-item; failure **pauses** the queue with the error on the head item — EXCEPT
a missing map target (monster/resource/shop/workshop/master not on the map, e.g. an expired event): that **skips** the
item with a log line (`skipItem`) so queues survive events ending. Multi-character bank races never pause either: a
withdraw hitting 404/478 (a sibling took the stock first) drops the code from the local `bankItems` signal and re-plans
next tick (`gearSwapStep` + `runStep` in exec.ts), and 461 (concurrent bank transaction) is waited out inside `api()`
like a cooldown. A 486 ("an action is already in progress" — the answer to the retry after a server 500) is held 5 s and
retried up to 6 times in `runLoop` before it pauses. Only an outage is held 60 s and retried (`isOutage`: code 0 from
the transport, or a code ≥ 500 that `docs/api/openapi.json` does not define — 500, 502, …); every code the document
defines (595/596, 574–577, 550–573) is the game's answer and takes the ordinary error path, the pause text ending in
`(code N)` — except 598 "not found on this map" at action time, a vanished target (task 008): the item runs once more
and picks its tile again, a second 598 in a row skips it (`runOffering` still catches its own).

**Movement: layers and transitions (task 006, 2026-11-18).** The map has three layers (overworld / underground /
interior) joined by 30 transition tiles. `src/plan/route.ts` (pure) builds regions once per catalog — tiles `move`
travels between: never `blocked`; `restricted` only with restricted (the Enchanted Forest is entered by its toll
transition); `conditional` a destination, never a corridor — and `route(from, to, may)` returns walk / transition legs
through the transitions `may` opens: `FREE` (no conditions, 21 of 30) for the planner's free questions; task 017: the
runner's `mayFor(ch)` (loopkit) opens FREE plus every transition whose conditions the character meets now — the gold in
its pocket (twice the fare where the way back is paid too: nobody is stranded), the key in its bag, the carried item in
its bag or worn — and the core's `mayOf(world, name)` (reach.ts) every one the plan can meet: a key or carried item it
may take, a fare the gold budget covers with the way back; `config.tolls` 0 = FREE everywhere. `travelSec` = 5 s per map
crossed (BFS path length) + 5 s per transition. In loopkit: `nearest(type, code, character)` considers only tiles with a
route, ranked by travel time (event tiles on their own layer); `moveTo(name, place)` walks ONE leg per call and returns
true once there (a route is interruptible between legs; callers re-derive the target every tick and check a full bag
BEFORE walking toward work, so a bank trip of several legs never turns back); `walkTo` walks every leg for the one
sequence that must not split (`giveUpTask`'s coin fetch + cancel); `isAt` compares x, y AND layer. No route = no
candidate from `nearest` (the skip text from `missingText` says "only on another layer") or a `NoRouteError` from
`moveTo` (runLoop skips the item). A queue item's persisted x, y without `layer` is on the overworld; `runStep` targets
carry a `Place` (`at`). A `buy` item is done only when `npc/buy` succeeded: the purchase is recorded on the item
(`bought`) the moment it happens and checked first on every tick, so the tick that withdraws the gold is not the
purchase, and a step result discarded because the head changed, or a restart, never buys twice. Key `ammo:v1:queue`.

**Seasonal offerings (season 9, Seasonal Altar tile)**: the `offering` item does today's offerings — read
`/my/{name}/offerings` once per character per UTC day (`todayOfferings`/`loadOfferings` in `src/state/offerings.ts`,
cache `offerings` in store.ts, persisted, folded from accept/complete echoes in apply.ts — never polled), then at the
altar accept every category (combat + 2 rotating skills) for the character's level bracket FIRST (the favor ×1.5
xp/drops boosts the farming) — but only one it can complete: `canObtainOffering` dry-runs the same sources (bank,
favored target — or another monster with the drop when the favored one is off the map — field source, fight sim for
drops); brackets above 10–20 ask for the TOP-of-bracket item (21–30 wants Lv 30 gold ore / cooked rat meat), so
`offeringPick` falls back to the next LOWER bracket that is feasible (the reward is a % of the character's current level
XP either way; the game accepts a lower bracket — confirmed 2026-11-18, mining 24 took mining_10_20), and only with none
left is the category skipped for the day un-accepted (`scripts/check-offering.mts`), get each requirement (bank →
favored target → field source, two craft levels deep; a craft offering never takes its product from the bank — banked
gear is the fleet's; task 045: but a potion, `queue.ts offeringBank`), complete. A dead end skips that category for the
day (`day`/`skip` on the item) instead of pausing. **Task 023, what an offering may give away** (`src/state/offerings.ts
keptFromOfferings`, `offeringMayTake`): never from the bank — as the requirement or as a craft's ingredient at any depth
— a code some recipe uses that cannot be had again at will: event-only (every monster or node that drops it stands on an
event's tiles, or only an achievement pays it), a boss or raid drop, bought with tasks coins, or rare by `xp.ts`'s rule
(over `RARE_ACTIONS` actions a unit; the function is copied there, private in xp.ts) — 50 codes of today's catalog, the
11-23 offerings' 15 lizard eyes among them; and the bank it reads is the bank less what the planner's running steps
reserved (`exec.ts freeQty`). With the bank closed it goes on as before (favored target, field source, the next lower
bracket, else skipped). An owned character's offering fights wear the one verdict's set (below), brew nothing and cook
nothing: they eat what is in hand and rest (`queue.ts ctxOf`; scenarios `offering-keeps-lizard-eyes`,
`offering-drained-stack`). UI: Fleet 🛐 fold (`OfferingsSection`; its "＋ Queue" buttons issue the planner's offering
interrupt for an owned character, nothing for one that is off) + the altar drawer (`AltarPanel`, manual
accept/complete). runOffering catches 574–577/598 itself (written when runLoop still held every code ≥ 500 as an
outage). **The trigger is the planner's** (`catchUpOfferings`: boot, switch-on, its five-minute tick — the offerings day
starts at 00:05 UTC, just after the midnight-UTC rotation); task 018 deleted the old daily trigger (`scheduleOfferings`,
marker `ammo:v1:offeringsDaily`), so the interrupt comes at most five minutes after 00:05. Favors feed A Helping Hand
(50 → 5 `altar_doll`, −10% gather + craft cooldown) and A Favored Champion (500 → 5 `altar_totem`, Lv 40). **Task 045
(C; 11-28 did 8 of 15: four alchemy offerings "can't get 10× Minor Health Potion", three combat ones asked at 00:05 for
owlbear hair the fighters banked from 01:46)**: an offering left open at the day's round is **tried again that day**
once its item is in the bank (`queue.ts offeringsBanked`: a category not done whose bracket item — or a lower bracket's
— the bank holds for it, `freeQty`, `offeringMayTake`, `offeringBank`) — the five-minute tick's `catchUpOfferings` →
`retryOffering`, at most once an hour a category (task 047b: `PlannerState.offered[name].retried`, the last try a
category; 045's one `retry` of the day counts for every category) — every banked category not tried in the last hour in
one interrupt, whatever else was tried, the categories still out of reach or tried within the hour in the item's `skip`,
a dev-log line `offering tried again: <categories> — its item is in the bank`; and **the alchemy offerings' potions are
a need of the alchemy holder**: `World.offerings` (the runtime's World only — `state/planner.ts offeringAsks`, from the
day's cache: an owned character's alchemy category not done whose potion — the accepted one's, else the lowest bracket's
at its level — it cannot brew itself) → `train.ts offeringParents` (key `offer:alchemy`, no points) → its leaves are
`Candidate.offer`, first of the worker's rule `fed` (before the tier's scored candidates: the round is today's),
"worker, the day's offerings: …"; the brew goes to the bank and the next tick's retry takes it. Scenarios
`offering-retry-category` (task 047b), `offering-retry` (the fake's day lists the scenario's categories other than
combat as its skills), `check-carries` case 2.

**The `train` item: a crafting level (the planner's `lvl:` step of a workshop lane).** It levels a workshop skill
(`toLevel`, 0 = forever; `levels` = +N from the level it started at, `from` recorded on first run) in a self-contained
loop in `runTrainCraft` — `trainRecipe` picks the recipe with the best **XP per fleet-second** (`src/plan/xp.ts`: the
docs' crafting-XP formula — tier base by ITEM level, a √(ingredient count) multiplier, zero once the skill is 10+ above
the item; cost = gather cooldown × drop rate per unit, a one-deep smelt of gathers, or a winnable drop fight at ~40 s ×
rate — `canBeat`, a bank-pool BIS solve memoized per bank reference — minus recycling's floor((n−1)/5)+1 random units
back; an ingredient nobody can produce counts as free while bag + bank cover a run and caps the batch at that stock;
stock on hand is already paid for — over one batch only the runs `stockOf` can't cover are charged field time, so banked
materials get used first). The craft itself is ~5 s; materials are 99% of the time, so the model's whole point is XP per
material unit and **every workshop recipe from Lv 10 up needs a monster drop** (feathers 1/8, slimeballs 1/10,
cowhide/wool 1/12 — a drop costs about what a smelted bar costs). A batch is half a bag of DIRECT materials (6 bars per
axe — a one-deep sub-craft is staged through the free half a bagful at a time, so 48 bars' 480 ore never has to fit at
once), `sourceOne` fills a short ingredient (bank → gather → hunt, `fightGear` wears the one verdict's fight set — task
023: no brew set for an owned character, its stacks capped at what the bank may give, a hunt priced at its verdict's
seconds a kill, fight + rest + potions, not `FIGHT_SEC` — → sub-craft), craft (weapon slot swapped to the best
`<skill>_crafting` tool first — `craftGear`; it ping-pongs with the gathering tool as a bag-only equip because
`trainKeep` holds spare tools), then recycle the product (or bank a non-recyclable one), repeat. Fights in a train loop
rest instead of eating (no food provisioning) — **task 029**: an owned character's eat by 027g's rule: the bank's best
food, withdrawn (`provisionFood`, the bank only for an owned character — nothing cooked or gathered), eaten where the
deficit covers a unit. **Task 029 (A.2, B.1)**: a planner's train item names its recipe and runs (`code`, `runs`, `done`
— the one picker's, `plan/planner/train.ts`): the loop crafts that recipe (`loopPick`; an item without `code`, the
harness's, keeps `trainRecipe`), ends when its runs are made (the last batch's products recycled first) or the level is
reached, and ends — never a pause — where an ingredient the bank lacks is one the crafter cannot get itself (the fleet's
supply); its hunt never takes more than the bag holds beside its batch (`StepCtx.room` from `trainRoom`: a third each,
to the potion stacks and the food, of the bag less the batch's direct materials and a set's 12 pieces — Fourth's 100 +
18 potions and steel bars of 11-25: "inventory full of protected working stock"). **Automation never recycles a
rare-ingredient product** (`autoRecyclable` in `plan/xp.ts`, 2026-11-09): recycling hands back random units, so a gem or
tasks-coin crystal is mostly lost — an ingredient over `RARE_ACTIONS` (50) actions per unit from its cheapest source
(best drop rate, a craft's ingredients summed, an NPC trade priced in drops; gold prices don't count) keeps the product
banked for a manual decision, in the train picker (charged full materials), the train loop and the recycling
achievement. 157 of 257 recyclable recipes are gated that way (the whole jasper/astralyte tier), yet every craft skill
keeps a common-only recipe at every level 1–50. The `recycle` queue item (the planner's tidy step) is untouched.
`scripts/check-recycle.mts` asserts the split offline. **Deleted in task 018** (with their writers, handlers, UI and
checks): the 📌 pins (`skillPins`, `craftPins`, "Train pins"), the `train` item of combat (`trainingMonsterFor`) and of a
gathering skill, the helpers (`train` with `for`, "Fleet helps", `runTrainAssist`, `assistPick`) and the queue's 🔁
repeat flag. The branches that only those shapes reach inside surviving functions (`helpersOf`, the `for` reads of
`trainKeep` and `sourceOne`, `keepOf`/`ctxOf`'s combat-train terms) stay, listed in `tasks/018-clean-up.report.md`.

These simple items are the **only execution vocabulary**. The old planner/campaign layer (goal compiler,
task/train-craft phase machines, acquisition resolver) was removed 2026-07-06 — a planner must compile goals **down to
queue items**, never run its own machinery. The planner (`src/plan/planner/`, `src/state/planner.ts`, below) is that
planner.

Stop semantics: `haltQueue` (the planner's take-over and hand-back) persists `running: false` IMMEDIATELY (a reload can
never resurrect a stopped queue) while the loop drains its in-flight action — `liveLoops` covers that gap so a
`runQueue` during the drain just cancels the stop instead of double-launching. In dev the supervisor restarts the whole
service on an engine edit (a hot swap would zombie the old runLoop); `queue.ts`/`planner.ts` still self-reload the TAB
on HMR so its mirror signals stay single.

The runner pattern (copy it if a second runner ever returns): a `signal<Record<name, Job>>`, a module-level `stopFlags`
Set, `step()` = run one action then `waitCooldownFull` (`src/state/loopkit.ts`; task 032, E: a cooldown is waited by the
game's clock — `lib/util.ts cooldownLeft`, the local clock corrected by the skew of the latest echo, its
`cooldown.started_at` less its arrival (`noteEcho` in `act()`); before a character's first echo of the run, by the local
clock as before; scenario `cooldown-skew`, the fake's `world.skew`), and the **reload-resume** pattern — the job signal
is hydrated from its own `localStorage` key at module load, an `effect()` writes it back on change, and `resumeQueue()`
(called from `boot()`/`login()` in `sync.ts` **after** the sync) re-launches. Hydrate before the persisting `effect`
first runs or it overwrites the saved jobs — and both only `if (IS_SERVER)`. **Do not route runner persistence through
`persist.ts`** (import cycle: `persist → queue → actions → apply → persist`) — the runner owns its key. Shared risky
mechanics (bank-off, food-first healing, forecast gating, gear swaps) live once in `src/state/exec.ts`.

## Who writes a queue

The planner is the only writer of a queue (task 028 deleted the one exception, the Group fight fold's `queuePrepare` and
its `prepare` item):

- **`src/state/planner.ts`**: a step's items appended to an empty owned queue (`itemsOf`, ids `pl:<step.key>:<i>`), and
  `interrupt()` ahead of the step (ids `pl:int:<cls>:<what>:<i>`: `group` › `event` › `merchant` › `bank` › `offering` ›
  `claim`). It writes through `insertItem`, `dropItem`, `runQueue`, `haltQueue`, `resetQueue` (queue.ts, not exposed).

- **A character whose planner is off gets no item from anyone** — no offering, no event trip, no merchant order, no
  training. Switched off (`setPlannerConfig({ on })`, the 🧭 button), its queue is emptied and stopped and it stands
  still. Task 028: the tab has no direct action left (the action bar, gear slots, the drawer's actions, claiming a
  reward and walking by a map click are deleted; `act` and `move` are no longer exposed), so such a character waits for
  the 🧭 switch.

- **The tab edits no queue and plays no character** (task 028: `queueOfferings` and `queuePrepare` are deleted).
  `addItem` and `startQueue` survive unexposed for the harness (`t.queue`, which may write a queue — the tab may not).
  What the tab can still ask for: `setPlannerConfig` (🧭, the knobs, the floor), `refreshAchievements`, `refreshOutlook`,
  `reconcile`, `loadAchievements`, `loadPendingRewards`, `login`, `logout`.

- **Stored state of the deleted features** is dropped at boot, one raw line each (`sync.ts dropOld`): the keys
  `ammo:v1:hive` and `ammo:v1:offeringsDaily`, the pins in `ammo:v1:state`, and from a stored queue (`queue.ts
  loadStored` → `droppedAtLoad`) every item of a deleted kind (`move`, `rest`, `accept-task`, `work-task`, `deliver`,
  `turn-in`; task 028: `prepare`), a `train` of combat or a gathering skill or with `for`, and the 🔁 flag.
  `scripts/scenarios/cleanup-boot.mts`.

Deleted with it (decision 15 of `docs/rework.md`): the hive (`src/state/hive.ts`, `src/plan/hive/*`, its panel), the
pins and the training loops, the helpers, 🔁, the queue editor and every "+ Queue" button, the old Roadmap tab
(`src/plan/roadmap.ts`, `src/plan/fleetcheck.ts`, `src/state/roadmap.ts`, `ui/RoadmapTab.tsx` — task 019's Roadmap,
drawn from the planner, is a new file of that name), the gear coverage view (`src/plan/coverage.ts`, its panel), and the
standing orders of a character the planner does not own.
