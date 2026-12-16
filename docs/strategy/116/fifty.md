# 116 D — the level-50 ones now

From the catalog (`public/data/`: items, resources, monsters, maps, npc_items), the World of `world.json` (14:25 UTC 12-16), A
(`points.md`), the journal's measures (seconds a unit, the fares: `points.mts`), the scratch service (`lines.md`) and the forward
roads (`road.md`, 21 days from the copy). Hours "est." where the journal has no measure.

## D.1 potion_brewer (2) — the Lava Fish is behind the Sun's key

| half | recipe (alchemy) | 50 brews ask | banked | the rest |
|---|---|---|---|---|
| 100 Enhanced Health Potions | 45: 2 Glowstem Leaf + Egg + Magic Sap + Enchanted Mushroom → 2 | 100 leaves, 50 eggs, 50 sap, 50 mushrooms | 4,792 · 0 · 95 · 102 | 50 eggs: 600 chickens (1 in 12), the 50s in 0.9 h — run `ma0u`: First's first step, rule `objective` |
| 100 Enhanced Health Splash Potions | 50: Torch Cactus Flower + Coconut + Magic Sap + Lava Fish → 2 | 50 flowers, 50 coconuts, 50 sap, 50 fish | 0 · 72 · 45 after the first half · 0 | 50 flowers (the island, Third, ~0.3 h est.); 5 sap (75 of 785 Magic Wood); **50 Lava Fish** |

- **Where the Lava Fish is**: the two `lava_fish_spot` tiles are (7, 0) and (8, 0) underground. The walk to (6, 5) is free (the
  Abandoned House (−2, 13) underground → (6, 5), 114 A), but the north of the lava underground is walled (`maps.json`: (7, 2),
  (8, 2) and (5, 3), (6, 3), (9, 3), (10, 3) blocked): its only ways in are (7, 3) → (6, 2) and (8, 3) → (9, 2), **a
  `sonnengott_key` each** — the Sun's gate. The fennecs (magic_power's ears) and Flameche stand there too.
- **Who reaches it**: Third (fishing 50) with one key in the bag: 50 fish in ~20 min (est. 23 s a fish), out free. A key is the
  Baby Red Dragon's (1 in 40: 114 — ~1 fighter-hour and 34–69 h of potion chain at our kit); none on the exchange in 7 days.
- **What the engine lacks**: `targets.ts sourceFor("lava_fish")` gives a layer gate that `gates.ts met` reads false for every
  hero (no route without the key); nothing sources a key for a way in (114 E: the key as the way in, medium).
- **The road** (`brew`, listed now): the eggs and the 100 Enhanced Health Potions are made, the splash half never; no point in 21 days.
- **The day**: none while no key is sourced. With 114 E's key (medium) and one key: ~3 h of work and the key's 35–70 h of
  potions, the day after the key.

## D.2 art_of_teleportation (2) — four potions used 100 times each

