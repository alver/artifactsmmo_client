# The planner: events

- The core is `events.ts` (pure); its runtime — the poll, the merchants' order, a member's `event` interrupt — is in
  `docs/arch/sync.md`.

## One writer
- Event work has one writer, the `event` interrupt: a target with an `event` gate is never a step, live or not
  (`decide.ts rank`), nor is an event-only material's `src:` leaf, nor an event input inside an objective's own step
  (`supply.ts inStep`).
- A monster or resource spawn's members come from the core (`events.ts eventPlans` → `eventMembers`); a merchant's
  spawn has no content here.
- `config.events` 0 (the replay's row only) makes an event a wall: no demand, no member, no share, and an event-only
  material is out of reach.

## The demand
- A spawn counts when its content serves open demand (`events.ts eventDemand`, memoised per World, name and event).
- An open objective that kills its monster (kills, or a drop of it) or gathers a drop of its node; of an achievement on the
  stage's `spawns` (off `achievements`: `targets.ts spawnTargets`) as of a listed one, its line "for <code> (spawns)".
- What an open parent's bill (the objective parents, the gear pieces) is short of of an event-only material from this
  content (`materialNeeds`).
- A training under the stage's number (a lane the stage names, its holder on; `events.ts trainRoads`): the drop of this
  content on the recipe its picker takes among those that use it, the event taken as up (`train.ts trainRoad`; the Gold
  Sword's Demon Horn at the Portal), less the bank's — for the runs to the gate where an asked piece (made, not bought)
  waits on a level of the lane (the road to the gate, not the level in hand: "for weaponcrafting 32 → 40 for the Mithril
  Sword (Gold Sword ×244)"), else, a training parent with no gate, for the runs its level still takes ("for
  weaponcrafting 31 → 32 (Gold Sword ×11)"). A lane the stage's `train` names, with no gate, asks for the runs to the
  stage's number on the listed recipe that takes the drop, a parent now or not (its level waiting for the drop has none);
  the listed lanes on one drop add up into one item, the bank's units given once in the stage's gateOrder
  (`stage.ts gateRank`): "430 Lizard Eye for jewelrycrafting 41 → 50 (Mithril Ring ×272), gearcrafting 48 → 50 covered by
  the bank". A lane at its number asks nothing. A training is the stage's call (it
  fits); its calendar and the demand's score are computed only when read.
- Every material a listed piece (`stage.json` `pieces`) is short of that the content drops, event-only or not: the
  shortfall in actions of its static source, turned into actions at this content (`targets.ts perUnit`); the line
  names every piece it is for.
- XP alone is no demand.
- It can still pay: an achievement's item fits when it completes by the deadline at this event's calendar with
  everybody that can ever be a member, is handled, has no layer gate and no group gate (a boss's: its party's, below), and
  its other event objectives fit at their own events.
- A material's item fits when its parent fits the deadline with the calendar in its hours, or the parent is a listed
  piece or a training (the stage's call).
- One action serves every demand at once, so the demand in actions is the largest of the items that fit; its score is
  their best points per hour.
- Nothing needed, or nothing that fits: no member, and the line says why ("nobody needs it: …", "does not fit: …").

## Who can ever be a member
- `possibleMembers` (memoised per World): every character that is on, with a free route from the city to one of the
  event's tiles (an event behind a toll or a key carries a layer gate: `targets.ts placeGates`).
- An event behind a fare (`events.ts fareTiles`: gold fares alone open a tile — the island's boat) has members by its paid way
  (`possibleMembers(…, fare)`, `usableSec(ev, fare)`) where a listed objective's item asks them, or a listed piece's drop of a
  monster the stage's `alone` names (`paidDrop`: the Marauder Hand; in a bill the fare is then its way, no wall, the spawn up
  or not). Another piece's or a training's drop there asks nobody.
- Behind a fare the verdict is the trip's (`events.ts tripWin`, `reach.ts admitted(…, "trip")`: no fare kept for losses —
  `strands` budgets a bag of kills — and the full solve alone, no capped look first: on 12-12 it lost Fifth's 96.5% set at
  the Sea Marauder): a lost fight wakes on the mainland with the way back's fare alone, the runner sails only with both, so
  the trip ends there.
- A node: its skill's level met, or the lane's role held.
- A boss: the event's party on the fleet's gear (`events.ts eventParty`, below), each member a share of a win a cycle.
- A monster that is no boss: admitted now (the full solve) or within ten levels (`reach.ts winLevel`), judged on the fleet's gear
  (`reach.ts openOf`), and with its potion set at its level now (`consumables.ts potionSet`) where the gear alone is not
  admitted; a fighter at the cap also with the potions the fleet brews (`consumables.ts brewedPlan`, the event's stock
  below), whatever `POTIONS` says.
- A bundle's members at a level (`membersAt`): a gathering lane's role holders; the fighters admitted by that level.

## The members of a live spawn
- `eventMembers(event, world, busy, demand, trips)`: every owned character that is on and not busy — in a group or a
  party (not the farm's, after a restart as before one: the queue's item and the step both carry `farm`,
  `docs/arch/planner/farm.md`), on another spawn's trip, after 22:00 UTC with its offering interrupt in its queue (`eventorders.ts busyOf`).
- One whose trip to this spawn was removed, or ended otherwise (a brake, covered, a second loss), is not sent to it again
  (`done:<key>`).
- One whose every trip there ended because its stacks ended or a lost fight ended it (`queue.ts tripEnds`: "dry" — the fight
  item ran dry or its stacks no longer pay a fight, `docs/arch/fight.md`; "loss" — it woke on the mainland behind a fare and the
  item skipped) is a candidate again (`again:<key>:<trips>`, `…:loss` after a loss, `eventorders.ts`): it goes while the
  spawn's time left and the stock pay at least `SLIVER` kills and the demand is open — a new take at its reset (what it carried
  home banked first; no second take while a trip runs), the fare paid again inside the day's gold where the way is paid (a fare in
  its pocket counts toward it); its line "its second trip: ≈8 kills …", after a loss "its
  second trip (after a loss): …", under the sliver "… ≈3 kills in the spawn's time". One sailing after a loss a
  spawn: a second loss, or the brake's block at that monster, ends its spawn.
