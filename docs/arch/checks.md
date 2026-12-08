# The checks

## Running them
- `npm run check` (`scripts/check.mts`) finds every `scripts/check-*.mts` and every `scripts/scenarios/*.mts` by name
  and runs each in its own Node process:
  `node --import tsx --experimental-webstorage --localstorage-file=<scratch>/<name>.db`, so the engine's module state
  and storage are fresh for each and no check sees `.ammo/storage.db`.
- The scratch directory is `ammo-check-*` in the temp dir (`AMMO_CHECK_DB`), removed at the end.
- Four at a time (`check.mts PARALLEL`), printed in listing order.
- A real-time backstop kills a check still running: 300 s each, 900 s for `check-planner` in the plain run, 4,500 s for a
  named check (`check.mts timeoutOf`).
- `npm run check -- <name>` runs `<name>` or `check-<name>` with its whole output (`AMMO_CHECK_VERBOSE` "1"); an unknown
  name lists the known, exit 1.
- A check's verdict is its last line, printed beside its name: `ok` (exit 0), `known` (exit 3: a scenario marked `known`
  failed as it should), `FAIL` (any other exit; in the plain run its output follows).
- The run ends with `N checks: a ok, b known defects reproduced, c failed — s`; anything failed: exit 1.
- The harness, the fake game and every scenario: `docs/arch/scenarios.md`.

## `check-planner`
- The core on the saved fleet: `docs/design/snapshot/`'s characters, achievements and time, the bank of
  `roadmap-fleet.json`, the catalog and atlas (none: it fails); every character on (`ALL_ON`).
- The plain run: the roles against the role table it holds (`DEFAULTS.roles`), the unhandled objectives, each
  character's first step, Fifth alone on, the alchemy and smelting prints, the first week played forward with every
  invariant checked on every decision, and the made-up worlds by mechanism (the two traps of `bis.ts`, prices, events,
  consumables, the bank on `bank-2026-11-20.json`, the day's snapshot, keys and tolls).
- Its mechanism cases run on `EVEN`: five characters with no `role`.
- The invariants (`check-planner.mts INV`, 21: steps, routes, admission, gates, units, fillers, items, one World one
  step, blocks, points, roles, reservations, chunks, parents, bank floors, made pieces worn, fixed seconds, event
  shares, consumables held and their horizon, no tidy in the forward model), each printed with its count.
- A named run (`npm run check -- planner`, or `-v`) adds the following; the rows and the fresh run start first, as child
  processes with storage files of their own, so they have the whole backstop.
- The caches off against on: a child (`AMMO_PLANNER_FRESH`) plays `world-2026-11-20.json` for `FRESH_H` hours with every
  solve fresh (`reach.ts setCaches`), then cached; the two must give the same lines.
- The replay rows to the deadline (`check-planner.mts ROWS`): A the default (consumables by need, through the bank); B
  consumables free (`potionK` 0); C `consumables` 0; D the floor 0.5; E no events; F all five hold the alchemy role; G
  `tolls` 0. A, B, C, E and G by default; `AMMO_PLANNER_ROWS=all` plays all seven.
- `AMMO_PLANNER_ROW=6,4,2` plays the rows of those indexes in that order in one process, a `##ROW` line each: a row's
  points do not depend on the rows played before it.
- Beside the rows: row A against E (what events cost), against G (what keys, tolls and coins paid), against C (what the
  consumables paid); and the tables its `*Table` functions print (`safeTable`: safe, a wall or a price).
- The last line: `OK (<n> invariant checks, <m> made-up cases)`, a named run adding the rows' deadline points; else
  `FAILED`, the invariants' table and every `MISMATCH` above it.

## What the core's checks share
- Most checks of the core are pure: a World fixture changed per case (a block, the bank, a level, a stage, a step in
  flight) and asked `decide`, `rank`, `road` or a needs function; no harness.
- `tools-made.mts toolsMade` banks every tool gear by need asks (up to four rounds), so a check of another rule does not
  meet a tool first: `check-carries`, `check-fed`, `check-fighters`, `check-gear-first`, `check-market`, `check-stage`,
  `check-train`, `check-wears`.
- A roomy bank (`bankSlots` undefined), no tidy first: `check-alchemy` (but its recorded case), `check-carries`,
  `check-demon`, `check-fed`, `check-fed-first`, `check-merchant`, `check-seconds`, `check-shield`, `check-stage`,
  `check-third`, `check-tools`.
- Switches set in the World's config: `potions: true` (and `kitchen: false` for the roles before the kitchen) in
  `check-gear-first`, `check-kitchen`, `check-level`, `check-roles`, `check-seconds`, `check-planner` and the scenarios
  `consumables-no-field-brew`, `consumables-supply-chain`, `kill-sliver`; `trainHunt: true` in `check-fighters` and
  `check-train`.
- A stage `potions` list that keeps none (`potions: []`), where a case must not lean on the party's potions in a fight
  alone: `check-bought`, `check-carries`, `check-fighters`, `check-gear-first`, `check-market`, `check-seconds`.
- No coin material banked (a training would take a coin recipe): `check-fighters`, `check-gear-first` (coins kept);
  `check-demon`'s "nobody needs it" with the crafts at their numbers.
- Pinned roles: `ROLES_038` (Second a worker with weaponcrafting and woodcutting) in `check-boss`, `check-bought`,
  `check-fed`, `check-fighters`, `check-market`, `check-stage`, `check-train`; `ROLES_039B` (Second a fighter holding
  weaponcrafting: a rule kept unused) in `check-party-step` and `check-third`.
- Old defaults patched in: `market` 25,000/10,000 (`check-market`), `expansionCap` 60,000 (`check-planner`,
  `bank-expand`).

## Every check
- `check-alchemy` — alchemy a lane (`world-2026-11-28-1404.json`, stages naming it in `gathering`): the holder is the
  workers' highest alchemy, nobody's unnamed; under the number a batch of the best recipe from the bank's plants (rule
  `train`) the train item crafts; the plants' gathering and no train step when the bank lacks them; a tie to a potion
  the fleet uses, a covered recipe first; at the number no alchemy work; Second a worker, no `bank` flag; no stages or
  alchemy unnamed: every decision equals `alchemy-none-062.json`.
