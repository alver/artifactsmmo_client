# The planner: a party

## What it is
- A boss fought by two or three of ours: the rules as read, the fight and its verdict, the sets, the party's pieces as
  needs, the party's step, a worker as its third and its runes bought, the raid, its kit and its kept plan.
- A boss's kill objective keeps its `group` gate (`targets.ts`); the party's step is decided apart from it
  (`party.ts partyChoice`), and the leader fights with `actions.ts fight` and its `participants`.

## The rules as read
- Read from docs.artifactsmmo.com `concepts/stats_and_fights` and the King Slime group fights of the old log.
- Up to three of one account on the boss's tile, bosses only (486 otherwise, held by `runLoop` as an action in progress).
- Every actor's action is one turn of the 100; a fallen member's turn is no turn.
- The highest initiative acts first, a tie to the higher HP, then by chance.
- The boss strikes one member a turn: the highest threat 90% of the time, the lowest HP 10%, ties to the lowest HP; a
  character's `threat` is its worn items' `threat`, 0 bare.
- The boss's effects count its own turns (its barrier comes back at its 5th, 10th, 15th turn).
- XP goes by the party's average level rounded down: each member's base and level penalty at that level, its own wisdom
  on top — ×0.7 at an average 6–10 above the boss, nothing past 10 (`xp.ts fightXp` at the average).
- XP, gold and drops come "independently"; the answer: one `result`, per member `xp`, `gold`, `drops`, `final_hp`, every
  member's character echoed in the fight's cooldown.
- Unread, read meanwhile until the `party` records settle them: a member that falls in a won fight wakes at (0, 0) as a
  beaten one does (`party.ts kitSec`); a drop rolls once a win (the party's needs, the forward model); the boss's
  first-turn poison or burn goes to the member it strikes first, and "lowest HP" is the HP now (`combat.ts
  simulateParty`).

## The fight and its verdict
- `combat.ts simulateParty` (`combat.ts PartyMember`: a fighter and its threat) plays those rules on `simulate`'s turn
  mechanics; a party of one is `simulate`'s fight to the unit, expected and rolled (`check-party`).
- In the expected pass a full tie goes to the members in their order, the boss after them, and the boss strikes the
  highest threat always.
- The boss's void drain takes from every member standing ("from each enemy").
- The party wins when the boss falls and loses when every member has fallen or at 100 turns; against a raid boss a
  member standing at turn 100 wins too (the raid, below). `PartyForecast.dmg` is the HP the boss lost.
- The verdict (`monte.ts partyRate`): `WIN_N` rolled fights seeded by the boss and each member's fight key and threat,
  in the party's order, so one party gives one answer in every process.
- It gives p and, over the wins, the turns (each member's cooldown 2 s a turn), each member's HP lost, the share of wins
  it falls in, the potions it drinks and the damage (`dmg`; over all fights when none is won); over all fights the boss's
  HP left, which ranks parties that never win.
- `partyRate(…, stream)` rolls on a stream of its own instead (the raid's search: a set that differs by a piece that does
  nothing rolls the very same fights).

## The sets
- `party.ts partyPlan(world, names, boss, levels?, kit?)` solves each member with `bestInSlot` on `fightOptions`' pool
  less what the members before it took, counted against the stock, not the pool's one-copy cap; the party's potions are
  back in its pool (`party.ts partyQty`).
- Each member is solved two ways: against the boss as it is (a tank: a solo solve against a boss nobody beats alone
  ranks by turns survived) and against its share of the boss's HP with no attack and no self-heal (a striker: its
  damage), a monster under a code of its own.
- Of the 2^n parties the best verdict is kept: the highest p, then the fewest turns; of parties that never win, the
  least of the boss's HP left. A kit pass's parties (below) are kept by its rule instead.
- A member given a level is `reach.ts chAt` that level and may wear the stage's craftable pieces of it
  (`gear.ts candidatesOf` with the crafts at the stage's numbers, no market; the stage in force with the members at
  their levels).
- At their own levels the members are the World's, its market's bought candidates too.
- A party is admitted at the floor (`reach.ts minWinOf`), as a fight alone is.
- `partyPlan` keeps one answer a party's content — each member's base stats, pool and stock, free extras, potion prices,
  pinned artifacts, the floor and the stage's pieces — so the forward model solves a party again only when one moves;
  the table is cleared at `reach.ts MEMO_CAP`.
- `party.ts smallestParty`: of the members, the pairs, then the trios; of one size the admitted party with the highest
  p, then the fewest turns. With the step's priced plans (`"held"`, `"runes"`) of the admitted parties of both sizes the
  fewest seconds a win of all its members (`PartyPlan.sec` × its size; a tie to the pair): a pair that passes only on a stack
  of potions a win is no cheaper than a trio that needs none.
- `party.ts lowestThird`: the lowest level of a third member, from its own to 50, at which the trio is admitted.
- `party.ts partyCycle`: a party's seconds a win, the fight and the slowest member's healing (its food, else rest), over
  p.

## The kit
- `partyPlan(…, kit)`: every member may also wear the kit (`party.ts kitOf`): a rune a merchant sells for gold and a
  potion the fleet's alchemy brews now (`party.ts brews`: its recipe's level at most the highest alchemy of those on);
  the bank's potions are candidates too.