- A fighter below the cap is no member where every item that fits is a training's alone ("a fighter: the demand is a
  training's"): a training's drops are the workers' work; with an objective or a listed piece beside it the fighters go
  as below.
- At the cap the fighters are the first members (the hunter's rule, `docs/arch/planner/order.md`): of a monster's spawn
  a fighter at the cap that is on is admitted to and reaches and is free to come, the workers are chosen after the
  fighters — the fighters' second trips counted first (a first trip whose stacks end its kills before the spawn's time:
  on the bank its first take left, in the time after it; shortcut: no walk home, none for one already on its trip) —, where
  the demand they leave is a listed objective's item (`ach:`), a training's or a listed piece's drop (`DemandItem.train`,
  `.piece`), for what is left, the most kills first, on the pool the fighters left (the gate at the floor, the `alone`
  potions and the fare as theirs): "members: Fifth (≈111 kills …), First (≈111 …), Third (after the fighters: ≈134 …),
  …". Where the fighters bring the demand: "not needed:
  the fighters bring the demand, their second trips counted (≈N kills)"; where another item is left (a piece's material):
  "a worker: a fighter at the cap is admitted (the hunter)". A capped fighter goes for a training's too. Free to come: on
  this spawn's trip or on none, in no party's or raid's step (`Step.party`, not the farm's: its third too), and no raid the
  stage lists, read, open or opening before the spawn ends (shortcut: its plan not asked). None free: the workers are
  members as below.
- At the cap these stay, and the line says why: one in a party's or the raid's step but the farm's ("in the raid's step"); the listed
  raid's members (the capped fighters, the stage's `party.third`) while it is open or opens before the spawn ends ("the
  raid's member: enchanted_fairy opens at 21:00Z"); a worker on dated work, its step's parent a spawn's stock (`stock:`)
  or the raid's kit inside `RAID_SOON_H` (`market.ts kitSoon`): "on the raid's kit (dated)"; a capped one on its keys or
  kit there unless the hours to the window less the stay hold `DATED_X` 2 × the need's (the keys: their belt's, `stockHours`;
  a kit leaf: its step): "the god of the sun's keys (0 of 6, the window in 30 h)".
