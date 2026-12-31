# The checks: the party and the raid

The checks of a boss fought by two or three of ours and of the raid (`docs/arch/planner/party.md`, `raid.md`); how they run:
`docs/arch/checks.md`.

- `check-party` — the party's fight, verdict and solver on made-up fighters and bosses: a party of one is `simulate()`
  to the unit (expected and rolled); every actor's action is one turn; the boss strikes the highest threat (equal threat
  the lowest HP; rolled, a tenth on the lowest HP); a fallen member is passed over; a pair wins where one loses;
  `party.ts partyPlan` on `world-2026-11-28-0946.json` admits First and Fifth where First alone is not, no piece in both
  sets; `party.ts lowestThird` gives Second's lowest level for the trio. The bag in the plan's set (`party.ts bagIn`),
  on the raid's pull of 12-08 20:50 rebuilt on `world-2026-12-08-1507.json` (Fourth in his mining set, a bag of 207; the
  plan kept at 20:25 pinned from the journal's `step` records): his raid set holds the Obsidian Battleaxe (−25) — what
  rides fits a bag of 182 less the room kept, 10 fights (11 in a bag of 207 before), "in a bag of 182"; no obsidian
  piece to be had — every number as before; Fourth already in the set (182 as he stands) — not cut twice.
- `raid-bag` (a scenario) — 12-08's take on the mock service: Thursday's trio, Fourth with a pickaxe and a bag of 207,
  his raid set the axe, his take 302 Health Splash, 1 Greater Health and 2 Enchanted Potions (202 and the ways in into a
  bag of 182): the reset takes the two Enchanted Potions first, then 179 splash (a unit of room kept); he walks in by
  his potion with room in the bag and the party fights; no end on a full bag.
- `raid-reason` (a scenario) — the planner on for three members re-attached at boot to the raid's step, no way in and
  the purse at 0: the party ends for all with its reason; each member's `end` record and block say "ended empty: the
  raid's purse is spent: …", the third strike's block for everyone too.
- `check-party-kit` — the kit (`world-2026-11-28-1404.json`): the aura heals the others, not its caster; a splash potion
  heals the member that lost the most, under half its HP, one a proc; shell against a boss only; the kit admits the lich
  trio its pool does not, with the aura rune (a healing rune there loses); `POTIONS` off: no kit potion alone.
- `check-party-step` — the party's step (`world-2026-11-28-1404.json`, `ROLES_039B`, Second at 30, the lich trio's
  pieces listed): the first kill (rule `party`) with each member's share, set and key, the same from another member;
  after it the lich on ~20 splash a win is no member's pick, its potions paid (each fights alone); none at 45 or blocked;
  the forward model pulls the members.
- `check-farm` — `world-2026-12-13-1257.json`, nobody running, Rosenblood's first kill done, a scratch stage 5 with `party.third`
  ["Second", "Fourth"], `raidThird` "Fourth" and take_her_down listed: the farm (rule `farm`) at the priestess with both, each
  third's XP an hour, Fifth on its training; the thirds at 50, no listed drop: none; the thirds at 45 and life_lover listed: the
  lich at 0 XP; Second on a spawn's trip: left out; the raid's window: the raid's party as with `"third": "Fourth"`; a name: no
  farm; the farm's potions (`farmPotions`) a need of Third's after the raid's kit and the kitchen (rule `farm-kit`); a potion
  under a win's worth (1 Fire Res Potion): the farm plays with fewer, its potions asked those of the plan it left. The copy of 12-14 09:41 (`world-2026-12-14-0941.json`,
  the stored blocks off): Second inside its offerings (`World.inside`) — the next party, its why naming it; Second inside and
  Fourth on a spawn's trip — First's own work, "the party (…) waits: Second is inside its offerings, Fourth is on an event's
  trip"; 05:07's World (Fourth in a cloak, two banked, the lich and the priestess blocked as then): First, Fifth and Fourth at
  Rosenblood, a cloak each at the door and the resets taking the plan's two, a set that wears the cloak taking no second; one
  banked: "… waits: the cloaks: Cultist Cloak: First, Fifth take 2 from the bank, 1 there".
