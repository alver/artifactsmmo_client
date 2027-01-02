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
  beaten one does (`party.ts kitSec`); the boss's first-turn poison or burn goes to the member it strikes first, and "lowest HP" is the HP now (`combat.ts
  simulateParty`).
- Read from the `party` records: every member rolls the drops and gets its gold, a roll a member a win (the party's needs, the
  forward model).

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
  less what the members before it took, counted against the stock, not the pool's one-copy cap — with stages, of an artifact against
  the bank's copies only, a member's own being its own (so an artifact worn or banked gives the same sets); the party's potions are
  back in its pool (`party.ts partyQty`). A member's pinned artifacts follow its fight alone's rule (`gear.md`).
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
  higher p, and at the same p the less of the boss's HP left (a search climbs from 0%). The best party is kept by the same
  rule (`PartyPlan.sec`); every start's end is kept beside it (`PartyPlan.ends`: the raid's candidates, the farm's starts).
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
  at a roll a member a win), G `gear.ts makeHours`.
- They flow through `gear.ts gearPieces` and `gear.ts pieceParent` to the workers as a stage piece does (a worker's rule
  `fed`, `docs/arch/planner/order.md`), the cheapest chain first.
- Nothing is asked for a boss no party passes.

## The party's step
- `party.ts partyChoice(world, name)`, only with a stage's `achievements`: for a boss a listed achievement asks, the
  smallest party of the fighters that are on and the stage's third (`stage.ts thirdOf`), that meet its other gates (a
  room behind an achievement not done: none, `partyGated`), none on the set it was blocked on (`kill:<boss>@<name>`: that set's
  `fightSig` at its level, `party.ts blockedIn`; such a member left out and the rest solved again) nor a live spawn's only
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
- Each member's share (`Step.party.members`), the deciding member's step's too (its toll once): its set as worn (`wear`:
  `decide.ts memberWear`, the three artifact slots named where its combat XP is not asked),
  the potions its set drinks over the kills (`MARGIN` kept, a stack at most), the pool's best food its loss covers, else the
  least heal over it (`consumables.ts memberFood`: a member the boss strikes now and then holds food too), its whole units a win —
  a meal is one `use` of them — (half its bag in that set, the stock at most), its potions a fight (`use`) and its tile's toll.
- An entry's kills are capped by what the plan really drinks: each potion's stock (less a listed raid's kept) over what all
  its wearers drink a win, `MARGIN` kept, and a stack a wearer.
- Each member's rate in the why, its potions paid, and its potions (`party.ts potsWhy`).
- The step (`Step.party`: key, boss, leader — the plan's first —, the average level, p, turns, the members)
  compiles to [reset into the set with the take, the `fight` item with `party` (key, leader, members, p, turns, `use`),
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
- `queue.ts runParty`, each member's tick: recover, the planned set; off the tile (its way in, a loss's (0, 0)) and before a
  raid's opening it heals to full in one `use` (`exec.ts healOnce` `whole`: `consumables.ts coverOf`, the units that cover what
  it lacks — no second call, no rest for the last HP; no food: a rest); walk to the boss (the reset's key opens its transition).
- On the tile, each member's call goes out when its own cooldown ends (`loopkit.ts waitCooldown`: none into it, no 499), then
  only what the next fight needs (`sim/monte.ts partyNeed`, on the HP each member stands at): the tank (the most threat,
  `tankOf`) eats whenever it is below full; another member eats only where the party, the tank healed, would not hold the floor,
  its win within `NEED_MARGIN` (a point) of its forecast at full HP and each member's falls within a point of its own there —
  a lost raid fight costs a key, the walk back and a fight of the window, a member's fall its way back, against ~3.4 s a `use`.
  The tank's forecast below full is not trusted: a raid is won by a member standing at turn 100, and a tank fought low draws
  the boss's first hit and its burn (the lowest-HP rule) and drinks its restores sooner — the forecast rises as it starts
  lower. Every meal is one `use`; members eat side by side.
- A potion slot is topped up from the bag (`queue.ts topUp`) when it would not last the next fight: under the member's
  potions a fight in its own item's plan (`PartyItem.use`, from the plan's `use`) × `MARGIN`, a stack at most, in the same breath as
  the others' calls. Where the gate then falls under the floor, every member with a slot under `SHORT_STACK` and units in its bag
  tops it up as before (a stack under 50 runs out in some of the gate's rolls; `fullTop`), and only then does the gate end it.
- The leader looks every 200 ms and, once every member stands on the tile off cooldown with no meal or top-up due, gates
  the party's rolled verdict on the sets as worn at full HP (`partyRate` of `stats.ts currentFighter` and the API's `threat`)
  at the floor and fights with `participants`. A raid's first call goes out at the opening's instant by the game's clock
  (`lib/util.ts gameNow`: this machine's corrected by the echoes' skew; late by a call's processing and way back, never early).
- A win counts on every member's item; each fight is a `party` journal record (`docs/journal.md`): the forecast, the
  turns it took, each member's xp, gold, drops, final HP, cooldown and where it stands after, and its `wait`: the seconds since
  the slowest member's cooldown end (a raid's first fight: its opening) and what filled them (`waitOf`).
- The gate below the floor ends the party for all (each item `ended`, its why kept), each member blocked as a fight alone's, on
  its set and level: the block holds it out of a plan that gives it that set, not out of the boss (`partyChoice`, the raid's
  members, the farm's plan and search). A member gone, off the tile after a won fight or 10 min inside an interrupt ends it for all, no block
  (`farm.md`, "A member away"); one that never comes, the stall bound.
- A lost fight is an outcome, as a raid's: each member wakes at (0, 0) and goes in again — where no free route leads to
  the boss and its bag holds no key, it takes its next entry's key from the bank (its static tile while no route
  opens); the bank short of all outside with none: the step ends for all at once, no block. The leader's tally is the brake's (`exec.ts braking`):
  play not credibly above the floor ends it with the boss blocked for each member.
- A member that ran dry ends it with no block; a full bag with neither.

## The forward model
- A party step pulls its members at once: each one's running step applied pro rata, its share of the party its step to
  the same end (`forward.ts partOf`).
- Its kills count once, on the leader's step; its drops and gold on every member's (a roll a member); every member gains XP
  at the party's average level; a party step attends no event (a boss's spawn's party does: `events.md`).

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

## The raid
- A listed raid's party, its kit, its step, its parties and its kept plan: `docs/arch/planner/raid.md`.

## The tables
- `scripts/party.mts` and `scripts/party-kit.mts`, the party's tables: `docs/arch/checks-party.md`.
