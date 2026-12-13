# 106 — The points: the table of today, the free hands, the kit that opens the rest, the stage's list: report

## Summary
**Start**: `d0beb9b` (105); the planning chat's files committed first as `Rework notes` (`6f3b9fa`). **The copy** (`D:\Temp\ammo-106\live.db` + `-wal`, deleted): 11:02 UTC 12-13, 159,857 gold, 359 tasks coins, 62 enchanted coins; weapon/gear/jewel 46/48/41; the World `docs/strategy/106/world.json`. No request to the game; nothing under `src/` changed. **Restart needed: no.**
- **A** (`points.md`; `fights.mts` solves 29 monsters alone, as the pair and the three trios, in what is held, in every wearable the crafts make at 46/48/41, and at 50/50/50): **42 open, 130 points** — counters 13 (they come by themselves: 12-17, 01-01, 01-03), an event's window 18 (14 listed), the island 18, a boss a party passes in what is held 14, the raid 3, today 3, `use` 14, a fight only an unmakeable kit passes 10, no kit passes 37. New since 074: the 50s' pair passes Rosenblood (97.8%, 23 potions a win; the trio with Fourth 75.8%, 2) and the lich (99.8%); a trio passes the duskworm (96.5–99%, but ~46 potions and 4.3–4.8 h a win); alone the grimlet and the emperor 100%, the sea marauder 96.8%. **Best by points an hour**: blood_of_the_cursed 4.07 (one win), its_malefic 0.48, strange_miner 0.29, queen 0.27, the_worm_turns 0.23, magic_lumberjack 0.16, magic_harvester 0.13, the miner's three 0.122 (6 in 49 h of Fourth), the lumberjack's two 0.106 (4 in 38 h of Second), the fisherman's two 0.071.
- **B** (`hands.md`, 105's road from the copy): free hours 12-13 → 12-27 — First 136, Fifth 136 (none until the crafts are at 50 on 12-22, then 21–23 a day), Second 321 (21–23 a day), Fourth 157 (from 12-17; 22–23 a day from 12-21), Third 0 (329 h of kitchen). Each listing beside the stage (12-27: 94 points):

| listing (now · at the bank's opening) | points, done | hours | fares above base | crafts at 50 | Third's kitchen |
|---|---|---|---|---|---|
| master_miner, adamantite_mastery, shining_secrets | +6, 12-21 → 12-23 · same | Fourth 49 | 3,979 · 4,000 | weapon −34 h · +13 h | — |
| master_lumberjack, palm_paradise | +4, 12-15 · 12-21 | Second 38 | 52,708 · 2,024 | weapon −66 h · +9 h | — |
| master_fisherman, catch_and_cook | +4, 12-16 · 12-22 | Third 57 | 56,237 · 50,000 | weapon −30 h · −11 h | −59 h · −56 h |
| master_alchemist | +2, 12-15 · 12-21 | Third 39 | 60,582 · 52,000 | weapon −37 h · +8 h | −37 h · −39 h |
| making_a_nether_portal (Fourth's imps) | +2, 01-02 | Fourth 175 | 88 | weapon −30 h | — |
| potion_brewer | none (the Lava Fish is another layer) | — | — | — | — |

The weapon date moves 1–3 days under listings that never touch it (potion_brewer, which does nothing, −32 h): the 50s' and Fourth's hours shift between the trainings' kills and their tasks. It is no timing noise — the copy moved 5–30 min on moves every date by exactly that.
- **C** (`kit.md`): **no locked fight opens with pieces the crafts can make.** The efreet (closing_the_gate 4, welcome_to_hell 3) passes with today's crafts only on a Hell weapon (cheapest set: Bow from Hell, Sand Snakeskin Armor and Boots, Greater Emerald Amulet, 92.5%), and every one asks Efreet Cloth (a **circle**) or Flameche's Fire Dust (0% in every kit); without one the efreet is 0%. The dusk beetle (a_peaceful_island) needs the same bow (72% without it). The level-50 sets of the desert scorpion, the fennec and the baby dragon ask the Sandwarden's Golden Dust, the solar scorpion's tail or the red dragon's scale (all three 0% at 50/50/50), or Fire Dust. The empress tops out at 46.8% (a trio with Second at 50/50/50), the Sonnengott at 4.5%. Pieces makeable now that open nothing alone: White Knight Armor, Mithril Boots and the Greater Emerald Amulet (≤0.5 h), the Darkforged Shield and the three Sand Snakeskin pieces (17–26 h of the island's drops). Order: nothing until Flameche or the Sandwarden can be beaten.
- **D** (`use.md`): art_of_teleportation 2 — 100 recall and 100 forest bank potions (200 gold each, or brewed at alchemy 5/20, ~0.7 h a hundred), 81 enchanted (the raid's way in; these come by themselves), 100 sandwhisper (alchemy 50 from the island's plants; it lands on the island's bank tile, so each saves a boat fare). carnivore 2 — the desert scorpion is locked (C). eat_the_forbidden_fruit 3 — 100 fruit at one corrupted gem each (51 banked; ≈24 h for the rest); 800 HP each, eaten in place of 200 salmon. gourmet_chef 3 — 300 fish soup (milk, salmon, trout; it heals more per cook-second than the salmon) and 121 mushroom soup (stage `drop` destroys the mushroom); the runner already eats with `use`. Today `cost.ts unitSec` prices a `use` target at ∞. The engine's part: a food path (4 files, small–medium) and a potion path (5 files, medium).
- **E** (`rehearse.md`): `{"achievements": ["blood_of_the_cursed", "master_miner", "adamantite_mastery", "shining_secrets", "making_a_nether_portal"]}`; then, by hand, once the island's bank is open **and** weaponcrafting is 50: `"master_lumberjack", "palm_paradise"`. No `pieces`, `party.third` or `buy` (C). Rosenblood falls on the first decision, to the trio with Fourth (94% in the step's plan, 170 s).

| 21 days from the copy | points 12-17 · 12-21 · 12-24 · 12-27 · 01-02 | gear · weapon · jewel at 50 | fares (most in a day) | coins 12-27 |
|---|---|---|---|---|
| the stage as it stands | 84 · 87 · 93 · 94 · 99 | 12-14 13:30 · 12-21 19:12 · 12-22 02:15 | 12,154 (5,122) | 1,107 |
| **the proposal** (`e-late`) | 87 · 90 · 106 · **107** · 112 | −1 h · +15 h · +2 h | 35,518 (13,069) | 1,043 |
| the same, the lumberjack's two at the opening (`e-nodusk`) | 87 · 93 · 107 · 107 · 112 | −1 h · **+33 h** (Second stays on the island) · −4 h | 39,518 (13,069) | 978 |
| B at once, nothing of C (`b-all`) | 92 · 100 · 109 · 109 · 115 | −3 h · +19 h · +11 h | 212,479 (29,786, ceiling-bound 12-14 → 12-19) | 1,033 |

`the_worm_turns` listed changes nothing in the model (`e-list` = `e-nodusk`): it plays no party at an event's boss. secure_the_island ends 12-21 in the proposal (base 12-19), so Fourth pays the boat for its bags until then (20,299 on 12-19 and 12-20).

## Decisions for Alex
1. **blood_of_the_cursed**: your hold was on farming a boss at the cap; the first kill is already built: +3 on the first day for about two potions. Lift it for the first kill only (life_lover and elementary_book stay held)?
2. **The miner's three** (master_miner is one of the four master_ you hold until the bank opens): +6 by 12-23; 35,518 of fares in 21 days for the whole list, no day above 13,069.
3. **The lumberjack's two**: 2,024 of fares once the bank is open (52,708 if listed now), but only after weaponcrafting is 50 — listed at the opening they keep Second on the island and weaponcrafting reaches 50 33 h later.
4. **Left out, yours to weigh**: the fisherman's two (50,000–56,000 of fares and 56–59 kitchen hours for 4 points), the alchemist (52,000–61,000 for 2), the portal by the Gemstone Merchant (133,350 gold for the 381 pieces; the list takes it with Fourth's imps instead, 175 h, done 01-02). The proposal leaves 64 fewer tasks coins by 12-27.

## What the engine lacks, in the order the points ask for it
1. **A boss farmed at the cap for its drop** (8: life_lover — 1,200 lich wins, ≈134 h of a trio; elementary_book — 1,500 Rosenblood wins, ≈1,100 h): rule 8 asks every member's XP pick. Medium.
2. **`use`** (8 in reach: gourmet_chef 3, eat_the_forbidden_fruit 3, art_of_teleportation 2): the food path, small–medium; the potion path, medium (D).
3. **The duskworm's first kill** (the_worm_turns 3): a held trio passes, but at ~46 potions and over 4 h a win, and the forward model plays no party at an event's boss. Small–medium, and the potions are yours.
4. **A worker on the island sails home for its craft's batch**: rule `isle` holds Second (weaponcrafting +33 h). Small.
5. **The planner's island hours** count the fares as hours (master_miner 112 h; the road plays the three in 49 h). Small.

## Files
`docs/strategy/106/`: `world.mts` → `world.json`; `fights.mts` → `fights.json`; `points.mts` → `points.md` (A); `road.mts` (the forward runs, scratch `D:\Temp\ammo-106\road-*.jsonl`); `hands.mts` → `hands.md` (B); `kit.mts` → `kit.md` (C); `use.mts` → `use.md` (D); `rehearse.mts` → `rehearse.md` (E). `docs/tasks.md`; this report.