| potion | left | how | banked | gold |
|---|---|---|---|---|
| Recall (lands at (0, 0)) | 100 | alchemy 5: Sunflower + Gudgeon → 2 | 0 (8 sunflowers) | **the exchange 35** (103 on sale) = 3,500; the Herbal Merchant 200 |
| Forest Bank (lands at (7, 13)) | 100 | alchemy 20: Nettle Leaf + Trout → 2 | 0 (84 nettles) | **the exchange 159** (152 on sale) = 15,900; the Herbal Merchant 200 |
| Enchanted (the raid's way in) | 75 | alchemy 40: Enchanted Mushroom + Salmon → 2; ~3 a raid window come by themselves | 13 (102 mushrooms) | — (31 brews, ~10 s a potion measured) |
| Sandwhisper (lands on the island's bank tile) | 100 | alchemy 50: Torch Cactus Flower + Swordfish → 2 | 0 | — (50 flowers and 50 swordfish: Third on the island, ~0.6 h est.) |

- **The use**: 375 uses, a `use` action each; the counter counts a potion bought as well as one brewed. Today a non-food `use`
  target is priced ∞ (`cost.ts:198`) and no queue item uses an item but food in a fight (`exec.ts healOnce`): listed, nothing
  moves (run `ma0u`: no step anywhere). **The potion path** (106 D, medium): a `use` queue item (`plan/queue.ts`, `state/queue.ts`,
  `planner/compile.ts`), the target's price (the item's `codeSec` and an action), its inputs (`targets.ts`), and
  `state/loopkit.ts teleportFor` taking the Sandwhisper Potion as the island's way.
- **The Sandwhisper Potion as the cook's way**: 12 sailings to the island since 12-13 (First 3, Fifth 3, Fourth 5, Third 1; the
  journal's `spend` records at (2, 16)), 1,000 each; island fares 22,000 in those 4 days with the ways back. A potion used as the
  way in saves that 1,000: the 100 save ~100,000 at ~3 sailings a day (~33 days), and count for the achievement as they go. Used
  in place, the 100 are ~0.1 h.
- **The day**: with the potion path, ~1.5 h of work (A's count) and 19,400 gold (the exchange) — or ~2 h more of Third's brewing
  and no gold.

## D.3 The lumberjack's two with Second from combat 50

Second is combat 48 (35,465 of 52,400): its lone fights (Hellhound, 1.47–1.52 XP/s) take it to 50 on 12-17 in the base road.
master_lumberjack asks 4,605 Palm Wood (28.1 s a wood measured: ~36 h), palm_paradise 500 planks of 10 wood (the lumberjack's wood
covers it: 5,950 ≥ 5,000; ~3.5 h of planks est.). On the island (`isle`) Second banks at the island's bank.

| road | listed | done | Second combat 50 | weaponcrafting 50 (base 12-21 18:07) | jewelrycrafting 50 (base 12-21 02:31) | points 01-05 |
|---|---|---|---|---|---|---|
| `wood` | now | 12-18 08:09 · 10:00 | **12-19** (its lone hours go to the wood) | 12-22 03:33 (+9 h) | 12-21 03:20 (+1 h) | 133 (+4) |
| `wood50` | at Second's 50 (12-17 11:12) | 12-19 03:11 · 04:55 | 12-17 | 12-22 05:09 (+11 h) | 12-21 07:12 (+5 h) | 133 (+4) |

Listed at its 50 the points come 19 h later and Second's 50 two days sooner; weaponcrafting's 50 moves the same half day either
way (106's +33 h was Second held on the island with weaponcrafting short of 50; here the model's weaponcrafting reaches 50 beside it).

## D.4 carnivore, master_alchemist, heartbound, magic_power

| code (pts) | what is left | who, how | hours · potions · gold | the day |
|---|---|---|---|---|
| carnivore (2) | 100 Cooked Desert Scorpion Meat (5 meats of 6 eaten) | the meat: the Desert Scorpion on the island (1 in 2: 200 kills) or the Solar Desert Scorpion (the Sunsting Awakening, 1 in 1: 100 kills, `sourceFor`'s pick); Third cooks; the fighters eat it (110's food path, a listed `use` food) | 111 D: ~272 h with the potions' chain (1.9–2.7 h of potions a win alone with the belt), 0.01 pts/h; no gold leaf | not now: it needs `alone.desert_scorpion` and the belt's potions (111 C) |
| master_alchemist (2) | 6,000 Torch Cactus Flowers | Third (alchemy 50) on the island | ~38 h est. (23 s a flower); fares none past the first sailing (the island's bank) | road `alch` (listed now): **12-20 12:31**, master_fisherman unmoved (12-18 20:57), Third's kitchen −5 h, lone −8 h, jewelrycrafting 50 +18 h, 01-05 131 (+2) |
| heartbound (3) | 1 Heart Amulet: jewelrycrafting 50; 12 Palm Planks, 3 Corrupted Stones, 3 Grimlet Bones, 3 Duskworm Skins, 3 Golden Dust, 2 Goblin Eyes | Fourth (jewelrycrafting 43; the base road's 50 on 12-21 is the model's, the live pace ~28 days); the skins: 30 Duskworm wins (1 in 10; a spawn every ~56 h); the dust: 30 Sandwardens (1 in 10, the island; 111: 2.27 h of potions a win alone) | ~68 h of potions + 30 Duskworm wins; the planks from the lumberjack's wood; the rest banked (1,026 stones, 9 bones, 268 eyes) | after jewelrycrafting 50 and ~10 Duskworm spawns: past 01-05 |
| magic_power (3) | 1 Magic Shield: gearcrafting 50 (Third, 12-15) ✓; 10 Palm Planks, 3 Desert Scorpion Carapaces, 2 Fennec Ears, 1 Alexandrite, 4 Grimlet Bones, 4 Marauder Hands | the carapaces: 30 Desert Scorpions (1 in 10, the island; ~58 h of potions); the ears: 32 Fennecs (1 in 16) — **north of the Sun's gate**, a key an entry; the Alexandrite: one of shining_secrets' (or the exchange's 39,999) | ~58 h of potions + 32 fennec wins and their keys; 9 bones and 7 hands banked | not before the key (D.1) |
