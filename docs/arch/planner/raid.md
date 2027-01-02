# The planner: the raid

- A raid the stage lists, fought by a party of ours or several (`src/plan/planner/party.ts`, the runner `src/state/queue.ts runParty`);
  the party's sets, verdict and runner are `docs/arch/planner/party.md`'s.

## The raid's kit
- A window's worth (`party.ts raidStock`): the most fights a party of the raid's last three played windows (`Raid.played`, the
  journal's `window` records, over their `parties`) and one more × 1.5, no floor (a fight at least), at most `RAID_STOCK` 33; none on record, the last instance's minutes (start to `Raid.ended`) over its plan's a fight
  (`partyCycle`) × 1.5, at least `RAID_STOCK_MIN` 12, at most 33; none read: 33. Nothing held is thrown away.
- `party.ts raidKit(world, code, asks)`: a listed, read raid's kit plan — raidParty's members on a bank that holds the
  stage's listed runes to their count, of each potion of the party the fleet brews now (`partyPotions` ∩ `kitOf`) a window's
  worth for every member where less is held (33 fights in its own plan, `raidStock`'s in the asks'), a copy of each
  raid piece and the bank's other potions — in the asks' (`kitPotions`, `kitPieces`) none off the `potions` and no spawn's
  stock (`World.stocks`): banking them never changes what the kit asks; in what that holds, else with the merchants' runes.
  A World built for it is no source of another and wants no rune (`kitWorlds`).
- `party.ts kitPotions`: each potion that plan drinks — a window's worth (its units a fight, wearer by wearer, as
  `raidKept`; drunk on record, `Raid.drank`: the most a fight drank), what the fleet holds (bank, bags, worn) and its brewer
  (the highest alchemy on that meets its recipe).
- `party.ts kitPieces`: each raid piece it wears, the fleet's copies, its maker; short, a need as a potion's.
- Each potion with a brewer is the need of every worker that is on (`train.ts raidKitParents`, `docs/arch/planner/
  needs.md`); one with none is no need and the raid's why names it short of its window (`party.ts kitWhy`: "its kit: … 8
  held of 60 — brewed by nobody of ours"), and its pieces.
- The raid's choice goes on in what is held (raidParty): its step waits for no open need; an entry's fights are capped by
  the stock and what rides (below). "No potion is a need" stays for a fight alone and for a boss.
