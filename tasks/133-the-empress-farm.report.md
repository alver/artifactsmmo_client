# 133 — The Empress's farm: report

## Summary
- **Start** `f0ee498` (`Rework notes` on `e0aa256`, 132's top). The live World from a token-less copy of `.ammo/storage.db` and its
  `-wal` of 12-26 15:59 UTC, in `D:\Temp\ammo-133` (the token deleted before any read; the copy deleted at the end); the journal read
  from the live folder, nothing written there. No request to the game. **Restart needed: yes — Ctrl+C, then Enter in the console;
  not inside 20:30–22:30 UTC.**
- **A, in one line:** the engine as it stood finds **no** Empress party on today's bank (every start at 0%, a search that cannot
  climb). A wider search, under the same rule of what a member may wear, finds **one trio, never a pair, never two parties**. That
  trio is First + Second + Fifth at 96% with **no Lava Fish** and a **third Healing Aura Rune** (with the two held, the engine's own
  search passes it at 78%). As it stands it drinks ~22 Health Splash a win: ~4,900 algae for the pages' 1,200 rolls, and the raids'
  windows keep the splash. **With the five Altar
  Totems (12-30)** it is 97% on ~6 Health Splash a win: ~1,170 algae, 200 Maple Sap, 60 keys, about 27 trio hours.
- **B** (all live after the restart, inert until secrets_in_the_sand is listed):
  - the farm's sets are searched on the runtime's tick (`party.ts farmSearch`, kept in `World.farmSets`);
  - `kitBetter` climbs from 0%;
  - `party.farm` (the potions a farm win may drink);
  - a farm chunk is a stay (its potions past a stack ride in the bag, its kills what the bags hold);
  - the trio stays on the island between stays (a key an entry, no boat);
  - the farm's keys are bought at the trader for coins;
  - a buy behind the boat carries its fare;
  - a party's drops and gold count once a member in the forward model and the needs;
  - the farm's search and its asks read its line's potions laid in, since the raids' windows may hold every unit.
- **C:** listed, the bag is bought at the trader (from home with the boat's fare) once 230 coins are banked beyond the farm's next two
  stays' keys. ultimate_rune today: its achievement is unhandled (no field source for the Sonnengott Coin); the Powerful Rune is a
  listed piece bought by a `mat:` trade once 150 coins are banked.
- **Not done:** a second farm party (A: no pair passes — nothing to field); the stay lasting past one chunk inside her house (a
  stay is one chunk sized by the bags and `CHUNK_SEC`: 14–21 wins); Proof 2's party scenario on the fake (see Proof).

## A — the table (read-only, the 12-26 16:00 UTC copy)
How it was solved:
- **The engine as it stood:** `partyPlan(…, "held")` — the farm's own solve — and its `"runes"` fallback (`partyChoice`'s). On the
  copy every pair and trio of the five came out at **0%**, as it stands and with the coming pieces, with Lava Fish or without.
  - The morning's kill sets (First, Fourth, Fifth, the two aura runes, Enhanced Health Splash) still rate **87.5%** on this World.
    So the fight did not change; the search did not find it.
  - Every start was at exactly 0%. Below the floor `kitBetter` ranked only by p (by more than 0.005), so no single change was ever
    "better".
  - With the boss's HP left as the tie-break (B), the engine's runes fallback reaches 78% for First + Fourth + Fifth (27 Enhanced
    Health Splash a win) and at most 7% without Lava Fish.
- **The wider search** (`D:\Temp\ammo-133\As.mts`, deleted with the copy):
  - for each party, a coordinate descent over every slot from each member's own pieces, then the bank's (the engine's `holds`
    rule: no piece passes between members), a merchant's rune bought where worn past the held copies;
  - seven starts, ranked as `kitBetter` ranks (the seconds a win with the potions at their chain), at the floor 75%;
  - every potion of the stage's list laid in (+200: its presence is no bound), the raids' windows not held back;
  - each split into parties of two or three solved in turn on the bank the first leaves.
