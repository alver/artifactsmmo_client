# The planner: the farm

A listed boss after its first kill, farmed with the stage's thirds (`party.ts partyChoice`, `farmPlan`, `farmPotions`); the party
itself — its verdict, sets, step, runner and potions kept — is `docs/arch/planner/party.md`'s.

## The farm
- `party.third` a list (`stage.ts thirdsOf`): a capped fighter's `partyChoice` farms a listed achievement's boss after its first
  kill — a kill objective's (open or done) or a drop objective's — while a listed drop of it is open or a third under the cap gains
  XP there at the party's average. A name: no farm.
- Its party (`farmPlan`), of the trios in this order — a capped fighter and two thirds, then two capped fighters and a third (no pair) —
  members free to come (`pulled`: nothing running, the farm's own party, or a step it stands above: a worker's drink, lone fight,
  fallback, today's rule, a need's, gate's or tool's gather or kill, the farm's potions' own work (`farm-kit`); a capped fighter's trainings, task, free pass; never
  `World.away` — a spawn's trip, another party — nor `World.inside`: one whose queue an interrupt heads, its offerings, a claim,
  the bank's, a merchant's errand, an event's trip; nor, whatever its rule, one on a step of rule `short`, a step that paid a way
  in (`Step.toll`) or one behind a paid way, on the island (`party.ts fareHold`); nor the only member of a live spawn that a
  listed objective or a listed piece asks (`events.ts onlyMembers`: with it away nobody goes)), all reaching the boss, a third gaining XP (each, but with a listed drop
  open: then a third at the cap too, a worker at 50). Each trio's plan: the better of the plan "held" on the farm's bank and the sets
  the farm's search kept for those members (below) worn from what they hold (`party.ts keptFarm`: `holds`; a piece not held: none) —
  the higher p as the gate reads it, at an equal p the less chain a win — of those no block holds (a member blocked on that very set,
  below). As the gate reads it (`asGate`): the sets as worn at full HP, the mean p of `FARM_SEEDS` (8) samples of `WIN_N` rolls — the
  gate's seed holds every stack under 50 as worn, so each fight of a chunk rolls a fresh sample. Of the trios whose plan clears the
  floor and `FARM_MARGIN` (6 points: one fight's gate about that mean, ±2.1 at 80%), the one whose won fight costs the least chain
  (its potions' seconds over p), the order breaking a tie. None clears it: the best plan at the floor waits, said — "the party (Sandwhisper Empress: First, Second, Fourth)
  waits: its best plan wins 77%, under 75% and the gate's margin". A decider not in it takes its own next work.
- A member's `kill:<boss>@<name>` block (the gate's or the brake's, 24 h) holds it out of a plan that gives it the blocked set
  (`fightSig`) at its level (`party.ts blockedIn`, `reach.ts braked`'s reading), not out of the farm: the other plan, another trio, or
  the search's next sets (below) play.
- A member that stands on the boss's side with that side's bank open (the island's: `reach.ts stayOf`) and no fare to its door is
  not held "behind a fare" for that boss's farm (`party.ts fareHold`): between stays the party banks at the island's bank and goes
  in again on a key, no boat — a tile behind a keyed door on that side is reached by that door, its toll the round trip from that
  bank (`reach.ts islandSpot`).
- The way in: a carried item (the cloak at Rosenblood's door: `has_item`, "inventory or equipped" by the game's documents) one a
  member, its own (worn or in its bag) or the bank's less another running step's; a set that wears it takes no second
  (`reach.ts withToll`), so a reset takes what the plan counted. Short, the next party is tried; none passes, the party that
  lacked it waits, said: "the party (Rosenblood: First, Fifth, Fourth) waits: the cloaks: Cultist Cloak: First, Fifth take 2
  from the bank, 1 there". A member with none held and none banked has no way to the boss (`reach.ts mayOf`): its parties are
  no candidates, no line.
- A gather's or a craft's set where another piece does as well gives the way-in item back to the bank at its wearer's reset
  (`docs/arch/gear.md`), so the farm asked while one is out that way finds it banked after that hero's next decision; a fight's
  set keeps what its solve picks (a capped fighter in one is a member with its own). Three cloaks are a trio's, one a member: a
  fourth is no need of the farm.
- A listed third an interrupt, a trip, a spawn or a fare holds is not pulled: the next party, its why naming it ("…; Second is inside its
  offerings", "Second is the Magic Apparition's only member until 15:37Z"), else the party with it waits, said ("the party (Lich: First, Second, Fourth) waits: Second is inside its
  offerings, Fourth is on an event's trip"; "…: Fourth is behind a fare (master_miner)"; "…: Fourth is on an objective near
  its end (master_miner)") and the decider takes its own work; the farm is asked again at its next decision. The raid's pull,
  a spawn's order and a boss's spawn's party read none of it.
- The boss paying its thirds the most XP a second (potions at their chain, shared; a capped member's XP and pick 0; a tie to a
  listed drop's); a chunk, capped by what it may drink (`farmKept`: less a raid's window and a spawn's stock, and every potion the
  stage's `alone` names, the island's — or, with the stage's `party.farm` line for the boss, every potion off the line: the line's
  potions only, the `alone` lists holding none of them back, `farmHeld`; its plan is solved on that bank too, `farmBank`).
- A chunk is a stay: its potions past their slot's stack ride in the bag (the runner tops the slot up from it: `queue.ts topUp`), its
  kills what every member's bag holds of its take beside its way in and the drops (`consumables.ts foodRoom`, a unit kept), at most
  `CHUNK_SEC` of wins — one entry (a key a member) a stay. A plan whose potions that pool cannot pay a win of (less than a win's
  units × `MARGIN`: "1 Fire Res Potion held, a win drinks 1.00") is played with fewer — solved again on the bank without them, the
  same members, while it passes the floor and each round leaves a potion more out (one a member still holds in its bag or worn — a
  running party withdrew it — solves the same plan again: it ends there); no potion is asked for the plan left; none for a win even so: the boss is passed over,
  and with none playing the step says "the party (Rosenblood: First, Second, Fourth) waits: the potions: …".
- Its place: rule `farm` (`docs/arch/planner/order.md`); its potions a need (`docs/arch/planner/needs.md`); its door's keys a trader
  sells (the Sandwhisper Key, 5 coins) a day's stays of them (`party.ts farmKeys`: a member an entry, a stay its chunk), the
  workers' parent `farm:<boss>:<key>` (rule `farm-kit`, `Parent.trade`: bought for coins, never hunted). The farm's potions and keys
  and its search read a World with an entry for three of such a key laid in (`withDoorKeys`: with none held its door is shut) and
  every brewed potion of a `party.farm` line (`withLine`, a raid's window still the live bank's): with the raids' windows holding all
  of a potion no set would pass and nothing would ask it. While a listed drop of the boss is open its asks (that World: who would
  play) read no block and the floor alone (`farmAsks`), so a refusal's day or the margin's wait asks the potions and keys of a playing
  day; with none open, a plan under the bar asks nothing. The farm plays only on the sets worn from what is held. It yields as before: a
  listed raid's window and pull first (`raidChoice`), the rules above `farm` (dated work, objectives), a spawn's order.

## A potion's leaves (`decide.ts brewOf`)
- Of a potion the decision's parents ask — the raid's kit's (`offer:kit:`), a spawn's stock's or belt's (`stock:`), the farm's (`farm:`) —
  a leaf of its recipe carries the brews the fleet's held units of it pay (the bank's and the bags' over its units a brew;
  `Candidate.brew`), of the potion it bounds most where it serves several; the brew itself goes before every leaf whenever the held
  leaves pay a run.
- Their order is the worker's (`order.md`): the fewest brews first; among the farm's potions the one whose stock above what the farm
  keeps pays the fewest wins (`party.ts farmPotions`' `wins`).
- A leaf that pays more brews than the fewest other leaf of each potion it serves is no candidate (cut `brew`; a fighter's kill, the
  capped fighters' rule `kit`, aside) where no parent but those potions asks it: it is gathered a step past the leaf that bounds the brew at most — the leaves rise together. The lanes stay (the Algae is
  the fishing holder's: while it is the fewest, the others gather none of that potion's leaves); a leaf a bid stands for is gathered
  all the same (`bids.md`).
- A leaf the farm's potions share with a dated parent (the kit's window, a spawn's stock) is dated work for the units that parent is
  itself short of on the bank alone (`SupplyNeed.own`: the farm's parents take the bank after every other parent of their score),
  under its label ("worker, the raid's kit: supply: Sunflower: 111 actions short for the raid's kit: Health Splash Potion ×222 …");
  past them — its own bill covered, or the steps in flight on it — the farm's, rule `farm-kit`.
- Checks: `check-leaf-brew`; scenario `farm-leaf-nil`.

## The farm's search (`party.ts farmSearch`)
- The runtime's alone (`state/planner.ts farmSearchCheck`, the five-minute tick, after the raid's split — waited for; `World.farmSets`, the
  planner's storage `farmSets`, a raw line "the farm's sets (<boss>): First + Fifth + Second" when they change). The party's plan
  ("held": solo-solved sets, the bank's potions placed) misses a boss whose every start loses (the Empress).
- Each farm boss (`farmBosses`: a capped fighter's party choice's bosses after their first kill, the stage's thirds listed), each
  candidate party in `farmPlan`'s order (`farmTries`: the members' gates only, not who is free now or blocked), on the farm's bank,
  from the members' worn sets and every start of the held plan (its kit pass's ends, `PartyPlan.ends`): coordinate descent — every
  slot of every member to a piece it holds (its own, then the bank's) or a potion of the farm's bank, or off (a utility, artifact or
  rune), one change at a time, kept when better (`kitBetter` on `RAID_SEARCH_N` rolls of one stream), in passes until none is (four at
  most), ranked against the floor and `FARM_MARGIN` (under it the higher p, past it the fewer seconds a win). A member's blocked set is
  no state of the search (a blocked start takes its first fitting move, then climbs), its key holding the blocks: a refusal is the
  moment another set is wanted. The parties whose best the gate admits (`WIN_N` rolls) are kept.
- `kitBetter` under the floor: the higher p, and at the same p the less of the boss's HP left (the raid's damage rule), so a search
  climbs from 0%.
- Its state is kept a content (the boss, its line, the floor, the members and levels, the fleet's gear wherever it is, the potions on
  the farm's bank); a call spends `FARM_MOVES` ratings (a few seconds; the held plan's solve its own call), the event loop free
  between calls; the kept sets play meanwhile.
- Under an event's order: the farm's step and its fight item carry `farm` (`PartyStep.farm`); a member a spawn asks is not busy
  (`eventorders.ts busyOf` reads the item, `events.ts` the step: a re-attached step keeps it; its third as its fighters) and takes the spawn's order (`state/planner.ts interrupt`: a party member's only interrupt but the
  group's); the others wait at the boss for it as for any member inside an interrupt — its time not the step's, at most 10 min,
  then the step ends for all with no block (`docs/arch/planner/party.md`, "The runner"). The forward model stretches the farm's
  leader's step for its spawns as any step's, its members' shares to the same end.

## A member away (`queue.ts runParty`, any boss's party)
- A member gone — its item off its queue: its step ended, dropped, taken over or handed back, its item skipped — or not on the
  tile after a won fight ends the party for all with its why and no block of the boss: "First left the party — called to the
  raid (enchanted_fairy)" (the planner's end of that member's step, `queue.ts partyLeft`; without one, "First left the party").
  The members' empty ends are no 6 h block either (`docs/arch/planner/core.md`); the brake and the gate still block 24 h.
- A member inside an interrupt (its queue's head a `pl:int:` item — its offerings, a claim, the bank's expansion, a merchant's
  errand, an event's trip — but its own party's trip, a boss's spawn's: `docs/arch/planner/events.md`; `queue.ts insideOf`)
  is waited for, the leader's note naming it ("the party: waiting for Second (inside its offerings)"), its time not the
  step's (the stall clock stands); past `INSIDE_WAIT_MS` (10 min) the step ends for all, no block: "Second left the party —
  inside its offerings for 10 min". The raid's party waits for it to its window's end.
- Any other wait names what holds the member (its own note); the stall that ends it names it too, no block.

## The workers' free hours (rule `lone`)
- In the worker's order, in the fallback's place alone (`docs/arch/planner/order.md` 13a): a worker under the cap whose fallback's
  lane stands at the stage's number (`gathering`) and whose product nothing asks — no leaf of its decision's parents, no listed
  objective's gather, no `offers` line, no food the fighters eat (the cooking holder's fish keeps its fallback) — takes its own XP
  pick alone (`pick.ts pickMonster`): its set from the bank at the step's reset, the fighters' floor, fed as a fighter's kill from
  its own food whole (`stock.ts ownLive`, `docs/arch/planner/food.md`: its lone kills' drops, the food bought for it) and from the
  cooked stock above the fighters' day only (`consumables.ts foodShare`, `fedOver`: a worker's fight eats no more); it calls no
  cook for the fighters' foods (`hungry` reads the fighters; the kitchen cooks its own raw); unfed it rests. Its why: "…; its own:
  Cooked Hellhound Meat ×40; fed from the cooked stock above the fighters' day: 0k of 124k HP", and sent with no food, what the
  exchange holds for it ("on the exchange: Salmon at 3 (0.008 gold a HP, cooked: Cooked Salmon)"), else "no food on the exchange
  under 0.03 gold a HP" (`docs/arch/planner/money.md`). No fare for filler: its pick sees no
  conditional transition (`config.tolls` 0 for it: no key or fare) and no teleport item of the bank's (`reach.ts wayIn`), and from the island side only a fight
  its free route reaches there. With no stage or none of that: the fallback. At the cap, in this place: the capped fighter's kill
  rules (`docs/arch/planner/order.md` 13b), fed as this fight is.
- The stage's `lone` hours (`{ "Third": 4 }`; `stage.ts loneOf`): for a worker it names, the test's "asked by nothing" is
  lifted while its lone steps of the UTC day (`stage.ts loneStep`: rule `lone`, or 13b's "worker, at the cap:" steps) have run
  less than the hours (`World.lone`, `stage.ts loneRan`): the lone fight though the product is asked ("its Salmon asked (…
  banked)"), its why ending "1.5 of 4 h today (the stage's lone)", its chunk cut to what is left (`decide.ts cutTo`; 13b's
  step too). Spent (or less left than a kill), the fallback: "…; its lone hours are spent (4 of 4 h today)". Every rule above
  the fallback stands; on the island no lone fight. A product nothing asks: the test above, no count.
- The count: the runtime's `World.lone` (`state/planner.ts worldOf`) — the journal's `end` records of the day's lone steps
  (their `step` record's rule and why; `state/income.ts loneDay`, hydrated at boot), each its `ran` inside the day, and the
  running step's kept `run`: a restart loses nothing. A step the count governs ends at the tick its day's seconds reach the
  hours, one kill of its own done (`state/planner.ts loneOut`: the model's seconds a kill may be short). The forward model
  adds each lone step's hours at its end, the part inside its end's UTC day (`forward.ts advance`, `stage.ts withLone`); the
  outlook's World keeps the runtime's count.
- The farm pulls a listed third from that step as from its fallback.

## The free hours' other work (`decide.ts rank`: `idle`, `hand`, `tasked`)
- All in the fallback's place, its lane at the stage's number, where nothing wants its product: no leaf, listed objective or
  offer, and — for food the fighters eat — the cooked stock not under their day (the cook and the fishing rules above keep it).
- Rule `hand`, before the lone fight: a worker the stage's `hands` names trains the gathering skill it does not hold to the level
  named, at its best node no fare stands before — "worker, its free hours: woodcutting 29 → 35 (the stage's hands): Birch Wood,
  …". At the level it is a member of the event whose node asks it (`events.ts`: a level, not a lane).
- Rule `task`, after the lone fight and the capped worker's kills, right before the fallback: while an achievement of tasks
  (tasks_coins_fan) is open, listed or not — the items tasks the bank fills, for the one worker whose pool it fills best, where they beat
  its monsters task (`docs/arch/planner/tasks.md`, "Items tasks from the bank"); else its monsters task ("A worker's task").

## The workers' food bought (Alex, 12-14)
- `market.ts foodBuy`: for each worker that is on and runs its lone fight or a third's share of the farm (`foodEaters`), the HP
  it lacks — what it rested the last 24 h (the journal's, `World.merchants.heal`) less what it owns (`World.own`). The foods on
  sale it may eat (`foodsOnSale`): a cooked one of its level, or a raw a cook of ours cooks alone into one (its HP the food's over
  the raw a unit takes), at most `FOOD_GOLD_HP` 0.03 gold a HP; each a market need whose worth is the rest it saves (its HP at
  the rest's 1% of the eater's max HP a second) against the gold at the engine's price of an hour, the reference, the purse, the
  day's gold and the floor on worth as any need's (`docs/arch/planner/money.md`).
- The best bought on the salmon's tick after the salmon's stock and the kit (the raid's and the farm's potions: one purchase at
  a time) by the nearest free worker [deposit-all, the `ge-buy`, deposit-all]; what it banked is its eater's own
  (`state/planner.ts intsOver`, an `own` record), a raw cooked by the kitchen for it (`docs/arch/planner/food.md`).
- Nothing on sale: "food for Second (its lone fight): no food on the exchange under 0.03 gold a HP" in the wanted lines, and the
  lone fight's why says it; it rests as before. shortcut: asks are taken, no bid is placed.