- Scenario `party-left` — four trios at the lich, their farm steps the planner's (seeded, re-attached at a restart): the leader
  handed back after a fight — "A1 left the party — handed back"; a member inside a long offering — "B2 left the party — inside
  its offerings for 10 min"; a leader whose way in is short (its key; 05:07's cloak) — its item skipped, "C1 left the party —
  its step ended (empty: …)": none blocks the lich or the party; three weak members — the gate under the floor blocks the lich
  for each, 24 h.
- Scenario `farm-offering` — Ann leads Ben and Cy at the lich while the day's offerings hold Ben and Cy (about 4 and 8 min):
  the leader's stall clock stands while a member is inside, no stall, no block; three wins once Cy is back, every step done.
- `check-farm-raw` — the copy of 12-22 12:55 (`copy-2026-12-22-1255.json`: three Cultist Cloaks on two gatherers and a fighter,
  none banked): each gatherer's next set does without its cloak (a banked Mithril Platebody), then the farm plays Fifth (its own),
  Second and Fourth; 124 eggs and a brew kept a day (`World.brews`): the kitchen cooks only what is over it (39 runs, not 62); a
  begun belt at the Sandwarden (Greater + Small) gives way to one sooner by more than its own making (40 or 400 each held: its
  trips behind the fare are the slower); a drop ask kept a day (`bank.ts keepDay`).
- `check-champagne` — the Champagne (`world-2026-12-30-0000.json`, five totems, a_peaceful_island listed): a `merchant` line with a
  count buys 600 for 600 dust and no gold (keep 500: 466), the merchant down changes no decision; 100 bottles and no line — no fight
  alone, task's fight, raid or farm takes one; `alone.sandwarden` naming it — Fifth's step takes them (99.5%, 585 s), its task's
  fight none, the raids unchanged, the Empress's trio only where `party.farm` names it; none banked — planned without.
- `check-party-third` — `world-2026-12-02-0900.json`, Fourth the stage's third: the trio, Fourth a worker pulled on the
  road; no third, no party (without the party's restore and boost potions); 2 keys: it waits; without the splash and
  boost potions, at a floor of 99.9% (below it the bank's potions carry the trio, task 072), the runes bought one by one,
  then worn; gold short: it waits, the exchange's purchase wanted; `party` parsed (`"third": []`: no third, no line).
- `check-raid` — `world-2026-12-02-0900.json` with one Healing Aura Rune banked, stage 4 naming Fourth the third and
  listing the Enchanted Fairy, a read of it assumed: against the Pixie a member standing at turn 100 wins and the damage
  is the HP the boss lost, typed `boss` the same sets lose; a restore or splash potion one unit a proc, a raid's fight as a
  boss's; the XP on the damage (847 at 10,125 and an average of 43) and `xp.ts raidDamage` back; `party.raids`
  parsed, an unknown code left out; the queen's `group` and `raid` gates; not listed, not read or outside the pull: the
  decision as without; at the pull the raid's step (First, Fifth, Fourth; its why; its potions over the fights; a fare a
  member), an hour before none, open its pool; the bank's gold or the window's purse short of an entry: no raid, the why;
  no third: no raid; without the rune at an 85% floor: wanted outside the window, bought as soon as its gold is there.
- `check-raid-way` — the same fixture, the two first kills done, stage 4 naming Fourth the third (and listing the Enchanted
  Fairy, read, where a case says so): two aura runes and Greater Health ×18 — the party's step (the lich: the priestess
  on her splash pays no member's pick) drinks no Greater Health, its potions a win priced in the why, each take its potions
  over the kills, the kills a chunk within the stack's cap; one aura rune — the priestess's plan wears its potions where the
  bare sets are under the floor; listed — the raid's window of potions kept from the
  boss's pool; the brewer's need (Third; the party's potions laid in): its first trip by the fare, the why, closed at 13,
  open at 8 in flight and by a potion then, none unlisted; the salmon no step's purchase (the stock's), the mushroom never bought, the brew; the fare
  ahead of a wanted rune (an 85% floor); at the pull with 13 potions each take an entry's potion and its ways
  back, no gold; none and the purse at 0: the raid waits and says so; the purse at 15,000: the fare.
- `check-salmon-stock` — the same fixture, the Enchanted Fairy listed and read (Third fishing 31, no salmon banked), the
  salmon's reference 5 trades at 2: an order of 100 — 50 bought by the nearest worker in no party (Fourth, by the mine's way
  up; with Fourth in a party, Second); an order of 30 — 30 bought, then 20 still wanted, "Salmon ×20 wanted: no sell order
  stands"; 30 held — nothing, 20 — 30 wanted; the fishing holder at 40 or no raid listed — no stock; an ask of 3 or 2
  trades — the wanted line says which; no step buys it, no merchant sells it, the brew from 7 banked; the second aura
  rune wanted (one held, two listed) — 25,000 banked buys the 50 beside its reservation, 5,000 (the floor) does not.