- `party.ts kitPass` places it on each of the 2^n parties' solo-solved sets: a member's rune, a utility slot to a
  potion, a potion off — one change at a time, kept when better (`party.ts kitBetter`), in passes until none is (four at
  most).
- Better (`kitBetter`): at the floor first; of two at it, the fewer seconds a win (`party.ts kitSec`); of two under it, the
  higher p. The best party is kept by the same rule (`PartyPlan.sec`).
- `kitSec`: the fight, the slowest member's rest, a member's fall priced as a beaten fighter's way back and the potions
  at their price, over p; and (1 − p) ÷ p losses at their cost in play (`party.ts lossSec`): the slowest way back from
  (0, 0) and the next entry's keys (one a member, `cost.ts codeSec`) — a loss blocks nothing (the runner, below).
- A potion's price (`party.ts potSec`): its units a won fight (a restore or a splash one a proc, a boost one a fight) at its
  recipe's chain seconds (`xp.ts potionSec`), whoever made the stock; one nobody of ours brews, the dearest brewed one's.
- So a potion is worn where the party is under the floor without it, or where it saves more seconds a win than it costs.
- Only `scripts/party-kit.mts` asks for the whole kit (`true`); the party's step plans in what the members hold
  (`"held"`: the bank's potions and a potion off placed by `kitPass`), else with the merchants' runes too (`"runes"`, on
  the held plan's sets), in passes until none is better. The step's passes rank their moves on `RAID_SEARCH_N` rolls of one
  stream, the answer rolled `WIN_N` times.
- A party's pools hold the bank's potions whatever `POTIONS` says; a fight alone gets no kit (`reach.ts fightOptions`).
- `healing_aura`: every 2 of the bearer's own turns, the other members standing heal value% of their max HP; never the
  bearer.
- `splash_restore`: at the start of the bearer's turn, the other member that has lost the most HP gets value HP if it is
  under half its HP; one potion a proc, counted in the potions drunk.
- `shell`: below 40% HP, +value res on every element through the hits of 3 own turns, once a fight, in a boss fight
  only.
- Two members' `burn` add up; `lifesteal` and the boosts play as in a fight alone; the readings are in `effects.ts`.

## The party's needs
- Gear by need's work (d) (`gear.ts gearNeeds`), only with a stage's `achievements`: for a boss a listed achievement
  asks (a kill objective with a `group` gate), the smallest party of the fighters that are on and meet its other gates
  that passes the floor with every listed piece made (`smallestParty`, each member at its own level in the stage's
  pieces).
- The pieces of its winning set the members lack are needs of their own: counted member by member against its pool and
  the bank's copies the members before it took; no utility; on the stage's `pieces` where the stage lists them; with a
  recipe or bought.
- One `Need` a piece, for the member the solver gives it to: H0 ∞, H1 the work's kills at the party's cooldown (a drop
  at one roll a win), G `gear.ts makeHours`.
- They flow through `gear.ts gearPieces` and `gear.ts pieceParent` to the workers as a stage piece does (a worker's rule
  `fed`, `docs/arch/planner/order.md`), the cheapest chain first.
- Nothing is asked for a boss no party passes.

## The party's step
- `party.ts partyChoice(world, name)`, only with a stage's `achievements`: for a boss a listed achievement asks, the
  smallest party of the fighters that are on and the stage's third (`stage.ts thirdOf`), that meet its other gates (a
  room behind an achievement not done: none, `partyGated`), are not blocked (`kill:<boss>@<name>`) nor a live spawn's only
  member (`planner/farm.md`), reach its tile and are
  admitted in what they hold (`smallestParty(…, false, "held")`: no piece to make, the bank's potions priced) — none, the
  smallest admitted with the merchants' runes (`smallestParty(…, "runes")`) — with `name` among them.
- The third (`stage.json` `party.third`, `docs/arch/planner/stage.md`) is a worker that is on; here it is a member like
  any other (the verdict, the gate, the runner), its own pick is not asked, and the party's XP counts its level in the
  average; everywhere else it stays a worker (its role, its lanes, `stageOf`'s fighters, a fighter's road).
- Every member must get XP at the party's average level (the no-XP guard).
- While a listed kill objective of the boss is open, the step is its kills left: the first kill, as soon as the party
  passes.
- After it, only while the boss is every member's XP pick: its rate there (the fight XP at the average level with its
  set's wisdom over a win's seconds — `partyCycle` and the plan's potions a win at their chain, `potSec` over p, shared
  among the members — × 1.25 while a listed achievement still asks the boss) at least its own pick's (`pick.ts
  pickMonster` with its bonus); then a chunk, `CHUNK_SEC` over the cycle; else each fights alone. A boss stays the
  party's only while it pays with its potions; a listed first kill is taken on the potions it needs.
- A listed achievement's boss whose kill is done stays asked under that rule (no bonus); a first kill is taken at once,
  and after it the boss whose members make the most XP an hour (with the thirds: `planner/farm.md`).
- An entry's keys, one a member, are counted together against the bank's (`available`) and the members' bags; short,
  the party waits.
- A party whose plan wears a rune the fleet does not hold waits for it (the party's runes, below).
- A waiting party is no step: the next boss is asked, and with none playing `partyChoice` answers the first waiting one
  with `waits` ("the party (<boss>: <members>) waits: 3 Priestess’ Hideout Key an entry, 2 held").
- A boss only an event's spawn holds (no static tile: the Duskworm) is no step's: the event's order fights it (`events.md`).
- shortcut: a key none of the fleet holds leaves each member without a spot — no party and no why.
- Its place in a fighter's order is rule `party` (`docs/arch/planner/order.md`).
- Each member's share (`Step.party.members`), the deciding member's step's too (its toll once): its set's slots (`wear`),
  the potions its set drinks over the kills (`MARGIN` kept, a stack at most), the pool's best food its loss covers (half
  its bag in that set, the stock at most) and its tile's toll.
- An entry's kills are capped by what the plan really drinks: each potion's stock (less a listed raid's kept) over what all
  its wearers drink a win, `MARGIN` kept, and a stack a wearer.
- Each member's rate in the why, its potions paid, and its potions (`party.ts potsWhy`).
- The step (`Step.party`: key, boss, leader — the plan's first —, the average level, p, turns, the members)
  compiles to [reset into the set with the take, the `fight` item with `party` (key, leader, members, p, turns),
  deposit-all] (`compile.ts`).
- It has no tasks-master visit and no solo verdict: its why carries the party's.

## The party's runes
- `party.ts missingRunes`: the runes a plan wears that the fleet does not hold — a member's own (worn or in its bag), then
  the bank's copies less the others' reservations, in the members' order; each other copy its wearer buys from the
  merchant that sells it for gold, the cheapest (the Rune Vendor: the aura rune 25,000).
- `PartyChoice.runes` and `free`: the bank's gold after the floor, the others' reservations and a due expansion.
- `stage.json`'s `party.runes` (`docs/arch/planner/stage.md`): the count of a rune the party holds while the stage is in
  force (`party.ts listedRunes`). Short of it — worn, in the bags and banked — each copy is wanted, bought by the member
  the raid's kit plan (below) gives it to and that holds none (the bank's copies to the first of them), else by the first
  fighter that is on; 070's rule (a passing plan's runes) stays for a rune no stage lists.
- `party.ts partyWants` (`Wanted`): the listed runes short of their count first, then the choice of the first fighter that is on
  whose party wants a rune no stage lists — none solved while each such gold rune is held (worn, in a bag) by every fighter on and
  third but as many as the bank holds free; once a World (`partyChoice` once a World and name); `waits` names them and the gold.
- `party.ts partyGold`: their gold, kept aside as a due expansion's — the exchange's rule 4, the merchants' order and the
  healing rune do not spend it (`docs/arch/planner/money.md`).
- `party.ts partyRune`: the first wanted, once the bank frees its gold; the second after it.
- In play `state/planner.ts partyRuneCheck` on the five-minute tick: the `merchant` interrupt of its wearer [buy it at the
  merchant, deposit-all], a `rune` record with `code`, one at a time, a member in a party aside; the party's step's reset
  wears it from the bank. A raw line "the party's runes wanted — …" each time the wanted runes or their gold change.
- The forward model buys it before a decision, whoever decides: the bank pays, the rune is banked.

## The runtime
- The deciding member's step is written as any step; every other member is pulled (`planner.ts joinParty`): its running
  step's items dropped with an `end` record `dropped`, its share its step under the same key — the third as a fighter;
  after the party's step its order is the worker's again.
- A member already in this party is left as it is, and `start` decides nothing for a member pulled meanwhile.
- A member with a party's fight item is given no interrupt but `group` (`planner.ts inParty`: `interrupt`, the
  offerings, the claim's, the bank's, the rune's); `busyOf`: "group" (the farm's: `planner/farm.md`).

## The runner
- `queue.ts runParty`, each member's tick: recover, the planned set, heal to full (the food in hand, else rest), walk to
  the boss (the reset's key opens its transition); then a member waits.
- The leader, once every member stands on the tile healed and off cooldown, gates the party's rolled verdict on the sets
  as worn (`partyRate` of `stats.ts currentFighter` and the API's `threat`) at the floor and fights with `participants`.
- A win counts on every member's item; each fight is a `party` journal record (`docs/journal.md`): the forecast, the
  turns it took, each member's xp, gold, drops, final HP, cooldown and where it stands after.
- The gate below the floor ends the party for all (each item `ended`, its why kept), the boss blocked for each member as a
  fight alone's. A member gone, off the tile after a won fight or 10 min inside an interrupt ends it for all, no block
  (`farm.md`, "A member away"); one that never comes, the stall bound.
- A lost fight is an outcome, as a raid's: each member wakes at (0, 0) and goes in again — where no free route leads to
  the boss and its bag holds no key, it takes its next entry's key from the bank (its static tile while no route
  opens); the bank short of all outside with none: the step ends for all at once, no block. The leader's tally is the brake's (`exec.ts braking`):
  play not credibly above the floor ends it with the boss blocked for each member.
- A member that ran dry ends it with no block; a full bag with neither.

## The forward model
- A party step pulls its members at once: each one's running step applied pro rata, its share of the party its step to
  the same end (`forward.ts partOf`).
- Its kills, drops and gold count once, on the leader's step (one drop roll a win); every member gains XP at the party's
  average level; a party step attends no event (a boss's spawn's party does: `events.md`).

## The fake
- `scripts/harness/fake.mts` answers a fight with `participants` (its rules and outcome: `docs/arch/scenarios.md`).

## The party's potions are kept
- The fight potions of the list the fleet will use (`stage.ts partyPotions`: `stage.json`'s `potions`, else
  `stage.ts USED`, the utility ones) are taken by no fight alone, whatever `POTIONS` says, but against a monster the
  stage's `alone` names (`stage.ts soloKept`), above a raid's next window (`party.ts aloneKept`).
- They are out of the solo pools (`reach.ts soloQty`), a need's potion set (`consumables.ts potionSet`) and an owned
  character's own fight solve (`exec.ts fightSetFor`: a train loop's hunt, an offering's, a task's).
- The party's solve puts the bank's back (`party.ts partyQty`, part of its memo key).
- The raid's are kept from the bosses (`party.ts raidKept`): while a raid is listed and read, of each potion its plan wears
  (`raidParty`, admitted) a window's worth — `raidStock`'s fights × its units a fight, wearer by wearer — is out of a
  boss's party stock (`party.ts stockOf`: its pool, its kit pass's potions, its take's share); with none listed a potion
  is only priced.
- The stage's raid pieces (`stage.ts raidPieces`) are out of every pool but the raid's (`stockOf`): a fight alone's, a
  worn copy too (`reach.ts soloQty`), a boss's party's, a job's set (`decide.ts setPoolOut`), the executor's own fights
  (every stage's list).

## The raid's kit
- A window's worth (`party.ts raidStock`): the most fights of the raid's last three played windows (`Raid.played`, the
  journal's `window` records) × 1.5, at least 12, at most `RAID_STOCK` 33; none on record, the last instance's minutes (start to
  `Raid.ended`) over its plan's a fight (`partyCycle`) × 1.5, bounded; none read: 33. Nothing held is thrown away.
- `party.ts raidKit(world, code, asks)`: a listed, read raid's kit plan — raidParty's members on a bank that holds the
  stage's listed runes to their count, of each potion of the party the fleet brews now (`partyPotions` ∩ `kitOf`) a window's
  worth for every member where less is held (33 fights in its own plan, `raidStock`'s in the asks'), a copy of each
  raid piece and the bank's other potions — in the asks' (`kitPotions`, `kitPieces`) none off the `potions` and no spawn's
  stock (`World.stocks`): banking them never changes what the kit asks; in what that holds, else with the merchants' runes.
  A World built for it is no source of another and wants no rune (`kitWorlds`).
- `party.ts kitPotions`: each potion that plan drinks — a window's worth (its units a fight, wearer by wearer, as
  `raidKept`), what the fleet holds (the bank's, the bags' and the worn stacks) and its brewer (the highest alchemy that is
  on and meets its recipe; none: the fleet does not brew it).
- `party.ts kitPieces`: each raid piece it wears, the fleet's copies, its maker; short, a need as a potion's.
- Each potion with a brewer is the need of every worker that is on (`train.ts raidKitParents`, `docs/arch/planner/
  needs.md`); one with none is no need and the raid's why names it short of its window (`party.ts kitWhy`: "its kit: … 8
  held of 60 — brewed by nobody of ours"), and its pieces.
- The raid's choice goes on in what is held (raidParty): its step waits for no open need; an entry's fights are capped by
  the stock and what rides (below). "No potion is a need" stays for a fight alone and for a boss.
- The kit's potions and their chain's leaves are bought on the exchange where the rules admit it (`market.ts kitBuy`,
  `docs/arch/planner/money.md`).

## The raid
- `stage.json`'s `party.raids` (`docs/arch/planner/stage.md`) lists the raids the party attends while the stage is in
  force; the service reads each (`src/state/raids.ts`, `docs/arch/sync.md`) into the World's `raids`.
- A raid boss's kill objective (the queen's) has the `group` gate and a `raid` gate (`gates.ts raidOpen`: the read says
  its instance is active, its pool not empty, its end not passed); no decision takes it but the party's; it is never a
  source (`targets.ts killGates`).
- The verdict: a member standing at turn 100 wins (`combat.ts simulateParty`); a restore or splash potion is one unit a
  proc, as in every fight.
- The XP: the boss's formula with the party's damage in the boss's HP's place — `xp.ts fightXp(level, dmg, …)` at the
  average level; `xp.ts raidDamage` turns a member's XP back into the damage.
- The held search (`partyPlan` against a raid boss): a striker's share is a 5,000-HP Pixie with no attack (`RAID_SHARE`:
  its damage while standing); each of the 2^n parties' solo-solved sets gets a kit pass of its own: a weapon for a
  member whose set has none (a tank keeps its weapon), a held raid piece in a slot, the bank's potions and a potion off
  and, with `"runes"`, the merchants' runes; the sets ranked on `RAID_SEARCH_N` 160 rolls of one stream, the answer
  rolled `WIN_N` times; every start's end is kept (`PartyPlan.ends`).
- The raid's plan in what is held (`party.ts raidParty`, one a World; `raidPlan`): the best by `raidBetter`, every
  candidate rolled on one stream at `WIN_N`, of the held search's ends, the kit plan (`raidKit`) worn from what is held
  (`party.ts holds`: own copies first, then the bank's less the others' reservations; a piece or rune where held, else
  the held search's for that slot; a potion where held, else off) and the kept plan (below) where it can still be worn.
- Crossed from each source's best: a member's whole set from another candidate, then slot by slot among the candidates'
  pieces, runes and potions (a potion off too), one change at a time, kept when better, in passes until none is (four at
  most); a move not worn from what is held is not tried.
- The answer is rolled `WIN_N` times seeded by the fight, as the gate rolls it: the best state kept whose roll is at the
  floor, else the next. None: the merchants' runes (`"runes"`) — a rune only where no candidate passes.
- `PartyPlan.from` is in the raid's why: "wins 98% of fights (the held search | the kit's sets | kept since 14:05Z |
  crossed)".
- Better (`raidBetter`): at the floor first; of two at it, the more damage a second — p × a won fight's damage over a
  fight's seconds (the fight, the slowest member's rest, a fallen member's way back in, a loss's — the slowest walk and
  every member's item — and the potions a fight at their price, `potSec`, one a proc); of two under it the higher p, then
  the more damage; a tie (0.5%) to the fewer potions a fight.
- A way back in (`party.ts raidBack`): `wayBackSec` (the walk and its fare at `config.goldPerHour`) and the item that takes
  it in (the Enchanted Potion, one a member a loss) at its chain (`cost.ts codeSec`), as a boss's loss prices its keys.
- `partyCycle` for a raid is a fight's seconds (the fight, the slowest member's healing, the walk back in after a fall or a
  loss), not a win's.
- `party.ts raidChoice(world, name)`, asked before any boss (`partyChoice`): for each listed raid read, the fighters that
  are on and the stage's third (three at most, two at least; `party.ts raidMembers`), `name` among them, none blocked for
  the boss (`kill:<boss>@<name>`) or the raid (`raid:<code>@<name>`) now or, the window shut, at its next opening (its kit
  too); the raid's plan (`raidParty`, above) at the floor;
  each member on the raid's tile (`reach.ts nearestSpot` "raid"); every member's XP over 0; one that plays first.
- The way in: the item whose `teleport` lands on the raid's tiles (the Enchanted Potion, `reach.ts teleportsInto`) where
  the stock — the bank's (`available`) and the members' bags — pays every member's entry; else the fare
  (`nearestSpot(…, true)`). Behind a keyed transition (`reach.ts keyInto`: the Sun's, a Sonnengott Key a member) the key, as
  a boss's room's ("… waits: 3 Sonnengott Key an entry, 1 held"); each take its entry's and its ways back as the potion's,
  no gold; sourced: `party.ts keyWants`.
- By the potion each member's take holds its entry's potion and its ways back — the window's expected losses at p
  (`round(fights × (1 − p))`), one to three, the stock shared round by round — and no gold; the toll is the potion (`via` "use:enchanted_potion").
- It plays while the instance is open and from the pull — `PULL_SEC` 10 minutes, the reset's bank moves and the slowest
  member's way (by the potion: the `use` and the walk from (−5, 9)) before the opening — whatever the members' picks
  say, the queen's count done or not.
- Its step: the window's fights at the cycle (to its end), never more than the stock pays (`MARGIN` kept) and what rides:
  a slot holds 100, the rest of a member's share rides in its bag in the plan's set (`party.ts bagIn`: obsidian −25) beside its food and ways in, a unit of room kept ("the bags carry 10 fights (…)"). A stock that pays no fight is a
  wait, each to its own steps: "… waits: the kit: …" and `kitWhy`'s line. The why: the window
  (its opening, or its end and the pool left), p, the damage a won fight, the fights an hour, its
  potions a fight with their seconds, each member's XP a fight. Rule `party`, ahead of everything a fighter does.
- It waits (`waits`, the fighter's why "the raid (Pixie: …) waits: …") for a rune its plan wears that the fleet does not
  hold — at any time, so `partyWants` asks the raid first and the rune is bought ahead as the party's runes are — and, in
  the window, for an entry's gold where no potion pays it (an entry of 0 gold waits for no gold): the members' fares against
  the window's purse (`config.raidGold`, 0 by default, less `Raid.spent`) and the bank's gold after the floor and a due
  expansion. With the purse at 0: "… waits: 3 Enchanted Potion an entry, 0 held".
- The raid reads no day's ceiling: `docs/arch/planner/gold.md`.
- The pull (`state/planner.ts raidPull`, the five-minute tick): a listed raid open or due and no member on its step — the
  first of its fighters has its running step dropped (an `end` record `dropped`, "called to the raid") and decides again; the
  raid's step pulls the others (`joinParty`).
- The runner (`queue.ts runParty` with `party.raid`): the raid's tile; the fight item has no count; before the opening the
  party waits on the tile, a 567 in the window's first two minutes is a wait; after them a 567, the end passed or a read
  saying the instance ended ends the step for all, no block (a 567 reads the raid at once).
- What rides: the reset wears 100 of a potion and carries the rest of the take; on the tile a slot under `stats.ts
  SHORT_STACK` (50) is topped up from the bag (`queue.ts topUp`), the leader waiting for it; refused by the game, it
  rides as it is.
- The potions gone are not the brake's: the gate under the floor where the same sets with their stacks whole pass
  (`queue.ts kitShort`) ends the step for all with no block ("the kit: …");
  the planner decides again (another take and back in, else each to its own steps).
- A raid's loss is an outcome: every member wakes at (0, 0) and goes in again — behind a key, as a boss's (above); a teleport
  in its bag is used at once (`loopkit.ts moveTo`); with none, one from the bank; with none there and less than its fare, it fetches the fare from the
  bank once the window's purse pays the whole party's way back in and the bank's gold over its floor pays it, else the
  step ends for all, no block. Play not credibly above the floor (`exec.ts braking`) ends it with the boss blocked.
- Each arrival on the tile from outside is an entry (`raids.ts raidEntry`: its fare the window's, or the item that took it
  in — the potion, the key —, counted in the window's `ways`); each fight a `party`
  record with `raid` and `dmg` and the window's tally (`raidFight`).
- The forward model has no raids (`road.ts`): the outlook plays none.

## The raid's kept plan
- The raid's admitted plan in what is held (not the runes' plan) is kept in the planner's storage (`raidPlans`: each
  member's slots, rune and potions, its p, its damage a won fight, the time), one a raid: `state/planner.ts
  raidKeepCheck` on the five-minute tick stores `party.ts raidKeep`'s — a new plan when the sets change, else the time kept.
- A candidate at every solve, it stays the plan while the gate admits it and nothing is better by `RAID_KEEP` (3%) of its
  damage a second: between two decisions of a window the party keeps its sets.
- One that can no longer be worn (a piece gone, a rune sold, a member that cannot equip it, another party) is dropped,
  said once ("the raid's plan (enchanted_fairy, kept since 14:05Z) is dropped: …"); a level up keeps it.
- A boss's party plan has no kept plan and no kit candidate (`smallestParty`, `kitBetter`).

## The tables
- `scripts/party.mts` and `scripts/party-kit.mts`, the party's tables: `docs/arch/checks-party.md`.
