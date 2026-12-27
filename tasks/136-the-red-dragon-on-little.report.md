# 136 — The Red Dragon on little: the report

Start: `2c7b2c7` (the top of `rework` when the task began: `60678e7`, 135, plus the chat's notes). A, B and D are in; C is
the study below, done in this run. The live World is the snapshot of 12-27 00:00 UTC (`logs/world/2026-12-27.json`, kept as
`scripts/fixtures/world-2026-12-27-0000.json`), with stage 5's `spawns: ["draconic_harvest"]` as the stage file holds it. No
request was made to the game, and no storage copy was needed. `stage.json` was read and not edited.

## A — the full solve where the look loses

**The rule.** `reach.ts admitted(ch, world, monster, how)`:
- `"trip"`: a trip behind a fare, as before (the full solve alone, no fare kept for losses).
- `"full"`: new. The full solve alone, with the fare's budget kept. Every fight an event's demand asks reads it:
  - a member's gate (`events.ts` `wins`);
  - its seconds (`contentSec`), so the spawn's belt reads it too (`beltOf`);
  - who can ever be one (`possibleMembers` → `winLevel(…, true)`);
  - the "never silent" line (`eventWaits`).
- A monster the stage's `alone` names (the belts' and the spawns' monsters: the dusk beetle, the sandwarden, the Red Dragon…) asks
  the full solve from every caller. So its belt, its kill (the pick, the hunters, `pickSource`) and `stockPlans`' gear-alone test give
  one verdict.
  - The signal is the stage's word, static for a World. A belt's own existence could not flip its verdict pass to pass, as a
    `World.stocks` signal would.
- Everywhere else the planning look stays the cheap first filter, unchanged.
- A `spawns` row's monster is an event's, so it is covered both ways.

**Who is admitted now** (12-27, no totem). The look loses the Red Dragon for all five (p 0); the full solve wins for all five:

| | First | Second | Third | Fourth | Fifth |
|---|---|---|---|---|---|
| full solve p | 0.993 | 0.968 | 0.875 | 0.968 | 0.985 |

- The spawn's member is **First**: ≈13 kills in 15 min on 16 Fire Res and 125 Greater Health. The others stop at "gate: no
  admitted win on the pool the members before it left above the raid's window": 274 Greater Health are left, and the raid's next window keeps 268.
- On the start, nobody was a member, and the line said "no plan of ours admits First and Fifth". Now the spawn's belt is asked:
  138 Fire Res and 945 Greater Health for the next hour (First 52, Fifth 62 kills an hour). Before, there was none.
- With a totem the member is Fifth.
- With the potions laid up (3,000 Greater Health, 500 Fire Res, a totem), four go: Fifth 38, First 30, Fourth 23, Second 13, so
  104 kills a spawn.
- At a floor of 0.99, the three workers' full solves fall under it, and they stay out with the gate's line (check-cap-spawn 16).

**What it costs a decision.**
- The five heroes' verdicts at the Red Dragon on a cold World: 0.3 s in all.
- The spawn's whole member rule on a cold World: 24.1 s on the start, 24.8 s now (that figure includes B).
- A decision (`s9-decisions`, 220 rows, the final code) costs about the same:
  - the 12-27 World's first decision: 42.3 s → 33.2 s (the Baby Red Dragon admitted on the gear alone: no belt to solve);
  - the decisions after the first on a World: median 44.1 → 43.9 ms, p90 678 → 668 ms;
  - all decisions: median 251 → 201 ms.
  - The full solve is one cached solve per hero, monster and World.

## B — a take past a stack

**The rule.** A fight's take of a utility potion may pass a slot's 100. One stack is worn and the rest rides in the bag
(`consumables.ts overStack`). The kills a trip carries are the most whole kills whose potions past the stack and food fit the bag's
room together (`bagKills`), and never fewer than before:
- **a fight step** (`fightTake`): half the bag, or a stay's room after what rides and the drops (`foodRoom`). Its potions past the
  stack and its food share the room; with no potion past a stack it is the old formula exactly.
- **a spawn member** (`events.ts`): the stock it may take (no stack's cap). Its potions past the stack and its food fit the bag's
  room after its keys and the drops together. The food is the best heal its stock holds that the loss covers, as `foodsTake`
  takes it first (`bagFood`).
- **a spawn's hour** (`brewedPlan`): from a stack and the bag. So the spawn's stock follows.
- **a kill's belt** (`standPlan`, `eventStocks`): a trip is what a stack of each and the bag carry (`StockPlan.kills`, `.per` with
  the food). Its want and its next trip follow.
- `takeOf` no longer caps at a stack: the member's cap and the bag do, and the forward model drinks what the kills drink.
- **a monster's stock plan** (`stockPlans` → `brewedPlan(…, cheap)`): the plan of the fewest win seconds at the potions' chain, not
  the most kills in an hour. With a stack and the bag, a dear potion's plan carried the most kills: the hellhound on Health Potion
  at 3,587 s a kill, against Small Health's 747. Found by `check-bids` 17 in the first gate run.
- **an event's reserve need** (`consumables.ts`, members below the cap) keeps a stack a member. Uncapped, the spawn's hour asked
  2,396 Health Potions for cultist_purifier (the first gate run's `check-gear-first`). Its line has a `shortcut:` comment.
- The asks stay bounded by the stock above a raid's window, as before (`aloneKept`, `reservable`).

**In play.**
- The reset already put a take past a stack into the bag beside the worn stack, and kept it there (task 082's `wantCount`, the
  party's way).
- A solo fight item now tops the slot up from the bag between fights when it is under `SHORT_STACK` (`queue.ts topUp`, the
  party's helper, one equip). A refusal is one line, and the slot rides as it is.
- The item's `keep` holds the bag's potions through a bank-off. Nothing is fetched from the bank inside the trip.
- Not touched: a raid's and a party's kit (`party.ts`, `runParty`), and an event boss's party (`bossParty`).

**The trip's kills, before → after (12-27):**

| | before | after |
|---|---|---|
| Red Dragon, no totem, today's potions | nobody (A) | First 13 (125 Greater Health: the stock above the raid's window binds) |
| Red Dragon, one totem, today's potions | Fifth 11 (93 Greater Health, its stack) | Fifth 16 (135 Greater Health: the stock binds) |
| Red Dragon, one totem, potions laid up | Fifth 13 | Fifth 38 (274 Greater Health, 46 Fire Res, 46 Cooked Hellhound Meat: the bag binds, 38 of the hour's 51), then First 30, Fourth 23, Second 13: **104 a spawn** |
| Fennec, the raid's keys held (40 banked) | 8 a trip (96 Greater Health) | **21 a trip** on one key (252 Greater Health, 26 Earth Res; the food in the bag binds); 18 with a totem banked (another set) |

- Behind the Fennec's larger trip, its kill now waits for a whole trip's belt: "the Fennec's kill waits for its belt: 123 more
  Greater Health Potion (129 of 252, a trip), brewed by Third". One key pays one trip.
- A spawn member's hour is bound by the bag, not the hour, once the belt is laid up: Fifth's 38 of 51 fill 233 slots (174 Greater
  Health past the stack, 46 Fire Res, 46 meat, the drops). The Red Dragon costs ~1 meat a win beside 7 potions.

## C — the Red Dragon's set (read-only)

### The board (`D:/Temp/ammo-136/c-board.md`)
**How the reads were taken.**
- The reads just before and just after a spawn show each hero in its other kit with an empty belt: the potions go on after the
  read before and back in the bank before the read after.
- So the Red Dragon kits and belts come from the five reads taken during a spawn (12-08/1600Z, 12-20/0600Z, 12-21/1800Z,
  12-24/0800Z, 12-25/2000Z). Their quantities come from the raw bodies; the derived reads hold no quantities.
- Spawn times are from our journal: 11 spawns in the window.
- `use` counts eating. A belt potion is drunk inside the fight, never as a `use`.

| style | set at the dragon | belt | potions a kill | rest | food | equips | bank inside |
|---|---|---|---|---|---|---|---|
| uaprsf (frtCombat, frtMiner, frtFish) 57–75 kills, 0 deaths | Moonlight Staff / Adamantite Sword, Fire Shield, Desert Wrap, Medic Armor or Mithril Platebody, Enchanter Pants, Adamantite Boots, Mithril Ring ×2, Heart Amulet, Codex/Totem/books, **Greater Healing Rune**; 2,120–2,335 HP | Fire Res + Enhanced Boost (32/32 left after ~70 kills, 63/63 after ~37) | **2, no restore** | 0–1 | ~1 meal a kill (swordfish, hellhound, salmon) | 4–12 a spawn | none (0–10 transitions) |
| uaprsf's weaker (frtMiner 12-08, frtCraft, frtWood) | Adamantite Sword, Fire Shield, White Knight Armor… | Fire Res + Greater Health, 72–115 Greater Health in the bag | can't tell | 1–157 | ~1 a kill | ≈ one a fight (a top-up before nearly each fight, a reading) | none |
| Fox___ 46–66 | Fox_1/Fox_3: Adamantite Sword, Fire Shield or Adamantite Shield, Desert Wrap, Medic/Obsidian Armor, Enchanter Pants or Adamantite Platelegs, Greater Healing Rune; 2,495–2,615 HP | Fire Res + a boost (64/64 after ~37); Fox_4 Fire Res + Greater Health; 12-20 none at all | 2 (12-20: 0, a rest a fight, 26–31 kills) | 0–54 | heavy in S9 | 3–14 | none clear; one death each on 12-24 |
| Turbofish 36–44 (195 for five) | Wrathsword / Hell Staff / Adamantite Sword, Fire Shield, Malefic/White Knight Armor, Healing Rune; 1,660–2,165 HP | Greater Health + Fire Res (8 of 9) | can't tell (refilled) | **0** | ~1 cheap meal a kill (chicken, trout) | 23–42: a bank trip every ~3–6 kills | **yes**: Greater Health back to 100, Fire Res run down to 3–6 |
| hunter2 21–62 | Adamantite Sword / Hell Reaper, Fire Shield, Malefic Armor, Enchanter Pants, Healing/Enchanted Rune; 1,625–1,865 HP | changes each spawn; 12-20: Health Boost + Greater Health, **~5 Greater Health a kill** and 6–13% lost | 2 (boost pairs) or ~6 | some | heavy | 7–10 | — |
| aropan 21–41 | Hell Reaper / Adamantite Sword, Fire Shield, Desert Wrap, Malefic Armor, Enchanter Pants, Burn Rune; ~1,670–1,880 HP | Greater Health + Fire Res always | can't tell (refilled) | rests instead | little | habit | **yes** |

**What the board does.**
- **Two regimes.** The fast kits (uaprsf, Fox_3, hunter2/Viconia) wear a Greater Healing Rune on ~2,100–2,600 HP. They drink exactly
  two boosts a kill (Fire Res plus Enhanced Boost, Health Boost or Diabolic Elixir) and no restore potion. They stay the whole hour
  with no bank trip.
- The Greater Health kits are the lower-HP ones (1,625–1,880). They refill at the bank (Turbofish, aropan) or by about one equip a
  fight (uaprsf's weaker heroes).
- **Fire Res is the constant**: in 25 of the 35 non-empty belts read during a spawn. It is drunk once a fight.
- **A potion-free way exists**: Fox_1 and Fox_2 on 12-20 (Fire Shield, Greater Healing Rune, ~2,400 HP) rested after every fight
  and took 26–31 kills, 0 deaths.

### The fleet (12-27 snapshot; `D:/Temp/ammo-136/c-sets.mts`)
**How it was measured.** The full solve on the whole bank, with the potions laid up (10,000 Greater Health and Fire Res: the
belt's), for each hero alone. The kills in a spawn's hour are after B: the spawn's usable 3,328 s at the hero's seconds a kill,
capped by what a stack, its food and the bag carry (the member rule's fit).

**Each hero's best set of what is held.**

| | today (no totem) | five totems |
|---|---|---|
| First | p 1.000, 70 s a win, 1 Fire Res + 8.0 Greater Health a win, **30** kills · Moonlight Staff, Healing Rune, Fire Shield, Mithril Helm/Platebody/Platelegs, Adamantite Boots, Heart Amulet | p 1.000, 78 s, 1 + 7.0, **33** (Piggy Armor, the totem) |
| Second | 0.973, 70 s, 1 + 8.2, 29 | 1.000, 66 s, 1 + 7.0, 33 |
| Third | 0.988, 105 s, 1 + 15.2, 16 (Mithril Sword) | 1.000, 102 s, 1 + 13.0, 18 |
| Fourth | 0.973, 70 s, 1 + 8.2, 29 | 1.000, 66 s, 1 + 7.0, 33 |
| Fifth | 0.998, 58 s, 1 + 6.0, **38** · Adamantite Sword, Enchanted Rune, Fire Shield, Corrupted Crown, White Knight Pants, Greater Emerald Amulet | 1.000, 66 s, 1 + 6.0, **38** |

- Each hero is solved on the whole bank, so two of them may wear the same single piece: the fleet holds one Adamantite Sword and two
  Moonlight Staffs.
- The Red Dragon's seconds a win are close for all (58–78 s). The bag binds the hour: 7–8 potions a win, ~100 of them past a stack
  by 30 kills.

**Each piece the board wears and the fleet lacks, added alone** (five totems; potions laid up; the best hero that moves; the base
First 33 on 8 potions, Second and Fourth 33, Fifth 38 on 7):

| piece | the best that moves | its bill from what is held, what is locked |
|---|---|---|
| Enchanter Pants | Fifth **44**, 5.1 Minor Health + 1 Fire Res a win | gearcrafting 35 (Third 50); 8 Magical Plank (0 held), 2 Full Moon Vampire Cape (0: the Full Moon's drop); the rest held |
| Medic Armor | Fifth **43**, 5.1 + 1 | gearcrafting 50; 3 Red Dragon Scale (0: the row's own drop), 3 Solar Desert Scorpion Tail, 3 Fennec Tail, 2 Fire Crystal (0 each) |
| Desert Wrap | Fifth 41, 5.4 + 1.1 (p 0.932) | no recipe: a drop |
| a second Adamantite Sword | First **38**, 6.0 + 1 | weaponcrafting 50 (Second 50); 3 Adventurer Skull (0 held), the rest held |
| Greater Healing Rune | Second, Fourth **38**, 6.0 + 1; First 33 on 6.1 Minor Health + 1 | 100 Sandwhisper Coins at the trader (the Empress's farm pays them) |
| Obsidian Armor | Fifth 32 on 6.3 Greater Health and **no Fire Res** | gearcrafting 30; 5 Spider Leg, 4 Full Moon Vampire Cape (0 each) |
| Dust Amulet, Red Dragon Shield | worse for the best hero (Fifth 30, 25) | the shield: 4 scales, 4 tails, 2 crystals (0 each) |
| White Knight Armor, Hell Reaper, Lifesteal / Greater Lifesteal / Healing Rune, Corrupted Skull, Emerald Book, Sandwhisper Codex | nothing moves | — |

- A piece added alone may land a worse set for one hero: Fifth with the rune alone gets 32 at p 0.850. The search is a heuristic,
  so read these rows by their best hero.
- **The four together** (Greater Healing Rune, Adamantite Sword, Enchanter Pants, Medic Armor): First p 1.000, 66 s a win, **1 Fire
  Res a win and no Greater Health**, **51** kills an hour (the hour, not the bag). Second, Fourth and Fifth 47 each at p 0.945,
  solved alone before the food term; on 1 Fire Res a win the bag does not bind. It is the board's style: the rune instead of the
  restore potion.

### The answer for the chat
**First and Fifth together** (First solved first, Fifth on what First leaves; five totems; potions laid up):

| what is added | First | Fifth | kills a spawn |
|---|---|---|---|
| nothing | 33 on 1 Fire Res + 7.0 Greater Health a win | 38 on 1 + 6.0 | 71 |
| a Greater Healing Rune each | 33 on 1 + 6.1 Minor Health | 38 on 1 + 6.0 | 71 |
| and a second Adamantite Sword | 33 | 38 | 71 |
| and Enchanter Pants ×2 | 44 on **1 Fire Res alone** | 37 on 1 + 6.1 | 81 |
| and Medic Armor ×2 | 51 on 1 Fire Res | not admitted (the search's miss on that pool) | — |

- **On 12-30** (the totems banked, nothing else), First and Fifth bring ≈ 71 kills a spawn on 7–8 potions a win.
  - That is about 280 Greater Health and 40 Fire Res an hour each, ≈ 7 scales a spawn.
  - The workers come after them on the same belt: with the potions laid up the member rule sends Fifth 38, First 30, Fourth 23
    and Second 13, so 104 kills (≈ 10 scales) a spawn, at 7–22 Greater Health a kill.
  - The belt is the bound: 945 Greater Health an hour for the two fighters is ~470 Algae a spawn, against the 2,128 Algae banked
    on 12-27 of which the Empress's farm asks 1,170.
- **After the Empress's farm** (its Sandwhisper Coins pay the Greater Healing Runes): the board's fast style is reached.
  - Fire Res and at most one more potion a win. With Enchanter Pants, First takes 44 kills on 1 Fire Res a win; with Medic Armor
    too, 51 on 1.
  - The hour caps one hero at ~51 kills, at 66 s a win with the walk.
- **100 kills a spawn on two potions a win or fewer**:
  - Two heroes in the rune-and-pants set make ≈ 81 in the solves measured. 100 takes two full sets (rune, sword, pants, armor: First
    51, and Second, Fourth or Fifth 47 when solved alone) or a third hero in the set.
  - Every piece is needed twice. The fleet holds one of them today: the Adamantite Sword, Fifth's.
  - The lines, in the order of kills a spawn per hour of getting:
    1. `pieces`: **Enchanter Pants ×2**. +6–11 a hero, and the step to 1 potion a win (First). Locked: 2 Full Moon Vampire Capes
       each (the Full Moon's drop) and 8 Magical Planks.
    2. `pieces`: **Medic Armor ×2**. +5 alone, and with the pants and the rune 51 on 1 Fire Res. Locked: 3 Red Dragon Scales each
       (the row's own, so after the first spawns), Solar Desert Scorpion Tails, Fennec Tails, Fire Crystals.
    3. `buy`/the trader: **Greater Healing Rune ×2**. 100 Sandwhisper Coins each (the Empress's farm). +5 for Second and Fourth,
       and First off Greater Health. It pays with the pants and the armor beside it.
    4. `pieces`: **Adamantite Sword** (a second). Second makes it; 3 Adventurer Skulls short. +5 for First alone.
    5. `alone.red_dragon`: keep `fire_res_potion` (one a win in every set); `greater_health_potion` falls off as the rune and the
       pants come. The board's second potion (Enhanced Boost) is not ours: Magic Sap, no source of ours.
  - With two full sets: ≈ 100 kills on 1–2 potions a win, 10 scales a spawn, 10 spawns for the hundred, inside the ~33 expected.
- **Why Enchanter Pants is "not asked by the road"** with the Red Dragon on `spawns`: a `spawns` row gives no gear need, by 135's
  rule (`targets.ts spawnTargets`: no standing kill, no parent, no gear need). The road's own monsters' sets do not take the pants;
  only the dragon's would.
  - Asking it would mean listing `draconic_harvest` on `achievements` (its parent then asks the set's pieces), or a stage line
    for a spawn's gear.
  - Its bill is also locked today: no Full Moon Vampire Cape and no Magical Plank are banked.

## D
- **The Fennec's own key.** Once the raid's keys are held, the Fennec's trip asks no key of its own:
  - Its leaf is cut while the keys held after it would not cover the next window's entries (`decide.ts` `keyTrip`: held − 1 <
    members, 5).
  - Above that it goes, and spends one of the raid's spares. The raid's want (`party.ts keyWants`: members × (1 + spare), 10 on 12-27)
    then asks it back through the baby dragon's kills.
  - So the Fennec is fed by the raid's want while the raid is listed. With the raid off the list, nobody farms a key. Repairing
    that is no line or two, and was not done.
- **A `bids` line for a way's item** (`sonnengott_key`). The stage accepted it, but `bidsOf` counted only a training's runs, a
  listed piece's, a listed objective's and the stars' dust, so it asked nothing.
  - Repaired (`market.ts`, two lines): a listed raid's way-in key asks the raid's `want`, "for a listed raid's way in", less the held.
  - On 12-27: "Sonnengott Key ×6 wanted". It is placed by the bid rules as any listed code: one above another's bid, else the
    reference; neither is read on the snapshot, so none yet.

## The proofs
1. **The fight's check** (`check-cap-spawn` 15, 16 on the 12-27 snapshot, no totem).
   - 15: the look loses (`admitted` false) and the full solve wins (`"full"` true, p 0.993). First is the spawn's member with its line.
   - 16: at a floor of 0.99, every hero whose full solve is under it stays out, "gate: no admitted win".
   - On the start, the probe gives no member at all ("members: none").
2. **The belt's checks and the scenario.**
   - `take-past-stack`, on the fake: a take of 300 Small Health. The reset wears 100 and puts 200 in the bag, the item tops the slot
     up between fights (≥ 2 equips), all 30 fights are fought (a stack's are 11), and no bank withdrawal comes inside the trip. No
     fight is refused for a full bag, and the 30 left are banked at the next reset.
   - On the start it is red: "ran dry after 12 fights … its stacks no longer pay a fight (200 Small Health Potion left)".
   - `check-kill-belt` 6, the planner's side (new): First's step at the beetle takes past a stack, its kills past a stack's, and the
     units past 100 with its food fit the stay's room beside the drops. 1–2: the belt and the step take a trip.
   - A raid's kit is unchanged: `party.ts` is not touched, and `raid-bag` and `raid-potion` pass as before.
3. **The 12-27 snapshot, the Red Dragon's members and kills a spawn, before → after:** the table in B (one totem: Fifth 11 → 16 on
   today's potions; Fifth 13 → 44 + First 33 + Fourth 32 + Second 15 with the potions laid up).
4. **`s9-decisions --compare`** against the start (a scratch worktree at `2c7b2c7`), on the final code: 216 of 220 rows identical.
   - B, `world-2026-12-06-1027` Third: was the fishing lane, now "a spawn's stock: … Minor Health Potion ×386 for the Cultist
     Emperor's spawn (… an hour of First and Fifth, ~102 kills) … 226 held of 612". The spawn's stock follows the larger take:
     before, a stack each was covered.
   - A, `world-2026-12-27-0000` Fifth, First and Third: the Baby Red Dragon is on the stage's `alone`, so its key hunt asks the
     full solve. Fifth is admitted there on the gear alone, at 78% and 110 s a win with no potion; the look had lost it.
     - Fifth: was its chicken task, now "the kit's kill: … Sonnengott Key ×6 … 12 kills now … wins 78% of fights, 110 s a win".
     - First: was that kill with 9 Fire Res, now its task coin. Its why adds "the Fennec's kill waits for its belt: 97 more Greater
       Health Potion (131 of 228, a trip)": B's whole trip.
     - Third: was the raid kit's Fire Res (with "the keys' belt 99"), now the kitchen. A key hunt won on the gear alone asks no belt.
5. **The checks that moved with B, and why.** Each was re-pinned so that it keeps its subject; none was a fault:
   - `check-cap-spawn` 5, 7, 8: the emperor's Fifth 36 kills on 222 Minor Health. The island's first trips bring its 32 (First 23,
     Fifth 19), and Fifth's second trip brings its 10, so no worker comes.
   - `check-island-bank` 13–17: First's and Fifth's bags at 30 there, so that a stack still ends a trip and the second trip stays tested.
   - `check-lab` 2, 5, 11, 13: the emperor's stock is its hour of Minor Health now. The Health Potion is free for the hellhound and
     its plan carries the hour. No Health Potion is banked in those cases, and in 5 and 13 its recipe goes too.
   - `check-stay-eats` 3, 4: the Sandwarden belt's trip (306 Greater Health) would make its eggs Second's need. Its leaves are banked there.
   - `event-take-pays`: Ann's 13 kills on 188 Health Potion, the stock's and not a stack's; Bob and Cid get none.
   - Also: `check-listed-bid` 4 (D).
   - From the first gate run, all for the same spawn-stock reason; each keeps its subject:
     - `check-bids` 6, `check-gate-order` 2 and `check-on-hp` 6, 8: the Cultist Emperor's spawn stock is its hour of Minor Health
       (612 on 12-06), so Third brews it where those cases pin its step. The emperor's stock is banked there at 1,000.
     - `check-raid-parties` 6: the Sea Marauder's spawn stock is its hour of Health Potion (146), so Third brewed it instead of the
       bagful the case cuts. It is banked there.
     - `check-bids` 17: the bank's 86 Health Potion are no stock's now, and won the hellhound for every hero at their chain. None is
       banked there, so the hunt is the plan's.
     - `check-lab` 2 and 11 went back to their own Small Health expectations once the stock plan was its cheapest; they keep no
       Health Potion banked, for the reason of `check-bids` 17.
   - `check-gear-first` 1–3 failed on the event reserve uncapped (above); it holds with the reserve at a stack again.
6. **The gate.**
   - Run 1 (`7aee531`): 283 of 288 in 600 s. bids, gate-order, gear-first, on-hp and raid-parties failed (above).
   - Run 2 (`6758750`): 288 of 288 in 620 s, green.
   - Run 3 (`bb4eb3c`, after merging `rework`'s S10-16): 288 of 288 in 612 s, green.

## What was left
- A monster's stock that is no belt (`eventStocks`' last line: the hellhound's, the bat's) still asks a stack at most. Its step
  takes past a stack where the bank holds more.
- The look still stands in `stockPlans`' gear-alone test, and in every caller that is not an event's.
- The Red Dragon's set is no gear need while the row is on `spawns` (above). The Fennec's keys come only through a listed raid's want.
- The bag binds a laid-up spawn hour (Fifth 38 of 51). A lighter food, or none on the HP in hand, would carry more.
- The party's top-up (`runParty`, task 082) still catches an outage and a 486 as a refusal; the fight item's now rethrows them.
- An event's reserve need still asks a stack a member, not the trip's carry (the `shortcut:` above).
- A spawn's stock picks the plan with the most kills in its hour. With the bag, that may be a cheaper-per-unit, hungrier potion: the
  Sea Marauder's is Health Potion ×146 now, beside its `alone` Greater Health.

## The review
Round 1, a fresh-context review of the diff: 11 findings, 7 repaired and 4 answered. No hard rule was broken beyond those below,
and no way a hero is left standing was found.
- **Repaired:**
  - **The potions past a stack pushed the food out of the bag.** A plain step on 7 Greater Health and 1 food a win fell from 11
    kills to 5: the food cap ran at the potions-only count. Now one fit takes the potions past the stack, the food and (on a stay)
    the drops together, and with no potion past a stack it is the old formula. A spawn member's food is in its fit too.
  - **A kill's belt still met the look** at its kill (the pick, the hunters, `pickSource`). The stage's `alone` now asks the full
    solve from every caller.
  - **A planner check for the take past a stack:** `check-kill-belt` 6.
  - **Stale statements:** `runner.md`'s top-up, `events.md`'s "a stack ends a member's kills", `checks-cap.md`'s lab, kill-belt and
    traded lines, and `food.md`'s trimmed "a worker's" line.
  - **The top-up caught an outage as a refusal.** It now rethrows it, so the runner holds and retries.
  - **A measured number in `fight.md`.**
- **Answered:**
  - "Two asks still stop at a stack". The kill's-stock label now says "a trip" for a belt. A monster's stock that is no belt
    (`eventStocks`' last line) is not among the task's asks and stays a stack: its step takes past a stack where the bank holds more.
    An event's reserve need has no stack's cap (its demand is its kills' units).
  - The report's items: here.
  - The fight item's `keep` reaching party and raid items: a take past a stack rides in their bags too (082), so keeping it through a
    bank-off is right for them.
  - The checks whose inputs changed: each is named, with why, in Proof 5.

Round 2, the same prompt on the new diff: 12 findings, 5 repaired and 7 answered. No hero left standing was found.
- **Repaired:**
  - **An event's reserve still capped a potion at a stack**, and judged its fight with the look (`consumables.ts` `one`, `h0`).
    It now asks the spawn's hour, as its take does, and its verdict is the full solve.
  - **A 486 at a top-up counted as a refusal.** It is held and retried now, as an outage is. A 478 (the bag lacks it) stays a
    refusal: the next round's gate ends the item dry.
  - **`check-kill-belt` 6 had no "red on the start".** Proven: on `2c7b2c7` it fails at ×8 on 96 Greater Health.
  - **Stale headers and docs:**
    - check-cap-spawn's header (5, 7, 8);
    - the check docs: island-bank's bags of 30, stay-eats' banked leaves;
    - `scenarios.md`'s event-take-pays line, `food.md`'s reserve line, `admitted`'s doc comment.
- **Answered:**
  - A monster's stock that is no belt still asks a stack: in What was left.
  - `brewedPlan`'s planning-grade potion solve still decides a spawn's stock where `alone` does not name the monster, and
    `possibleMembers`' `potionSet` falls back to it. That is a plan's solve, not `admitted`. A `spawns` row whose fight needs potions
    is the chat's `alone` line (the Red Dragon has one).
  - "Bound by the hour": the bag binds, 38 of 51, as B says.
  - The full solve reaches every caller at an `alone` monster. That is round 1's repair: one verdict for a belt's kill and its test.
  - The fight item's `keep` for party and raid items: as in round 1.
  - Coverage the re-pins dropped:
    - "members are added until the demand is met" and "after the fighters" are still exercised (check-cap-spawn 1 and 9, `event-enough`);
    - check-lab 5 and 13 already ran on a catalog without most potion recipes, and now one more is gone.
  - Docs trimmed outside the change: the 30,000 budget.
  - check-onepage's whys: the gate answers it (below).

After round 2, the first gate run found five checks (Proof 5). Two `src/` repairs came of it: the stock plan's cheapest, and the
event reserve back at a stack. No third round was run (the skill's limit is two).

## Restart
Needed: the planner and the runner changed. Not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri
21:00 UTC).

Run: 16:47–19:30 (local, 12-27) · claude-opus-5-5 · gate 3 runs, 600 / 620 / 612 s · review: 23 findings in two rounds, 12 repaired / 11 answered