- `check-atlas` — the atlas's pins: the Lv 20 plus tier trains on wolves at about 32 s a kill, the core tier stalls at
  35 and the plus tier at 44, nine bands to 50, the 20–24 plus set wears forest rings most, a jasper crystal costs 8
  tasks coins, the steel axe needs weaponcrafting and mining 20. Run it after `npm run atlas`.
- `check-boss` — a boss is a source of its drops (`world-2026-11-26.json`): admitted alone, the King Slime's kills are a
  `src:king_slimeball` step for a shield need and the gearcrafter crafts it from banked materials; slimeballs on sale
  for less than half the kills' hours are bought, dearer they are not; with nobody admitted a fair ask is bought "no
  source of ours", an unfair or missing one leaves no need and the fighters' whys say the market's answer; nobody
  admitted and no market: every decision equals `boss-none-046.json`.
- `check-bought` — what the fleet cannot make is bought (`world-2026-11-26.json`, `world-2026-11-27.json`, a made-up
  exchange): a drop on sale at a fair ask is a bought candidate and a need, one copy a wearer, each worker's step its
  purchase (rule `market`); two fighters and two orders of one, a copy each, a unit in flight not bought twice; an ask
  over 1.25 × the reference, under `MARKET_MIN_TRADES` trades or a reference from asks only buys nothing, the why says
  which; a piece with a chain in reach is no bought candidate; no market: every decision equals `bought-none-048.json`.
- `check-cap`, `-emperor`, `-gate-order`, `-cap-spawn`, `-on-hp`, `-hunter`, `-craft-xp`, `-lab`, `-train-list`,
  `check-island`, `-island-bank`: `docs/arch/checks-cap.md`.
- `check-goldday`: `docs/arch/planner/gold.md`.
- `check-carries` — on `world-2026-11-28-1404.json`: a craft of three bagfuls is priced with three round trips bank ↔
  workshop, a bagful with one; the day's alchemy offerings others cannot brew are the alchemy holder's brew step (rule
  `fed`), before the tier's scored candidates, none when banked, none for another character; a fighter's XP pick takes
  no party potion at the same verdict, takes it again when `stage.json` `potions` names none, while the lich trio still
  wears it; `potions` is read, a code that is no potion left out and named.