- "s a win": the model's fight (2 s a turn) and the slowest member's rest, over p. Our kill took 92 turns with a 149 s cooldown,
  where the model says 184 s, so real hours run up to ~20% shorter.
- A stay: the wins a bag of 233 holds of the potions past their stack beside the drops, at most `CHUNK_SEC` (90 min). Keys: a key
  a member a stay. Gold: 2,000 a member an island visit, one a day (the raid nights call them home).

| bank | potions | trio (pair: none passes; 2 parties: none) | p | turns | s a win | rolls/h | a win drinks | runes bought | 1,200 rolls | 1,650 rolls |
|---|---|---|---|---|---|---|---|---|---|---|
| as it stands | all | Second + Fourth + Fifth | 93.3% | 92 | 257 | 42.0 | Second 1 Fire Res + 1 Air Res; Fourth 4.6 EHS + 1 Fire Boost; Fifth 14.6 HS + 1 Air Boost | 2 aura | 28.5 h; algae 3,323, sap 400, Lava Fish 927; 69 keys; 12,000 gold | 39.2 h; 4,569, 550, 1,274; 93 keys |
| as it stands | **no Lava Fish** | **First + Second + Fifth** | **96.0%** | 86 | 258 | **41.8** | First 1 Air Res + 1 Fire Res; Second 7.0 HS + 1 Water Boost; Fifth 15.4 HS + 1 Air Boost | 1 aura | **28.7 h; algae 4,874, sap 400, Lava Fish 0; 72 keys; 12,000 gold** | 39.5 h; 6,702, 550, 0; 99 keys |
| as it stands | no Lava Fish | First + Fourth + Fifth | 82.3% | 90 | 317 | 34.1 | First 1 Air Res + 1 Fire Res; Fourth 15.4 HS; Fifth 7.4 HS + 1 Air Boost | 2 aura | 35.2 h; 4,774, 400, 0; 72 keys | 48.4 h; 6,565, 550, 0; 99 keys |
| + 5 totems, crown, staff, Adamantite Shield | all | First + Second + Fourth | 96.8% | 91 | 275 | 39.3 | First 5.9 HS; Second 1 HB + 1 Air Res | 1 aura | 30.6 h; algae 1,175, sap 200, 0; ~66 keys | 42.0 h; 1,615, 275, 0 |
| + the same | **no Lava Fish** | **First + Second + Fifth** | **97.0%** | 81 | 246 | **44.0** | First 5.8 HS; Second 1 HB + 1 Fire Res; Fifth none | 1 aura | **27.3 h; algae 1,169, sap 200, Lava Fish 0; 60 keys; 12,000 gold** | 37.5 h; 1,607, 275, 0; 81 keys |
| + the same | no Lava Fish | Second + Fourth + Fifth | 94.8% | 79 | 252 | 42.8 | Second 1 HB + 1 Air Res; Fifth 4.3 HS | 2 aura | 28.0 h; 852, 200, 0 | 38.5 h; 1,172, 275, 0 |

- **Pairs:** none passes. The best pair is First + Fifth at 19–27% with the coming pieces; every other pair is 0%. A second party
  has nothing to field, so the fleet's rolls an hour are the trio's: three a win.
- **The runes:** every passing trio wears an aura rune on each striker. The stage holds two (First's and Second's, worn), so one
  more is bought: 25,000 gold at the Rune Vendor.
- **Today's bank against the raids:** the copy holds 691 Health Splash, 103 Fire Res and 25 Air Res. The Fairy's and the Sun's kept
  windows take nearly all of it, so on the bank as it stands the engine keeps no farm party (check case 1).