- `check-raid-kit` — the same fixture (the first kills done, Fourth the third, the Enchanted Fairy listed and read where a
  case says so): Greater Health ×8, the kit's other potions laid in — the kit's need opens for the workers, the brewer
  Third's ("×425 … 8 held of 433 (a window of 33 fights)"), the eggs the fastest worker's hunt (not the cooking holder),
  eggs banked the brew with the bank's glowstem, no fighter's; closed at the whole and unlisted, open one short of it;
  Third at alchemy 30 — no need, the raid waits and its wait names it; `party.runes` 2 with one held — wanted, its gold
  kept, bought by the kit plan's wearer, the way in's fare first; two held — none; no `runes` — 070's rule (85% floor); a bad code or count reported and ignored; the pick test — the priestess on her
  splash is not the party's, the lich on one boost a win is. On `world-2026-12-06-1027.json` (task 089): the windows of
  12-03 and 12-05 on record — a window of 14, the line says why; none — 33; 200 Minor Health and 100 Health Potions
  banked (the emperor's stock, off the `potions`) — the kit's asks unchanged.
- `check-raid-proc` — Thursday's trio (`raid-2026-12-03.json`: base stats, the kept plan's slots, play's stacks of the two
  fights of 12-03) and the 09:00 fixture (the first kills done, Fourth the third, the Enchanted Fairy listed and read, open
  where a case says so): the tank's restore one unit a proc in a raid's expected fight, as a boss's party fight counts; a
  fight alone (31 vs the lich) and a boss's party fight (0) as before; Thursday's replay — each member's units a fight
  within a quarter or one unit of play's (23.5 against 21 and 24, 12.9 against 13 and 17, 0.8 against 0 and 2); the raid's
  why names the tank's units; Greater Health ×14, no egg — the need asks 33 × the plan's units less 14, the eggs hunted by
  a worker, open one short of the whole; 400 of the dearest drinker's potion — its take past a stack, the fights capped by
  the 400, a bag of 100: the cap and its why; 12 left in the window — the raid waits, "the kit: 12 Greater Health Potion
  held, a fight drinks 13", each its own step; another take and three Enchanted Potions — back in by the potion; the
  kit's purchase (`kitBuy`): an egg order at a fair ask bought by Fourth (100), the hunt 1,200 kills shorter; an ask over
  1.25 × the median — the wanted line; no order — "no sell order stands"; Greater Health at 10 bought against its chain,
  at 5,000 "more than to make"; bass still rule 1, never the kit's.
- `check-raid-hold` — `world-2026-12-02-1519.json` (the live World of 15:19 on 12-02: one aura rune, Greater Health ×8,
  no Enchanted Potion), stage 4 naming Fourth the third and listing the Enchanted Fairy (read; open with 13 potions where a
  case says so): two runes at a 90% floor — the held search under it (86.5%), the kit's sets held: the raid passes on the
  candidates, asks no rune, its why names where the plan came from; the plan kept and a second decision with the four
  boosts laid in (where the solve alone ends on other sets): the kept sets, "kept since …", the step wears them; a kept
  plan whose piece is gone: dropped, said once; a kept set one swap from the best, a little worse, stays (`RAID_KEEP`); no
  `party.runes`, one rune, a 90% floor: a candidate passes, no rune asked, `partyWants` none.
