# The planner: a party

**A boss fought by two or three of ours: the solver, the verdict, (task 039b) the party's pieces as needs and (task
039c) the party's step** — a boss's kill objective keeps its `group` gate (`targets.ts`); the party's step is decided
apart from it (`party.ts partyChoice`), and `actions.fight(name, participants)` is the leader's.

- **The rules as read** (docs.artifactsmmo.com `concepts/stats_and_fights`; the two King Slime fights of 11-11 in
  `logs/dev.log`, lines 411177 and 411382, the second with its turn log): up to three of one account on the boss's tile,
  bosses only (`486` otherwise — the code `runLoop` also holds as "an action in progress"); every actor's action is one
  turn of the 100 (a fallen member's turn is no turn); the highest initiative first, a tie to the higher HP, then by
  chance; the boss strikes one member a turn — the highest `threat` 90% of the time, the lowest HP 10%, ties to the
  lowest HP (`Character.threat` is the worn items' `threat`, 0 bare); its effects count its own turns (King Slime's
  barrier came back at its 5th, 10th, 15th turn); XP by the party's average level rounded down, each member's wisdom its
  own; XP, gold and drops "independently"; one `result` for the party and per member `xp`, `gold`, `drops`, `final_hp`
  (`CharacterMultiFightResultSchema`), every member's character echoed; the 11-11 fight left all three in cooldown to
  the same second (150 s). Unread: what a member that falls in a won fight loses and where it wakes, whether each member
  rolls the drops, the boss's first-turn poison or burn with several (report 039, A).

- **The fight** (`sim/combat.ts simulateParty`, `PartyMember` = fighter + threat): those rules on simulate()'s turn
  mechanics; a party of one is simulate()'s fight to the unit, expected and rolled (`check-party` case 1). The expected
  pass strikes the highest threat always. **The verdict** (`sim/monte.ts partyRate`): WIN_N rolled fights seeded by the
  boss and each member's fight key and threat — p, and over the wins the turns (each member's cooldown 2 s a turn), each
  member's HP lost and how often it falls; the boss's HP left ranks parties that never win.

- **The sets** (`plan/planner/party.ts partyPlan(world, names, boss, levels?)`): each member solved by `bestInSlot` on
  `fightOptions`' pool less what the members before it took (counted against the stock, not the pool's one-copy cap),
  two ways — the boss as it is (a tank: a solo solve against a boss nobody beats alone ranks by turns survived) and its
  share of the HP with no attack nor self-heal (a striker: its damage; `bestInSlot` takes a monster object under a code
  of its own) — and of the 2^n parties the best verdict kept (p, then the fewest turns). A member given a level is
  `chAt` that level and may wear the stage's craftable pieces of it (`candidatesOf` with crafts at the stage's numbers,
  no market; the stage the one in force with the members at their levels). Admitted at the floor (`minWinOf`), as a solo
  fight. `lowestThird`: the lowest level of a third member, from its own to 50, at which the trio is admitted.

- **The table** (`scripts/party.mts [--world <snapshot>] [--snap <events.json>] [--boss a,b]`, read-only, about 45 s):
  the lich, the goblin priestess, rosenblood and the duskworm against First + Fifth and the trio with Second, now and
  with all three at 35, 40, 45; then Second's lowest level for the trio. On the live state of 13:40 UTC on 11-28 (First
  36, Fifth 34, Second 29): no boss falls to the pair; the lich to the trio from 40 (100%, 67 turns, 3 Cooked Trout a
  win) or to the pair at 40 with Second at 30; the priestess to the trio at 45 (81%; the pair at 45 with Second at 31);
  rosenblood and the duskworm to none at 45. At 35 it is stage 2's `pieces` that holds the lich back, not the level:
  without the list the trio wins at 35, and First 36 + Fifth 34 with Second at 30, in level-30 pieces of craft level 30
  not made yet (report 039, D.2). The bank holds 267 lich tomb keys (one a member each entry, the transition at (9, 7)).