- `check-cheese` — on `world-2026-11-29-0934.json` with `World.merchants` as the runtime builds it: with `mat:cheese`
  blocked the cook takes its next food; the Gemstone Merchant not up and the gold banked, nobody hunts the Imp and the
  Stage card says when it last came and its gap, the gold at its floor with a small income hunts; a road's food need
  names no `noCookAhead` food while one off the list can be had, and names it when every food is listed.
- `check-demon` — on `world-2026-11-29-0934.json`: the portal up and a listed piece short of obsidian, the admitted go
  (a fighter at 0 XP among them), nobody with every listed piece banked; the Stage card names the horns' event, not up,
  and who would go; the cloak waits for its horns; one hunter a drop — the faster worker, the slower only with its lanes
  at the stage's levels, its kill step at its own seconds; the cooking holder fishes, hunts nothing; under the fighters'
  burn the cook cooks the most healing raw and a worker's fight step goes with no food, over it with its share.
- `check-digest` — the digest on fixtures: what it holds is in `docs/digest.md` ("The check").
- `check-docs` — budgets: `CLAUDE.md` 150 lines and 12,000 characters, no `@` import; a rule file 40 lines and 4,000
  (no frontmatter); a `docs/arch/` file 30,000. There a backticked name with an extension of `check-docs.mts EXT` is a
  repo file by path or tail, a symbol after it in that file (skipped: names with `<`, `*` or `{`, under `logs/`,
  `.ammo/`, `dist/`, `node_modules/`, outside the repo); `paths:` match, a rule file ends on a reference,
  `docs/arch/README.md` lists every file, the map's paths exist; `docs/tasks.md` has a row ≤ 200 characters a report.
  `docs/state.md`, `docs/decisions.md`, `docs/parked.md` over budget: a `NOTE` only.
- `check-doll` — `jobgear.ts jobGear` wears the `altar_doll` in a gather set (mining) and a craft set (cooking).
- `check-effects` — every combat effect `simulate()` models, on synthetic 1v1 fights with round numbers (no crits, no
  catalog): poison and who strikes first, antipoison, corrupted, sun shield, greed, enchanted mirror, void drain,
  frenzy, the barrier at the start and at the bearer's 5th, 10th… own turn, the protective bubble (expected and rolled),
  two restore potions in slot order, a worn stack that runs out, an empty one that never fires.
- `check-event-stock` — a recorded trip (`world-2026-11-22-0600.json`, the World at the two polls that sent its
  members): a take names every consumable its set's forecast uses, holds no more than the bank and its own bag give, and
  its kills are what it pays for (`MARGIN` kept); at the second poll, a reset still to run, no set names more copies of
  a piece than bank and members hold, no take more potion than is left; a 50's food at a spawn: `docs/arch/checks-cap.md`.
- `check-event-train` — `world-2026-12-01-1252.json`, weaponcrafting up: a Portal's line names the Gold Sword
  training, workers go, no fighter (with an objective: one); at the number no weaponcrafting demand; a camp's line the
  trainings with a recipe on its drops; after the visit Second's batch (`train`); the Royal Skeleton set and Greater
  Dreadful Amulet train.
- `check-events` — `events.ts merchantOrder` on a fixed bank: the timber and gemstone merchants get nothing (sap and
  shell feed recipes), the fish merchant the golden shrimp, the Nomadic Merchant the golden eggs and a Lost World Map
  for each character without one inside the gold floor — none short of gold, nothing once all hold one;
  `eventorders.ts reactToEvents` gives a character the planner does not own no trip and no plan.
- `check-exchange` — rule 2 at the fleet's income (`world-2026-12-01-1252.json`, a made-up market): Skeleton Bone at 10
  bought, both sides in its why; rules 1, 3 and 4, and a World with no income, as before.
