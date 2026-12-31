# The planner: the stage

## The file
- `stage.json` at the repo's root holds the season plan's stages as data; the planning chat writes it, the service
  never does. The planner keeps deciding how; the stage narrows what is asked.
- `src/server/main.ts` reads it once the catalog is loaded (its codes are checked against the catalog) and again on
  every change (`watchFile`, every 2 s): no restart. A re-read that changes a list or a number writes a `stage` record a
  field with what it added and removed (`stage.ts stageChanges`, `planner.ts`; the run's first read is the base).
- `state/stage.ts setStageText` parses it with `stage.ts parseStages`: no file, no stages — every target as before; a
  file that does not parse keeps the last good one (raw line `stage: stage.json does not parse (…)`); a code left out
  is named (`stage: stage.json read — …; left out: …`), on the Stage card and in the status.
- `planner.ts worldOf` puts `stages`, `cut`, `sell`, `taskKeep`, `drop`, `bank` (`bankTo`), `potions` and `noCookAhead` into the runtime's World, and
  `configOf` the `priorities` into its config (below), so the next decision uses them; `sell` goes to the merchants' order too (`state/stage.ts sellNow`, read by `eventorders.ts`).
- The forward model keeps `stages`, `taskKeep`, `potions` and `noCookAhead` (a road moves from stage to stage as its fighters level)
  and has no `cut`, `sell`, `drop` or `bank` (`road.ts`); a new file reruns the outlook as a config change does (`state/outlook.ts`).
- A top-level field the parser does not name (`about`, `aboutGold`, …) is not read.

## A stage's fields
- `stages` is a non-empty list; each stage asks for `name` (a string) and `fighters` (a number: the fighters' level that
  ends it). Without them the file is no stage list and the last good one is kept. A `"v": 2` file: below.
- Optional: `crafts` (gear craft → level), `gathering` (gathering skill, alchemy included → level), `pieces` (wearable
  codes), `achievements` (achievement codes), `spawns` (achievement codes: demand at an event's spawn alone), `party` (`{ "third": "<name>", "raids": ["<raid code>"], "runes": { "<rune
  code>": <count> }, "raidThird": "<name>" }`; `third` a name or a list of names), `buy` (`{ "<wearable>": { "count": <copies>, "max": <gold>, "when": "<code held>" } }`), `make` (`{ "<wearable>": { "count":
  <copies> } }`: a listed piece made up to that count, worn and banked together, though no work asks it: `needs.md` work (h)),
  `worthFloor` (hours a 1,000 gold), `gateOrder` (gear crafts), `bids` (`{ "<code>": { "max": <gold a unit>, "count": <units> } }`: the codes
  a buy order may be placed for — an event's drop or an intermediate, a plank —, and a listed objective's leaf bought at
  `max` though a potion's ingredient, the Lava Fish: `bids.md`, `money.md`), `offers`
  (`{ "<code>": { "min": <gold a unit>, "keep": <units> } }`: the only codes sold on the exchange, never under `min`, `keep`
  units left in the bank; left out, nothing is sold there: "An offer" in `bids.md`), `train`
  (`{ "<gear craft>": ["<recipe code>", …] }`: the only recipes the craft trains on), `alone` (`{ "<monster>": ["<potion
  code>", …] }`: potions a fight alone may drink against that monster though `potions` lists them; `[]`: none at all), `lone` (`{ "<worker>":
  <hours a UTC day> }`: its lone fight though its fallback's product is asked), `hands` (`{ "<worker>": { "<gathering skill>": <level> } }`:
  a skill it does not hold, trained in its free hours to that level), `fallbacks` (`{ "<worker>": "<gathering skill>" }`: where it
  falls to its fallback, the best node of that skill it meets in place of its lane's; none met, its lane's), `short` (hours: the workers' rule `short`'s window),
  `merchant` (`{ "<code>": { "for": "<achievement>", "max": <gold a unit>, "gold": <gold in all> } }`: a code an event's merchant
  sells, bought for a listed achievement — `gold.md`; or `{ "<code>": { "count", "keep" } }`, one sold for another currency:
  below).
- Left out and named: in `crafts` a key that is no gear craft (`config.ts GEAR_CRAFT`), in `gathering` one that is no
  gathering skill, or a value that is no number; in `pieces` a code the catalog lacks or that is no wearable (a tool,
  an item with no slot); in `achievements` or `spawns` an unknown code; in `party` a key other than `third`, `raidThird`, `raids`, `runes`, `raidPieces`, `raidParties` or `farm`
  ("party.<key> (not known)"), a `third` that is no string, a `raids` that is no list, a raid code no map tile carries
  ("party.raids <code> (not a raid)"), a `runes` that is no map, a rune code no merchant sells for gold ("party.runes
  <code> (no merchant sells it for gold)") or a count that is not a whole number from 0 up ("… (not a count)"); in `buy`
  a code that is no wearable, a `count` that is not a whole number from 1, a `max` that is no price, a `when` that is no
  code ("<stage>: buy.<code> (…)"); in `make` a code that is no wearable or not on the stage's `pieces`, a piece with no recipe
  ("<stage>: make.<code> (no recipe: `buy` it)"), a `count` that is no whole number from 1 ("(not a count)"); a `worthFloor` that is no number from 0 up ("<stage>: worthFloor (…)"); in
  `gateOrder` a code that is no gear craft or one named twice ("<stage>: gateOrder <code> (…)"); in `bids` a code the
  catalog lacks or a `max` that is no whole number from 1 ("<stage>: bids.<code> (…)"); a `count` that is no whole number from 1
  is left out alone ("<stage>: bids.<code>.count (not a count)"), the line kept; in `offers` a code the catalog lacks, a `min`
  that is no whole number from 1 or a `keep` that is no whole number from 0 ("<stage>: offers.<code> (…)": the line left out,
  the others kept); in `train` a key that is no gear craft or
  no list ("<stage>: train.<key> (…)"), a code the catalog lacks or that is no recipe of that craft ("<stage>:
  train.<craft> <code> (no <craft> recipe)"); in `alone` a key the catalog has no monster for or a value that is no list
  ("<stage>: alone.<key> (not a monster)", "(not a list)"), a code that is unknown or no potion ("<stage>: alone.<monster>
  <code> (not a potion)"); in `lone` a value that is no number from 0 up ("<stage>: lone.<name> (not a number)"), in `hands` a skill
  that is no gathering skill or a value that is no level ("<stage>: hands.<name>.<skill> (…)"), in `fallbacks` a name that is no hero
  or a skill that is no gathering one ("<stage>: fallbacks.<name> (not a hero)", "(not a gathering skill)"; a hero that is no worker:
  no lanes at the decision, its own fallback), the rest read;
  a `short` that is no number from 0 up ("<stage>: short (not hours from 0 up)"); in `merchant` a code no event's merchant sells
  for gold, a `for` that is no achievement or not on the stage's `achievements`, a `max` or `gold` that is no number above 0
  ("<stage>: merchant.<code> (no event's merchant sells it for gold)", "(`for` not an achievement)", "(<code> not on the stage's
  achievements)", "(`max` not a price)", "(`gold` not a number above 0)"); with a `count` and no `for`: a code none sells for another currency, a
  `count` or `keep` no whole number from 0 ("(no event's merchant sells it for another currency)", "(`count` not a count)", …).
  A `lone` name that is no worker that is on is the World's: the Stage card's line "<stage>: lone.<name> (not a worker)"
  (`stage.ts loneOff`), and it opens nothing.
- A field a stage leaves out narrows nothing; a World without `stages` (the made-up worlds, the fixtures) decides as
  before.

## The current stage
- `stage.ts stageOf`: the first stage whose `fighters` level some fighter (by role, `roles.ts roleOfCh`) has not
  reached; past the last, the last stays. Once a World.

## The second reading (`"v": 2`)
- `"v": 2` (another `v` does not parse): `stages` (may be empty) and `lines` (the hand's), each with an `until`:
  `{ "level": N }` (every fighter; with `"skill"` the fleet's highest in it; with `"hero"` its combat), `{ "done":
  "<achievement>" }` or `{ "held": { "<code>": N } }` (banked, in bags and worn). One with no `until`, or of no kind, is
  named and left out ("to 30: no until: left out"); a stage's `fighters`, `skip`, `budget` and `noCookAhead` (a
  line's) and a key that is no stage's field are named. The budgets, `priorities`' gold keys, `bank`, `worthFloor`: `budget.md`.
  `from` (a string) is kept; a line is named "line N". With no `v` those keys are named and the file read as above.
- The World holds the lines after the stages (`line`): `stage.ts reached` reads the World alone, so a road ends one on
  the service's step.
- `stageOf`: the first stage whose `until` has not come (past the last: none), the lines in force over it — a line's map
  key or number wins, a list adds, the earlier line over the later; no stage: the lines alone ("lines"). `v: 2` on it,
  one object a set in force. `stagesAhead`: it and the stages after it (the tidy).
- `skip` (a line's): its codes leave the merged `pieces`, `achievements`, `spawns` and `train`; such an achievement is no
  objective ("skipped by a line").
- Five fields prefer, not forbid:
  - `pieces`: a slot narrows only while a listed piece of it is in reach, made or bought (`gear.ts candidatesOf`); else
    it takes the pieces off the list, made or bought, as with none. While the list stands, every set is a need by the
    tools' rule, a piece on it or off it (`gear.ts ratioOf`, as v1). The other readers read the list as above.
  - `train`: a list stands while one of it can be made now (`train.ts trainPick` takes it); else the craft is the
    engine's for every reader (`stage.ts stageTrain`, `trainNamed`: the picker, the score on the stage's word, the bids).
  - `achievements`: every open one is an objective but a skipped one and a `spawns` code off the list ("at a spawn
    alone"); a listed one is no filler, takes a `use` input and is the only objective a stock's recipe walk reads
    (`consumables.ts stockMonsters`). With a list, only a listed kill's monster joins the XP pick's bonus and only a
    listed boss gets a party (`stage.ts preferred`: gear by need (d), `party.ts bossesOf`, `partyGated`).
  - `crafts`: a floor — `craftTarget` the higher of it and its own rule, no cut above it (`decide.ts levelCand`); a craft
    it does not name is the engine's, not 0. `gathering.alchemy` keeps its cap.
  - `gathering.fishing` holds no cook (`pick.ts noHunt` is v1's).
- A v2 stage with only its `until` plays the road of no stage (the tidy still keeps the later stages' pieces).
  `check-stage-v2` holds the reading.

## What a stage narrows
- `crafts`: a gear craft is trained to the stage's number and not past it. `stage.ts stageCraft` is the number, 0 for a
  gear craft the stage does not name (not trained); `train.ts craftTarget` gives it to the training parents, the
  worker's train step and rule `craft-ahead`; `decide.ts levelCand` refuses any gear-craft level above it (a piece's, a
  chain's, a bundle's). A stage with no `crafts`: `craftTarget`'s own rule (`training.md`).
- A training parent needs a score (`train.ts trainParents`): where the stage's achievements leave the fighters' bundles
  none, the craft rises only in a worker's rule `craft-ahead` (`order.md`).
- A craft level up to the stage's number is no piece's G, and a piece that waits on one is a worker's rule `gate`
  (`needs.md`).
- `pieces`: `gear.ts candidatesOf` takes only a wearable on the list (made or bought); tools are not narrowed. A need
  for a piece off the list is gone at the next decision; what was gathered for it stays in the bank; a step in flight
  ends as it is.
- With a stage's `pieces`, gear by need's works (a) and (b) take the tools' rule, a piece needed when it pays for itself
  (`gear.ts ratioOf`, `needs.md`; task 037).
- The tidy keeps a banked piece the current stage or a later one lists (`bank.md`).
- The Shattered Star (to 2027-01-17): rule `star` trades the dust and makes the stars with no line (`order.md`)
  and a banked star is in every fight's pool; `new_year_star` on `pieces` shows it on the Stage card and, with `bids.star_dust`,
  opens the dust's bid (`bids.md`). No need asks the star (`needs.md`).
- The listed pieces are also the walls' sets, the pieces a worker makes first from the bank (rule `fed`), the drops one
  hunter takes and the materials an event's demand counts (`needs.md`,
  `order.md`, `events.md`).
- `achievements`: `targets.ts targetsOf` makes an objective only of a listed achievement (the others are unhandled, "not
  in the stage"), so only a listed kill's monster joins the XP pick's bonus, and the bundles, the events' demand and the
  tools' lane roads read the list; every achievement still completes and is claimed; the tidy reads them all
  (`targetsOf(world, true)`). A listed achievement is no filler, whatever `config.filler` holds (the portal; the four
  other fillers are not listed).
- `spawns`: an open achievement named there and not on `achievements` is demand at an event's spawn whose content serves one
  of its objectives — its monster's kill, a drop of it, a gather of its node — as a listed objective's item is (`targets.ts
  spawnTargets`, `events.ts eventDemand`, its line "… for draconic_harvest (spawns)"): the event's order and members, a
  spawn's stock or belt, the event's share in the forward model, the echoes and the read after a trip. It is a target nowhere
  else (never in `targetsOf`): no standing kill or gather, no parent, need, bid or training, no level target. A code also on
  `achievements` is the listed one alone; with no `achievements` list every open achievement is listed already.
- `merchant`: what the listed `for`'s bill is short of the code is bought at its event's merchant's next visit, outside the
  day's gold, at most `max` a unit and `gold` in all (`stage.ts namedFor`, `supply.ts namedBuys`, the merchants' order:
  `gold.md`); nobody hunts, gathers, buys on the exchange or bids for it for `for`: its bill waits for
  the merchant and its own step takes what the bank feeds (`supply.ts inStep` is false for it).
- `merchant` with a `count` (`"champagne": { "count": 600, "keep": 0 }`): at its event's merchant's visit the order
  buys up to `count` held with the banked currency above `keep` (`supply.ts tradeBuys`, `../sync.md`), no gold; nothing hunts,
  bids or waits for it. The Stage card: held, the seller, its last visit and gap, the currency banked and kept.
- `party.third`: a worker that joins the fighters' party while the stage is in force (`stage.ts thirdOf`: a character
  of the World, on, of role worker; `party.md`); it stays a worker for everything else — its role, its
  lanes, `stageOf`'s fighters. A list of names: the farm's thirds (`stage.ts thirdsOf`, those that are on and workers, in
  its order: `party.md`, the farm); the raid's third and a first kill's is `party.raidThird` (a name),
  else the list's first — `{ "third": ["Second", "Fourth"], "raidThird": "Fourth" }` keeps the raid's party as with
  `"third": "Fourth"`. A name: no farm. An empty list (`[]`): no third — no farm, no raid's third but `raidThird`'s, no line. A name that is none of these is ignored, named on the Stage card's left-out list
  ("<stage>: party.third <name> (no worker that is on)", the raid's "party.raidThird <name>", `stage.ts thirdOff`); a
  `third` that is no name or list of names, a `raidThird` that is no name: "(not a name or a list of names)", "(not a name)".
- `party.raidParties`: the most parties of ours at a listed raid — absent, the best split of the fighters and workers that are
  on (`party.ts raidSplit`, `raid.md`); `1`, one party: the fighters and the raid's third as above. With one
  party fielded alone the raid's third stays its third. Not a whole number from 1: "party.raidParties (not a count from 1)".
- `party.farm`: a boss → the potions a farm win there may drink (`{ "sandwhisper_empress": ["health_splash_potion", …] }`) — the
  farm's bank holds those alone, less a raid's window and a spawn's stock; the `alone` lists hold none of them back
  (`party.ts farmHeld`, `farm.md`); a named-only potion only at a boss whose line names it (`party.ts stockOf`). Absent for a boss: the bank less the island's, as before. Not a boss, not a
  list, a code that is no potion: named ("party.farm <boss> (not a boss)", "… <code> (not a potion)") and left out.
- `party.raids`: the raids the party attends every window while the stage is in force (`party.ts raidChoice`,
  `party.md`); the service reads each raid any stage lists (`docs/arch/sync.md`).
- `party.runes`: the count of a rune the party holds while the stage is in force — short of it (worn, in the bags,
  banked) each copy is wanted and bought as a passing plan's rune is (`party.ts listedRunes`, `party.md`,
  the party's runes); a listed rune is bought by this count alone, 070's rule stays for a rune no stage lists.
- `party.raidPieces`: wearables the raid's sets may ask beside `pieces` (`stage.ts raidPieces`; left out: an unknown
  code, a tool, a potion or a rune): one copy each is laid in for the raid's kit plan and made where it wears it
  (`needs.md`), kept by the tidy (`bank.md`), out of every pool but the raid's — no
  fight alone, no boss's party, no job's set wears it (`party.md`). It opens nothing for a fight
  alone.
- `buy`: a piece bought on the exchange though the fleet's crafter makes it within the stage's number (`stage.ts
  stageBuy`, `gear.ts stageBuys`): up to `count` copies held in the fleet, at most `max` gold each, once a copy of `when`
  is banked or worn — and, while a fighter at the cap is on, bought whatever gear by need asks (`money.md`).
- `make`: the copies its count lacks — worn and banked, in a bag, the other works' asks counted — one need "for the stage's
  make ×N" (`gear.ts` work (h), `needs.md`): its parent `gear:<code>`, crafted by its craft's holder, banked; no score, its leaves
  after the dated work and the kit (a worker's kit leaf in its lanes, a need's or the farm's), ahead of the scored listed pieces
  (`order.md` rules `kit` and `fed`); its planks' wood is kept before the kit's Magic Sap. Its bill short of an
  event's drop waits for the event (not for one the bank's raw makes: the Magic Sap), but where `bids` lists the drop and the event is down: bought (`bids.md`). The Stage card:
  what it asks, or why it asks nothing ("the stage's make ×2: Solar Desert Scorpion Tail: another layer").
- `worthFloor`: the hours a 1,000 gold a purchase with a chain of ours saves at least while the stage is in force (left
  out: `config.ts WORTH_FLOOR` 0.5; 0: off) — the floor on worth, `money.md`.
- `gateOrder`: the crafts' gates in one order (`stage.ts gateRank`, `train.ts stageGates`): where several trainings stand
  under a gate (a listed piece waits on a level of the craft above its holder's, up to the stage's number), the first on
  the list still under its gate is served first — the capped fighters' rules `kit`, `train-kill` and `gate-gather`, the
  workers' rule `gate`, the market at equal worth (`order.md`, `money.md`); a holder's
  batch from the bank, its lane and its dated work stay as they are; an event's spawn changes nothing. Left out: the craft
  more listed pieces wait on first (080's).
- `train`: while the stage is in force a named craft trains on its listed recipes only, from the level the first of them is
  craftable at, and its training is asked on the stage's word (`stage.ts stageTrain`, `training.md`): the
  picker, the training parent, the train step, the bids' count, an event's demand and the forward model follow; nothing is
  bought for it that `bids` does not list.
- `alone`: against a monster it names, a fight alone may wear and drink the named potions though `potions` lists them
  (`stage.ts aloneOf`, `soloKept`: the party's less these) — its pool (`reach.ts soloQty`), its need's potion set and the
  brewed plan (`consumables.ts potionSet`, `brewedPlan`), so the event's members and stock (`events.md`);
  the bank's copies above what a listed raid's next window keeps (`party.ts aloneKept`). Another monster, or no field:
  as before. A named-only potion (`stage.ts NAMED_ONLY`, the Champagne) is drunk alone only where `alone` names its monster,
  never in a task's fight (`decide.ts taskWorld`). The island: `{ "sea_marauder": ["greater_health_potion"] }`. A monster always up it names is a kill's belt
  where a listed piece's or objective's leaf is its drop (the dusk beetle, the sandwarden: `events.md`).
  An empty list (`"efreet_sultan": []`) — no potion at all in a fight alone there (`stage.ts aloneNone`: `soloKept` keeps
  every potion): no stock, no belt, the gear alone decides (the efreet before the Adamantite Sword and the three). A list
  whose every code is left out is no line.
- `lone`: a worker it names (`stage.ts loneOf`) takes its lone fight in its fallback's place though its fallback's product is
  asked, until its lone steps of the UTC day have run that many hours (`World.lone`); then the fallback, which says so. A worker
  it does not name, a 0, or no field: rule `lone`'s own test alone (`farm.md`). The count: the runtime's
  from the journal and the running step, the forward model's its own.
- `short`: the hours within which a listed objective's achievement ends (`bundle.ts achHours`) for the workers' rule `short`,
  after a batch from the bank and before the needs (`order.md`); the why says "done within 12 h (the stage's
  short)" and the hero card's order the number (`StageView.short`). Left out: `decide.ts WORKER_SHORT_H` 6.
- `hands`: a second hand at an event's node — `{ "Fourth": { "woodcutting": 35 } }` makes Fourth a member of the Magic Apparition
  beside Second; the lane stays its one holder's (rule `hand`, `farm.md`).
- `gathering` narrows no gathering lane: a worker's free hours go to its own lane's best node (the fallback,
  `pick.ts pickNode`; a listed gathering objective is that node). Three readings:
- `gathering.alchemy` makes alchemy a lane with a holder, brewed in bulk to the number and not past it
  (`stage.ts alchemyStaged`, `stageCraft`; `training.md`).
- `gathering.fishing` keeps the cooking holder off every hunt while its fishing is below it (`pick.ts noHunt`) and is
  the level its fishing step aims at (`order.md`).
- Each `crafts` and `gathering` number is what one hunter a drop reads: a slower worker hunts a listed piece's drop
  only when its own lanes stand at their numbers (`order.md`).

## The other top-level fields
- `engine` (a core's name; absent: `s9`): the core that decides, `plan/planner/road.ts CORES` (`s9`, season 9's `rank`, alone
  today). `state/stage.ts` reads it (`engineNow`); `planner.ts start` decides through it at each decision, and the outlook's
  child gets it (`core.md`, `docs/arch/outlook.md`). A name that is no core plays s9, is named among
  what was left out ("engine bogus (not a core: s9 plays)", on the card and in the read's line) and writes a `defect` record
  at each read of the file that holds it. The read's line names a given one ("…, engine s9, …").
- `sell` (code → the count the bank keeps): the merchants' standing order sells each listed code down to that count to
  the merchant that buys it, and nothing off the list but the bank's clean-up (`docs/arch/sync.md`); the tidy takes its
  codes last (`World.sell`, the runtime's World only); left out: an unknown code, a count that is no number ≥ 0, a code
  no merchant buys for gold.
- `taskKeep` (code → the units the bank keeps from an items task): an items task trades a code only above it, on top of what the needs
  keep (`World.taskKeep`, `tasks.md`); left out and named as `sell`'s: an unknown code ("taskKeep <code>
  (unknown)"), a count that is no number ≥ 0 ("(not a count)"). The chat writes it.
- `cut` (products made of one material): the mining holder cuts the bank's stones into them (`bank.ts cutStep`,
  `bank.md`); left out: a code not made of one material. The runtime's World only.
- `noCookAhead` (cooked foods): the cook ahead does not make them, their raw stays (`consumables.ts stockCook`,
  `food.md`); left out: a code no cooking recipe makes.
- `drop` (item codes): what leaves the bank for good — destroyed, a gear code recycled where somebody that is on may; never sold;
  kept while a need of any character's decision asks it (`bank.md`, "The stage's drop"). With the field, an empty list
  too, Alex's marks (`config.letGo`) are not read. Left out and named: an unknown code ("drop <code> (unknown)"), a code `sell`
  lists too ("drop <code> (also on sell)"); a code the current stage's `offers` lists is left out while that stage is in force,
  named on the Stage card ("drop <code> (also on <stage>'s offers)", `stage.ts dropOff`). The runtime's World only.
- `bank` (`{ "slots": 190 }`, the planning chat's): the bank's slots it asks for (`World.bankTo`, `stage.ts bankAsk`) — while the bank
  has fewer, the next expansion is due at any number of free slots (`bank.md`, "The expansion"); at the number or
  past it, as with no field. Left out and named: a `slots` that is no whole number from 1 ("bank.slots "190" (not a number of slots)");
  one under the bank's slots, on the Stage card ("bank.slots 150 (under the bank's 170 slots)", `stage.ts bankOff`). The runtime's
  World only; the read's line says it ("…, bank 190 slots").
- `priorities` (the planning chat's; Alex's numbers, changed on his word only): `{ "minWin": 0.75, "market": { "day": 25000,
  "piece": 20000 }, "goldDay": 30000, "expansionCap": 250000, "raidGold": 0, "on": ["First", …] }` — a key it holds is the
  planner's value in place of the stored config's `risk.minWin`, `market` (`day`, `piece` each), `goldDay`, `expansionCap`,
  `raidGold`, `on` (who is played: a name left off is switched off, `handBack`); a key left out reads the stored config.
  `state/stage.ts stagePriorities` (synced) holds it; `planner.ts configOf` puts it over the stored config (`stage.ts
  withPriorities`), so the World, the executor's floor, the status, the outlook's child and a day's snapshot (its
  `planner.priorities`, which `npm run outlook` reads) carry it; a change of the file takes effect at the next decision, a
  `config` record and a raw line a changed key ("priorities.goldDay 30000 → 25000 (stage.json)"); a purchase or a fight
  already queued runs as issued. Each read logs the stored keys it holds ("config.goldDay 30000 not read — the stage's
  priorities decide"); `setPlannerConfig` refuses a patch of one. Left out and named: a value that is no number, a `minWin`
  outside 0.5–0.99, a negative gold, a name in `on` that is no character of the account (the stored characters; none
  stored: `DEFAULTS.on`'s five), a key it does not know ("priorities: goldday (unknown key)"); `goldDay` 0 is no ceiling,
  `raidGold` 0 none by the fare. The read's line says it ("…, priorities minWin, market, …").
- `potions` (potion codes): the potions the fleet will use (`stage.ts usedPotions`) — the alchemy lane's preference
  (`training.md`) and, of them the fight potions (`stage.ts partyPotions`), the party's stock no fight
  alone takes but where the current stage's `alone` names it (`party.md`), never a named-only one; with none, `USED`'s nine;
  left out: a code that is no potion.

## The Stage card
- `state/stage.ts stageTick` builds, at every status (`planner.ts statusOf`), one object: the Roadmap's Stage card
  (`stageView`, in `SYNCED`) and the status's `stage`. No file and no error: no card.
- It holds the file's time, its error and what was left out; the current stage's name, its place in the list and its
  `fighters`; each fighter's level; each named craft and gathering skill with its holder, the holder's level and the
  number; with `gateOrder`, the gate in hand on its craft (`train.ts gateInHand`: "jewelrycrafting 39 → 40: the gate in
  hand, 33 runs", the picker's recipe's runs to it); with `train`, the craft's recipe or what it waits for (`train.ts
  trainLine`: "gearcrafting 40 → 41: Mithril Platelegs ×14 (1607 XP a run)", "weaponcrafting 40 → 41: Mithril Pickaxe —
  Mithril Bar 7 of 8; Dark Essence 0 of 3: the Cultist Alchemist, another layer").
- An event's fight that waits with nobody asking (`events.md`, never silent): "⚠ the Cultist Emperor
  waits for: …", from the last decision (`stageTick`'s `waits`).
- Each listed piece: who wears it, the bank's count, for whom the road asks it and what it waits for — from the
  outlook's newest needs (`setStageNeeds`): the craft level it waits on, each short material with its source (an event's
  drop names its event and who would go, and a `bids` line's purchase while it is down; a merchant's purchase names the seller, when it last came, its mean gap and the
  hours to buy against the hours to hunt), else "nothing: it can be made now"; a piece the needs do not hold, "not asked
  by the road". The needs hold every listed piece a work asks for a wearer (`needs.md`). A piece asked by a wearer (or asked once a material no source of ours gives is banked) that waits on a kill
  nobody that is on is admitted to says so in their place, from the last decision (`consumables.ts pieceWaits`): "waits
  for: Hellhound Collar 0 of 4 — the Hellhound: First 0%, Fifth 0% on the gear held; admits: Mithril Sword (Fifth),
  Mithril Platelegs (Fifth), Small Health Potion (Fifth: 0 of 100, brewed by Third); none on sale; our bid ×4 at 1,500";
  and a `defect` record once a UTC day a piece (`state/planner.ts keepPieceWaits`), so the digest's Trouble has it.
- The handover of the last decision (`World.hand`, `needs.md`), on the piece's row: "worn: Fourth — goes
  to First at Fourth's next reset", "banked: First's" (`stageTick(world, hand)`).
- The tools and bags the road asks (the outlook's needs of kind `tool` and `bag`, `asks`): for whom, what each waits for.
- Each listed achievement's progress, and each of `spawns` ("at a spawn alone:").
- A `stage` journal record when the current stage changes; the first after a boot names the one in force.

