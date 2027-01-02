# The planner: needs and supply

## Supply through the bank (`supply.ts`)
- Every open craft or buy objective, a listed `use` objective's food (its units left: `food.md`) and every
  gear piece is a parent of supply (`supply.ts Parent`): its key, the
  points behind it, its score, the hours of its whole chain and its demand.
- A parent's bill of materials (`supply.ts billOf`) opens its recipe, as deep as the recipes go, until each leaf is
  stock, a field source (`targets.ts sourceFor`: a gather or a kill), a trade or out of reach.
- The stock a bill counts is what the character may plan with (`stock.ts available`: the bank less the others'
  reservations and the floors) plus what lies in the bags (`World.bags`).
- A short code is a target of its own: `src:<code>`, its field source, in actions; `mat:<code>`, its craft from the
  bank or a trade for an item currency (the currency is demand in turn). The piece itself is `gear:<code>`.
- A supply step (`Step.as` `"supply"`) compiles to [reset, the field item or the craft, deposit-all], a trade to
  [withdraw the currency, buy, deposit-all] (`compile.ts itemsOf`); what it makes is in the bank when it ends.
- A buy — an objective's own step (`decide.ts planMake`) or a trade leaf — goes to its trader by the free route; a trader on the side
  of an open bank (the island's: `reach.ts openSide`) else through the transitions its plan may open, its toll the step's (from that
  side: the free route, no toll); a tolled
  buy compiles to [withdraw the fare (its gold, a key), withdraw the currency, buy] (`compile.ts`). An objective's buy leaves the
  farm's next two stays' keys bought with the same currency (`party.ts farmKeep`) and a listed piece's price none holds
  (`decide.ts pieceKeep`: the trader's runes). The Sandwhisper Bag (sandwhispers_hidden_treasure) is so bought once 230
  coins are banked beyond them; the Powerful Rune of ultimate_rune is a listed piece's trade (`mat:`), its achievement unhandled
  (no field source for the Sonnengott Coin).
- A parent may be a trade's (`Parent.trade`): its codes bought at their trader before any field source (the farm's keys).
- Supply is made for open demand only: when the parent closes, its leaves are gone.
- The leaves (`supply.ts supplyNeeds`): the bank shared from the best-scoring parent down (an event's reserve first);
  each leaf scored by its best parent, listing every parent it serves (`SupplyNeed.via`); the others' steps in flight
  on it count against it, by the items they bring (`decide.ts rank`).
- A bill's hours: its `src:` leaves at the quickest character that is on (`supply.ts fleetSec`), `CRAFT_SEC` a run and
  each `mat:` leaf's fixed step seconds, the gated crafts' roads (`prices.md`), the event calendars,
  the merchants' purchases.
- Out of reach (`Bill.out`, with its reason, `supply.ts priceOf`): a code sold only for gold, a raid's drop, tasks
  coins while no fighter is on ("tasks coins: N of M"), a source behind a gate nobody meets now (a group fight, a layer
  nobody that is on may open, an achievement's tile; an event not up, with `config.events` 0). A parent with anything
  out waits (`supply.ts objectiveParents`); a piece with it is rejected (below).
- An event-only material is a leaf priced by its calendar (`events.ts materialCal`), ∞ when nobody can ever be a
  member; it is never a step: the event interrupt does that work (`events.md`). While its event is down, a code the stage's
  `bids` lists is priced by the market instead (`marketQuote`: a fair ask, else a bid at `max`) and its piece does not wait:
  the buy step takes it (`bids.md`), the piece's other leaves are made meanwhile; the event up, its calendar again. One a
  gathering skill's craft makes of gathered raw (`rawOf`: the Magic Sap), its event down, is that craft's `mat:` leaf
  for what the raw left by every bill makes (`supplyNeeds`: a piece's planks first), the rest a leaf.
- A boss's drop is a kill like any other: its source is a win of one character alone (`targets.ts sourceFor`), fought
  as a step would fight it (`consumables.ts bossWorld`).
- A kill nobody of ours is admitted to with what the fleet holds is a source of ours where a monster's stock plan stands (a
  fighter at the cap with the potions the fleet brews: `events.md`) — so a set that asks such a piece
  (the Cultist Cloak's collars at the hellhound) is no longer rejected: with A, the emperor's need picks its fastest set
  among more pieces.
- A material with no source of ours is priced by the market (a code the stage's `bids` lists, by a bid at its `max`),
  else out with the market's answer; a kill's drop or an
  event's material an event's merchant sells is bought where that is as fast (`Bill.buys`), a purchase a copy of a
  piece inside the market's piece budget (`Parent.copies`, `supply.ts buysOf`) — `money.md`.
- A code the stage's `merchant` line names for a listed objective (`Parent.named`, `billOf`'s `named`) is a purchase of its
  bill whatever its hours and the purse (`Buy.named`, priced at the gold the bank lacks; the objective's demand less the
  others' steps in flight on it): it waits for the merchant — none of its leaves opens, in any rule, the event's demand
  included —, and the objective's own step takes what the bank feeds (`supply.ts inStep` false). Above the line's `max`
  or `gold`, or in the forward model, the code is out and the objective waits (`gold.md`).
- The day's alchemy offerings (`train.ts offeringParents`, key `offer:alchemy`) are the alchemy holder's parent: their
  potions, the bank's first, brewed into the bank; no points — a worker's rule `fed` takes it by its key.
- The raid's way in (`train.ts raidWayParents`, key `offer:raid:<code>`), in the same shape: while a raid the stage lists
  and the service has read is reached by an item's `teleport` (the Enchanted Potion), that item is the need of the highest
  alchemy that is on and meets its recipe (a tie by name). Its stock: two windows (`RAID_WAYS` 6: an entry and a way back
  a member) and one for the gatherer's next trip — 13, the bank's and the bags' first. It opens under 7 held and, its
  step in flight (`Step.parent`), stays open to 13. The forward model has no raids, so no such need.
- Its demand is made by its recipe, never hunted (`Parent.made`: the potion is a dryad's drop too): the brew (alchemy 40);
  the mushroom gathered on (−4, 8) or (−5, 9) — the first trip by the Beastmaster's fare (a tolled step), the later ones by
  a potion once more than a window is held (`money.md`, an item's way in); the salmon fished once someone
  that is on fishes 40, until then the bank's stock of 50 bought on the exchange (rule 1's one exception), never
  by a step.
- A trip of its gather behind a fare (a conditional transition's gold) gathers what the way in asks to the deadline, not the two
  windows' shortfall (`train.ts wayAhead`): the windows from the next opening to `config.deadline` at the raids' read's period (the
  next opening less the last instance's start), `RAID_WAYS` each, less the potions held, in the leaf's units by the recipe (2 potions a
  mushroom), less what the bank and the bags hold of it — a bagful at most (`decide.ts chunk`). The potion is brewed as before; the leaf waits in the bank, which keeps it while the windows ask it
  (even on the stage's `drop`: `bank.md`). A leaf with no fare on its way (the salmon) and a trip by a potion: as before.
- While it is open its recipe's inputs are no cook's (`consumables.ts parentMats`): the salmon is brewed, never cooked;
  the salmon's stock is no cook's while it stands, the need open or not.
- The raid's kit (`train.ts raidKitParents`, key `offer:kit:<raid>:<potion>`), in the same shape and rank: while a listed raid
  the service has read has a kit plan (`party.ts raidKit`, `party.md`, the raid's kit), each potion it
  drinks that the fleet brews is a parent of every worker that is on, named for its brewer (`party.ts kitPotions`): a
  window's worth (`RAID_STOCK` 33 fights — the longer window read, 107 minutes at 193 s — × its units a fight, a restore or
  splash potion one a proc, wearer by wearer; a potion the last three windows on record drank — `Raid.drank`, the journal's
  `window` records — the most a fight of them drank instead) less the bank's, the bags' and the worn stacks. It is open while
  the stock is short of the whole: the next window can be the next evening, and a window drinks half of it. None in the forward model.
- So is each of the stage's raid pieces (`party.raidPieces`) the kit plan wears and the fleet does not hold (`party.ts
  kitPieces`, key `offer:kit:<raid>:<piece>`), named for its maker (the highest level of its craft that is on and meets
  its recipe; none: no need, the raid's why names it); its chain is the same (a coin's purchase in it).
- So are a listed raid's keys (`train.ts raidKitParents`, key `offer:kit:<raid>:<key>`, dated as the kit): while its way in is a key
  (`reach.ts keyInto`: the Sonnengott Key) and the fleet holds fewer than its next window asks (`party.ts keyWants`: an entry and
  the ways back a member of every party of the kit's split, `raid.md`, as a take holds them — the window's expected losses at the plan's p over `raidStock`'s fights, one to
  three; held, the bank's and the bags'). No recipe: its leaf is the kill of the monster that drops it (`targets.ts sourceFor`: the
  Baby Red Dragon, 1 in 40), a capped fighter's (rule `kit`), fought on its kill's belt where the stage's `alone` names potions for
  it (`food.md`) — that belt is the raid's kit, dated, by key: each potion of it on top of what the next window
  keeps ("… 1 held of 131 (a window of 33 fights; the keys' belt 98)"); no kill past the keys short, and a key that drops elsewhere
  counts. A leaf behind the keyed door (the Lava Fish, the flameche) spends a key a trip: cut (`keys`) while the keys held after
  it would not cover the next window's entry for every member (the entry, not the ways back), whenever the window is, and for
  less than a bagful unless it fetches all the ask lacks and a tenth of a bagful (never a key for a handful); a kit potion with such a leaf none held nor on sale
  asks none of its leaves then (`train.ts kitWait`: the Coconut waits for the Lava Fish): "the raid's way in:
  Sonnengott Key ×5 for the god of the sun — 1 held of 6 (an entry and 1 way back for each of 3), …".
- Its chain is a need's (`Parent.made`): the bank's materials, the gather (the glowstem, alchemy 40: the brewer's), a kill
  for a drop — a fighter at the cap's that is on and free (rule `kit`, its window within 36 h first; the parent is its too,
  its kills alone: `order.md`), else a worker's, never a fighter's below the cap; the cooking holder
  hunts nothing and one hunter a drop (`decide.ts outrun`, `order.md`) — and the brew, the brewer's (`supply.ts mayCraft`); a mushroom by the potion's
  way. No step buys for its potions (their leaves are a potion's: `MarketNeed.cons`, rule 1; a raid piece's leaves are
  judged as any need's); the exchange's purchases for the kit are the five-minute tick's (`market.ts kitBuy`, `money.md`): what they bank closes the same shortfall,
  and the hunt, the gather and the brew never wait for them. While it is open its recipe's inputs are no cook's (the eggs).
- The farm's potions (`train.ts farmKitParents`, key `farm:<boss>:<potion>`), in the same shape, not dated: while the stage lists
  its thirds and the farm has a boss (`party.ts farmPotions`: the farm the first capped fighter would take on the bank as it is,
  nobody running, no raid played (its window `raidKept` of the live World), with a listed drop open no block or margin read), the plan it plays (fewer potions where the
  pool pays no win of them: `farm.md`), else the one waiting for its potions (not for its cloaks). Each potion that plan drinks that the fleet brews is a parent of every worker that is on — the brew its brewer's (the
  highest alchemy on: Third; `supply.ts mayCraft`), its leaves any worker's: a day's wins of it (86,400 s over the cycle × its units a win) above what the farm leaves in the bank (a listed
  raid's window, a spawn's stock: the window laid in first; the stage's `alone` potions none of it) less the bank's, the bags' and the worn stacks. Its leaves
  are a worker's rule `farm-kit`, by their brews (`farm.md`), below the kitchen and the road's needs (`order.md`): the brewer brews
  in what the kitchen leaves. `market.ts kitBuy` buys them and their chain's leaves as the raid's kit, after it, inside the day's
  ceilings (`money.md`); never food.
- An event's stock (`consumables.ts eventStockParents`, key `stock:<potion>`), in the same shape: the potions a fighter at
  the cap needs for an hour of an event's spawn, every worker's parent (and a capped fighter's, for its kills), never bought — but a need of the fighters' kit,
  rule `need`'s first tier, scored by the demand it is for (`events.md`).
  A spawn's belt (a listed objective's count at a monster the stage's `alone` names) is laid up an hour at a time to the count:
  open while short of the hour it asks — to a capped fighter's kills at once, to the workers once the raid's window
  and a day of the farm's potions are held whole, or at once, its next trip alone, where the bank's leaves pay it past the
  window's brews — the brewer's dated work ("worker, a spawn's belt: …") after the window's. A kill's belt (a listed piece's or objective's leaf at a monster
  always up the stage's `alone` names: the dusk beetle's shells, the sandwarden's dust) the same way, a step at a time: the
  potions of its hunter's step in hand ("worker, a kill's belt: …"; `events.md`).

## The combat road and its wall
- A combat level is priced by the character's own XP monster at that level (`cost.ts levelHoursEstimate`): the XP the
  level needs over `pickMonster`'s XP an hour — at its own level on the fleet's gear (`reach.ts openOf`), above it at
  the best monster its pool wins by then (`cost.ts roadRate`, up to ten levels up).
- A measured `level:<lane>:<L>` of 3 samples or more replaces the estimate (`cost.ts hoursToLevel`).
- A kill's level is solved (`reach.ts winLevel`): the first level, at most ten above, at which the character is
  admitted with its pool; none: the achievement waits for gear and is in no bundle.
- A far gate is walked as far as the road goes (`bundle.ts bundleOf`): the first level with no XP source is the wall
  (`Bundle.wall`), the level target stops there, and the score counts the levels past it at the pace of the last level
  before. A wall at the character's own level is no candidate.
- Gear is asked for at the wall: work (a) and the walls ahead (below).

## Gear by need (`gear.ts`)
- A set of pieces is needed for a work when `G + H1 ≤ NEED_RATIO × H0` (`NEED_RATIO` 0.85): H0 the work's hours
  without it (∞ when it is not won, so a flip always qualifies), H1 with it, G the hours to make it.
- With a stage's `pieces` the rule is the tools': needed when it pays for itself, `G ≤ H0 − H1` (`gear.ts ratioOf`) —
  a few minutes saved is worth making.
- The set (`fightNeed`): solved with every candidate (`reach.ts planRec`), then the dearest new piece left out while
  the need still holds, at most `DROPS` 3 times — the cheapest set that qualifies.
- `gear.ts gearNeeds(world, name)` holds every need of the characters that are on and the candidates rejected,
  memoised per World and deciding character; that character's `current` is the step it just finished, so only the
  others' steps count in flight.
- A need is offered only while every piece's crafter is on (`Need.offered`). `gear.ts gearPieces` turns the offered
  needs into pieces: the copies for each character, whose work each copy is, the best-scoring need.
- A piece is a parent of supply (`gear.ts pieceParent`, key `gear:<code>`): its recipe for the copies not in flight; a
  bought piece has no recipe demand.
- `gear:<code>` is crafted by its craft's holder (`roles.ts crafterOf`); a holder short of the recipe's level gets
  `lvl:<lane>:<level>` with the piece's score, unless its own training reaches that level
  (`training.md`).
- Which role takes which of these, and when: `order.md`.

## The works
- (a) A fighter's road to its next combat gate (its bundle), judged on its next ten levels: H0 the road's hours over
  them, H1 per level the better of its own pace and the monster with the new set, the levels past the ten at the pace
  of the last priced; key `lvl:combat:<gate>`.
- (a) looks at the current pick (a speed-up) and the `FLIPS` 4 monsters at most two levels up with the most XP at its
  level that it is not admitted to (a flip) — every such monster when it has no pick — reachable, giving XP, no boss.
- (a) on a walled road is priced as the plan walks it (`gear.ts wallRoad`): the walls' sets banked and in every solve,
  each level's hours as `wallsOf` walks them.
- (b) An open kill or drop objective is the fleet's work: what is left less the others' running steps on it; H0 the
  least hours of the fighters that are on, meet its other gates and are admitted (∞ when none is); only monsters at
  most ten levels above the fighter; at most one need an objective — the least `G + H1`, ties to the name.
- (c) A gathering tool (Tools, below).
- (d) A boss a listed achievement asks: the party's missing pieces (`party.md`).
- (e) A bag for a character that has none (The bag, below).
- (f) A listed piece that needs an event's drop (Event drops, below).
- (h) The stage's `make` (The stage's make, below).
- (g) The walls ahead of a fighter (The walls ahead, below).
- (a), (b), (d) and (g) are the fighters' only (`roles.ts fights`: a fighter, or a character with no role) — a worker
  has no combat road; so are the consumable needs' (a) and (b) (`food.md`).
- No work asks a piece, a potion or a stock for a place behind an achievement the account has not done
  (`order.md`: Rosenblood's room until `clean_the_lab`). The page's needs (`needs.ts needsOf`) hold the
  road's gear (a), every listed piece a work asks for a wearer, the tools and the bags.

## Candidates (`gear.ts candidatesOf`)
- A wearable with a recipe the character can equip now (`bis.ts canEquip`) — no utility or bag — whose
  bill is in reach (bank stock counts), that someone who is on can source and that has a crafter.
- A rune or an artifact only where the stage's `pieces` lists it, whatever its level (no ten-level window). One an NPC trades
  for another item (`gear.ts traded`: the Life Crystal, 24 shards at the Archaeologist; the Enchanted Rune, 150 Enchanted
  Coins at the Beastmaster) is made by the trade: its bill is its price, its leaf `mat:<code>` a worker's buy step from the
  bank; more coins than are held are no source of ours, and it is not asked. An event's (`subtype` "event": the New Year's
  Star) is no trade of a need: rule `star` makes it from the dust (`order.md`), and no need asks it. A banked
  one needs no asking: every fight's pool holds it (the star's precedence: `docs/arch/gear.md`). Two of one artifact are never worn together (the game's 485); the Novice Guide and Lost World Map are
  pinned only where a job's XP is asked (`gear.md`).
- With a stage's `pieces`, only a listed wearable; tools are not narrowed (`stage.md`).
- At most ten levels below the character; lower only where its slot has none inside the ten levels and it beats the
  piece worn there (an empty slot takes none). Per slot the `PER_SLOT` 3 highest-level candidates.
- A wearable in that window that is no candidate (no recipe, no crafter, a bill out or infinite) and is on sale is a
  bought candidate when the market's quote passes, at most `BOUGHT_PER_SLOT` 2 a slot, never a tool
  (`money.md`).
- The rest are rejected with why (`gear.ts Rejected`): what is out of the bill, "nobody that is on sources X yet", "no
  XP source on the way to <lane> <level>", "nobody can ever be a member of the event for X", a bought one past the two.
- `Cands.wall`: every listed piece in reach whatever its level — the walls' candidates.
- Memoised per World and character: the candidates do not depend on the pool.

## G, the hours to make (`gear.ts makeHours`)
- The pieces' bill (`supply.ts billOf`), their crafts (`CRAFT_SEC` a run and `cost.ts stepSec` with `craftTrips`), and
  each crafter's road to the highest recipe level asked where it is short (`cost.ts hoursToLevel`).
- A craft level the stage trains the craft to anyway is no piece's G (`stage.ts stageCraft` at or above the recipe's
  level): the piece's wait is the training's rank (The gating craft, below).
- An event's drop is in G as its calendar (`Bill.events`).
- A bought piece's G is its gold at `config.goldPerHour` plus the trip (`market.ts marketQuote`): no bill, crafter or
  level road.

## Tools (work (c))
- For each gathering lane's one holder (`roles.ts rolesOf` without the event lanes' extra gatherers) the tools whose
  cut beats the held tool's (`reach.ts toolCut` of what `jobGear` wears); the rest of the set's cut counts on both
  sides.
- H0: all that is left of the lane — its open gathering objectives and the road to its last open level target, as far
  as it goes; H1: H0 scaled by the gather cooldown with the tool.
- An event's extra gatherer (an event node's member at its level, off its lane, no fighter: Fourth by `hands`): H0 its share of
  the gathers the node's open listed objectives ask × its seconds a gather, H1 with the tool; its tools reach ten levels under
  its skill (`Cands.handTools`).
- A tool is needed when it pays for itself, `G ≤ H0 − H1`; of those, the one that saves the most after its cost, the
  largest `(H0 − H1) − G`, ties to the larger cut, then the code. A held tool is replaced by the same rule.
- No character-level gate: `bis.ts canEquip` reads the item's skill condition.
- It ranks by its payback, `points × (H0 − H1) ÷ H0 ÷ G` (the lane's bundle, else its objectives' points), and fits
  when G fits the calendar; key `lvl:<lane>:<gate>`, else its first objective's.
- A tool is a need of its crafter whatever its role: a worker's rule `tool`, a fighter's forging
  (`order.md`).

## The bag (work (e))
- A character that is on and wears or carries no bag, beyond the bags the bank holds (those go to the first in the
  World's order), asks for the bag with the cheapest chain it may wear (a recipe and a crafter), one copy.
- Key `bag:<name>`, no work behind it, no points; its piece and leaves are `Candidate.bag`, taken by key in a worker's
  rule `fed` after the scored ones (`order.md`); its coins join the one `src:tasks_coin` leaf.

## Event drops (work (f))
- A listed piece whose chain holds an event-only material (`gear.ts eventDrop`: an ingredient whose field source has
  an event gate, four recipes deep) is asked for while no other work asks it, nobody that is on wears or carries one,
  and neither the bags (`World.bags`) nor the bank hold one.
- One copy, for the first fighter (in the World's order) it is a candidate of, key `lvl:combat:<gate>` (the Stage card
  shows it asked), H0 ∞, no points: a worker's rule `fed` takes it by its key (`Candidate.staged`, no score).
- Any piece whose bill is short of an event's drop waits (`Parent.waits`; not for a sap the raw makes,
  above): `decide.ts rank` opens no leaf of it, so
  its other materials are not hunted, gathered or bought ahead of the drop; the event's demand counts it
  (`events.ts materialNeeds`).

## The stage's make (work (h))
- A line `make: { "<piece>": { "count": N } }` (`stage.md`): the copies N lacks past those held (banked, worn, in a bag) and
  past what the other works ask, one need "for the stage's make ×N", key `make:<code>`, H0 ∞, no points; its piece
  `gear:<code>` (the copies less those in flight), crafted by its craft's holder (a worker that is on), banked as any made piece. A
  leaf out of reach: no need (`gear.ts makeOut`: the Stage card's why); an event's drop nobody can go for: it asks, and waits.
- No score: its worth is the chat's word. Its craft is a worker's rule `fed` (3) once the bank feeds
  it; its leaves (`Candidate.make`) rule `fed` (7) after the dated work, ahead of the scored listed pieces, and a capped
  fighter's rule `kit` after the kit's and the stocked kills, ahead of the scored ones (`order.md`): never ahead of a
  raid's kit or keys, a spawn's stock or a dated work. A copy another work asks counts once.

## The walls ahead (work (g), `gear.ts wallsOf`)
- With a stage's `pieces`, a fighter whose road ends below its gate for want of an XP source (`Bundle.wall`) has each
  wall solved now, from where the road sees it; memoised per World.
- At a wall: the fighter as it will stand there (`reach.ts chAt`: its own pool, solved as play will solve it there),
  every reachable monster, no boss, at most two levels above the wall that gives XP there, and the listed pieces in
  reach (`Cands.wall`: the ten-level window left out).
- Per monster the drop pass (`leastSets`): solved with every candidate, then the dearest new piece left out while the
  solve stays admitted, a piece it cannot lose kept; every admitted set it visits is a choice.
- The wall's set saves the most hours of the road to the gate after its own cost: the least `G + H1` (H1 the road to
  the gate with it), ties to the lower G, then the monster with more XP.
- A set the pool already holds whole asks nothing ("opens with what it holds") and the road walks on; a copy short that
  no recipe makes is no set (`newPieces`).
- Past a wall, its set counted as banked, the road goes at the better of the road as it is and each wall's monster with
  its set (its kill seconds at the wall, as `cost.ts roadRate`) to the next level where neither pays: the next wall,
  solved the same way, until the gate or a wall no listed set opens; levels past a set's end go at the pace before.
- Each wall's set is a need of the road for every fighter it stands before: key `lvl:combat:<gate>`, work "the wall at
  N: the X opens with …", H0 ∞; it ranks as a tool with H0 ∞ — the bundle's points over its G and the G of the walls
  before it — so ahead of a speed-up, whose hours hold the whole road. Its materials open as any need's.
- The fighter's level candidate's why names the walls ahead and where the road ends, or "no listed set opens an XP
  source there".
- A fighter at its wall (the first wall at its own level, its set still to make): in its own decision that set's
  pieces do not wait for a merchant (`buys: false`) and their drops are its rule `wall` (`order.md`);
  the workers still wait for the merchant.
- Shortcut: the candidates are the fighter's at its own level, and a wall's set is banked without its materials
  leaving the bank.

## The gating craft (`decide.ts gated`)
- For a deciding worker, per lane: the best-scoring asked piece (made, not bought) whose craft level its holder lacks
  and the stage trains the craft to, while the lane has a training parent (`train:<lane>`).
- That training ranks as the piece: its leaves are `Candidate.gate`; a worker's rule `gate` takes the holder's covered
  batch, else the training's leaves (any worker that can), else the holder's own train step
  (`order.md`). The why names every piece it gates.

## The pool
- A character plans gear with `stock.ts poolBank`: the bank less the others' reservations (their steps' withdrawals
  and the pieces of their `Step.wear` they do not hold yet), whole copies of gear only, plus what it wears and holds.
- A worker's pool also leaves out the pieces the fighters' XP-pick sets hold (`stock.ts setPoolOut`,
  `order.md`).
- `reach.ts openOf` (the fleet's gear) counts the worn sets of the characters that are not fighters as the bank's,
  never a fighter's: each fighter gets its own set.

## A fighter's copy (`gear.ts handOver`, `World.hand`)
- A copy of a stage's listed piece (no tool, bag, artifact, rune or potion) that a fighter's road asks is that
  fighter's: gear work (a) or a wall's solved set holds it (`Need.set`) and the fighter wears and carries none.
- The copies, the bank's first, then the ones the workers that are on wear (account order), go each to the asker with
  the fewest levels left to the wall that asks it (0: asked now), a tie to the name; a copy a fighter wears is never
  handed. Two askers and one copy: the other's is made.
- Read on the runtime's World without it, once a decision (`state/planner.ts handNow`), and carried in the World rank()
  reads; the forward model has none (no handover on the road).
- A worker's worn copy: the fighter's need counts it as held (`newPieces`: nothing made or bought for it); out of the
  worker's pool (`reach.ts poolOf`), so its fights are solved without it and one admitted only with it is no candidate;
  its steps carry `Step.off` and their reset banks it (`docs/arch/gear.md`). Its running step ends as it is.
- A banked copy: out of the workers' and the other fighters' pools (`decide.ts`'s pool hook); a worker's reset takes
  none (`Step.off`, but one it wears and keeps).
- The fighter wears it when its fight's set takes it (at its wall, or a fight it helps).
- The Stage card says it (`stage.md`).

## A sale's item (the golden egg)
- A `sell` objective's input is its item's field source (`targets.ts`: the golden egg, the chicken's 1 in 1,000), so
  it is a parent of supply (`supply.ts objectiveParents`): priced as the hunt, fit with one mean gap of the merchant's
  spawns after it (`supply.ts saleWait`); it is hunted until one is in the bank, and the merchant's standing order
  sells it.
- The hunt stops at `HUNT_STOP` 3 × the drop's actions a unit (about 95% sure of one, `supply.ts huntStop`), counted in
  `PlannerState.hunted` → `World.hunted`: the runtime adds a step's kills at its end, the forward model its own.
- The forward model credits the sale one mean gap after a whole item is in the bank (`forward.ts sales`);
  `forward.ts waitingOf` says "a sale: its item is hunted", "a sale: the merchant" or "a sale: the hunt stopped".