- `check-fed` — the fighters fight fed (`world-2026-11-28-0946.json`, the bank's food out but what a case puts in): one
  trout stock split between two fighters by the HP their fights lose a second; with 5 trout the Owlbear is priced with
  its rest and the XP pick moves to a monster that loses less, with 2,000 it is the Owlbear.
- `check-fed-first` — no hunt for food, on `world-2026-11-30-1254.json` (steps in flight) and on it with no cooked or
  raw food in the bank or the bags: no worker has a kill or a gather for the fighters' food; Second's and Fourth's next
  steps are the gate's leaves, a tool, a piece or their lanes; the cook cooks the banked raw; Third at three clocks a
  chunk apart takes a turn each of its fishing (rule `fed`, "the fishing lane"), the alchemy and the gearcrafting; no
  fishing candidate of Second's or Fourth's; the fighters fight on resting.
- `check-fighters` — a fighter fights for XP (`world-2026-11-27.json`, `world-2026-11-27-1635.json`): a training's kill
  giving the fighter no XP is a worker's step, the fighter's its XP pick; no worker admitted: no fighter's
  step for a training's leaf alone; a no-XP task's coins are a worker's candidate, the pick's monster's ride on the
  pick; a banked Perfect Bow a worker's kill step would wear stays for the fighter's next pick step; the jewelry
  training's King Slimeball is no fighter's step, a worker buys it at a fair ask, none on sale moves the training to its
  next recipe; the no-XP King Slime steps (with `trainHunt` on, off, and a leaf shared with the fighter's own amulet)
  become fights that pay.
- `check-food` — `src/plan/consumables.ts foodPlan` (the food of a character the planner does not own) on the catalog:
  nothing fished at 20 (gudgeon to trout lose to resting), bass at 30, swordfish at 50; apples and mushrooms are no food
  (an ingredient, gear material); eggs are fried; stocked raw fish is cooked; stocked food, mushroom soup too, is eaten.
- `check-gear-first` — a worker's tier (1) in halves by `GEAR_FIRST` (`world-gear-first.json`, candidates blocked):
  `all`: a training's leaf over a road consumables need, its train step (a run banked) with the leaves blocked, the
  consumables need (`need-cons`) with (1a) empty; `off`: the consumables need; `pick`: the pick's food with the gear
  work, a later monster's potion after it.
- `check-gold` — gold in (`world-2026-11-28-1404.json`): `stage.json` `sell` and `cut` are read, a bad code left out and
  named; a listed code is sold down to its count, off-list sap stays, a listed shell is sold; no `sell`: `SELL_FLOORS`
  less what a recipe uses; sales under `MIN_SALE` make no order; a listed gear code a solve picks or a running `wear`
  names is kept; more than a bagful is cut to the most gold; stones for 7 gems make the mining holder's cut step (whole
  batches, first with nothing to tidy), for 5 none, four products in two steps; an outdated ring is tidied below
  `TIDY_BELOW` free.
- `check-handover` — a fighter's copy (`world-2026-12-01-1252.json`): no Gold Boots made for First, one armor not two;
  the workers' sets and resets leave them out (`off`), banked they stay First's; a fighter's copy is never taken.
- `check-kitchen` — the kitchen (`world-2026-11-26.json`, against `potions` on, `kitchen` off and the roles before it):
  with `POTIONS` off no potion is a parent of supply; a fight admitted only with a potion has no candidate without one
  and drinks the bank's when there; a fighter resting with raw trout banked makes the cook step (rule `cook`) first, raw
  rat meat cooked at cooking 32, not at 29; the kitchen's roles; its tier (3) names fishing 30, then fishing and cooking
  40.
- `check-level` — a fighter levels, the workers serve its road (`world-2026-11-21.json`): the fighter's order (the XP
  pick over a kill objective, the objective's monster within 25% of the pick, ⭐ first, a need's kill before the pick,
  today's rule with no admitted XP fight or at the level cap); a worker's first tier holds a road need, not a kill
  objective's; its craft target follows the highest fighter (26 → 30, 30 → 35, 36 → 40); a sliver's step without the
  potion; a potion-only XP fight's potion a first-tier need; a walled road's need scores finitely, a candidate dropped
  is said.
- `check-market` — the market as a source (`world-2026-11-26.json`, a made-up exchange): a need passing rules 1–4 is
  each worker's purchase (`buy:<code>`, rule `market`, its gold reserved, [deposit-all, ge-buy, deposit-all]); an ask
  over 1.25 × the reference buys nothing and the need's own step says why; no reference, not bought; dearer than its
  chain (rule 2), not bought; over a purchase's cap or the day's budget, wanted, bought the next UTC day; a food's or
  potion's ingredient never (rule 1); `config.market` day 0: no verdict at all.
- `check-purse` — gold (`world-2026-12-04-1240.json`, a made-up exchange): two admitted lines and a purse that pays
  one — the better a gold bought whichever came first, the other wanted naming it; a coin material refused while a capped
  fighter's take covers its coins in time, bought with none on or waiting on it alone; 26,725 gold spends 21,725; a
  cloak held keeps the rings' 40,000 by name, a wanted rune its gold; the others' fares paid from above 5,000. The floor
  on worth: Jasper ×3 at 5,000 (0.15 h a 1,000 gold) and Cyclops Eye (0.29) wanted naming it, Lizard Skin bought; a piece
  with no chain of ours bought; the jasper as the raid's kit bought 20 h before the window, wanted 60 h before; the last
  leaf the Snakeskin Armor's bill lacks bought naming it (`lastOf`), not with the capes short too; `worthFloor` 0, all bought.
  E (12-06 10:27): an expansion reserved only while due; a 0-gold entry not held, a toll waits.
- `check-bids` — the buy orders (its fixtures and cases: `docs/arch/planner/bids.md`).
- `check-merchant` — bought where gold is faster (`world-2026-11-29-0934.json`): the Gemstone Merchant up, its order
  buys the obsidian short within the budgets and nobody hunts the Imp; not up and buying faster, nobody hunts and the
  needs say "buy: Gemstone Merchant, not up", the demon's hour still counting its obsidian; buying slower or the day's
  budget spent, hunted; a long wait with the gold banked, nobody hunts; the cooking holder makes a banked piece before
  the cook ahead; `noCookAhead` keeps chicken and gudgeon raw.
- `check-offering` — `queue.ts canObtainOffering` with `offeringBank`: a craft offering never takes its product from the
  bank but a potion; a gather above the skill only from the bank; `queue.ts offeringPick` falls back to the next lower
  bracket and has none below the lowest.
- `check-onepage` — the page's data: every step's why on the whys' Worlds (`whys.mts whysOf`: the 11-25 fixture played
  forward, the 11-24's decisions, `check-seconds`' World, the 11-21's) equals `whys-090.json` to the letter, its rule the one its head names; an XP pick, a worker's need
  and a craft-ahead step carry rule, goal and limits; the road's lines carry levels and gear made, two cold runs (a
  child with `AMMO_ONEPAGE_ROAD`) the same lines; the needs line on made-up Worlds; the 24-hour signal adds up and
  survives a restart.
