# 139 — A raid's window used whole: the report

Start: `2ff5cf8` (the top of `rework` when the task began: `99500e0`, 138, plus the chat's notes). A, B and C are in; D is said
(the cause found is not a rule's line) and its first half is measured.

Read from the live folder, never written: the raw logs of the windows (`logs/raw/2026-12-24…28/20.log`, `21.log`), the journals,
`logs/world/2026-12-26.json`, `2026-12-28.json` and `2026-12-29.json` (the next morning's World of each window), and
`logs/board/counters/intervals.csv`. No request was made to the game and no storage copy was needed. `stage.json` was read, not
edited. The Fairy of 12-29 has not happened yet (21:00 UTC tonight), so A has five windows, not six.

## A — where a window's seconds went

A party's fight has **one cooldown for all its members**. Each `party` record shows the same `cd` for every member: 162 s on the
Sun and for Fifth's Fairy pair; 172 s for First's Fairy trios (12-26, 12-27); 174 s on 12-24. The chat read 12-27's 172 s as Fourth's
alone. It was the whole trio's.

"Gap" below is the seconds from the slowest member's cooldown end to the next fight's call. The call is the leader's note
"the raid fights …"; its answer comes 0.5–1.1 s later. "Fits" is what a loop with no wait would play: the first call at the
opening, then each call at the cooldown's end plus the answer's way.

| window | party | first call | each next call: gap and what filled it | played | fits | board, same window |
|---|---|---|---|---|---|---|
| Fairy 12-24 (495 s) | First + Fifth + Fourth | +4.2 s | 8.9 s: Fifth rests 115 HP (no food), Fourth eats 1 and rests 23 · 13.7 s: Fifth rests 173 · 13.7 s: Fifth rests 115, Fourth eats and rests 23; the 4th call +9.0 s past the end (567) | 3 | 3 | Fox___ 4; Turbofish, hunter2, _zero_ and others 3 |
| Sun 12-25 (1,019.8 s) | First + Fifth + Fourth | +4.9 s | 6.8–8.2 s each: First's two `use` calls (1+1 or 2+1); two top-ups in the same breath; the 7th call +2.0 s past the end (567) | 6 | 7 | Turbofish 6 + 6, Fox___ and uaprsf 6, hunter2 5 |
| Fairy 12-26 (495.4 s) | First + Second + Fourth | +1.9 s | 6.9 s: First's two `use` calls, Second eats and rests 2 HP · 8.0 s: First eats and rests 61, Second the same | 3 | 3 | Fox___, Turbofish, _zero_ and most 3 |
| Fairy 12-27 (487.9 s) | Fifth + Second | +4.1 s | 24.5 s: Fifth's "eat" note 7.8 s after its cooldown and its `use` answered 10.3 s later — the service slow, not the loop — then a second `use` · 7.0 s: two `use` calls, a top-up | 3 | 3 | Myoto, Turbofish, _zero_ 3 |
| | First + Third + Fourth | +35.7 s (Fourth not on the tile) | 67.2 s: Fourth (625 of 1,650) rests 1,025 HP, 63 s; First two `use` calls · 50.3 s: Fourth rests 761, 47 s; the 3rd call +10.2 s past the end (567) | 2 | 3 | |
| Sun 12-28 (666.4 s) | Fifth + Third + Fourth | +0.7 s | 6.9 s: Fifth's two `use` calls · 7.2 s: Fifth's `use` ×2 and a 60-HP rest · 47.7 s: Third (958 of 1,550, no food) rests 592, 39 s, then tops up 45 · 68.3 s: Third rests 998, 65 s; the 5th call at 21:13:00.4 (567) | 4 | 5 | Turbofish's pair 5 (Jade + Turbofish), its trio 4; Fox___, TheCarriedOne, _zero_, aropan 4; hunter2 3 |
| | First + Second | +4.1 s | 6.9 s and 7.0 s: First's two `use` calls (a top-up beside one) · 22.2 s: First eats and rests 313, 18 s · after the 4th fight First rests 785: its 6 Hellhound Meat were gone (2 a cycle), "First ran dry" at 21:12:13 | 4 | 5 | |

Five windows, 21 fights played; a loop with no wait fits 26. Corrections to the chat's reading:
- The first call is on the waiting tick: 0.7–4.9 s after the opening, 35.7 s where a member was not on the tile.
- Every meal took two `use` calls (the units under the deficit, then one more for the rest), or a `use` and a rest of the last HP.
  On the Sun that cost about 3.4 s a cycle. On 12-28 the tank had eaten its 6 meats after three cycles.
- The long gaps are the rests of members that held no food: Third on 12-28 (39 s and 65 s), Fourth on 12-27 (63 s and 47 s), Fifth on
  12-24 (8–11 s). Fifth's 12-27 cycle 1 (24.5 s) is the service being slow for 18 s, not the loop.
- The chat's 12-28 cycle of 169 s is right where the tank ate (cooldown 161.7 + two calls). Its 210-s cycle is Third's rest and
  top-up (47.7 s past the cooldown).
- A member's first call after a fight went into its cooldown (a 499); the client waited the seconds and sent it again (+0.3 s).
  This cost no time on the clock, only calls.

## B — the loop between two fights (`queue.ts runParty`, a raid's and a boss's alike)
- **The first fight.** The leader, ready before the opening, sleeps to the opening's instant by the game's clock
  (`lib/util.ts gameNow`: this machine's clock plus the echoes' skew, which is the game's `started_at` less the arrival). That
  estimate runs late by an answer's way back, never early, so the call reaches the game 0.1–1 s after the opening. A 567 in the
  window's first two minutes is a wait as before. It is retried a second later in the first 10 s, then every 5 s: 32 calls at most.
- **A member on the tile at the opening — Fourth's 33 s (run `venb`; 134 was in it, commit `60678e7` holds `398e60d`).** At the pull
  (20:52:40) First, Third and Fourth were on the Corrupted Owlbear's trip (an interrupt). The pull dropped First's step. First's new
  decision took a bank **tidy** (rule `tidy` goes before every rule), not the raid. The raid's step, which pulls Third and Fourth, came
  only on the next tick, 20:57:32, 2.5 min before the opening. Fourth's reset and way in took 2 min 43 s, so it stood on the tile at
  21:00:33. Closed: at its raid's pull (the window open, or its pull come, nothing waited for) a member's tidy, delete and cut wait
  (`decide.ts pullNow`).
- **Food in one call.** The HP a member lacks is eaten in one `use` of the units that cover it (`consumables.ts coverOf`; `exec.ts
  healOnce` `whole`): no second call and no rest for the last HP. Off the tile and before the opening a member still heals to full,
  in one call.
- **No rest inside a window while the bank had food.** Every member's take holds food (`consumables.ts memberFood`, for a boss's,
  a raid's and a spawn's party alike): the pool's best food its loss a fight covers, else the least heal over it. Third and Fourth had none because `poolFood` takes only a food whose
  heal is at most the member's mean loss a fight (a 600-HP meat against about 400 for a member struck now and then). The units are
  fights × ceil(its mean loss in the plan's rolls ÷ the food's heal): a meal is one `use` of whole units, so the take counts them a
  fight (ceil(fights × loss ÷ heal) left 12-28's First with 6 meats for 4 meals of 2). Counted with the others' food (no unit twice),
  as the tank's, within the bag's room and the stock.
  On the 12-29 World Fourth's Sun take now holds 5 Cooked Chicken. A rest stays what a member does with no food left.
- **Only what the next fight needs.** Today's gate reads every member at full HP (`stats.ts currentStats` sets `hp = max_hp`), and
  it still does for the end and the brake. The meal is decided on the HP the members stand at (`sim/monte.ts partyNeed`, each
  member's `Fighter.hp`, task 090's HP in hand, which the party sim already honours).
  - **The tank keeps its food: one call, every cycle it is below full.** Its forecast below full cannot be trusted to rank fighting on.
    The Sun's hits *on the party* are read right: all 24 of 125 and 33 of 133 misreads in "sim check" are the boss's Sun Shield
    halving the first hit of each member's turn (18 + 15 "Sun Shield reduces" lines in the pair's fight = its 33). But the forecast
    rises when the tank starts low: 12-28's pair forecasts 89% at full and 99% with First at 58%. The cause is the boss's first hit
    and its 220 burn going to the member lowest in HP (Third on 12-28's fourth fight), and the restores drunk sooner. A tank fought
    low draws them. That is a model effect, not a gain to play on, so the tank eats to full in one `use`.
  - **Another member eats only where the party needs it.** The party (the tank healed) must hold the floor, its win within
    `NEED_MARGIN` (1 point) of its forecast at full HP, and each member's falls within a point of its own there. Otherwise members eat
    one by one, the one whose meal leaves the least short first. The margin: a lost raid fight costs a key, the walk back and a fight
    of the window (~300 s of three heroes); a member's fall costs its way back; a boss's loss costs its keys. A `use` costs ~3.4 s, so
    a point of p is about where a meal pays. The falls term matters because a raid is won by a member standing at turn 100: a party
    can "win" while a member falls. Members eat side by side, so with the tank eating every Sun cycle the others' meals cost no time.
  - On the three windows (`check-raid-windows`), Third at 958 and 552 of 1,525 on 12-28 fights as he stands (97–98% against 97% at
    full, 0% falls either way). Fourth at 625 of 1,625 on 12-27 eats; at 889 he fights on (99% against 100%).
- **A top-up when the stack would not last the next fight.** The threshold is the member's potions a fight in its own item's plan
  × `MARGIN`, a stack at most (`PartyItem.use`, from the plan's `use`; a spawn's party item carries it too), not `SHORT_STACK`. It goes
  out in the same breath as the other members' calls. A party item from before this (no `use`) keeps the 50. A stack under 50 runs
  out in some of the gate's rolls, so where the gate then falls under the floor, every member with a slot under 50 and units in its
  bag tops it up as before (`fullTop`) and the gate is rolled again; only then does it end the step.
- **Side by side.** On the tile each member's call goes out when its own cooldown ends (`loopkit.ts waitCooldown`: none into it, no
  499). The leader looks every 200 ms, not every 5 s, and fights the instant the last member is ready.
- **The record.** Each `party` record has `wait`: `s`, the seconds since the slowest member's cooldown end (a raid's first fight:
  since its opening), and `who`/`by`, the calls of the member whose last call ended last, by kind (`use`, `rest`, `top-up`, `way`),
  plus `lag`. A party key that comes back (a boss's next step, the raid's next window) starts a fresh clock: a raid's never before
  its opening, a boss's no older than 30 min. The window's `raid` record has `waited` (their sum) and `fit` (the fights a loop with
  no wait fits). The digest's Fights part shows a line per window with both.
- A loss stays an outcome and the brake is unchanged. Nothing plays under the floor: the gate still reads full HP, and a meal is
  skipped only where the forecast as the party stands holds the floor.

## C — the take
`raidFights` is now the record and one more: the most of the last three played windows plus one. It caps a party's fights in
`raidChoice` (two parties or more) and sizes `raidAfter` (the bank the next party plays on). The kit's window (`raidStock`) is
(the record + 1) × 1.5. Where the bank pays fewer, the take is fewer, as before. On the 12-29 World the Sun's `raidFights` is
7 (6 on 12-25, 4 on 12-28), and its kit's window is 11 fights ("a window of 11 fights: 6 the most of the last two, one more"). The
kit then asks 176 Enhanced Health Splash (66 held), 271 Health Splash (325 held), 22 Health Boost (36), 11 Fire Res (271) and
36 Greater Health (883).

## D — the Magic Sap
**A bid is not what is missing.** With the chat's line `"magic_sap": { "max": 400, "count": 100 }` on stage 5's `bids`, every
worker's decision on the 12-29 World says "Magic Sap: the need has closed — 116 held (116 of them the bank's raw makes) of the
stage's count 100". The bank holds **1,748 Magic Wood**, and the sap is a woodcutting-35 craft of 15 wood. That is 116 sap, or 232
Enhanced Health Splash, more than the kit's 176 (the task's 222). Second (woodcutting 50) and Fourth (35) hold the woodcutting lane
and could make it.