- **The board's reference** (`logs/board/`; `D:\Temp\ammo-133\board.md`):
  - Turbofish farmed with one trio: Dorothy (tank: Adamantite Sword and Shield, Corrupted Crown, Heart Amulet, Life Crystal, Altar
    Totem, Greater Healing Rune, Fire and Air Res a fight), Turbofish (Hell Staff) and Orchid (Hell Reaper), both on aura runes with
    Splash or Greater Health. That made 276 kills in 10 h on 12-24 00:00–10:00 (27.6 an hour, 31.5 sustained; cooldowns 105–123 s):
    83–95 rolls an hour.
  - uaprsf (frtFish tank, frtCombat, frtCraft): about 31–36 kills an hour.
  - Always one trio of an account, never a pair or two parties, in all eight accounts with Empress kills.
  - Every member rolls: 342 coins from 276 kills is 1.24 a kill, against 0.3–0.39 for one roll a win.
  - Their prospecting (270–380) lifts the drops about 1.3×: the whole of both farms ran 1 page in 47 rolls and 0.40 coins a roll.
  - **Ours is half their pace** (42–44 rolls an hour in the model): their fights are shorter (Hell weapons), and they eat between
    fights where our model rests.

## B — what held on the copy, what changed
**Already held** (the start, the five's steps with the three listed):
- the farm's place and yields: the raid's window and pull first, dated work and objectives above rule `farm`, a spawn's order;
- the island's bank, open (secure_the_island done);
- the runner tops a slot up from the bag (082 B);
- the farm's potions asked as the workers' `farm-kit` (125);
- a member called away ends the party with no block.
- With the three listed, nobody farmed her: First and Fifth took their tasks, Second the Sun's keys, Fourth items tasks, Third the
  Sun's Fire Res (`partyChoice`: none).

**Changed:**
- **The farm's search** (`party.ts farmSearch`, `farmTries`, `farmBosses`, `keptFarm`; `state/planner.ts farmSearchCheck`):
  - the runtime's alone, on the five-minute tick after the raid's split, as 132's: `FARM_MOVES` ratings a call, its state kept per
    content, `World.farmSets` kept in the planner's storage, a raw line when it changes; `decide()` reads it through the World.
  - Each candidate party in `farmPlan`'s order runs a coordinate descent from the worn sets and every kit-pass end of the held plan
    (`PartyPlan.ends`, now a boss's too).
  - `farmPlan` takes the held plan, else the kept sets worn from what the members hold.
  - On the copy: 34–38 calls, 47–73 s in all, the longest call 18–24 s (its held plan's cold solve), under `HANG_MS`'s 180 s.
- **`kitBetter`:** below the floor at the same p, the less of the boss's HP left (the raid's rule), so a search climbs from 0%.
- **`party.farm`** (`stage.ts`, `party.ts farmHeld`): a boss → the potions a farm win may drink. With it the farm's bank holds those
  alone, less a raid's window and a spawn's stock; absent, the island's `alone` potions are held back as before.
- **A stay** (`partyChoice`, farm only):
  - the potions past their slot's stack ride in the bag, and the kills are what every member's bag holds of its take beside the key
    and the drops, at most `CHUNK_SEC` (on the copy: 14 kills where a stack allowed 4);
  - a member on the boss's side with that bank open and no fare to the door is not held "behind a fare" (`fareHold`);
  - from that side the house is reached by its door, the toll the round trip from the island's bank: the key, no boat
    (`reach.ts islandSpot`, `tollThrough(…, from)`).
- **The keys** (`party.ts farmKeys`, `farmKeep`; `train.ts farmKitParents`; `supply.ts Parent.trade`):
  - a day's stays of the door's key, bought at the Sandwhisper Trader for coins (never hunted);
  - the farm's World and its search see an entry's keys laid in (`withDoorKeys`), since with none held the door is shut and nothing
    would ask them.
- **A buy behind a paid way** (`decide.ts planMake` and the supply's buy, `compile.ts`, `queue.ts` withdraw):
  - a trader on an open bank's side (the island's: `reach.ts openSide`) is reached through the transitions the plan may open, the
    toll the step's; any other trader by its free route, as before;
  - only behind a gold fare (`goldToll`), and a trade behind it buys 6 at least or all that is short (`TOLL_BATCH`);
  - the step is [withdraw the fare's gold, withdraw the currency, buy], and the withdraw item now takes gold into the pocket.
- **The farm's World with its line laid in** (`party.ts withLine`): the search and `farmPotions` read every brewed potion of a
  `party.farm` line in abundance, a raid's window still the live bank's. On the copy the raids' windows hold all the Health Splash
  and Fire Res, so without it no set passes and nothing asks them; the farm itself plays only on what is held.
- **A roll a member** (`forward.ts`, `gear.ts`): a party's drops and gold count on every member's step; the needs' H1 counts a
  roll a member.
- **Not built:**
  - two farm parties (A's table: no pair passes);
  - a stay past one chunk inside her house (each stay leaves through the island's bank: a key a member a stay);
  - the farm's order still takes the first passing party (107: a capped fighter and two thirds first). At the Empress that is
    Fifth + Second + Fourth (80%, ~40 potions a win) before First + Fifth + Second (96%, ~22). Taking the fewest seconds a win
    instead moved 107/108's farm checks, so it is **a decision for the chat**: with a listed drop open, should the farm take A's
    trio over freeing a capped fighter?

## C
- coin_collector counts `combat_drop` of Sandwhisper Coins: hers (1 in 5, 1–2), the Sea Marauder's (1 in 30) and the Sandwarden's
  (1 in 50) — 6 of 500 at the 12-26 00:00 read; whether sands_of_power's reward of 10 counts was not read (no read since).
- Listed, coin_collector's drop makes the Sea Marauder's spawns a source too: its belt kill (Greater Health from eggs) goes ahead of
  the farm. So it is better left off while the farm runs (its coins count anyway).
- The bag: an `npc_buy` objective. It used to have no step (its trader is on the island; the buy found its trader by free routes
  only). Now it is bought once 230 coins are banked beyond the farm's next two stays' keys (2 × 3 keys × 5 coins), from home with
  the boat's fare.

## Say
- **The shape:**
  - **for today's bank:** one trio, First + Second + Fifth, no Lava Fish, a third aura rune. But it drinks ~22 Health Splash a win
    (4,874 algae for 1,200 rolls, 2,251 banked, 1 in 10 a fishing gather), and the raids' windows hold the splash. Not worth
    listing before the totems.
  - **for 12-30, the totems in:** the same trio at 97% on ~6 Health Splash a win (1,169 algae, 200 Maple Sap, 60 keys and 12,000
    gold for the pages; ~27 trio hours in the model, ~22 at our measured fight).
- **The dates (est.), listed 12-30:**
  - secrets_in_the_sand: 400 wins at ~3 h of farming a night (the raid nights between): ~01-01;
  - coin_collector: 494 coins left, ~1,270 rolls at the board's 0.39 a roll, +~10 h: ~01-02;
  - the bag: 230 coins held beyond the keys (about 80 keys, 400 coins, bought from ~640 dropped): with coin_collector, ~01-02.
  - The same ~40 trio hours elsewhere: ~2 days of the island's standing kills or the dragons' bones in the staff sets
    (`achievements-210.md` 4), or the Sun's keys for a second party (7 short: ~5 h of Fifth).
- **The stage's lines** (for 12-30, the totems in):
  - `achievements`: add `"secrets_in_the_sand"` and `"sandwhispers_hidden_treasure"` — not coin_collector (above);
  - `party.farm`: `{ "sandwhisper_empress": ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"] }`
    — no Enhanced Health Splash (Lava Fish), no Greater Health and no boosts;
  - `party.runes`: `"healing_aura_rune": 3`.
  - No raid's kit, key or night moves: the raids keep their windows first; only the farm's keys draw on coins.

## Decisions for Alex
- **When to list secrets_in_the_sand:** now, or with the totems (~12-30: ~6 Health Splash a win). Listed now with a line allowing
  the Health Splash and the Greater Health, the farm waits on them beyond the raids' windows and asks the workers a day of them: on
  the copy 14,525 Health Splash and 3,215 Greater Health (~8,900 algae; `farm-kit`, below the raids' kit). **The report recommends
  12-30**, with the line below (no Greater Health: the thirds' trio drinks it, so A's trio plays).
- **A third Healing Aura Rune** (25,000 gold, `party.runes.healing_aura_rune: 3`): every passing trio wears one more than the two held.
- **The farm's order** with a listed drop open: 107's (a capped fighter and two thirds first: Fifth + Second + Fourth) or A's trio
  (First + Fifth + Second, about half the potions a win). Today 107's plays.
- **What `party.farm` allows:** the line above keeps the Lava Fish and the Greater Health for the raids; leaving out the Health
  Splash too leaves no passing trio.

## Proof
- `check-empress-farm` (new; red on `f0ee498`: `farmSearch` absent), on `copy-2026-12-26-1600.json`, 9 cases:
  1. as it stands, the raids listed — the search keeps sets on its line laid in, no farm plays, its potions asked;
  2. a third aura rune, the potions laid in — the farm a capped fighter's step with a kept party at the floor, every take inside the
     line;
  3. a stay's take;
  4. the boat and a key each from home, the key alone from the island's bank;
  5. the line absent: no `alone` potion;
  6. the bag (from the island, from home with the fare; not at 240 coins without a key);
  7. a roll a member in the forward model;
  8. no key: a third buys them at the trader;
  9. at home, with the fare.
- `buy-behind-fare` (new scenario; red on `f0ee498`: the gold item pauses the queue): the fare withdrawn, the boat both ways, 10
  keys bought and banked.
- Proof 2's farm scenario on the fake (two chunks behind a keyed, paid door, a raid's pull and back, the count closing the
  objective) was not written. The pieces it would join are proven apart: the stay and the round trip (cases 3, 4), the fare and the
  trader (`buy-behind-fare`, cases 8–9), the roll (case 7), the yield (`check-farm` case 5, `raid-parties`).
- `check-raid-parties`, `check-farm`, `check-island-bank`: green, nothing moved; with them every party, raid, island, farm, stage,
  trade and kill-belt check (20 of 20).
- **What moved:**
  - `check-priorities` case 9: Fifth's gate gather for the lich's party pieces, its chain ~12 h where it was ~23 h (a roll a
    member), so its hash was re-recorded;
  - `check-island` case 5: Fourth with an empty pocket took a mainland trade over the boat, so the tolled buy was narrowed to an
    open bank's side.
- `s9-decisions --compare` (`b99e17a` against `f0ee498`): **213 of 215 rows identical**. The two that differ are that same why
  (Fifth on `world-2026-12-14-0941` and `-1136`). The median decision is 214 ms (227 on the start), the first on a World 6.8 s
  (6.7).
- **The gate** (`b99e17a`, a clean tree): typecheck ok; `npm run check` **283 of 283** (587 s), noted for the landing.
  - The first run (603 s) had the two cases above red.
  - The second (565 s) was green but not noted: I edited the report while it ran.

## The reviews
- **Review 1 (`41b975d`): 26 findings, 11 repaired, 15 answered.**
  - **Repaired:**
    - `farmSearch` read through `unbound` (the raid's alone may): it now reads the live World;
    - a throw left the search's memo pending for good: a throw now drops the memo entry and the next call starts again;
    - the memo held a World for each content change: it now keeps 8;
    - the held plan's solve shared a call with up to `FARM_MOVES` ratings: it is now its own call;
    - a tolled buy did not withdraw its keys: now it does;
    - with a fare, a one-source buy lost its reset: the fare now goes after the reset, before the source;
    - the bag could take coins a listed piece needs: `decide.ts pieceKeep` (the trader's runes);
    - `party.md` and `farm.md` carried dated or measured figures;
    - `order.md`'s `farm-kit` did not name the keys;
    - `kitBetter`'s comment was labelled A: now B.
  - **Tried and taken back:** the farm's party with a listed drop open picked by the fewest seconds a win, so that A's First +
    Fifth + Second plays. It moved `check-farm` cases 3 and 9 and `check-farm-raw` case 1 (107/108: the order frees a capped
    fighter), so 107's order stands, a decision for the chat (below).
  - **Answered:**
    - the stay between chunks and the pair/two parties: not built; A shows no pair passes;
    - Proof 2: not written (see Proof);
    - the thirds' own steps: a member's step is its share of the leader's (`Step.party.members`, `joinParty`), checked by its take
      and toll in cases 2–4;
    - `kitBetter` for every boss: the farm's search and the plan need it, and the party, farm, raid and boss checks are green;
    - the line releases the `alone` holds: a line that kept them could not allow the res potions at all;
    - gold a member: the game gives each member its gold (the morning's record: 39, 27, 32);
    - buys behind any paid transition: only the island's trader stands behind one today;
    - the potions asked while the door is shut: the keys come with them;
    - `fight.md` and the HP left: a tie-break below the floor only, as `raidBetter`'s damage;
    - a third's island step splits the trio: its next decision brings it back;
    - a call's 18–24 s: under `HANG_MS`; the held plan's solve is now its own call.
- **Review 2 (`08804a6`): 22 findings, 4 repaired, 18 answered.**
  - **Repaired:**
    - the farm could never start while the raids' windows hold its potions (no set, so no ask): `withLine`;
    - a tolled buy's key withdraw could pause the queue, and a carried item was never taken: a buy now goes only behind a gold
      fare;
    - a worker could sail 2,000 gold for one or two keys: a batch of 6 at least;
    - `check-priorities` case 9's hash was stale after the roll-a-member chain hours (re-recorded; it also failed the first gate,
      beside `check-island` case 5, which the narrowing to open-side traders repaired).
  - **Answered:** the stay, the pair and two parties, A's shape, Proof 2 (as in review 1);
    - `raidSplitSearch`: it is the raid's; the farm's splits were solved the same way in `As.mts`, each party in turn on the bank
      the one before leaves;
    - the scratch search was not kept (scratch is deleted by the rules); its method is described above;
    - A's columns: the members' sets are in `D:\Temp\ammo-133\As-*.json` until the copy is deleted (not kept); the food is rest
      in the model; the measured cooldown is given beside it;
    - the bag stays in the buyer's bag (an objective's buy, as before 133; a deposit sweeps it at the next bank);
    - the coins as a supply need: `sourceFor` gives the Empress, out of reach alone, so no coin hunt is asked;
    - `islandSpot` for every content on the island's side: only keyed doors are new;
    - the memo keys: the same pattern as 132's (the result enters the World);
    - the search's calls and settling: under `HANG_MS`, the key moves with the fleet's gear as 132's does.

## Files
`src/plan/planner/{party,reach,stage,types,forward,gear,decide,supply,train,compile}.ts`, `src/state/{planner,queue}.ts`;
`scripts/check-empress-farm.mts`, `scripts/check-priorities.mts` (its hash), `scripts/scenarios/buy-behind-fare.mts`, `scripts/fixtures/copy-2026-12-26-1600.json`;
`docs/arch/planner/{farm,party,stage,needs,order}.md`, `docs/arch/{runner,scenarios,checks-party}.md`; `docs/tasks.md`.
Run: 16:58–20:03 (local, 12-26) · claude-opus-5-5 · gate 3 runs, 603 / 565 / 587 s · review: 48 findings, 15 repaired / 33 answered