- `check-outlook-child` — the one check that starts the real child (`src/server/outlook-run.ts`): on `check-road`'s
  world, six hours, it prints `waiting`, `next`, `done`, exits 0, the lines this process gives; killed halfway it is
  gone, no file left; stdin closed early: exit 2, no line.
- The party's and the raid's checks (`check-party`, `check-party-kit`, `check-party-step`, `check-party-third`,
  `check-raid`, `check-raid-way`, `check-raid-kit`, `check-raid-proc`, `check-salmon-stock`): `docs/arch/checks-party.md`.
- `check-queue-kinds` — a stored queue with `claim`, `expand`, `ge-buy` and `deposit-all` items keeps every one when
  `queue.ts` loads it from storage.
- `check-recycle` — `xp.ts autoRecyclable` on the catalog: copper ring, iron sword, steel ring, hard leather armor yes;
  ruby ring, dreadful staff, ring of chance, sapphire amulet, copper bar no.
- `check-road` — `road.ts road` on a made-up world (the fleet of `check-planner`, all five on, 17:00 UTC, eight hours):
  `road.ts leftOf`'s units; `waiting` first, `done` last, `next` before the first `day`; a character with a step in
  flight starts its next at that step's expected end with what it brings banked; two runs in one process give the same
  lines; a character that is off is not played; a speed guard — the process's first road, six hours cold, at most three
  times `check-road.mts SIX_HOURS_SEC`.
- `check-roles` — the roles (`world-2026-11-21.json`, its role table): a fighter with a gathering objective fights; a
  worker trains its craft over an admitted monster; a 3-h objective before the craft, not a 10-h one; a `src:` kill to
  the fighter, to a worker only with no fighter admitted; a worker with `fighterFrom` works at weaponcrafting 29, fights
  at 30, Fourth then holding woodcutting; the golden egg hunted, sold, its hunt stopped; a short stack at the gate.