- The kit's potions and their chain's leaves are bought on the exchange where the rules admit it (`market.ts kitBuy`,
  `docs/arch/planner/money.md`), less what the bank's raw makes (`supply.ts rawMade`): while the Magic Apparition is away the
  splash's Magic Sap is a woodcutter's craft of the banked wood (`needs.md`), the wood a listed piece's planks ask kept first in the
  decisions — not in this line, which may ask a few sap too few while the planks wait.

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
  the raid (`raid:<code>@<name>`) nor for the boss on the set the raid's kept plan gives it (else the one it wears;
  `kill:<boss>@<name>`, its set and level: `party.ts raidHeldOut`) now or, the window shut, at its next opening (its kit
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
  raid's step pulls the others (`joinParty`). A call in flight is not dropped: it ends at its cooldown.
- Free at the pull (`decide.ts rank`, `pulled`): for every member of a party of the split in force (fighter or worker; the kept
  split's, else the one party's — `party.ts pullAt`, no solve), a listed raid's pull (`next` less `PULL_SEC`) is a date while the
  opening is ahead. A step with a long call (`cost.ts callSec`: a craft's, a recycle's, a training's batch) is cut to end by it,
  its reset and walks whole (`cutBy`: its units, a code's count, a training's runs, its sources and take) — a call over
  `SHORT_CALL_SEC` (60 s, its walks aside; a one-piece craft is not); where not a unit fits,
  or a training of no count outlasts it, it is not taken — the decision is made again with its target out until the date, three
  times at most, then the fallback's gather ("not taken before the raid's pull at 20:50Z: …"; a bank that leaves nothing else keeps
  the step as decided); a training of no code (a level's, a
  recycle lane's) and an items task (its crafts in one call) count long and are not cut. A step of short calls (a kill, a gather)
  is the pull's to drop. The cut reads the step's estimate (`CRAFT_SEC` a run), not the call as it starts.
- At the pull — its window open, or its pull come, nothing waited for — a member's tidy, delete and cut wait (`decide.ts`
  `pullNow`): a tidy taken there would leave the party's call to the next tick.
- `PULL_SEC` 10 minutes holds on the five-minute tick with two parties: the pull fires at most 5 minutes after its lead (the
  margin, the reset and the slowest member's way), a member is free by the date, and the slowest's reset and way with a rest
  still leave it on the tile before the opening.
- The runner (`queue.ts runParty` with `party.raid`): the raid's tile; the fight item has no count; before the opening the
  party waits on the tile and the leader's first call goes out at the opening's instant by the game's clock (`gameNow`); a 567
  in the window's first two minutes is a wait — again a second later in its first 10 s, then every 5 s (32 calls at most);
  after them a 567, the end passed or a read
  saying the instance ended ends the step for all ("the raid's window is over (…)", `queue.ts WINDOW_OVER`), no block of the
  boss, and its empty end no block or strike of the step (`state/planner.ts next`: "— not blocked: the raid's window closed"),
  a party that waited for a member included (a 567 reads the raid before the end; that read refused, its pool is 0 in the
  service's view — not open, still read every 5 minutes — until the next).
- What rides: the reset wears 100 of a potion and carries the rest of the take; on the tile a slot that would not last the
  next fight — under the member's potions a fight in the plan × `MARGIN` (`PartyItem.use`) — is topped up from the bag
  (`queue.ts topUp`), in the same breath as the others' calls; refused by the game, it rides as it is.
- Between two fights the party spends only what the next fight needs (`planner/party.md`, the runner); each fight's `party`
  record says its `wait`, the window's `raid` record their sum (`waited`) and the fights a loop with no wait fits (`fit`: each
  party's first call at the opening, the next at its cycle — the call to the slowest cooldown's end — to the pool's end).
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

## The raid's parties
- The search (`party.ts raidSplitSearch`, the runtime's alone — `state/planner.ts raidSplitCheck` on the five-minute tick): with
  `stage.json`'s `party.raidParties` 1 the one party below; else the best split of the characters that are on — fighters first,
  then workers — and free for the raid (no block now or at the next opening) into parties of two or three, `raidParties` at most; a
  party running the raid's step (two of its members on it in the World) is kept as it is.
- Each party is solved as the one party is (`raidParty` on its members), in turn on the bank the parties before it leave
  (`party.ts raidAfter`: the pieces their sets take from the bank, their potions and food for the window's fights, `MARGIN` kept, an
  entry and the ways back a member of the way's item, less what each member holds). The larger party goes first, a tie to the more
  damage on the whole bank. A party passes at the floor in what is held (a plan with a source: not 070's runes).
- A party's fights a window (`party.ts raidFights`): the most of the last three played windows (a party's share: the window's
  fights and potions over its `parties`) and one more — a loop that fits a fight more does not run dry at the old count and
  the record can grow —, none on record `raidStock`'s over 1.5; fewer where its potions on the bank it plays on pay
  fewer (`MARGIN` kept); a party that pays none is not fielded.
- The split that plays: the most fights a window, then the most damage a window, then `raidBetter`'s damage a second summed. One
  party fielded alone: the one party below (the stage's raid third) where it passes.
- The kit's split: the one that plays where it fields the most parties any split passes with; else, of those, the most fights on a
  bank holding every potion of the stage's list the fleet brews, then `raidBetter`'s damage a second (the potions at their price).
  So a second party the stock does not pay yet is asked its kit and its keys.
- The split in force holds still: the kept one (`World.raidSplits`, the running parties aside) stays while it passes and none plays
  more fights a window — never for a tie of fights; the kit's split likewise while it fields as many parties. The kit is asked for
  the split in force.
- Its solves are kept a content (the members and levels, the fleet's gear wherever it is, the potions held, the floor, the stage);
  a later party's solve by what its own bank holds. A call spends `SPLIT_SOLVES` (3) solves; the tick calls again on a World of
  now, the event loop free between (the first after the heartbeat's own checks), until none is left, so nothing blocks the service
  near `scripts/serve.mjs`'s `HANG_MS`; with `raidParties` 1 it searches nothing. The settled split is kept in the planner's storage (`raidSplits`: each raid's parties and the
  kit's) when it changes, with a raw line ("the raid's split (enchanted_fairy): First + Fifth + Second | Third + Fourth"); a new
  content's search leaves the kept split in force till it settles.
- `party.ts raidSplit(world, code)`, pure on the World: `raidParties` 1, or no split kept (`World.raidSplits`), the one party below;
  else the kept split's parties whose members are on and free, the running ones as they are, each on the bank the ones before it
  leave (`RaidSplit.worlds`); the kit's split likewise (`kit`, `kitAt`).
- `raidChoice`: `name`'s party of the split that plays, on its bank; its fights capped by the window's (`raidFights`) where the split
  has two parties or more (the next party's stock after it), its members' food without a unit twice.
- The kit's potions (`kitPotions`), pieces, `raidKept` and the keys (`keyWants`: every member of the kit's split its entry and ways
  back) follow the kit's split, each party in what is held on its bank (one party: its kit plan, `raidKit`, as before); the why's
  pieces and the kept plans the split that plays.
- The pull (`state/planner.ts raidPull`) calls every party: a fighter of it, else (workers alone) its first member; such a worker's
  own decision is the raid's step (rule `party`, ahead of its order), and it pulls the other as a fighter pulls (`joinParty`).
- Each party runs as its own step (its own key); the runner's rules hold party by party — a loss, the brake, the kit short, a
  member gone end that party, not the others.

## The raid's kept plan
- The raid's admitted plan in what is held (not the runes' plan) is kept in the planner's storage (`raidPlans`: each
  member's slots, rune and potions, its p, its damage a won fight, the time), one a party of the split (the first under the
  raid's code, the n-th under `<code>#<n>`; a party reads the one of its members): `state/planner.ts
  raidKeepCheck` on the five-minute tick stores `party.ts raidKeep`'s — a new plan when the sets change, else the time kept.
- A candidate at every solve, it stays the plan while the gate admits it and nothing is better by `RAID_KEEP` (3%) of its
  damage a second: between two decisions of a window the party keeps its sets.
- One that can no longer be worn (a piece or a rune that left the fleet, another party) is dropped, said once ("the raid's
  plan (enchanted_fairy, kept since 14:05Z) is dropped: …"); a level up keeps it. A piece the fleet still holds elsewhere (a
  hero wears it on another job, the party before took it — the fleet as it stands, not the bank a later party plays on) keeps
  it: not a candidate while away (`away`), not replaced by another plan (`raidKeep`), a candidate again once it is back.
- A boss's party plan has no kept plan and no kit candidate (`smallestParty`, `kitBetter`).
