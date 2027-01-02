# The fight: verdict, solve, simulator

## The verdict: a win rate
- One answer judges every fight the fleet decides, the planner's and the executor's: p, a rolled win rate, against a
  floor (task 025).
- p (`monte.ts winRate`) is the share of wins over `WIN_N` 400 rolled fights of the set, crits rolled.
- The rolls are seeded by what the fight is (`monte.ts fightKey`: the monster, the fighter's combat stats, its combat
  effects sorted, a short stack's quantity), so the same fight gives the same p in every process.
- The planner's solve (the set folded on the base stats) and the executor's gate (`exec.ts gateP`: the character as the
  API gives it, its worn set and stacks) read that one number; an expected fight that is no win or a timeout is p 0.
- Its standard error at p 0.75 is 2.2 points (`WIN_N`'s comment).
- Inside a solve's search a set's p is coarse: `SEARCH_N` 64 rolls in batches of 16, stopped once the floor lies 2.5
  standard errors away (`winRate` given a floor); it only ranks the sets the search climbs through.
- In the search a set the pessimistic pass wins (no player crit, a crit on every monster hit) has p 1 without rolling
  (`bis.ts winP`); the pessimistic pass decides nothing else, and the answer's p is always rolled `WIN_N` times.

## Admitted
- A fight is admitted (`reach.ts admits`, `reach.ts admitted`) when p is at least the floor `config.risk.minWin`, its
  expected fight is no timeout, its losses' way back is paid (`reach.ts strands`) and no fight block holds
  (`reach.ts braked`).
- The floor's default is `bis.ts MIN_WIN` (tabled in `docs/arch/planner/core.md`); the stage file's `priorities.minWin`
  (0.5–0.99) sets it, else the stored config (`docs/arch/planner/stage.md`); `planner.ts` gives it to the executor by
  `setMinWin` at once.
- `admitted` asks the full solve (`reach.ts fightRec`) only when the planning-grade one (`reach.ts planRec`) wins in
  expectation; a trip behind a fare (`admitted(…, "trip")`) and a fight an event's demand asks (`"full"`: a member's gate and
  seconds, who can ever be one — `winLevel(…, true)` —, the spawn's belt, the "never silent" line), and any fight at a monster the stage's `alone` names (its belt, its kill, its gear-alone test: one
  verdict), ask the full solve alone. Elsewhere the look stays the cheap first filter.
- `strands`: a monster with no way back strands; a way back with fares or keys strands when the gold budget or the stock
  (`stock.ts available`) cannot pay the losses a bag of kills is expected to ask. An event's trip behind a fare keeps none
  (`admitted(…, "trip")`, `docs/arch/planner/events.md`: a loss ends the trip).
- Every path that decides a fight reads it: the XP pick, kill objectives, `src:` kills, gear's drop sources, event
  members, `reach.ts winLevel`, the bundles' win gates.
- The executor's gate admits at the same floor (`state/planner.ts` gives it to `exec.ts setMinWin`); `queue.ts canBeat`
  reads the same verdict for an offering, a train loop's hunt and a task.

## The price of a kill
- A kill costs its expected seconds a win (`bis.ts winSeconds`): (p × a won attempt + (1 − p) × a lost one) ÷ p, ∞ at p
  0; the planner multiplies it by `config.ts killLog` (`reach.ts winSecOf`; `docs/arch/planner/prices.md`).
- A won attempt (`bis.ts killSeconds`): the fight's cooldown (2 s a turn), the healing back from the HP missing at its
  end (`bis.ts healSeconds`: eating where a food is given — on the HP in hand its share of a unit, below —, else rest)
  and every potion it drank at its price.
- A lost attempt (`bis.ts lossSeconds`): the fight, the potions it drank, the healing from `bis.ts WAKE_HP` (1 HP) and
  the way back.
- A beaten character wakes at (0, 0) on the overworld with 1 HP, whatever layer it fought on, and loses nothing else
  (`reach.ts WAKE`; task 025).
- The way back (`reach.ts wayBack`): the route from `WAKE` to the monster's nearest tile through the transitions the
  character's plan may open, its fares at `config.goldPerHour` and its keys (`reach.ts wayBackSec`).
- The solver ranks admitted sets by it; every "N h" of a why and every XP or drop rate follows it.
- `reach.ts fightSecOf` prices a kill over a chunk: fed as far as the character's share of the bank's food goes, resting
  past it (`docs/arch/planner/food.md`).
- A kill step carries `Step.fight` (`types.ts FightVerdict`: p, the expected seconds a win, the way back's fares and
  keys), the verdict of exactly the set it wears (`reach.ts verdictOf`): its `wear`, its take's potions (no take: the
  solve's) and the worn pinned artifacts (`reach.ts wornPinned`).
- The worn pinned artifacts count because play never takes one off where they are pinned, and the Novice Guide's 25 HP can
  decide an initiative tie; where a fight's XP is not asked (`stage.ts wisdomAsked`) none is pinned (`gear.md`).
- A kill step's why ends "wins N% of fights, S s a win"; `check-planner` holds the verdict at the floor.
- The forward model throws no dice: a kill step costs the expected seconds, potions and food a win
  (`consumables.ts perWin`, `consumables.ts foodPerWin`) and pays the fares and keys its expected losses ask
  (`forward.ts advance`).

## The HP a fight is entered with
- Between two fights of a solo item (`exec.ts fightRound`: a planner's fight step, a trip's, a task's, a train hunt's, an
  offering's) a deficit a unit in hand covers is eaten (`docs/arch/planner/food.md`); under every unit nothing heals while
  the next fight is fought on the HP in hand (`exec.ts fightsOn`): no boss, no potion drunk (a take counts a full-HP fight's;
  a restore fires sooner from less), its p at full HP at least `bis.ts ON_HP_P` 0.9, and its p at the HP in hand — the gate's own roll, the fighter entered there (`Fighter.hp`, `combat.ts
  playerSide`, part of `monte.ts fightKey`) — not under it by more than `ON_HP_SLACK` 0.01, at the floor, and drinking
  nothing there either. Else it rests — but on a stay (a spawn's trip, a tolled one: `StepCtx.stay`), with no unit for the deficit, it eats the one unit in hand that covers it with the least heal where a use beats
  resting it (`plan/consumables.ts topOffOf`: 550 HP missing, a 600-HP meat — one use, not ~110 s of rest; the bag's room, not the HP,
  is what a stay runs short of).
- A fight under 90%, a boss's or one that drinks a potion is entered at full HP; a party's and a raid's are `queue.ts runParty`'s: a
  meal in one `use` of the units that cover the loss, the tank whenever below full, the others where the party needs them
  (`planner/party.md`, the runner).
- A step's last fight leaves the character as it is: the item ends before its next round; a bank visit, a craft or a
  gather never waits for HP (a fighter under a quarter of its HP heals before a gear swap, below).
- The planner prices it so: a fight on the HP in hand heals its loss by its share of a unit (`bis.ts healSeconds`' `part`,
  `reach.ts winSecOf`).

## A loss in play
- In the executor a lost fight is an outcome, not a fault (`exec.ts fightRound`): a `loss` record is written and the
  item goes on — it heals at (0, 0), walks back and fights.
- A loss is a fight echo whose result is "loss": `act()` returns no fight echo without "win" or "loss" (a bad answer is
  the code-0 error the runner holds), so nothing is written, counted or braked of a fight the game did not answer; a
  party's fight (`queue.ts runParty`) the same.
- The gate stands before the walk: the worn set's p at the HP in hand (`exec.ts gateP`) under the floor ends the round
  `no-win`; its p is the brake's forecast of that fight.
- A fighter under a quarter of its HP heals before any gear swap (`exec.ts recoverFirst`; a bank reset too, `queue.ts` the gear
  case): at 1 HP the game refuses to unequip (483 "not enough HP to unequip").
- The brake (`exec.ts braking`) is play against the forecast that is not credibly above the floor.
- Against the forecast (`exec.ts missesForecast`): at least `BRAKE_LOSSES` 3 losses, and that many or more in that many
  fights had a chance below `BRAKE_TAIL` 5% at the forecast's mean p (the binomial tail, `exec.ts lossTail`).
- Above the floor (`exec.ts aboveFloor`): that few losses or fewer in that many fights had a chance below `BRAKE_TAIL`
  at the floor's loss rate, 1 − the floor; play credibly above the floor is never braked (task 052).
- Braked, the item ends and the monster is blocked for that character (an owned one: `state/planner.ts` writes it):
  `kill:<monster>@<name>` for 24 h (`planner.ts FIGHT_BLOCK_MS`) or until its level or its set's combat pieces
  (`bis.ts fightSig`) change; the why is "forecast N%, won W of F" (`exec.ts brakeWhy`).
- Against the forecast but above the floor the item goes on, and one `miss` record an item keeps the tally.
- An item whose planned potions or food are gone (`queue.ts ranDry`), or whose take's stacks in hand no longer pay a fight —
  the gate refuses the worn set as it stands, the same set with its take whole passes (`queue.ts shortOf`, `withStacks`) — ends
  dry with no block: "ran dry after 8 fights vs Sea Marauder: its stacks no longer pay a fight (6 Greater Health Potion, 1 Fire Res
  Potion left) and the fresh forecast is no win — the step ends"; so does a raid's entry whose potions no longer pay a fight
  (`queue.ts kitShort`, `docs/arch/planner/party.md`). A gate refusal of a set that fails with its take whole (or of an item
  with no take) ends the item and writes the same block with the gate's why (`queue.ts refusedFight`; with a take "forecast N% at
  the gate with its take whole vs …").
- At boot a stored brake block the brake would not write now is dropped with a raw line (`planner.ts dropFloorBrakes`), and so
  is a gate's block of the gate's why alone whose set holds a potion — a short stack's, written before it ended dry
  (`dropShortStacks`; shortcut: an offering's or a hunt's such block goes too, written again at its next refusal); any other
  gate's block stays.
- The core reads a block through `reach.ts braked`, the executor through `exec.ts fightBlocked` (`canBeat`, an
  offering's dry run), a party through `party.ts blockedIn` (the set its plan gives the member: `docs/arch/planner/party.md`).
- A fight step's `end` record carries `fight`: fights, wins, losses, p, pWon, sec, secWon (`docs/journal.md`).
- A party's fight (a boss's or a raid's): a loss is an outcome of the party's step too — the party goes in again (a boss's
  next entry's key each from the bank; a raid's Enchanted Potion each, else its fares within the window's purse), and only
  the brake's rule ends it, the boss blocked (`docs/arch/planner/party.md`, the runner and the raid).

## Who strikes first
- A player's initiative is the API's (`stats.ts currentStats`); a Character without the field starts at
  `stats.ts BASE_INITIATIVE` 100 plus its worn items'; the solve's base stats carry `BASE_INITIATIVE`.
- The higher initiative strikes first; a tie goes to the higher HP, then to chance in the rolled pass and to the player
  in the expected one (`combat.ts simulate`; the reading of `docs/audit/domain-rules.md` 1.1).

## Potions and food in a fight
- A restore or boost potion costs its chain whether the pool holds it or not (`consumables.ts consPrice`), so a set
  drinks one only where it lowers the expected seconds a win or lifts p over the floor; the price is told in
  `docs/arch/planner/prices.md`.
- A food the pool holds (a whole unit) costs nothing to eat; a fight eats the pool's food that heals its loss fastest
  where that beats resting in its own seconds (`consPrice`'s `food(lost, maxHp)`); food is told in
  `docs/arch/planner/food.md`.
- A stock's potions — an event's spawn's, a monster's always up (`World.stocks`, the pass before's) — are taken by no fight
  alone at another monster while the fleet holds no more (`reach.ts soloQty`, `docs/arch/planner/events.md`).
- A party's potions are taken by no fight alone but against a monster the stage's `alone` names (`stage.ts soloKept`),
  a raid's pieces by nothing but the raid (`docs/arch/planner/party.md`);
  a boss's party plan prices them as a fight alone does (their chain, `party.ts potSec`) and its losses at their cost in
  play (`party.ts lossSec`: the way back and the next entry's keys, no block); after its first kill a boss is the
  party's while each member's rate with those potions paid beats its pick (`party.ts partyChoice`); the healing rune is
  bought by the planner (`docs/arch/planner/money.md`).

## The solve cache
- A planner's solve is keyed on everything `bestInSlot` reads (`reach.ts solveKey`): the monster, the base stats, the
  candidates per slot after the caps (`bis.ts bisPools`), the worn codes a search may keep (none for the planner's), the
  copies of each ring candidate, each potion candidate's price, the extras, the floor, the way back and the fixed
  artifacts (task 020).
- The table serves only an equal key; at `reach.ts MEMO_CAP` 100,000 entries a table drops its oldest tenth.
- An ask is kept per World and character object (`reach.ts asked`); the uncapped candidates once per pool, character
  object and extras (`reach.ts uncappedOf`).
- So the same World gives the same road whatever was solved before, in any process; `reach.ts setCaches` turns every
  cache off (`check-road`, `check-planner`).
- The memos that outlive a World are keyed on what they read: the gathering cut, `reach.ts nearestSpot` and the toll
  (`reach.ts tollOf`); `supply.ts gateRoad` keeps a crafting lane's road for good and a gathering lane's per World.
- The planner's solves do not read what is worn (`worn: false` in `reach.ts fightOptions`, `reach.ts planRec`,
  `reach.ts potionRec`), so one pool gives one answer whatever is worn (task 021): a piece worn and the same piece
  banked give one set and one p (`check-island` 13). The base stats are the character's totals less its worn gear
  (`stats.ts baseStats`): a World made by hand moves a piece as `forward.ts wear` does, never by its slot alone.
- The worn pinned artifacts are the exception: `fightOptions` passes them as `BisOptions.fixed`, the first artifact
  slots of every set and part of the key, so the step's verdict is the solve's (task 027g). Where the fight's XP is not asked
  none is fixed: the three slots are searched, the guide a candidate as any — a party's member's too (`gear.md`).
- The executor's solves (`jobgear.ts`) read what is worn: of two equal sets they keep the worn pieces, so an equal piece
  at the bank is no swap.

## The fight solve
- `bis.ts bestInSlot` searches the candidates `bis.ts bisPools` gives: the owned (or craftable) pieces the character may
  equip; per slot the pinned extras, then the best by a heuristic against the monster up to the caps.
- The caps (`bis.ts LADDER`, a slot's and the weapons'): the planner's 3 and 3 (`reach.ts planRec`,
  `reach.ts potionRec`) and 6 and 6 (`reach.ts fightRec`); the executor's 12 and 10, `bestInSlot`'s defaults
  (`jobgear.ts`).
- The objective (the header of `bis.ts`): feasible (an expected win, no timeout), then admitted (p at the floor), then
  the fewest expected seconds a win, then a tiebreak (higher item levels, more filled slots, then what is worn).
- Below the floor a set ranks by p; a set that cannot win ranks by turns survived, so the solver always dresses the
  character for a fight.
- The objective is never HP remaining (it rewarded a slow weapon that dragged a fight out) nor rest-to-full alone (it
  stripped body armour): `check-planner` keeps both traps.
- The search: for each weapon option (unarmed, every candidate, the worn one) a climb from empty slots with the weapon
  fixed — passes of one slot at a time, then the ring pair, the artifacts and the utility pair each chosen whole among
  their fillings — until a pass changes nothing.
- `bis.ts STARTS` 3 seeded random starts (the same candidates give the same starts) are climbed with the weapon free.
- On the caps' ladder the answer of the step below is one more start; its candidates are the wider ones' top by the same
  order (`bis.ts capPools`).
- The best end is climbed again with the weapon free: the answer, then up to two runners-up, each set once.
- The answer's p is rolled `WIN_N` times, the number the gate reads; a runner-up keeps the search's p.
- What it guarantees (`check-solve`): a fixpoint (no change of one slot, the weapon too, or of one group improves it);
  nested caps (6/6 never scores below 3/3, 12/10 never below 6/6); the tier of the best set known on the check's sample
  (task 021).
- A set's two fights (the expected one, the pessimistic one) read neither the price nor what is worn, so they are kept
  across solves as numbers, a table per monster, floor and base stats (`bis.ts makeEvaluator`); at `FIGHTS_CAP` 500,000
  rows in all every table is dropped at once.
- Inside a solve a set is scored once; a contested set's p is rolled only when its bound (its score at p 1) beats the
  best set held.
- The candidates before the caps are built once per pool and character (`bis.ts ownedPools`, `reach.ts uncappedOf`).
- `bestInSlot` also takes a monster object under a code of its own: a party member's share of a boss.

## The simulator
- `combat.ts simulate` models every solo-relevant combat effect; `effects.ts MODELED` is the audit list,
  `effects.ts SOLO_NOOP` the effects that need allies, and `effects.ts unmodeledEffects` names any other.
- Only `christmas_magic` is unmodeled: no item or monster carries it.
- Where the docs leave an effect ambiguous, `effects.ts` records the reading taken: poison and burn land at the start of
  the bearer's first turn; antipoison, corrupted, sun shield, greed, frenzy, enchanted mirror, void drain and shell each
  have theirs.
- `barrier` is set back to its value at the start of the bearer's 5th, 10th, 15th… own turn, as the King Slime's turn
  log shows (task 051).
- `sun_shield` ("the first hit the monster takes each turn") cuts the first hit the bearer takes after each of its own turns
  and before its first: every hit in a fight alone, one a round in a party's — the first member's after the boss.
- `protective_bubble` rises at the start of the bearer's first own turn and shifts at the start of each own turn after,
  never to the same element: every hit of a round meets one element, the hits before its first turn none (the Goblin
  Priestess's 13 fights of 12-15, all 1,148 member hits; the expected pass: each element a quarter of the time).
- A restore potion fires at the start of an own turn under half HP, one unit a proc; two restore potions fire in slot
  order, the second only while HP is still under half after the first; any other potion is one a fight
  (`FightForecast.used`). One a proc is play's count in every fight: alone (the journal's fights of 11-20 to 11-26), in a
  boss's party fight (the stacks of 12-02, report 071) and in a raid's (the `party` records' stacks of 12-03: 21 and 24
  Greater Health, 13 and 17 Health Splash; report 082).
- The enchanted mirror reflects at most once every 3 of its bearer's own turns (the Pixie's raid fights of 12-03: fight
  turns 2, 14, 26…; read on fight turns it hit the party's first striker at every one of its attacks).
- A worn stack shorter than `stats.ts SHORT_STACK` (50, a side's turns in a fight) carries its quantity
  (`EffectEntry.qty`, set by `stats.ts currentFighter`) and stops when spent, so the gate sees a short stack; the
  planner's solves pass none, and `fightKey` carries it (task 027).
- `shell` holds in a boss fight only (a solo fight against a boss too); `healing_aura` and `splash_restore` play in a
  party's fight (`combat.ts simulateParty`, `docs/arch/planner/party.md`).
- Hits are cached per side and recomputed only when an effect changes them (`dynamic`), and the turn mechanics are
  module-level functions, so a call allocates no closure: the set solves and the atlas call `simulate` hundreds of
  thousands of times.
- The fight-log check (`sim/validate.ts`, `validate.ts recordFight`) is the arbiter of the readings; `check-effects`
  pins each mechanic on synthetic fights; `docs/strategy/051/tools/forecast.mts` puts the journal's fight steps to the
  simulator.
- The log's wording (`loglab.ts parseFightLogs`): "<name> used <el> attack [against <name>] and dealt N damage", the
  opponent's by its name; a Protective Bubble's "gaining N% <el> resistance" line marks the element it shields.
- A party's fight is checked at its echo (`apply.ts` → `validate.ts recordParty`, the members before the fight, the
  leader first): each hit against its attacker's exact hit, a boss's on the member it names; a hit under the bubble's
  element and a Frenzy bearer's next attack after a crit are left out; one raw line a fight, "sim check: the party vs
  <boss>: N of M hits as the simulator reads them — first apart: …", and an entry of `simDeviations` (`party`).
