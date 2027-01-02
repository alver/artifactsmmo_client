# The planner: core and runtime

## The design
- The design is `docs/design/planner.md`; the files beside this one say what the code does now
  (`docs/arch/README.md`).

## The core
- `src/plan/planner/` is pure: it reads a World (`types.ts World`) and imports nothing of `src/state/`.
- `decide.ts decide(name, world)` picks the next step for one free character, a chunk of about `CHUNK_SEC` (5,400 s) of
  work; `decide.ts rank` returns it with every candidate scored. The same World gives the same step.
- `rank` also says what the decision refused, for the step record and nothing else: `beat`, the three candidates ranked just
  below the step by today's scoring, each with the first rule of the role's order whose pool holds it; `cut`, the candidates a
  filter removed before the ranking, a count by the filter's name (`CUTS`: the role's, `outside`, `fishing`, `trainKill`,
  `noXp`, `stage`, `brake`, `block`), and `cutTop`, the three of highest score. No filter reads them back.
- A role's order (`docs/arch/planner/order.md`) picks among the candidates; where it ends, and for a character with no
  role, today's rule: an achievement on `config.first` (by fit, else by points per hour), then a real candidate
  (objective, level, supply) that fits the deadline, a filler that fits, a real candidate by points per hour, a filler
  by points per hour, the fallback — so a road that fits nothing takes the fallback's hours, never a fitting filler's.
- A candidate's score is its points × fit ÷ hours; it fits when its points fit the deadline (`fit` > 0); a step taken
  by points per hour says "(nothing fits the deadline: points per hour)" in its why.
- The target the character was on last gets +10%; ties go to the target key.
- The fallback (`decide.ts fallback`): a gather chunk on the best node of the highest gathering skill that no fare
  stands before (`pick.ts pickNode`'s `any`) — a worker's in its own gathering lanes, never alchemy the stage trains — passing over a blocked `fallback:<skill>`; all blocked, the
  one whose block ends first; no node at all is an error (the runtime's `no step — …`).
- A target whose scoring throws — an objective, a level candidate, a lane's bundle, a gear piece, a supply leaf — is left
  out of the decision and named in the Ranking's `defects` (its key, the message, the stack); the rest are ranked as
  before. A throw outside any one target leaves `rank`: the runtime takes `decide.ts defectStep` — the role's fallback
  built without the decision's shared reads: a fighter's monsters task (`coinCandFor`, a visit to the master where it
  holds none), a worker's gather in its lanes (`fallback`; a fighter's task that cannot be planned or throws, the same),
  worn as `rank` wears a step, its rule `fallback`, its why "fallback after a defect: <message>; …".
- `consumables.ts emptyOf`: the World with an empty bank, one a World; an empty World is its own, so a brewed plan priced
  inside the empty bank's pricing (a chain's market quote → the purse → the party's reserves → an event's members) meets
  its memos' guards (12-21: a new empty World each round recursed without end).
- A step's key is `<target>@<character>#<n>`, n counting the consecutive chunks of one target.
- `compile.ts itemsOf(step, ch)` compiles a step into at most four queue items, ids `pl:<step.key>:<i>`.
- `forward.ts forward` plays the rule to the deadline: each character that is on decides through the core it is given
  (`rank` by default); one that is off is not played (no decision, its gear stays on it). The outlook's child runs it
  through `road.ts` (`docs/arch/outlook.md`).
- The core is a `types.ts Core`: `(name, world, free?, asCap?) => Ranking`, `rank`'s signature (`Ranking`, `Candidate`, `Beat`
  and `Cut` live in `types.ts`; `decide.ts` re-exports them). `road.ts CORES` names the cores, `s9: rank` alone today, and
  `coreOf(name)` finds one (undefined for a name that is none).