- A member meets the gate (an admitted win on its pool (the full solve), a boss's spawn its party's: below; the node's skill level) and reaches the
  tile by a free route with `EVENT_MIN_SEC` 15 min of the spawn left after the walk (to a bank, then the tile) and the
  reset's bank moves (`STEP_BANK_SEC`). A character behind a fare with the way back in its pocket is judged from the
  bank its reset goes to, its walk the way back's too (`reach.ts homed`, `waySec`), never "no free route to the tile".
- A spawn behind a fare (`events.ts wayTo`): where the demand that fits holds such an item, a member
  comes by the route a tolled step takes (`reach.ts mayOf`: both fares inside the gold budget and what is left of the day's
  gold, the members before it counted); its trip's take holds the round trip's toll (`gold`, the reset withdraws it, the way
  back's half stays in the pocket) and its line names it ("… ≈5 kills in 7 min with …; the fare 2,000"). Its seconds a kill
  carry no fare, its kills are those before the first loss in expectation. Short of gold: "the fare 2,000: the gold budget
  (1,000) does not cover it", "the fare 2,000: the day's gold: … spent". No such item: "no free route to the tile".
- A character that stands on the tile's side with that side's bank open (the island's, `reach.ts stayOf`) comes by its
  free route. A worker there on a listed objective's gather stays bag after bag (`docs/arch/planner/order.md`, rule
  `isle`) and sails home for a spawn's stock it brews as for the rest of its dated work; an event's trip interrupts it as any
  step.
- Against a monster the stage's `alone` names (`docs/arch/planner/stage.md`: the Sea Marauder's Greater Health), its
  potions are in a member's pool and take on the bank's above what the listed raids' next window keeps (`party.ts
  aloneKept`: `kitPotions`' want, out of its stock World); the take names them ("62 Greater Health Potion (the stage's word
  for the Sea Marauder)"); under the floor on what is left the line says so ("gate: no admitted win above the raid's window (…)").
- Chosen one at a time, the one that brings the most actions first (a tie by name), each on the pool the members
  before it left, while the demand left exceeds what the members bring.
- Two spawns at once: the better-scoring demand first (`eventPlans`), the second spawn's members on what the first's
  left.
- A fighter goes also where the content gives it no XP: the no-XP guard is a fighter's step's (`decide.ts noXp`), not a
  trip's — an event's hour is its one exception.
- Checks: `check-cap-spawn`, `check-island-bank`; scenarios `island-secured`, `spawn-off-the-list` (`docs/arch/checks-cap.md`).

## A boss's spawn is a party's
- A boss's spawn that a listed objective asks (its kill or a drop of it, an `ach:` item; a listed piece's leaf) is fought by a
  party as the event's order (`events.ts bossParty`); with none, "a boss: group work". A boss only an event's spawn holds (no
  static tile: the Duskworm) is no party step's (`party.ts partyChoice`): the event's order is its one writer.
- Its members (`eventParty`): the fighters free to come (the spawn's member rule: a farm's step and a lone fight yield, a raid's
  member and a worker on dated work stay) and one third of the stage's (`party.third`, a list or a name, and `raidThird`), the
  one reached without a fare first (Fourth on the island), in the World's order; `smallestParty(…, "held")` — the bank's potions
  and runes, nothing bought — admitted at the floor; else the next third; none: "a boss: no party of … passes the floor".
- Inside the spawn's time: the slowest member's way (the sails: each fare inside the day's gold, the members before it counted;
  short, that member is out and the party formed again), the reset's bank moves and one win's seconds (`partyCycle`) — else
  "too far: N min would be left, a win takes M".
- Its wins: the demand left, what the time leaves and what the potions pay (a boss's party's rule: the stock its wearers share,
  a listed raid's window kept, a stack a wearer). Each member's share is a party step's: its set, its potions, the food its loss
  covers and its fare; its trip (`tripOf`) is [the reset, the party's fight item for those wins (`party`: key `event:<spawn>`,
  the leader the plan's first), the way back].
- The line: "the party: First, Fourth, Fifth — 100% (the floor 75%), a win 181 s; potions a win: …; members: First (leads: ≈1 win
  in 3 min, with …; the fare 2,000), Fourth (the third, no fare, with …), Fifth (a fighter, with …; the fare 2,000)".
- A party on its trip is left as it is ("on the party's trip"); covered or the spawn over, its trips end as any member's.
- The runner is a boss's party's (`queue.ts runParty`): a member at its own party's trip is not "inside" another interrupt; a
  won fight echoes the kill (the demand counted as made); a loss marks every member's item — behind a fare each wakes on the
  mainland with the way back's fare alone, its tile is gone, its trip ends as a loss, and the party sails once more ("its second
  trip (after a loss): …"); a second loss ends its spawn. A fare's gold is no entry's key.
- Checks: `check-party-event`; scenario `party-at-event` (`docs/arch/checks-cap.md`).

## One stock for a member's take
- A member's set, kills and take come from one stock (`events.ts stockWorld`): of a potion or a food, the bank less the
  others' reservations (`stock.ts available`, the members before it included) plus its own bag and worn stacks (the
  reset banks them first); its gear, the pool the members before it left (`stock.ts poolBank`).
- The set (`setOf`): the fight solve's for a monster, the gather argmax for a node; a monster's trip wears it (`wear`
  on its items, `tripOf`).
- Its take: what its set drinks over its kills, `MARGIN` kept (`consumables.ts takeOf`), capped at the stock it may take,
  a potion one stack worn, the rest in the bag's room (`foodRoom`); its food every food the stock holds that a fight's loss covers once (the executor eats a unit
  only under a deficit of its heal; a fight on the HP in hand every food, its loss's share of a unit a kill), the best
  heal first, each for the kills the ones before it leave, in the bag's room after its keys and carried way in and the drops of
  its kills (`consumables.ts foodRoom`), a worker's only from the cooked food over the fighters' day (`consumables.ts foodsTake`,
  `fedOver`; topped back up at a bank-off, `docs/arch/gear.md`; none where no food beats resting; the food of a take
  is `foodsTake`'s alone). A food its own step underneath reserved is its own
  (`stock.ts reserved` leaves out the character's own step). The line names all of it ("with 16 Cooked Wolf Meat and 7
  Cooked Beef and 2 Cheese"); nothing is cooked, fished or hunted for it: short of food it rests.
- Its kills: the lesser of what the spawn's time gives and what its potions pay for at its forecast's use a kill,
  `MARGIN` kept (`paidKills`, as `consumables.ts fightTake`), and the bag's (`bagKills`); short of food it goes and rests. A potion whose
  carry (or the stock it may take) ends its kills before the spawn's time is left out of its stock World, one at a
  time, where the set still wins without it and kills more.
- The line says it: "≈N kills in M min with <take> (its stacks buy N; the spawn's time T)".
- A member whose potions buy fewer than `SLIVER` 5 kills is none ("its stacks buy N kills"); `config.sliver` overrides
  it for the replay; with `config.tolls` 0 no take caps the kills.
- A member already on its trip is booked with its trip's set and, while its reset is still to run, its take (`Trips`,
  from the queue: `eventorders.ts tripsOf`), and counted for what it carries: no second take inside a spawn, and the
  members after it never plan on a piece or a potion its reset has not withdrawn yet.
- A member's set is booked beside its step underneath's `wear`, never over it (`withSet`): the trip's reset banks the
  step's pieces, its way back wears them again.
- Checks: `check-event-stock`; scenario `event-take-pays` (`docs/arch/checks.md`).

## An event's fight has its stock
- `consumables.ts eventStocks` (memoised per World): an event's monster (no boss) whose open demand (fitting or not: the
  members it waits for are the potions') has an item of a listed objective (`ach:`) or a listed piece (`gear:`) — a
  training's item asks no stock (the gearcrafting training's 180 Malefic Cloth would be 3,600 kills) —, and for which a
  fighter at the cap that is on has a plan naming a utility potion.
- The plan (`brewedPlan`): the planning-grade set of its pool (`reach.ts potionRec`) with the potions a brewer of ours
  makes (`party.ts brewerOf`: the highest alchemy that is on and meets the recipe; the party's kept left out — the stage's
  `potions`, the raid's Greater Health, Health Splash and Air Res, but the stage's `alone` for that monster, and every potion
  where that `alone` is an empty list (the efreet before its pieces: no stock, no belt); a potion whose chain has a leaf with no source of ours
  now left out too, `consumables.ts sourceless`: an event's node or drop, the Enhanced Health Potion's Magic Sap of the Magic
  Apparition's tree, or a node or level nobody that is on meets) as
  candidates at their chain from the field (`xp.ts potionSec`, as the party's kit is priced) — under the floor with the
  gear alone it names what admits it; with the gear alone admitted, a potion only where it pays its brewing in the
  seconds a win. A spawn's hour is worn from a stack of each potion and the bag: a potion whose carry ends the kills before the
  hour is left out where the set still wins without it; the plan with the most kills in the hour is kept.
- Its stock, a potion: the kills the demand still takes there — its largest ask's actions (a kill serves every ask: a
  listed piece's drop short at its odds, 4 Bat Hearts 48 kills; an objective's kills left) —, at most a spawn's hour of
  every such fighter (the win's seconds with the potions free and the walks, a stack and the bag's at most), each fighter's share ×
  its units a win, `MARGIN` kept; held: the bank's, the bags', the worn stacks (the alchemy training's product counts) — of
  an `alone` potion the bank's above the raid's next window (`aloneKept`). So the island's Minor and Small Health are the
  brewer's need while `secure_the_island` is listed and open (none once it is done or unlisted), never bought.
  The demand covered (the drop banked, the objective done), no stock.
- The stock is its spawn's: `consumables.ts stocksOf` (by potion, the largest want and its monsters) of a decision's World
  is the next World's `stocks` — the runtime's last decision (`state/planner.ts worldOf`; the executor's own fight sets
  read it, `exec.ts setStocks`), the forward model's previous one —, so no solve reads the demand. A fight alone at
  another monster leaves such a potion out of its pool while the fleet holds no more than the stock (`reach.ts soloQty`
  in `fightOptions` and `planRec`; the executor's own set while the bank holds no more), and takes only what is held above
  it (`consumables.ts reservable`); at its spawn's monster it is in the pool.
- The need (`eventStockParents`, key `stock:<potion>`): one a potion, the largest of its events' stocks, a parent of
  every worker that is on (the raid's kit's way, `docs/arch/planner/needs.md`): the brew the brewer's, the gathers its
  lanes', a drop a worker's kill; never bought (`MarketNeed.cons`). Its demand the stock less the worn stacks; it opens
  under half of it and, a step on it in flight, stays open to the whole. A need of the fighters' kit — rule `need`'s
  first tier (`docs/arch/planner/order.md`); its score a fitting item's points over its hours and the stock's making.
  The why: "worker, a need: supply: … for Minor Health Potion ×200 for the Cultist Emperor's spawn (cult of darkness: an
  hour of First and Fifth, ~33 kills), brewed by Third — 0 held of 200; for …". The brewer brews it and gathers its plants
  as dated work, right after the raid's kit and before its fishing lane (rule `fed`, "worker, a spawn's stock: …").
- The raid's kit and a spawn's stock that share a leaf (the egg of the Greater Health and of the Health Potion) are both
  served: the bank goes to the better-scoring parent first, the capped fighters' leaf is the kit's dated one (rule `kit`,
  `Candidate.kit` 2), and the stock stays asked.
- A spawn's belt (`consumables.ts beltOf`): at a monster the stage's `alone` names, for a listed objective's count (its largest
  `ach:` ask), the stock is the `alone` potions of each capped fighter's set as solved with them held (the efreet: Enhanced
  Health, Health Boost and Minor Health), laid up an hour at a time — the next hour of all its fighters (First 41, Fifth 46
  kills), and once the fleet holds it above the raid's next window, the one after — never past the count's (the kills left
  split as the fighters' hours). Its need is open while short of that hour, after the raid's window and a day of the farm's
  potions are held (each whole): "a spawn's belt: Minor Health Potion ×614 for the Efreet Sultan's next hour (First 41, Fifth
  46 kills) — 0 held; for 500 Efreet Sultan kills for closing_the_gate; … (8448 in all), brewed by Third"; the brewer's why
  "worker, a spawn's belt: …". Never bought; the spawn's take reads it as any stock. Check: `check-spawn-belt`.
- A set that admits the emperor alone and pays no potion asks no stock; a stock banked asks nothing. At the spawn the
  members' take is the stock's (above: a potion whose carry ends the kills is left out); a capped fighter that wins at the
  floor with the potions held is a member for the kills its take buys — a stock short of its number shortens the hour,
  under `SLIVER` kills none.
- Never silent (`consumables.ts eventWaits`, the decision's World): a monster's spawn whose open demand has a listed
  objective's or a listed piece's item while a capped fighter is on, none of them admitted there with what the fleet
  holds (the spawn taken as up) and no stock asked for it — its line says what the fight waits for: the stock nobody
  asks ("Minor Health Potion 0 of 200 — nobody asks it"), else the potions a plan would take and why none is ours ("the
  Cultist Emperor waits for: Earth Boost Potion (the party's), Enhanced Boost Potion (Magic Sap: no source of ours) — no
  plan of ours admits First and Fifth"; a monster the stage's `alone` names with an empty list: "(the stage's word: no potion
  alone)"). The Stage card shows it, and a `defect` journal record says it once a UTC day an
  event (`state/planner.ts keepWaits`), so the digest's Trouble has it.
- Checks: `check-emperor`, `check-level-first` (`docs/arch/checks-cap.md`).

## A monster always up has its stock too
- `consumables.ts stockMonsters` (memoised per World): the monsters, no boss and no event's, that are the static source
  (`targets.ts sourceFor`) of a material in a listed piece's or a listed objective's (`ach:` craft) recipe tree — the
  hellhound (its collar for the Cultist Cloak, its hair for the Mithril Shield and Boots), the orc, the bat — and of a listed
  raid's key (the baby dragon's Sonnengott Key: `reach.ts keyInto`), whether the keys are short or not (a solve's price re-enters
  here: no raid plan is read); its stock is asked only while they are (`party.ts keyWants`).
- `consumables.ts stockPlans` (memoised per World; re-entered from a solve's price, nothing): of them, each one no fighter at
  the cap that is on wins on the gear alone (no potion banked, worn or in a bag) while one does with `brewedPlan`, a potion
  an event's monster's stock holds (`World.stocks`, the pass before's) left out — so the stock never takes a spawn's (the
  emperor's Minor Health stays the emperor's). Each fighter's plan is `brewedPlan`'s cheapest (`cheap`: not its most kills an hour, which a stack and the bag gave a dear potion). The hunter: the fighter whose plan pays the fewest potion and win seconds a
  kill (`xp.ts potionSec`), the pass before's hunter kept while it still has a plan (`World.stocks.hunters`: the fighters
  swap the bank's pieces).
- A monster the stage's `alone` names (the dusk beetle, the sandwarden) has a kill's belt in place of `brewedPlan`'s plan,
  its stock and its step: `docs/arch/planner/food.md`, "A kill's belt".
- Such a kill is a source of ours: `supply.ts fleetSec` prices it at the hunter's plan (its seconds and walk) where nobody is
  admitted, `market.ts huntedSec` counts it (not for a training's chain alone) — the piece stays a need, its leaf waits.
- Its stock (`eventStocks`, `event` ""): the kills the open leaves of a listed piece or objective still take there (their
  largest: a kill serves every leaf; a listed piece's only once its craft level stands or is the gate in hand,
  `levelNear`; a training's none) × the hunter's units a win, `MARGIN` kept, a stack at most; the drop banked, none.
  `stocksOf` carries it as a spawn's (its monster), so no other fight takes it; its parent, `stock:<potion>`, is
  `eventStockParents`' ("Small Health Potion ×100 for the Hellhound's kills (Fifth, ~8 kills a stack) …"), the brewer's dated work ("worker, a kill's stock: …").
- The kill, its stock held: rule `kit` of the hunter alone, before the other leaves of the rule; while none of ours is
  admitted there, the capped fighters' why says it ("the Hellhound's kill waits for Small Health Potion 0 of 100, …"); `docs/arch/planner/order.md`.
- A set that admits it on the gear alone (the Mithril Platelegs: Fifth 83%) asks no stock.
- Checks: `check-lab`, `check-kill-belt`; scenario `lab-collars` (`docs/arch/checks-cap.md`, `docs/arch/scenarios.md`).

## A member stays until covered
- A member stays until the event ends or its demand is covered: the demand is counted as it is made — the read's progress plus
  the kills its trips won since (`docs/arch/planner/core.md`, the echoes), and a trip's end there asks a read.
- A spawn nobody needs any more ends its members' trips (`eventorders.ts ownedEvents`): the reset and the fight go,
  `tripOf`'s way back stays, and a raw line says `plan: event <code> — its demand is covered, the trips end: …`.
- Checks: scenario `event-covered` (`docs/arch/checks.md`).

## An event in the score is a calendar
- `calendar(ev, actions, members)`: the whole spawns needed — the actions ÷ what all the members bring a spawn (each
  one's `usableSec` ÷ its seconds an action) — × the mean gap `gapSec`; ∞ with nobody.
- `gapSec` = (rate + duration) min × `SPAWN_LOG` 1.64.
- `usableSec`: the spawn's duration less half a poll (`EVENT_SEEN_SEC`), the reset's bank moves and the walks.
- An event achievement sits behind its lane's level in a bundle (`bundle.ts`): its hours the members' character-hours;
  it fits when the road plus the calendar fit.
- A bill's event-only material adds its calendar to the parent's hours (`materialCal`); ∞ with nobody: the parent
  waits, and `waitingOf` says "an event" only then or when the calendar does not fit.
- An event monster's kill objective has gear by need like any other (`docs/arch/planner/needs.md`).

## The forward model
- It attends events by expectation (`sharesOf`, `stretch`): per event with open demand, a spawn assumed live now
  (`spawnOf`) and the member rule on that World with nobody busy.
- A member gives the share `use` ÷ the mean gap of its time; `use` is its kills × its seconds a kill, so the capped
  kills; a spawn behind a fare is assumed up at its tile too (`spawnOf`), and its share carries its fares (`Share.fare`,
  `eventStep`'s toll: paid, and counted in the day's gold, with the event's work).
- A member whose stacks end its kills before the spawn's time goes a second time (as in play, above): the member rule again,
  it alone a candidate (`again:`), on the bank less its first take, its first trip's fighting seconds later, for the demand the
  first trips left — its kills, seconds and fares added to its share (the walk home between the trips not counted).
- The step under it takes that much longer while the demand lasts, and the event's work is applied after it as a kill
  or gather step's (`eventStep`, `Played.events`): what it drinks and eats leaves the bank with it.
- A party step attends no event. A boss's spawn's party does (`sharesOf`, a fighter's or a stage's third's only): each member's
  share is the party's wins at its cycle, its potions and fare; the wins count once, on the leader's event step (its drops and
  gold), every member's XP at the party's average level (`eventStep` with `party`).
- The runtime's World counts a running `ach:` step in flight only for what it still has to do
  (`state/planner.ts worldOf`).

## The Stage card
- It names an event's drop by its event (`needs.ts NeedShort.event`, `events.ts wouldGo`: the live spawn, else one
  assumed up now): "N <item> (event: <event>, up|not up; would go: <members>)", not "kill: nobody".