- **The party's needs (task 039b, B; `gear.ts` work (d))**: for a boss a listed achievement asks (a kill objective with
  a `group` gate; only with a stage's `achievements`, so a World with no stages decides as before), the smallest party
  of the fighters that are on and meet its other gates that passes the floor with every listed piece made (`party.ts
  smallestParty`: the pairs, then the trio, each member at its own level in the stage's pieces — `partyPlan` uses the
  World itself then, its market's bought candidates too); the pieces of its winning set the members lack (counted member
  by member against its pool and the bank's copies the members before it took; on the stage's list; with a recipe or
  bought) are needs of their own, one `Need` a piece for the member the solver gives it to (H0 ∞, H1 the work's kills at
  the party's cooldown — a drop at one roll a win, a shortcut —, G `makeHours`), so they flow through `gearPieces` →
  `pieceParent` to the workers as a stage piece does (rule `fed`'s `staged`), the cheapest chain first; nothing for a
  boss no party passes. `partyPlan` keeps one answer a party's content (each member's base stats, pool and stock, free
  extras, potion prices, pinned artifacts, the floor, the stage's pieces; `MEMO_CAP`), so the forward model re-solves a
  party only when one of them moves. On the World of 14:04 on 11-28 with `stage.json` as committed no party passes (the
  trio 0% with Second at 29, 59% at 30: stage 1 lacks the gold and conjurer pieces stage 2 lists) and nothing is asked;
  with stage 2's four added to stage 1 and Second at 30, the trio 100% and 18 pieces asked, gold shields at 0.02 h to
  emerald rings at 10.4 h (report 039b).

- **The party's step (task 039c)**: `party.ts partyChoice(world, name)` — for a boss a listed achievement asks, the
  smallest party of the fighters that are on, meet its other gates, reach its tile (its transition's key: one a
  character each entry) and are not blocked for it (`kill:<boss>@<name>`), admitted **in what they hold**
  (`smallestParty(…, false)`: no piece to make), every member getting XP at the party's average level (035's guard),
  `name` among them: **the first kill** while the kill objective is open, as soon as the party passes (rule `party`,
  right after ⭐ first: `decide.ts`); after it, **only while the boss is every member's XP pick** — its rate there (the
  fight XP at the average level with its set's wisdom over the party's cycle: the fight and the slowest member's healing
  as 038 counts it, over p; × 1.25 while a listed achievement still asks the boss) at least its own pick's
  (`pickMonster`, its bonus) — a chunk (CHUNK_SEC over the cycle), in the XP pick's place; else each fights alone. Each
  member's share (`Step.party.members`): its set's slots (`wear`), the potions its set drinks over the kills (MARGIN
  kept, a stack at most, of the stock its users share — they cap the chunk; `PartyRate.used`), the pool's best food its
  losses take (half its bag at most) and its tile's toll. The step (`Step.party`: key, boss, leader — the plan's first
  member —, the average level, p, turns, the members) compiles to [reset into the set with the take, the `fight` item
  with `party` (key, leader, members, p, turns), deposit-all] (`compile.ts`); no tasks-master visit, no solo verdict.
  **The runtime** (`state/planner.ts`): the deciding member's step is written as any step (`begin`); every other member
  is pulled (`joinParty`: its running step's items dropped, an `end` record `dropped`, its share under the same key; a
  member already in this party is left as it is; `start` of a member pulled meanwhile decides nothing); a member with a
  party's fight item is given no interrupt but `group` (`interrupt`, `offeringsDue`, the claim's, the bank's and the
  rune's picks; `eventorders.ts busyOf`: "group"). **The runner** (`state/queue.ts runParty`): recover, the planned set,
  heal to full (the food in hand, else rest), walk to the boss (the reset's key opens its transition), then a member
  waits and the leader — once every member stands on the tile, healed and off cooldown — gates the party's rolled
  verdict on the sets as worn (`partyRate` of `currentFighter` and the API's `threat`) and fights with `participants`; a
  win counts on every member's item, each fight is a `party` journal record (`docs/journal.md`: the forecast, the turns
  it took, each member's xp, gold, drops, final HP, cooldown and where it stands after — what settles 039's unread
  rules). A lost fight, a member gone (its item off its queue: off, no key, paused), a member not on the tile after a
  fight or the gate below the floor end the party for all (each item `ended`) and block the boss for each member as a
  single fight's; a member that ran dry ends it without the block, a full bag without either. **The forward model**: a
  party step pulls its members at once (each one's running step applied pro rata, `forward.ts partOf`, its share to the
  same end); its kills, drops and gold count once, on the leader's step (one roll a win, a shortcut), every member's XP
  at the party's average level. **The fake** (`scripts/harness/fake.mts`): a fight with `participants` — a boss only
  (486), every member on the tile and off cooldown, the outcome forced or `simulateParty`, each member's drops, a loss
  sends all to (0, 0), every member in the fight's cooldown and echoed.

- **What the lich asks (report 039c)**: the trio wins it only with Greater Health Potions — its tank drinks 13–15 a win
  at every level from 30 to 42 in the stage's pieces, and without any potion the trio wins 0%; the bank held 50 on 11-28
  and `POTIONS` is off, so the fighters' solo steps drink them and nothing brews more.

- **The kit (task 042, A)**: the party's fight plays what a party wears — `healing_aura` (every 2 of the bearer's own
  turns the other members standing heal value% of their max HP; never the bearer), `splash_restore` (at the start of the
  bearer's turn, the other member that has lost the most HP gets value HP if it is under half its HP; one potion a proc,
  in `used`), `shell` (below 40% HP, +value res on every element through the hits of 3 own turns, once a fight, boss
  fights only — a solo fight against a boss too), two members' `burn` adding up; `lifesteal` and the boosts worked
  already; readings in `sim/effects.ts`. So the bank's 358 health splash potions, which the solo solves wear as slot
  fillers, heal in a party now (`check-third` case 6 takes them out of the bank). **`partyPlan(…, kit)`**: every member
  may also wear the kit (`party.ts kitOf`: a rune a merchant sells for gold, a potion the fleet's alchemy brews now —
  `brews`, the highest alchemy of those on — and the bank's potions), placed on each of the 2^n parties' solo-solved
  sets by `kitPass` (a member's rune, a utility slot, a potion off — one change at a time, kept when `kitBetter`: at the
  floor first, then the fewest units a win of potions nobody brews — the bank's greater health potions —, then the
  fewest seconds a win, `kitSec`: the fight, the slowest member's rest, a fall priced as a beaten fighter's way back —
  039's unread rule taken so —, the potions at their chain), the best party kept by the same rule. Only the table asks
  for it now (`scripts/party-kit.mts`, below): the party's step keeps what the members hold (the bank's potions are in
  their pools either way: for a party potions are allowed; `POTIONS` stays off for a fight alone — no kit in
  `fightOptions`). `partyCycle` is the party's seconds a win (the step's and the table's).

- **The table (task 042, D)**: `scripts/party-kit.mts --snap <events.json> [--boss a,b] [--levels 36,38]` (read-only, a
  few minutes) — the lich, the priestess and rosenblood against First, Fifth, Second now and all three at 36–46 with the
  kit: p, turns, each member's XP an hour there (the party's average level rounded down, its set's wisdom, over
  `partyCycle`) against its own pick alone (at that level in the bank's gear, at least its pick today), the previous
  row's sets rolled again where they do better (the solver's sets are solo solves, and a stage with no list can lead it
  to a weaker party), the runes and potions a win, what is missing (pieces with `gear.ts makeHours` for all three at
  once, runes with their gold, potions against the bank's stock with their brewing hours a win) and the first that pays,
  dated by the snapshot's last road. **The XP rule for a party** (docs `concepts/stats_and_fights`, read again in 042):
  every member's base and level penalty at the party's average level rounded down, its own wisdom on top — so ×0.7 at an
  average 6–10 above the boss and nothing past 10 (fightXp's rule as task 012 measured it, at the average): _zero_'s
  39/41/42 average 40 at the lich and make about 9,000 an hour each; 035's guard and `partyChoice` already read it.

- **The party's potions are kept (task 045, D; 043's road: 45 Greater Health Potions fell to 0 in fights alone)**: the
  fight potions of the list the fleet will use (`stage.ts partyPotions`: stage.json's `potions`, else 043's nine — the
  splash, greater health and health boost potions, the element boosts; the minor and plain health potions are not on it:
  031's rule) are taken by no fight alone, whatever `POTIONS` says — out of the planner's solo pools (`reach.ts soloQty`
  in `fightOptions` and `planRec`; `consumables.ts potionSet`'s candidates) and of an owned character's own fight solve
  (`exec.ts fightSetFor`: a train loop's hunt, an offering's, a task's); the party's solve puts the bank's back
  (`party.ts partyQty`, in its memo key). On the World of 14:04 on 11-28 Fifth's XP pick at 36 took 3 Greater Health
  Potions on 044's tree and takes none, at the same verdict; the lich trio still wears them (`check-carries` case 3).
  The mechanism checks whose fixtures leaned on those potions in a fight alone run with a list that keeps none
  (`potions: []`: `check-fighters`, `-gear-first`, `-market`, `-seconds`' invariant 3, `-bought`).