- For a core beside `rank`, `decide.ts` exports its step builders and guards: `chunk`, `cutTo`, `planMake`, `planObjective`,
  `planLevel` (`levelCand`'s plan), `wearOf`, `noXp`, `SLIVER`, `refused`, and `rank`'s two closures lifted with what they
  captured as arguments, `stepOfFor(name, last)` (its `stepOf`) and `fightPlanFor(world, ch)` (its `fightPlan`); `Plan` and
  `Parts` are their types.

## The runtime
- The switch (S10-07): `planner.ts start` decides through `coreOf(engineNow()) ?? CORES.s9`, the core `stage.json`'s `engine`
  names (`state/stage.ts`; absent: s9), for the decision, the day's ceiling (`refused`) and the flapping ceiling's candidates.
  It is read at each decision: a change acts at the next one, a step in flight runs as issued. A name that is no core plays
  s9, with a line on the Stage card and a `defect` record a read of the file (`docs/arch/planner/stage.md`).
- `src/state/planner.ts`, server-only: the `planner` signal (in `SYNCED`), persisted under `ammo:v1:planner`
  (`types.ts PlannerState`): `current` (each character's running step), `costs` (measured means), `blocked`,
  `strikes`, `config` (the patch over `DEFAULTS`), `achievementsAt`, `offered`, `hunted`, `raidPlans` (the raids' kept
  plans, `docs/arch/planner/party.md`). A stored `optedOut` is dropped at load.
- `planner.ts configOf(patch)`: `DEFAULTS` with the patch over them, `on` merged key by key; any other key of the patch
  replaces its default whole.
- `planner.ts worldOf(now)` builds the World `decide()` reads: the characters, the bank and its slots, the achievements,
  the live events, the others' steps in flight (a running `ach:` step and a named recipe's train step only for what is
  left), costs, blocks, the config, the favors, the bags, the market, the stage file's `stages`, `cut`, `sell`, `drop`,
  `bank` (`bankTo`), `potions` and `noCookAhead`, the day's alchemy offerings, the merchants. `now` is the only clock the core sees.
- A throw in a decision never leaves a hero without a step while its fallback can be taken (`start`): a target's, from
  the Ranking's `defects`, and one of the page's notes of the decision taken are a `defect` record (who, the target, the
  message, the stack) and a raw line, once an hour a hero and target; the decision whole throwing is the same with the
  target "the decision", and the hero takes `defectStep`. A throw that leaves no step at all (the fallback's too, or a
  bank wait) is a `nostep` record, its stack once an hour a message; the next try is the next queue change or a minute.
- The watchdog (`watchdog`, the minute's last part): no owned hero sent an action (a party's fight counts for its members;
  `journal.ts actedAt`, since the boot at the most) for `WEDGE_MS` (20 min), no queue holds for an outage
  (`OUTAGE_NOTE`), no hero's running step is a raid's party (its window's wait) and not every hero waits for the bank
  (`noslot`) — a `wedge` record (each hero, its last action, its last `nostep` or `defect` message), a raw line, and the
  service exits `WEDGE_EXIT` (4) two seconds later, once (`setWedgeExit`: the service's; the harness only records).
- A hang of the event loop stops the watchdog with it: the supervisor sees it from outside (`docs/arch/service.md`). Each
  decision's start calls the service's hook (`setDecideHook`, `main.ts`): its beat names the hero, so a hang's record says
  whose decision never returned.
- An owned hero with no running step for `STOOD_MS` (30 min) is in the synced `stood` (since when, its last message): the
  status's `stood` and the hero card's "no step since hh:mm UTC".

## Who is on
- `config.on` names the characters the planner plays (its default in the switches below). The config the planner reads is
  `planner.ts configOf`: `DEFAULTS`, the stored patch over them, the stage file's `priorities` over both
  (`stage.ts withPriorities`; `docs/arch/planner/stage.md`) — the World, the executor's floor (`setMinWin`), the status,
  the outlook's child alike. `priorities.on` lists who is played: a name left off is handed back, put back on it is taken
  over, at the next read of the file (`priRead`; a name it switches off while the service is down is handed back at the
  boot's read when it holds the planner's items, one it switches on is taken over by `resumePlanner`).
- `setPlannerConfig(patch)` writes the stored patch (the scenarios' and the checks'; not exposed: no control of the page
  writes it). A patch of a key the stage's priorities hold is refused with the line "config.goldDay 25000 not read — the
  stage's priorities decide"; at boot and at each read of the stage one such line names the stored keys the field holds.
- `store.ts isOwned(name)` reads `plannerOn`, which an effect in `planner.ts` keeps from `config.on`, so `queue.ts` and
  `eventorders.ts` read it without importing the planner.
- With nobody on the runtime does nothing: no tick, no heartbeat, no status.
- Switched on (`takeOver`): every queued item but the planner's interrupts is dropped, a raw line each and a `config`
  record; it decides at once (after an achievements read when none is loaded).
- Switched off (`handBack`): the `pl:` items go, the queue is left empty and stopped, a running step's `end` record says
  `dropped`; blocks and costs are kept. Nobody writes to that queue (`docs/arch/runner.md`).

## One writer and the interrupts
- The planner is the only writer of an owned queue: `insertItem`, `dropItem`, `runQueue`, `haltQueue`, `resetQueue`
  (`queue.ts`, none exposed). `addItem` and `startQueue` (the harness's) refuse an owned character with an activity line
  ("the planner owns this queue — not changed", `queue.ts refused`).
- A decided step's items go behind whatever is queued; a step is never inserted ahead.
- `planner.ts interrupt(name, cls, items, what)` is the only way ahead of the head: ids `pl:int:<cls>:<what>:<i>`,
  ahead of the step, behind any interrupt of the same or a higher class; once a (cls, what); false for a character
  that is off. The step keeps its items, their progress and its place.
- The classes, highest first (`planner.ts CLASSES`): `group` › `event` › `merchant` › `bank` › `offering` › `claim`.
- Who issues them: `event` — `eventorders.ts reactToEvents`, for every member `events.ts eventMembers` names; `merchant`
  — the merchants' order (`eventorders.ts`), the rune (`runeCheck`), the pearl (`pearlCheck`); `bank` — an expansion
  (`bankCheck`); `offering` — `catchUpOfferings`; `claim` — `claimRewards`; `group` — nobody (reserved).
- A member of a party (its queue holds a party's fight item) is given no interrupt but `group`
  (`docs/arch/planner/party.md`).
- A paused interrupt is removed, not the step under it (`interrupt removed — …`).
- The offerings day is the date of the most recent 00:05 UTC; `offered` keeps per character the day whose interrupt
  was issued. `catchUpOfferings` issues it at boot, at switch-on and on the five-minute tick; a removed offering
  interrupt comes back `AGAIN_MS` (an hour) later, at most `AGAIN_MAX` 3 times a day; a category left open is tried
  again once its item is banked (`retryOffering`, `docs/arch/runner.md`).
- An achievements read that finds a new completion is followed by one pending-rewards read and a `claim` interrupt on
  the owned character with the emptiest bag, one at a time.

## The loop
- `resumePlanner()` runs after `resumeQueue()` (`sync.ts`): per owned character, a queued item that is not the planner's
  is taken over; a step whose items are still queued is re-attached and its queue started; a step whose items are gone
  ends with an `end` record (`gone`, or `dropped` when taken over) and no sample.
- At boot a craft's stall block (`dropCraftStalls`: a block "stalled: its counter still" of a `mat:` craft, a `gear:`,
  a `cut:` or a crafting objective, with its strikes), a training's "— the fleet supplies it" block (with its strikes), a brake block whose tally play now holds above the floor
  (`dropFloorBrakes`, `docs/arch/fight.md`), a gate's block a short stack wrote (`dropShortStacks`: the gate's why alone, a
  potion in its set — no verdict on the monster, `docs/arch/fight.md`) and a party's break that was no verdict on the boss (`dropPartyBlocks`: a `kill:`
  block whose why is a member gone — "… is not in the party any more", "… left the party" —, a `party:` block of a stall or of
  an empty end because a member left or could not come, with its strikes) are dropped, a raw line each.
- A free character's first decision waits for the boot's achievements read (forced, retried every minute), at most
  five minutes.
- Every queue write schedules one microtask tick (`planner.ts tick`). The five-minute heartbeat (`TICK_MS`) ends a long
  block at a level-up of a lane in its gates, starts a queue found stopped, reads the achievements when none was read
  for `READ_EVERY` (30 min), and runs `catchUpOfferings`, `bankCheck`, `runeCheck`, `pearlCheck` and a tick.
- The tick observes each running step (`observe`): its running seconds (only while one of its own items is the running
  head, no outage holds and, for a party's step, no other member is inside an interrupt: `queue.ts insideOf`), its counter
  and its units done.
- A step ends when no `pl:<key>:` item is left: sampled (`stepSample`: a kill, gather, task or craft step's running
  seconds ÷ units into `costs`), an achievements read after an objective's or a filler's step, then the next decision. A spawn's
  trip whose demand held a listed objective's item (`planner.ts achSpawns`) asks one at its end too (`intsOver`).
- Between reads the runtime's World counts what was made since the last one (`planner.ts echoed`, `exec.ts echoes`): a spawn
  trip's won fight adds to its monster's `combat_kill` objectives, a food eaten (`healOnce`) to its `use` objectives — so a
  live spawn's demand falls as its trips win and a covered one ends its trips (`docs/arch/planner/events.md`); the next read
  replaces them.
- A level step's level run whole (begun at an observed level-up) is one sample in hours (`level:<lane>:<L>`).
- Achievements reads are at most `READS_AN_HOUR` (6) an hour, the forced ones aside (the boot's; `refreshAchievements`,
  once a minute, which nothing calls since the page lost its ↻).
- Blocks: a paused step item, a stall, or a step that ended with no unit (why "ended empty", with the skip's line and a party's end's reason)
  blocks `<target>@<name>` for `BLOCK_MS` (6 h); the third block in a row of a target (`strikes`) blocks it for every
  owned character until the next UTC day or a level-up of a lane in its gates; a step that ends unblocked clears its
  target's strikes.
- A step whose only fights were lost (behind a paid way the item is skipped after the death: no way back in) is a loss, `end`'s
  `lost`: no block, no strike — the fight's own brake judges it, its count going on from trip to trip (`queue.ts cutTally`).
- A step that ended empty because the bank had no slot is not blocked: it is no candidate for that character for 10 min
  or until the bank or its bag changes, and its start counts for neither the brake nor the ceiling
  (`docs/arch/planner/bank.md`); a train step whose material went is not blocked either
  (`docs/arch/planner/training.md`); a fight's own block, `kill:<monster>@<name>` for 24 h, is the brake's or the gate's
  (`docs/arch/fight.md`), held with its set and level (a party's member on another set is not held out).
- A party's step is not blocked for a member's fault: a stall while its leader waits for a member (its why "stalled: … —
  waiting for Second (…)", what held it from runParty's note) and an end with no unit because a member left the party
  (runParty's "Second left the party — …") or could not come (its item skipped: "… is not reachable from …") end the step
  with a raw line ("… not blocked: a member, not the boss"), no block, no strike, no sample; so does a raid's step that ended
  with no unit because its window closed ("the raid's window is over (567)": "… not blocked: the raid's window closed"); at boot
  such a block is dropped and a raid's strikes with no block of it standing are 0 (`dropPartyBlocks`).
- A member of a raid's party is free at its pull: a step with a long call is cut to end by it or not taken
  (`docs/arch/planner/raid.md`).
- A step's end tells the party it belonged to what took it (`queue.ts partyLeft`, from `endRecord`: a dropped step's why —
  "called to the raid (enchanted_fairy)", "joins the party vs …", "handed back" —, else "its step ended (<how>: <why>)").
- The stall: the counter still for the longest of `STALL_SEC` (20 min), 5 × the step's planned seconds a unit and two of
  its longest calls with their trip (`cost.ts callSec`: a bagful's craft or recycle, a training's half-bag batch; task
  047) of running time. A level step's counter is its own metered work (`journal.ts meterWork`: XP, kills, gathers,
  crafts of its items) and its bound `LEVEL_STALL_SEC` (60 min). The clock (`run`, `movedAt`) is kept with the step over
  restarts; the block's why says what stood still and for how long ("stalled: …").
- A re-attached step's stall clock starts again at the boot, a level step's excepted: an item's `done` lands after its
  call's cooldown, so the call in flight at a restart moves nothing (task 047).
- A craft's, a recycle's, a training batch's and a sale's units count at the call's echo (`exec.ts StepCtx`'s
  `crafted`), so a restart loses no call and makes none twice; a fight's, a gather's and a task-loop turn-in's count
  after the cooldown (task 047b).
- The brake, per target: a target this character started `BRAKE_N` (6) times within `BRAKE_WINDOW` (10 min) is blocked
  for it `BRAKE_HOLD` (30 min) when chosen again, and the decision is made again, at most three times in one `start()`.
- The ceiling: `BRAKE_ALL` (20) starts of any kind within 10 min block every candidate for 30 min, so the rule gives the
  fallback; past it, a character whose steps end within a second waits `SPIN_HOLD` (60 s).

## The dev log
- The planner's lines go to the raw log (`docs/arch/service.md`); the journal records beside them are in
  `docs/journal.md`. A `step` record carries the decision's `beat` and `cut` (`start`: the day's gold's refusal is a
  `goldDay` cut); a kill step's `end` its `fed`, a party step's its `party` wait (`queue.ts partyWaited`); every 15 minutes
  (`minute`) a running step's and an open interrupt's meter so far is a `tick` (`meterTicks`); a re-read of `stage.json` that
  changes a list is a `stage` record with `field` (`stage.ts stageChanges`); a purchase a cap or a reserve holds back is a
  `held` record (`state/market.ts held`: the day's gold's refusal, a wanted line, the expansion above its cap).
- A step: `plan <name>: <step.key> (<as>, <units> units, <h> h) — <why>`; an interrupt: `plan <name>: interrupt <cls> —
  …`.
- Blocks: `blocked <target> 6 h — <why>`; `blocked <target> for everyone until <time>Z or a level-up of <lanes> — <why>
  (three times running)`; `blocked <monster> for <name> 24 h or until its set or level changes — <why>`.
- Samples: `sample <key> <s> s (n=…, estimate … s)`; `plan: slower than expected — <key> …` once a mean passes twice
  its estimate.
- Ownership: `took over — dropped [<id>] …`, `re-attached <key>`, `handed back — …`, `<key> dropped — joins the party
  vs <boss>`, `<key> ended with no unit — the bank had no slot; not blocked`.
- Offerings: `offering interrupt comes back at <hh:mm>Z (n of 3 today)`, `offering interrupt issued again (n of 3
  today)`, `offering interrupt not issued again — …`, `offering tried again: <categories> — its item is in the bank`.
- Defects: `queue found stopped — started`, `defect: a decision while a step item is queued — none made`, `flapping —
  <target>: n starts in 10 min, blocked 30 min`, `flapping — n starts in 10 min, every candidate blocked 30 min (…)`,
  `spinning — …`, `no step — <error>` (its stack once an hour), `defect: <target> threw — <error>` with its stack;
  `server wedged — no owned hero acted for 20 min …` (`planner.ts watchdog`).
- Achievements: `plan: completed …`, `plan: achievements read failed — …`; a claim's `claim <name>: …` (`queue.ts`).
- The bank's, the events', the rune's and the pearl's lines are told in their files.

## The switches
Every switch and default of the planner. `config.ts` is `src/plan/planner/config.ts`; a key with no default is
`types.ts PlannerConfig`'s optional one.

| switch | file | now | what it switches |
|---|---|---|---|
| `on` | `config.ts` | all five `true` | who the planner plays; `priorities.on` of `stage.json` decides over it |
| `roles.First`, `roles.Fifth` | `config.ts` | fighter | no lane (`docs/arch/planner/order.md`) |
| `roles.Second` | `config.ts` | worker | weaponcrafting; woodcutting (crafts; gathering lanes) |
| `roles.Third` | `config.ts` | worker | gearcrafting, cooking; fishing (`KITCHEN` off: no cooking; + alchemy) |
| `roles.Fourth` | `config.ts` | worker | jewelrycrafting; mining, woodcutting (`KITCHEN` off: + cooking) |
| `POTIONS` | `config.ts` | `false` | no potion is a need; a fight is admitted on gear, rune and food |
| `KITCHEN` | `config.ts` | `true` | the kitchen roles, rule `cook`, the road's food in `need`, the food tiers |
| `GEAR_FIRST` | `config.ts` | `"all"` | a worker's `need` / `need-cons` halves; `"pick"`; `"off"`: one tier |
| `TRAIN_HUNT` | `config.ts` | `false` | `true`: a training's kill is a fighter's (rule `train-kill`) |
| `risk.minWin` | `config.ts` | `0.75` | the floor of a fight's rolled win rate (`docs/arch/fight.md`; `priorities.minWin`) |
| `deadline` | `config.ts` | `2027-02-24T00:00:00Z` | the season's end: what fits, where the roads end |
| `first` | `config.ts` | `[]` | achievements taken first whenever in reach (stored only; a line at boot names a stored one) |
| `exclude` | `config.ts` | `[]` | achievements never worked on ("excluded by config"; stored only, as `first`) |
| `weight` | `config.ts` | `{}` | × an achievement's points in every score |
| `filler` | `config.ts` | `FILLER` (5 codes) | ranked after the real candidates of a tier; in no bundle |
| `market` | `config.ts` | `{ day: 50000, piece: 20000 }` | the market's purse (`docs/arch/planner/money.md`; `priorities.market`) |
| `expansionCap` | `config.ts` | `112000` | the most one bank expansion may cost (`docs/arch/planner/bank.md`; `priorities.expansionCap`) |
| `raidGold` | `config.ts` | `0` | the most one raid window's fares may take (0: none by the fare, `docs/arch/planner/money.md`; `priorities.raidGold`) |
| `goldDay` | `config.ts` | `0` | the most gold the fleet's own decisions spend in a UTC day (0: no ceiling, `docs/arch/planner/gold.md`; `priorities.goldDay`) |
| `letGo` | `config.ts` | `[]` | codes Alex let go (the Bank tab's 🗑 until task 101): recycled, sold, or deleted with no way out; not read with the stage's `drop` |
| `goldPerHour` | `config.ts` | `300` | gold's price in hours: a fare, a purchase |
| `offeringsPerDay` | `config.ts` | `10` | the forward model's offerings a day, fleet-wide |
| `offeringMin` | `config.ts` | `20` | minutes one offering takes (the forward model, a favor's price) |
| `craftK` | `config.ts` | `0.1` | × the atlas's training hours of a gear craft level under 40 |
| `craftAbove40` | `config.ts` | `60` | hours a gear craft level from 40 on |
| `potionK` | `config.ts` | `1` | × a drunk potion's price in the core; 0: consumables free |
| `potionStock` | `config.ts` | `1` | 1: an ingredient the stock covers for 100 runs is free; 0: the field price |
| `consumables` | `config.ts` | `1` | 1: potions and food by need through the bank; 0: report 013's model whole |
| `events` | `config.ts` | `1` | 1: an event is a calendar, the forward model attends it; 0: an event is a wall |
| `tolls` | `config.ts` | `1` | 1: paid transitions open, coins spent, slivers refused, the roads' gold moves |
| `sliver` | `types.ts` | `SLIVER` (5) | a kill step its potion stock caps below this is no candidate; 0: off |
| `trainHunt` | `types.ts` | — | overrides `TRAIN_HUNT` |
| `gearFirst` | `types.ts` | — | overrides `GEAR_FIRST` |
| `potions` | `types.ts` | — | overrides `POTIONS` |
| `kitchen` | `types.ts` | — | overrides `KITCHEN` |
| `HORIZON_DAYS` | `outlook.ts` | `21` | the days the outlook plays; 0: to the deadline (`docs/arch/outlook.md`) |
| `LEADERS` | `.env` | unset | `off`: no daily leaders' read (`docs/arch/data.md`) |

- The page writes no key (task 109). `on`, `risk.minWin`, `market`, `goldDay`, `expansionCap` and `raidGold` are read from
  the stage file's `priorities` where it holds them, else from the stored config; `first`, `exclude` and `weight` are the
  stored config's alone (empty today; a line at boot names a stored one that is not).
- `trainHunt`, `gearFirst`, `potions` and `kitchen` are for the roads and the checks only; the roles stay
  `DEFAULTS.roles`', so a road with the other `kitchen` passes its roles in its patch.
- `potionK`, `potionStock`, `consumables`, `events`, `tolls` and `sliver` are for the replay's rows only
  (`npm run check -- planner`); the executor's own solves keep `potionK` 1.
- `roles`: a gathering lane pinned by several workers is the first's, so Second holds woodcutting and Fourth mining
  only; with `KITCHEN` on alchemy is nobody's lane unless the stage names it (`docs/arch/planner/order.md`).
- `POTIONS` off: no potion set is solved for a need and no potion is a parent of supply; the bank's potions are drunk
  until they are gone (`docs/arch/planner/food.md`).
- `KITCHEN` on: the road's food need is a worker's `need`; while a fighter rests, the bank's raw is the cook's step
  (rule `cook`); the kitchen's fishing and cooking rise to the next food tier in rule `craft-ahead`.
- `GEAR_FIRST`: `"all"` splits a worker's needs into weapons and armour (`need`) and the rest (`need-cons`); `"pick"`
  puts a fighter's XP pick's consumables in the first half; `"off"` is one tier `need`.
- No switch fishes or hunts for food: a food need opens no gather or kill step; the cook cooks what the bank holds raw
  (`docs/arch/planner/food.md`).
- `risk.minWin` reaches the executor through `exec.ts setMinWin`; a World without it takes `bis.ts MIN_WIN` (0.75)
  (`reach.ts minWinOf`).
- `FILLER`: `tasks_coins_fan`, `ecologist`, `the_planet_thanks_you`, `making_a_nether_portal`, `pearl_fisher`.
- `LEADERS` is read at the start by `src/server/main.ts`; the daily read runs only in the service on port 5173, not in
  dev.