- `check-raid-pieces` — `world-2026-12-04-1240.json` (the live World of 12:40 on 12-04, Fifth at 50: stage 5 in force),
  the Air Res Potion listed: the kit plan's tank (First) takes it, its boost off; the Water Res Potion, worn by nobody;
  `snakeskin_armor` on `party.raidPieces` — the kit plan wears one copy on First, every worker's need (made by Third,
  "×1 … 0 held of 1"), its bill crafts it and buys the jasper, no fighter's, the why names it, banked closed; banked with
  the window's stock and the plan kept — the raid's plan wears it on First or not at all, every pool leaves it out, no fight alone and
  no boss's party (the lich) wears it, the tidy keeps it; the field left out — in every pool, no need, the tidy as before;
  a bad code or a non-list reported; listed with nothing banked — a fight alone and the lich's plan as without.

## The raid's scenarios (the fake: `docs/arch/scenarios.md`)
- `raid-window` — the raid's step: each member pays the 5,000 toll and stands on (−4, 10); no fight before the opening;
  a win, a loss (every member fetches its fare and walks in again), wins until the pool is empty, then the window's end
  ends it for all, no block; each `party` record with its damage and the potion stacks before and after; the
  rewards read after the end, claimed once the party is over (8 coins, a bag of gold opened); the window's `raid` record.
- `raid-purse` — the window's purse (20,000) cannot pay the way back in after a loss: the step ends for all, the why,
  no fare fetched, no block.
- `raid-potion` — the raid's way in by the Enchanted Potion, the purse at 0: each member `use`s its entry's potion from
  the bank and stands on (−4, 10) before the opening, no transition; a loss — each uses its spare at (0, 0), back on the
  tile, the step goes on; a second loss with no spare and none banked: the step ends for all with the why, no block; six
  `spend` records `way`.
- `raid-key` — the Sun behind its key: each walks in on a key (one from the bank); a loss — Ann on its bag's spare, Ben and
  Cy on the bank's last two; a second loss, none left: the step ends for all, no block, no gold, nothing put back.
- `raid-rides` — Thursday's trio (`raid-2026-12-03.json`) in the raid, First's take 400 Greater Health in a bag of 420:
  its reset wears 100 and carries 300; forced wins drink 22 a fight; on the tile the slot is topped up from the bag each
  time it falls under 50 (66 four times, then 36); after 18 fights the gate falls under the floor where the stacks whole
  pass — the step ends for all, "the kit: 4 Greater Health Potion left, a fight drinks 24", no block.
- `raid-refused` — as `raid-rides`, every `equip` of First's refused (491) after the first fight: the top-up refused once, said,
  no pause; the slot rides as it is until it no longer pays, then the same end ("the kit: 0 … left"), no block.
