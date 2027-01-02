# 147 — The farm's plan and its block: the report

Start: `0fd9d99` (the top of `origin/rework`: `d1af280`, S10-23's landing, plus the chat's notes). A, B and C are in; D is read.

Worlds:
- The 00:00 snapshot of 01-02 (`logs/world/2027-01-02.json`, read from the live folder, copied as
  `scripts/fixtures/world-2027-01-02-0000.json`). It has the three blocks of 23:03 stored; the three Healing Aura Runes, the
  Hell Reaper and the Darkforged Plates banked; Health Splash 459, Fire Res 218, Air Res 32.
- D's latest World: that snapshot with the characters, the bank and the planner's blocks of a token-less copy of
  `.ammo/storage.db` (about 13:00 UTC).
- No request was made to the game. `stage.json` was read, not edited. The copy was deleted at the end.

## Summary
- **Found on the way: the farm's search never ran in play.**
  - `farmSearchCheck` returned whenever the raid's split was running. The five-minute tick starts the split just before it,
    and the split marks itself running before its first await. So while a raid is listed, no farm search ever ran.
  - The evidence: not one "the farm's sets" line in the raw logs since 12-26, and `farmSets` null in every World. The farm
    only ever had its plan "held": task 133's kept sets never existed.
  - Repaired: the farm's search waits for the split instead of returning (`state/planner.ts`).
- **A, the plan's rule in one sentence.** Each trio's plan is the better of the plan "held" and the search's kept sets (the
  higher p as the gate reads it, at an equal p the less chain a win, none a block holds). Of the trios whose plan clears the
  floor plus 6 points, the farm takes the one whose won fight costs the least chain, the order breaking a tie. When none
  clears, the farm waits and says so with the best plan's number.
- **Why the gate read under the plan.**
  - The model reproduces each gate read of 22:30–22:45 exactly (0.795, 0.7825, 0.835): the stats match and full HP plays no
    part.
  - The gate's seed holds every stack under 50 as worn (Health Boost 16, 15, 14 …), so each fight rolls a fresh sample of
    400. The plan's 83.8% was one seed; the same sets' mean over 40 seeds is 81.3%, sd 2.1 points.
  - So a farm plan is now rated as the mean of 8 samples, and the margin `FARM_MARGIN` is 6 points: one fight's gate about
    that mean (σ 2.1 at 80%), plus the mean's own error (0.7).
- **B.** A `kill:<boss>@<name>` block holds a member out of a plan that gives it the blocked set (`fightSig`) at its level,
  not out of the boss. Four reads: the farm's plans, a first kill's party (that member left out and the rest solved again),
  and the raid's two `free`s. The farm's search reads only the gates, skips blocked sets as states, and keys on the blocks.
  - None of the three stored blocks meets a plan on the live World.
- **C.** While a listed drop is open, the farm's asks (`farmPotions`, `farmKeys`) read no block and the floor alone.
  - On the 01-02 World the start code asks nothing (Second and Fourth fish: "nothing else is open").
  - Now Second brews the farm's splash and Fourth bids for its Sunflower.
- **D.** On the latest World (about 13:00 UTC), A takes Fifth, Second and Fourth at 97.2%: 13.6 splash a win, 4,825 s of
  chain, 155 s a win. Fifth's decision is the farm ("17 now"). That trio pays about 300–340 wins a day on the banked Algae,
  then about 60–80. **The 24th page: about 01-03 07:00–10:00 UTC** if the restart is at 15:00 UTC today.

## A as built
- **The plan of a trio** (`party.ts farmPlan`): the plan "held" and the kept sets (`keptFarm`), each rated by `asGate` — the
  sets as worn at full HP (`rater`: `applyGear(baseStats)`, the items' threat), the mean p of `FARM_SEEDS` = 8 samples of
  `WIN_N` rolls on streams of their own. A plan a member's block holds (B) is dropped first. The higher p wins; at an equal p,
  the less chain a win (`chainOf`: `potsSec` over p).
- **The trio:** of those whose plan reaches `farmBar` (the floor + `FARM_MARGIN`), the least chain a won fight, the order
  (a capped fighter and two thirds, then two capped fighters and a third) breaking a tie.
- **None clears it:** the best plan admitted at the floor comes back `under`. The party waits, said: "the party (Sandwhisper
  Empress: First, Second, Fourth) waits: its best plan wins 77%, under 75% and the gate's margin" (the why's `waits`). A plan
  under the floor waits for nothing, as before: the boss is passed over.