**What stops it:** `targets.ts sourceFor` takes a material's field source and "never a craft". The sap's field source is the
Magic Apparition's tree (an event, down), so the potion's supply asks the sap on the market ("Magic Sap ×78 wanted: no sell order
stands"). The craft of the banked wood is never considered.

What the repair takes:
- (1) In `inputsOf`, a material whose field source stands behind an event and that a woodcutting or mining craft makes is that
  craft's input. Only `magic_sap` in the catalog is both. I tried this: the splash's inputs then carry the sap as a craft.
- (2) The craft must then become a woodcutter's step. The brewer (Third, woodcutting 21) cannot make it, and on the 12-29 World
  no worker got a sap or splash candidate. The supply opens a craft input through the bank only for the decider's own crafts.
- (1) alone changes nothing in play, so it was taken back. (2) is a task of its own (the needs' flow to another worker's craft).

The rest of the bullet:
- A bought or banked sap takes nothing off magic_harvester's count. The achievement counts the game's gathers (`gathering` on the
  magic tree), never a held unit.
- What the Sun plays on 12-30 with 66 Enhanced Health Splash held (the 12-29 00:00 World at the pull, 20:50 UTC): the split search
  (`raidSplitSearch`, run to its end) fields **one party, First + Fifth + Fourth, 3 fights** (p 0.998). The Enhanced Health Splash
  caps it: Fourth's 46 and First's 4, `MARGIN` kept. No split plays more: no second party is paid on the bank the first one leaves.
  Second's pair drinks 32 a fight. With the sap made from the wood, the 232 potions would pay both parties a window.

## The fights a window to expect
On the Sun a cycle is now the cooldown 161.7 s, an answer's way ~0.7 s and the tank's one meal ~3.4 s: **165.8 s**. A party fits
floor(pool ÷ 165.8) + 1 fights, given the potions:
- an **11-minute pool** (666 s): **5 a party** (the 5th call at 663 s, 3 s inside), so 10 with two parties where 8 were played. It
  still turns on single seconds: one more wasted second per cycle loses it.
- a **17-minute pool** (1,020 s): **7 a party** (the 7th at 995 s), 14 with two parties.
- The Fairy at ~488 s: 3 for a pair (cycle 165.8) and 3 for First's trio (cooldown 172: cycle 175.8, where it played 2).
All of these hold only with the potions for them. On today's stock (above) the Sun of 12-30 is one party's 3 fights.

## Proof
1. `raid-loop` (new, the fake): two parties on the Fairy's tile before an 818-s window; tanks at half after each fight with food in
   hand, a struck member with food, splash drained 30 a fight (the plan's 30). Each party's first call within 0.1 s of the opening.
   Each next call within 1 s of the cooldown's end, or 3.2 s where members ate or topped up (one call each, side by side). No rest.
   A slot at 40 rides into the next fight and is topped up at 10. Five fights each, all that fit. Each `party` record's `wait` matches
   the gap. **Red on the start** (`src/` of `2ff5cf8`): 4 fights where 5 fit.
2. `check-raid-windows` (new; `scripts/fixtures/raid-windows-139.json`, from the live records): the loop's fights against the
   played — **7 / 6 / 10 where 6 / 5 / 8**, asserted exactly. For each fight started below full HP, the forecast there (its win and
   the member's falls) against full is listed (above, under B). Its case 4 checks `memberFood` on the World of 12-12: a loss under
   every heal held gets the least heal over it (Cheese, 150), where `poolFood` gives none.
3. The take on the 12-29 World (scratch probe; the World is the live snapshot, not copied in): `raidFights` 7, the kit's window
   11, the asks above. The 12-30 take is capped by the potions at 3 fights, so the "one past the record" does not bind there.
4. A boss's party (`party-loop`, new, the farm's lich step with food in every take): **a win's seconds 140.3 on the start** (two
   `use` calls a meal, +6.3 s) **→ 137.2 now** (one call, +3.2 s), against a 134-s cooldown. At the Empress's ~550 trio wins that is
   about 28 minutes of three heroes. Where a take holds no food (the scenario `farm-offering`), the tank rests as before.
5. D's bid: not made (see D). The probe shows the line's decision ("the need has closed", the bank's raw).
6. `s9-decisions --compare` (base: `2ff5cf8` in a scratch worktree): **218 of 225 rows identical**. The seven that move are all
   C's — the kit's window, the keys' ways back and the potions kept above the raid's next window, each one fight larger:
   - 12-12 21:20 Second: its free hours' combat → Maple Sap for the Fairy's Air Res, "10 held of 11 (a window of 11 fights: 6 the most
     of the last three, one more)"; Third: its fallback → that Air Res brewed.
   - 12-14 21:10 First and Fifth: the same Milk Bucket kill; the Grimlet's belt asks Health Boost ×18 for ×16 (131 held above the
     raid's kept, not 133).
   - 12-27 00:00 First: the same task step; its why's Fennec belt "52 of 228" for "131 of 228" Greater Health. Fifth: the same key
     kill; "Sonnengott Key ×8 … 2 ways back for each of 5" for ×6 (the window's expected losses on 7 fights, not 6).
   - 12-28 00:00 Third: the Red Dragon's belt Greater Health (46) → the Sun's Enhanced Health Splash (34; "160 held of 195, a window
     of 11 fights").
   Nothing moves from the loop (B: the runner and the sim) or from a member's food. Run again after the reviews' repairs (`4d614e9`):
   the same seven rows.

The existing scenarios `raid-window`, `raid-rides` and `raid-refused` read the dev log right after the fight items end. The members
now leave their item within a tick of its end, before the log's buffer is written, so each waits its minute as `raid-parties` does.
C moved four expectations: `check-raid-parties` 8 (3 → 6, 6 → 11), `check-raid-kit` 6.1 (14 → 15), and `check-sun-keys` 6 and 8
(the window 9 → 11 and its asks 80 / 9 → 98 / 11; 14 → 15, the Fairy 6 → 8). C also keeps a larger window's potions from other
fights (`raidKept`): on the World of 12-27 the Red Dragon's spawn lost its members (Fire Res 9 held, 22 kept). `check-cap-spawn`
11–15 are about the spawn, so their World now carries each raid's record one less (the old window). The gate moved three more:
`check-party` 7 (its takes as on 23dcbac, now with B's food: the Maple Syrup 13 → 20 for 10 fights, Fourth's 10 Cooked Bass),
`check-stage-make` 3 (the brewer's dated work ahead of the planks is now the Sun's kit, not the Red Dragon's belt), and
`check-teleport-use` 8 (the Algae's bid, on the raids' old window: C's kept takes the Red Dragon's belt, which asked the Algae).

## The gate
Run 1 on `4d614e9`: 294 of 297 in 615 s, the three moved expectations above. Run 2 on `c0aa8f4`: **297 of 297** in 635 s, noted
for the landing. `check-docs` green.

## The reviews (two rounds, a fresh context each)
Repaired: the report and its row; `memberFood`'s own check (case 4); a spawn's party gets the food rule and `use`; a party key that
comes back starts a fresh clock; a meal that covers goes before a listed food that does not; `gameNow`'s wording; `Fighter.hp`
(task 090) in place of a second field; the dated figures out of `raid.md` and `party.md`; the windows' counts asserted exactly; the
take's food in whole units a meal (the tank would have run dry at ceil(fights × loss ÷ heal)); the leader reading each member's own
top-up line; no top-up of 0 units for a member drinking 84+; a slot under 50 topped up before the gate ends the step; `fight.md`,
`food.md` and `bank.md`; the restart line.
Answered:
- D's bid is not placed because the bank's raw counts as held (`market.ts rawCovers`). That is right: the wood makes the sap. The
  missing piece is the craft step (D above).
- Proof 3 is a probe on the live 12-29 World, not a check: the rules keep the live World read-only, and no fixture of it was copied.
- `raid-loop` hands its members food: it tests the loop. The planner's food rule is case 4 of `check-raid-windows`, and its take is
  measured on the 12-29 World (Fourth: 5 Cooked Chicken). `party-loop` is the farm's lich step queued by hand with food; the
  farm's own scenario takes none.
- The gate still rolls at full HP for the end and the brake; only the meal reads the HP as it stands (B).
- Fourth's cause rests on the raw log's lines (20:52:40 → 20:57:32), with no check of `pullNow`. `pullNow` holds a member's tidy
  only while its raid's window is open or its pull has come, a few minutes.
- C also keeps a larger window's potions from other fights (`raidKept`, "a window's worth"): said under Proof, with the spawn case
  kept on the old window.
- The fake's unforced party fights enter each member at its HP as it stands, as the game's do ("Fight start: Fifth HP: 2060/2060").
- The 567's retry pace was changed (1 s in the first 10 s, then 5 s, 32 calls at most): no burst, and a call a second sooner.
- A dropped "as above" in `order.md`: its budget (30,000 characters).
- The leader's `waitFor === name` return: the runner sleeps 50 ms a tick, no spin; it lasts one tick.

## What was left
- D's craft of the sap from the banked wood (above): its own task.
- The tank's forecast below full is not used. If the boss's lowest-HP targeting is ever measured from the logs, a tank could skip its
  meal where the forecast holds, and keep 3.4 s a cycle.
- 12-27 Fifth's 18-s slow call (the service, cycle 1) was not chased.

## Restart
Needed: the runner (`queue.ts`, `exec.ts`), the raids' tally (`raids.ts`), the need rule (`sim/monte.ts`) and the planner
(`party.ts`, `events.ts`, `decide.ts`, `compile.ts`, `consumables.ts`) changed. Not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed,
Fri 21:00 UTC). For tonight's Fairy (12-29 21:00 UTC) it would have to be before 20:30 UTC. For the Sun of 12-30, before 19:00 UTC
that day. Items queued before the restart keep working: a party item without `use` keeps the 50 for its top-up.

Run: 17:31–19:55 (local, 12-29) · claude-opus-5-5 · gate 2 runs, 615 s and 635 s · review: 35 findings in two rounds, 19 repaired / 16 answered