- `check-seconds` — the fighter's seconds: a road need's kill within 25% of the pick is the pick, another a worker's
  when one is admitted, the fighter's before its pick when none is (`world-2026-11-21.json`, fighters unarmed); a food a
  better work asks is withdrawn and eaten, a potion under an event's reserve held, banked raw cooked by the cook, no
  field food, resting where faster and said (`world-2026-11-25.json`); the take carries the
  orc's Health Potion and the Sandwarden's set is solved with the worn Novice Guide (`inv3-orc.json`,
  `inv3-sandwarden.json`).
- `check-shield` — on `world-2026-11-30-1135.json`: a wall's set saves the most hours after its G, an event's drop
  priced as its calendar; gear work (a) on the walled road asks the Dreadful Shield with a finite H0; a craft level the
  stage trains to anyway is in no piece's G; the card and the merchant's order hold the shield's obsidian (a purchase a
  copy); the gating craft is the piece's need (rule `gate`, the why naming the piece) over the burn, the kitchen first
  under it; a stage that stops below the pieces' level gates nothing.
- `check-solve` — `bis.ts bestInSlot` on every character of `world-2026-11-20.json` and `world-2026-11-21.json` against
  every monster with `reach.ts fightOptions` at caps 3/3, 6/6 and 12/10: each answer a fixpoint (no change of one slot,
  the weapon too, or of one group — ring pair, artifacts, utility pair — scores higher), 6/6 never below 3/3 nor 12/10
  below 6/6; on the sample fights (`solve-sample.json`, the replay rows' highwayman) the tier (safe, win, lost) of the
  best set known.
- `check-stage` — the stage narrows the asks (`world-2026-11-27-1635.json`, stages written in the check): a craft is
  trained to the stage's number and no level candidate passes it; a piece off the list is neither need nor purchase; an
  achievement off the list is no candidate and only a listed kill's monster joins the pick's bonus, the tidy seeing all;
  the current stage is the first some fighter has not reached; the file read again, a broken one keeping the last good;
  a quiet worker gathers its lane's best node; a stage with no fields is no stage; a training's no-hunter drop is bought
  or the next recipe taken; a listed piece is a need when it pays for itself.
- `check-stats` — the stat arithmetic gives the API's every stat on each fight set of the newest read in
  `docs/strategy/024/base/characters.jsonl` (no tool as weapon), both ways: the solve's (`stats.ts baseStats` and
  `applyGear` on the atlas's hypothetical character) and the live gate's (`stats.ts currentFighter`).
- `check-tasks` — tasks and coins (`world-2026-11-21.json`): a fighter's kill step starts with the visit when it holds
  no task or a finished one, a worker's never, an items task cancelled there; the task's monster within 25% of the pick
  is chosen; a piece short of coins is a fighter's `src:tasks_coin` step, the piece made after; no fighter able: the
  wall's text; a task not admitted or long is cancelled with a bank coin, a short one kept, none without a coin or
  unworked.
- `check-third` — a fighter that holds a craft (`world-2026-11-28-1404.json`, `ROLES_039B`): weaponcrafting stays
  Second's pin, woodcutting is Fourth's; under the stage's number and with a batch banked, Second's step after forging
  and a need's kill is that batch from the bank only (`bank`), never sourced; the party's needs — the trio passes with
  the stage's pieces, the pieces its members lack asked cheapest chain first, none off the list, nothing when no party
  passes.
- `check-tidy`, `check-full-bank` — `world-2026-12-01-0940.json`. The clean-up: a rare ingredient, a stage's piece,
  no recipe, the sell list; a mark on a material, a worn piece, a held one; `MIN_SALE`. A full bank: the cook's trout
  cooked in its bag; no Gold Sword without its event or horns, no train step without a banked run; a bag's piece not
  made twice; the mark deletes a code with no way out, not a worn copy.
- `check-tools` — gathering tools by need (`world-2026-11-21.json`, `world-2026-11-24.json`,
  `world-2026-11-28-2107.json`): the tool that saves the most after its cost, crafted by the weaponcrafter (rule
  `tool`); none dearer than it saves, none for a fighter, one copy a lane; the holder's next gather wears it; a worker
  hunts its tool's materials where admitted; a tool ranks by its payback; no character-level gate; a craft level road in
  G; on the live World the weaponcrafter crafts, a worker buys crystals before the stage's pieces, the cook first for a
  resting fighter; coins above `COIN_FLOOR` buy, none at the floor.
- `check-train` — the crafts' training (`world-2026-11-25.json`): a craft under its target makes its training's leaves a
  worker's first-tier needs, none at the target; a training's kill is the fighter's with `trainHunt` on, a worker's off,
  and joins the pick within 25%; a banked batch is the crafter's train step first, priced as crafting; the forward model
  takes the batch from the bank and gives its XP; a step's food up to half the bag.
- `check-verdict` — the verdict on made-up fights (`world-2026-11-21.json`): admitted at p ≥ `config.risk.minWin`,
  refused below; a kill's price with its losses by hand against `reach.ts winSecOf`; a loss behind a toll pays the way
  back, and a fight whose losses' fares the gold cannot pay is refused (`reach.ts strands`); a potion at its chain's
  price; the rune bought where it pays within its budget and the gold floor (`consumables.ts runePays`, the forward
  model's `runeBought`); food taken where eating beats resting (`consumables.ts fightTake`).
- `check-wall` — the wall ahead (`world-2026-11-30-1008.json`): each fighter's wall at 45 a need now, ahead of its
  road's other needs, its obsidian bought by the merchant's order, not hunted; the wall at 46 too, both in the road's
  line; a fighter at its wall works its piece's leaf, the workers not; no `pieces`, no wall; its banked sets ask no more.
- `check-wears` — what the fleet wears (`world-2026-11-28-1404.json`): a satchel is a need of each character that is on
  with no bag beyond the bank's; the gearcrafter crafts it from banked materials (rule `fed`, a bag or a piece first), else a
  worker gathers them; the bag worn in every set; the Nomadic Merchant's order a backpack per worker, none for a
  fighter; 20 small pearls banked buy a perfect pearl, a fighter's first; a fighter's kill step wears the pearl in the
  doll's slot, a gather keeps the doll; a worker's pool leaves the pearl while a fighter lacks one; small pearls kept
  from sale.

## Fixtures (`scripts/fixtures/`)
- World snapshots `world-<day>.json`, `world-<day>-<HHMM>.json`: the World and `planner` state as the service writes
  `logs/world/<day>.json`, at a day's start or a minute.
- `world-gear-first.json`: a World part-way along a road; `world-2026-11-22-0600.json`: a World rebuilt from a day's
  snapshot and the logs at two polls; `inv3-orc.json`, `inv3-sandwarden.json`: the Worlds of two replay decisions.
- `roadmap-fleet.json`: the bank beside the fleet of `docs/design/snapshot/`; `bank-2026-11-20.json`: a bank with its
  slots and the fleet's levels; `solve-sample.json`: `check-solve`'s sample (character, pool, potion prices a fight).
- Records of decisions, compared to the letter: `whys-<tree>.json` (every why and rule on the whys' Worlds),
  `boss-none-<tree>.json`, `bought-none-<tree>.json`, `alchemy-none-<tree>.json` (no script writes the last).
- `scripts/whys.mts` writes a whys record: `node --import tsx scripts/whys.mts <tree> <out.json> [hours]`, against a
  tree's `src/` and `public/data/`; `check-boss` and `check-bought` write theirs with `--record <tree> <out.json>`.
- A check reads one record (its bullet names it); the older records stay, read by nothing.
- `journal-2026-01-15.jsonl` and `market-2026-11-21.jsonl`: sample input for `npm run journal -- --file …` and
  `npm run market -- --file …` (`docs/journal.md`).
- No scenario reads a fixture: a scenario writes its own world.

## Read-only tools (not checks)
- `scripts/journal.mts`, `scripts/market.mts`, `scripts/outlook.mts` (`npm run journal`, `market`, `outlook`; their
  arguments in `CLAUDE.md`): `docs/arch/service.md`, `docs/arch/sync.md`, `docs/arch/outlook.md`; `journal.mts` also
  takes `--dir <dir>`.
- `scripts/market-list.mts`: the shopping list (`docs/arch/planner/money.md`).
- `scripts/party.mts` and `scripts/party-kit.mts`: the party tables (`docs/arch/planner/party.md`).
- `docs/strategy/025/tools/forecast.mts`: every solo fight the logs hold, rebuilt and put to the simulator — the
  forecast against play (task 025).