- **The lean plans:** a farm plan whose potions the pool cannot pay a win of is solved again without them (task 125). That plan
  is now rated the same way and must clear the bar and no block.
- **Why the gate read under its plan (30 minutes, the journal's 22:30–22:45 `party` records):**
  - The gate (`queue.ts runParty`) rates `partyRate` of `currentFighter` (the API's stats and threat, full HP: `currentStats`
    sets `hp = max_hp`).
  - `currentFighter` marks a potion stack under `SHORT_STACK` (50) with its quantity, and `fightKey` holds that quantity.
    So the seed of the 400 rolls changes every fight as the Health Boost and Air Res stacks (16, 15, 14 …) go down.
  - Rated directly on the 22:21 step's sets (`D:/Temp/147/probe.mts`, the stacks of each record):
    - with full stacks, by the fight's seed: 0.8375, the plan's 0.838;
    - as worn at 22:30, 22:40 and 22:42: 0.795, 0.7825 and 0.835, the gate's numbers to the roll;
    - 40 other seeds: mean 0.8126, sd 0.0209, from 0.7675 to 0.8625.
    - The stacks change nothing but the seed: the same sets with the stacks of 22:30 give the same 0.8126 over 40 seeds.
  - The plan's number was one lucky sample (the held plan is the best of its eight starts, each on its own seed: a point or
    two above its mean). Each fight's gate draws a fresh one.
  - The morning's gates read above their plans as often (08:53 0.875 against 0.845, 09:36 0.933 against 0.913).
- **The margin and its number:** `FARM_MARGIN` = 0.06. One fight's gate about the mean has σ 2.1 points at 80%, the mean of 8
  samples 0.7. At 6 points a fight's gate falls under the floor about 1 in 300, a 16-fight chunk about 1 in 20.

## B as built
- **The reading** (`party.ts holdsOut`): a block holds while it lasts, its level is the member's (or none), and its set is
  none or the `fightSig` of the set the plan gives the member. This is `reach.ts braked`'s reading on the plan's slots; the
  reset's wear (`memberWear`) only moves artifacts between slots and adds no fighting piece. `blockedIn` lists such members of
  a plan.