- `raid-loop` — two parties (Thursday's trio and its copies) on the Fairy's tile before an 818-s window, forced wins of 200 s:
  each tank ends a fight at half its HP, a struck member every second one, splash drained 30 a fight (the plan's 30): each
  party's first call within 1 s of the opening, each next within 1 s of the cooldown's end where no member calls, within 4 s
  where some eat or top up (one call each, side by side); no rest; a top-up only under 36 (a 40 rides on); five fights each,
  all that fit; each `party` record's `wait`.
- `party-loop` — a boss's party (the lich), each with Cooked Trout: six wins of 134 s, the tank at half after each — one `use` a
  meal, no rest, no 499; the seconds a win 137 (two calls on 138: 140).
- `check-raid-windows` — the windows of 12-25, 12-27 and 12-28 (`raid-windows-139.json`: the live records' cooldowns, HP and
  stacks, the raid sets, base stats) played through the loop (`sim/monte.ts partyNeed`, the tank eating whenever below
  full): 7, 6 and 10 fights where 6, 5 and 8 were played; each fight started below full HP with its forecast there. 4: a
  member's food (`consumables.ts memberFood`, `world-2026-12-12-2120.json`) — its loss under every heal held: the least heal.
- `raid-brake` — the same trio, its potions in hand, loses three raid fights (forced): each member back in by an
  Enchanted Potion from the bank after the first two, the third is the brake's — the Pixie blocked for each member
  ("the brake vs Pixie: …"), no "the kit:".
- `raid-parties` — two parties at the Sun in one window: Ann, Ben and Cy (Ann leads) and Dee and Eve (Dee leads), each its own step,
  the bank's seven keys an entry each and then a way back; both on the tile before the opening and fighting from it. Dee's: a
  loss (back in on the bank's last two keys), a win, a loss — no key left: that party ends alone, no block; Ann's wins on until the
  pool is empty and ends with the window. The window's tally: both parties' fights and wins, two parties, seven entries by key;
  the keys spent member by member. With no rewards' time read (`late`), the rewards claimed before the window's read: its record
  counts the claim's coins and bags and `parties` 2.

## The raid's split
- `check-raid-parties` — on `copy-2026-12-26-1220.json` (the stage as on 12-26, `raidParties` absent), each raid 5 minutes before
  its opening, the split searched over Worlds until none is pending: the Fairy — two parties, each at
  the floor in what is held, disjoint, each member's raid choice its party's, the takes within the bank and the takers' bags, no
  piece worn past the fleet's copies; the Sun on the stock as it stands — one party, today's (First, Fifth, Fourth); the Sun with
  each listed potion 400 and ten keys — two parties of five, each take its key and way back (2 each, 10), `keyWants` five members;
  `raidParties` 1 — First, Fifth, Fourth, its plan `raidPlan`'s, no split; the Fairy's party of workers (Third, Fourth; that split put in force) — Third's
  decision its raid step (rule `party`), Fourth's none, First's the raid with Fifth and Second. Free at the pull: each member of
  the Fairy's split 10 minutes and 39 s before it (600 raw scorpion meat banked) — a long call ends by the pull, the cook's bagful
  cut; `cutBy` alone (200 runs of 1,080 s to 600 s: 104; 39 s: none; a tidy's codes); the kit's worth by the record, no floor;
  the kit laid in, a split in force kept on a tie, left with a member off; a kept plan's piece on another hero keeps the plan, a
  piece gone from the fleet drops it.
- `raid-pull-free` — three parties at the Fairy: the second's worker crafts 200 Cooked Salmon cut by `cutBy` ten minutes before
  the pull, its call ends by it; both parties fight from the tile at the opening; the third waits for a member in 500 uncut runs
  until the window closes — no block, no strike ("— not blocked: the raid's window closed").
- `raid-over-strikes` — at boot, a raid's strikes whose window-over block ran out or was pruned are 0 (saved alone); another
  target's stand.
- `raid-read-retry` — the boot's raid read refused (429): read again 60 s later, then at the poll's pace.

## The Empress's farm
- `check-empress-farm` — on `copy-2026-12-26-1600.json` (the Empress killed; secrets_in_the_sand and the bag listed, `party.farm`
  her stage's potions less the Enhanced Health Splash), her sets searched over Worlds until none is pending (`farmSearch`): the bank
  as it stands, the raids listed — none kept; the raids and magic_power off, a third aura rune and the potions laid in — First +
  Fifth + Second among the kept, a capped fighter's step the farm with a kept party at the floor, every take inside the line; its
  take a stay's (potions past a stack, kills past a stack's, each bag holds it); from home the boat and a key each, from the
  island's bank the key alone; the line absent — none of the island's `alone` potions; 300 coins — Fourth buys the bag (from home
  the boat's fare withdrawn first), 240 and no key — none (the keys' coins kept); the forward model's codex pages a roll a member;
  no key and 50 coins — no farm, a third buys the keys at the trader (rule `farm-kit`), from home with the fare.

## The party's tables
- Both read a World snapshot (`--world`, the newest under `logs/world/`; `--snap` lays a live `/events` snapshot's
  characters, bank and bags over it), write nothing, make no request; run with `node --import tsx
  --experimental-webstorage --localstorage-file=<scratch>/p.db`.
- `scripts/party.mts [--world] [--snap] [--boss a,b]`: each boss (the lich, the goblin priestess, rosenblood, the
  duskworm) against the pair (First, Fifth) and the trio (with Second), now and all three at 35, 40 and 45 — p against
  the floor, turns, the Cooked Trout a win, each set; then Second's lowest level for the trio where the pair fails.
- `scripts/party-kit.mts --snap <events.json> [--world] [--boss a,b] [--levels 36,38]`: the lich, the priestess and
  rosenblood against the trio now and at each level (36 to 46 by twos), with the kit: p, turns, each member's XP an hour
  (the average level, its wisdom, over `partyCycle`) against its own pick alone, the previous row's sets where better,
  the runes and potions a win; then what is missing (pieces at `gear.ts makeHours`, runes with their gold, potions with
  their brewing hours) and the day each boss first pays, from the snapshot's last road; it reads `stage.json`.