- **The four reads** that held a member by the clock alone:
  - `partyChoice`'s `may` (the farm and a first kill's party): the members' gates only, plus a block with no set (it holds
    every set; none is written any more, but the 05:07 fixture's "First is not in the party any more" holds that member out
    from the start, so the cloak line names no such party).
    - The farm: `farmPlan` drops a plan a block holds and tries the trio's other plan, then the next trio.
    - A first kill's party: the plan's blocked members are left out and the rest solved again, one fewer each round.
  - The raid's two `free`s (`raidMembers`, `splitPool`): `raidHeldOut` reads the block on the set the raid's kept plan gives
    the member (`World.raidPlans`, a party of the split's too). With no kept plan giving it a set, the block holds as before:
    the set it wears for other work would free it into the same refused set at the next window.
  - `farmSearch`'s `may`: the members' gates only. In `farmGen` a member's blocked set is no state (`fits`); a blocked start
    takes its first fitting move, then climbs. The search's key holds the blocks, so a refusal starts a new search.
- A `raid:` block and the brake's tally are as they were; a lone fight's gate, brake and block are unchanged.
- **The three stored blocks on the live World after B** (the 22:56 plan's sets, until 01-02 23:03). No plan of any trio on the
  latest World gives a member its blocked set:
  - First's (the Hell Reaper, a Healing Aura Rune, the Darkforged Plate, the Topaz Book): First is the tank in every trio
    it is in now (the Moonlight Staff, the Mithril Shield, the Mithril Platebody).
  - Second's (the tank's set: the Moonlight Staff, Mithril Shield, Cultist Cloak, Heart Amulet, Healing Rune): Second is a
    striker in each (the Hell Reaper or a Moonlight Staff, the Earth Shield, the Darkforged Plate, a Healing Aura Rune).
  - Fourth's (the Moonlight Staff, Fire Shield, Mithril Platebody, a Healing Aura Rune): Fourth's sets now have the Earth
    Shield.
  - So none holds anyone, and none needs a drop at boot. `dropShortStacks` still passes them (a party's why has no "vs").
- **The raid checks:** none moved. The 8 `check-raid*` checks, the 15 raid scenarios and the 6 party scenarios are green,
  unchanged, on the first form and again in the gate on the last.

## C as built
- `farmPotions` asks its potions of the farm the first capped fighter would take in a World of who would play (the kit
  World). While a listed drop of the boss is open, that World reads no block and the floor alone (`farmAsks`: `farmBar` the
  floor, `blockedIn` not read, a set-less block passed).
- So a refusal's day or a margin's wait asks the potions and keys (`farmKeys`) of a playing day. With no drop open, a plan
  under the bar asks nothing ("its best plan …" waits are passed over, as the cloaks' are).
- The kept plan's pieces: nothing asks them. `keptFarm` plays only sets worn from what is held (a piece not held: none), and
  the farm's asks are its potions and keys. Nothing was added for them.
- On the 01-02 World:
  - At the start, Second and Fourth decide `fallback` fishing ("nothing else is open to Second; the stage's fallbacks") and
    `farmPotions` is empty.
  - Now Second brews the farm's Health Splash ("worker, the farm's potions: … 5104 short") and Fourth bids for the Sunflower
    (the market rule: "1946 wanted", the farm's leaf).
  - Third cooks, as at the start (the kitchen is above `farm-kit`).
  - No worker's decision is a `fallback`.

## D — say, change nothing (the latest World, about 13:00 UTC, after A–C)
**The four trios** (the search settled on that World; every plan is its "held" one: each trio's kept sets wear Fire Res, which
the Sun's window keeps, so `keptFarm` finds a piece not held):

| trio | p as the gate | Health Splash a win | chain a win | a win | A |
|---|---|---|---|---|---|
| First, Second, Fourth | 57.4% | 47.8 | 13,712 s | 306 s | under the floor |
| Fifth, Second, Fourth | 97.2% | 13.6 | 4,825 s | 155 s | **takes it** |
| First, Fifth, Second | 80.3% | 33.1 | 9,578 s | 215 s | under the bar (81%) |
| First, Fifth, Fourth | 80.3% | 33.1 | 9,578 s | 215 s | under the bar |

- With the potions laid in (the check's World), every kept set rates 98–99.7%, and the least chain is First, Fifth and
  Second's (3,083 s a win).
- The decisions on that World: Fifth "the farm (a listed drop open): Sandwhisper Empress with Second and Fourth (Fifth leads;
  wins 97% of fights, 72 turns, 155 s a win), 17 now"; Second brews the farm's splash; Third brews the farm's Fire Res; Fourth
  bids for Sunflower; First runs its task.
- With no Air Res (32 held, 1 a win), the same trio plays at 88.7% (17.7 splash a win, 162 s). The Air Res does not bind the
  farm.

**Why the held plan of 22:56 dealt Second the tank's set** (the journal's `end` and `step` records of 22:48–22:56):
- First had just come off its egg step (22:48:16–22:56:17), wearing the strikers' pieces: a Healing Aura Rune, the Darkforged
  Plate, the Earth Shield, the Amulet of the Grand Master, the Life Crystal.
- That step's reset had banked the tank's pieces: the Mithril Shield, the Heart Amulet, the Healing Rune, the Mithril
  Platebody and the Corrupted Crown.
- Second had banked its party pieces at 22:48:38 (a Healing Aura Rune, the Moonlight Staff, the Earth Shield) and wore a
  gathering set. Fourth held its party set (the Moonlight Staff, its Healing Aura Rune, the Fire Shield) in its bag.
- The plan "held" is each member's solo solve over what it holds and the bank's, in the members' order, with the bank's
  potions placed afterwards; it never places runes. The deal of roles that rated best at that minute was First as a striker
  in what it wore, the bank's tank set to Second, and Fourth with its own rune: 77%.
- On the 00:00 World, with First wearing none of them, the same three's plan "held" makes First the tank at 93.4%. The roles
  followed what each happened to wear that minute.
- Not reconstructed: the eight deals' numbers at 22:56. There is no World of that minute; the 00:00 bank differs.
- The search's kept sets search every slot and do not depend on who wears what, but only when they can be worn: on the live
  bank they need Fire Res the Sun's window keeps.

**The wins a day on A's trio, with 146's D's inputs** (Sunflower 123 an hour each for Second and Fourth, Nettle 202 an hour
for Third; a splash is 1 Nettle, ½ Sunflower, ½ Algae):
- At 13.6 splash a win and 155 s a win, one hour of farm drinks 316 splash. With H hours of farm a day, x = 316 H splash, and
  the Sunflower for it is x/2 = 246 × (24 − H).
  - So H ≈ 14.6 hours, x ≈ 4,620 splash a day, about **340 wins a day**.
  - After the Air Res: 17.7 splash a win at 162 s, H ≈ 13.3 hours, about **300 wins a day**.
- The Nettle comes short by ~400 a day; the 3,705 banked cover it for days. The banked Algae (3,946) lasts about 1.7 days.
- Then the Algae binds: Third fishing Algae all day gives ~1,060 splash a day, about **60–80 wins a day**, unless Algae is
  bought.

**The 24th page:**
- 8 of 24 pages are banked. On 01-01 the farm won 100 fights and dropped 7 pages (three members roll each), so 16 pages are
  ~200–230 wins.
- The first 33 wins are on the 459 banked splash; the rest at ~300 a day.
- So about 16–19 hours after the restart: **about 01-03 07:00–10:00 UTC** for a restart at 15:00 UTC today. The pages are
  rolls.
- The stored blocks hold nothing after B, so the farm need not wait for 23:03.

## Proof
1. `check-farm-plan` case 1 (Fifth off: one trio, First, Second and Fourth; the blocks gone; the farm's potions laid in; the
   floor at 90%). Its plan "held" wins 93.4%: admitted, under the margin. Its kept sets win 99.2%: the farm's plan is the kept
   sets. With none kept: "its best plan wins 93%, under 90% and the gate's margin". At the start the plan "held" plays
   either way (`D:/Temp/147/start.mts`: "plays First+Second+Fourth 0.93 held" in both).
2. `check-farm-plan` case 2 (the 01-02 World as stored, the three blocks held).
   - The farm plays First, Second and Fourth at 93.4% on sets no block holds.
   - Second brews the farm's splash, Fourth bids for its Sunflower, Third cooks; none a fallback.
   - At the start: no kept sets, no farm (First and Fifth: none), Second and Fourth `fallback` fishing, `farmPotions` empty.
3. The scenario `farm-refusal` on the fake (the five from the 01-02 snapshot; the potions banked; 150 Health Splash and 200 of
   each leaf).
   - The floor is raised to 99.9% once the farm's step is written, and the first gate refuses: First, Second and Fourth
     blocked on their sets.
   - The floor back at 75%: the farm's search (now running) keeps all four trios clear of the blocks, and the farm plays
     again 12 minutes after the refusal (the fake's clock).
   - Meanwhile Second brews the splash and Fourth gathers Nettle for the farm.
   - At the start (its `src/` checked out in the copy, then restored) it fails: refused at 17 minutes, then no farm fight in the
     hour, nothing of the farm's potions worked, no brew, no kept sets ("the farm's sets []"). The blocks hold the three out for
     24 hours, and no farm search runs.
   - The check asserts all three blocked on their sets, the replay's members on sets no block holds, and a brew in between.
   - Two things in the fake shaped the scenario:
     - A take past a stack: Second's 321 splash leave its bag room for one Cheese, eaten on the way in, so the gate's refusal
       ended "ran dry" with no block. See what was left.
     - The search's CPU: a whole search is ~40 s of wall time, which the scenario's clock does not wait for.
   - `check-farm-plan` case 3, the same on the check's World: the plan First, Fifth and Second refused (its members blocked
     on its sets), the search settled again, and First, Fifth and Fourth plays on other sets. At the start: no farm.
4. `check-farm-plan` case 4 (the blocks gone, the potions laid in: every trio's kept sets 98–99.7%). The farm takes the least
   chain, First, Fifth and Second (3,083 s a win), over the first in the order, First, Second and Fourth (3,625 s). At the
   start: First, Second and Fourth.
5. `s9-decisions --compare` against the start. Base: `node --import tsx scripts/season/s9-decisions.mts` with `src/` at `0fd9d99`
   in the copy (the new 01-02 fixture in both); the change: the same with `--compare`, on the last code (`b54b982`).
   **234 of 245 rows are identical.** The 11 that move:
   - **`world-2026-12-14-0941.json`, First and Fifth (B).**
     - Was First's training's kill and Fifth's gate gather; now the farm: the Goblin Priestess with Second and Fourth (100%),
       and the Lich with First and Second (100%, a listed drop).
     - That World stores `kill:` blocks of the three bosses, "First is not in the party any more", each with a set and a level
       (Second's at 41, now 42). Under B a block on another set or level holds nothing.
     - The live boot drops such a member-gone block anyway (`docs/arch/planner/core.md`); check-farm's 108 cases clear them
       for that reason.
   - **`world-2026-12-16-1624.json` and `-2029.json`, First, Fifth and the workers (A): 9 rows.**
     - Was the farm at Rosenblood, First, Fifth and Fourth, "wins 80% … no potion". That was the lean plan: the plan "held"
       drinks Health Splash and Fire Res, 1 Fire Res is held, so task 125's re-solve dropped the potions and played at 80% by
       one seed.
     - Now the lean plan must clear the bar (81%), and its mean does not. So the farm keeps the plan with potions and waits
       for them: "the party (Rosenblood: First, Fifth, Fourth) waits: the potions: 310 Health Splash Potion held, a win drinks
       7.46, 1 Fire Res Potion held, a win drinks 1.00". First and Fifth take their trainings.
     - The workers now buy the farm's Sunflower ("for the farm's potions: Health Splash Potion ×4413 for the rosenblood")
       where they fought alone, cooked, or worked a short objective. That is 107's asks for a farm waiting on its potions.
6. The gate:
   - The first run, on `bcb1e8c`: 315 of 316 (`check-stay-eats` 3 and 4, above).
   - The second, on `5dee586`: 316 of 316, noted for the landing.
   - The reference follows the code: `docs/arch/planner/farm.md`, `party.md`, `raid.md`, `needs.md` (29,999 characters),
     `core.md`, `docs/arch/fight.md`, and the rule `.claude/rules/fight.md`; `check-docs` green.

**Checks that moved:** `check-farm` cases 1 and 8 (Rosenblood on the 12-13 copy).
- First, Second and Fourth win 96.1% at 2,268 s of chain a win; First, Fifth and Second win 83.5% at 1,322 s. Both clear the
  bar, and A takes the least chain: First, Fifth and Second. Fourth takes its own work.
- Case 8: the same trio, with no Fire Res in the take.
- Both restated. This is A's rule as written, but on a farm for the thirds' XP (no listed drop) it trades a third's XP for
  chain: Fourth (level 39) leaves the party. The chat should say whether the least chain should rule only while a listed drop
  is open.
- Case 11 (the cloak line) moved with B's first form and came back with the set-less block read in `may`.
- `check-stay-eats` cases 3 and 4 (the 12-24 copy). The farm at Rosenblood now takes First, Fifth and Second (97.7%, the least
  chain) over the first trio, Fifth, Second and Fourth (99.8%). That trio drinks 0.08 Small Health a win, so the farm asks 56 of
  them, and Second's decision became their Sunflower instead of its task step. The cases are about a task step's food, so
  200 Small Health are banked in their World, as 136 banked the belt's leaves; both pass again.

## The review (one round, a fresh context on the diff)
18 findings (the report's absence aside): 8 repaired, 10 answered.

Repaired:
- **Nothing ranked for the margin.** The farm's search ranked its sets at the bare floor (`kitBetter`: past the floor, the
  fewer seconds a win), so it could keep a fast 77% set over a 95% one. It now ranks against the floor plus `FARM_MARGIN`.
  The held plan stays a solo solve; A takes the better of the two.
- **An under-the-bar plan short of potions said "the potions" first,** and the farm's asks then took it even with no listed
  drop open. Now its wait is the bar's ("its best plan wins …"), before its potions, and asks nothing without a drop.
- **Proof 2 checked "one worker's the farm's"**; it now checks each. Second's is `farm-kit`. Fourth's is `farm-kit` or the bid
  for a splash leaf. Third's is the kitchen, a rule above `farm-kit`, as at the start.
- **Proof 3 accepted two blocks and any replay.** It now wants the three members blocked on their sets, the replay's members on
  sets no block holds, and a brew in between.
- **`check-farm-plan`'s header** described another trio, floor and case 3; restated.
- **`needs.md` had lost "`raidKept` of the live World"**; restored, the file trimmed to 29,999 characters.
- **A dated measurement in `farm.md`** (the 01-01 22:30 numbers); moved out (it is in this report).
- **`.claude/rules/fight.md`** said the planner and the gate read "that one number". It now names the one exception: a farm's
  plan reads the gate's mean at the floor plus the margin, so it never admits what the gate refuses.

Answered:
- **A plan under the floor waits silently** (the task: "no trio clears it: the farm waits, said"). The wait is said for the best
  plan admitted at the floor, the case the margin alone holds (the task's 77%). A plan under the floor was never the farm's and
  asks nothing; saying it would put a wait on every fighter's why wherever the farm's boss is out of reach, ahead of a raid's
  own wait (`partyChoice`'s order: a waiting party, then the farm's wait, then the raid's).
- **The raid reads its kept plan, not a candidate.** Its members are chosen before its plan exists (`raidMembers`). The kept
  plan is the set the runner wears there; with none giving the member a set, the block holds as before. Said in B.
- **"The kept plan's pieces"**: nothing asks them, and none is needed (C, above).
- **Proofs 1, 2 and 4 are red on the start only by an import** (`farmTrios`, `FARM_MARGIN`). Their cases on the start were run
  apart (`D:/Temp/147/start.mts`, quoted in Proof); the check's header says so.
- **The farm's search now waiting for the raid's split is unasked.** It is what lets A's kept sets and B's search exist in play
  at all; named in the summary and the restart.
- **The search does more with a block than go on through it** (its key, no blocked state, a blocked start's first move). "A
  refusal is the moment another set is wanted": without it the search, started from the same sets, climbs back to the refused
  ones, and the key without the blocks would keep the search of before the refusal.
- **`farmTrios`** is exported for the checks and D's table alone.
- **A member's block holds one set,** so a second refusal on another set frees the first and the farm could alternate between two
  refused sets. With the margin a refusal is rare (about 1 in 20 chunks at the bar), and each costs one walk, not a day.
- **The farm is silent while the search restarts after a refusal.** Its members take their own work meanwhile; the search is
  minutes.
- **The least chain rules the Rosenblood farm too** (one third's XP there instead of two). Said under "Checks that moved".

## What was left
- **A take past a stack crowds out the food.** A farm's stay puts the splash past the slot's 100 in the bag, and the chunk's
  kills are cut only while the bag has no room for one food unit. So a member can carry one Cheese, eat it on the way in and
  end the step "ran dry" (no block) before its first fight. Seen on the fake; the live farm's takes are of the same shape.
- **The asks and the play read different Worlds.** The farm's asks solve on a World with every line potion laid in, where the
  kept sets (Fire Res) play; the live bank plays the held plan. So Third brews Fire Res for a set the farm can wear only once
  it is brewed. That is 133's intent, but the Air Res the played plan drinks is not asked (it does not bind: 88.7% without it).
- The search runs ~40 s of CPU a settle (four trios), in calls of `FARM_MOVES` ratings with the event loop free between. It
  now runs whenever its key changes: the gear, the blocks, the floor.
- The least chain rules a farm for the thirds' XP too (above).

## Restart
Needed: `src/plan/planner/party.ts` and `src/state/planner.ts` changed. It is Alex's. Never 19:00–22:30 UTC on a Sun day: the
next is 01-04; 01-02 and 01-03 are free at any hour.
- After it the farm's search runs in play for the first time since the raids were listed: ~40 s of CPU a settle, in calls of
  `FARM_MOVES` ratings with the event loop free between, on the five-minute tick after the raid's split.
- On the live World the farm then plays at once: Fifth, Second and Fourth at 97% (no stored block meets their sets).

## Files
- `src/plan/planner/party.ts` (`asGate`, `FARM_SEEDS`, `FARM_MARGIN`, `holdsOut`, `blockedIn`, `farmAsks`, `farmBar`,
  `chainOf`, `farmPlan`, `farmTrios`, `farmSearch`/`farmGen`, `choiceOf`, `raidHeldOut`, `farmPotions`), `src/state/planner.ts`
  (`farmSearchCheck`).
- `scripts/check-farm-plan.mts`, `scripts/scenarios/farm-refusal.mts`, `scripts/fixtures/world-2027-01-02-0000.json` (new);
  `scripts/check-farm.mts` (cases 1 and 8), `scripts/check-stay-eats.mts` (cases 3 and 4's World).
- `docs/arch/planner/farm.md`, `party.md`, `raid.md`, `needs.md`, `core.md`, `docs/arch/fight.md`; `.claude/rules/fight.md` (the
  farm's stricter reading); `docs/tasks.md`; this report.

Run: 12:01–14:50 (local, 01-02 12:01–14:50) · claude-opus-5-5 · gate 2 runs, 1,101 s and 1,096 s · review: 18 findings, 8 repaired / 10 answered
