# 106 A — every open achievement, counted (the points' table)

Written by `docs/strategy/106/points.mts` from the live World of **2026-12-13T11:02:24.304Z** (a copy of `.ammo/storage.db` + `-wal` taken 11:02 UTC 12-13, `docs/strategy/106/world.json`; the snapshot `logs/world/2026-12-13.json` for the achievements), the fights of `fights.json` (`fights.mts`) and the forward roads of `road.mts` (21 days from the copy). 42 open achievements, **130 points**; 80 held. The floor (`config.risk.minWin`) 0.75.

How each column is computed:
- **asks**: the objectives not done, progress / total (`world.achievements`). **listed**: ✓ where stage 5 lists it today.
- **group**: U `use` or unhandled; C a counter; R/X a raid; X no kit of the three passes one of its fights; K50 a fight only the crafts at 50 pass; K a fight today's crafts (46/48/41) pass and the held kit does not; L a level nobody holds; P a boss a party passes in what is held; E an event's window; I the island (another layer, its fare); T in reach today.
- **waits for**: the planner's `forward.ts waitingOf` on the World with every achievement an objective (stage 5's list off), then the unmet gates (`bundle.ts unmetOf`) of the character the hours are taken from. A win gate on an event's monster reads unmet while the event is not up (no tile, no way back).
- **the fight**: each monster the objectives kill, or whose drop they ask, or that drops a leaf of their recipe (the low ones every 50 wins alone at 100% are left out: chicken, cow, mushmush, the corrupted ogre and owlbear, dryad, imp, demon, goblin, cultist acolyte, goblin wolfrider) — `held · today · fifty`, each the best option of A.1: admitted first, then the fewest character-seconds a win; a kit is never worse than the kits under it.
- **source · rate**: the catalog's (`monsters.json`, `resources.json`, the recipes), what is banked of a material.
- **h (planner)**: `bundle.ts achHours` of the fastest character with no unmet gate (else the fastest, "gated"): the planner's own estimate — it leaves out a gate's levels and gear, prices a fare in hours at `goldPerHour` and a boss's kill at the atlas's guess.
- **h (counted)**: a fight row — each kill objective's wins (a drop's: the units left × the kills a unit) × the seconds a win × the members, at its best admitted option (held, else today's crafts, else fifty); an island, kitchen, alchemy or obsidian row — the hours its own steps took in the 21-day road with it listed (`road-b-<v>.jsonl`, B). The **pts/h** column divides by it where there is one, else by the planner's.
- **gold**: the fares the listing's road paid above the stage as it stands, the NPCs' prices of what it buys, the potions a win of its fight (counted, brewed by Third).
- **those hours bring today**: what an hour of that hand brings on 105's road: a 50's task (1,478 gold, 4.17 coins an hour — 104's journal measure) or a training's kill; Second's and Fourth's fallbacks nothing; Third's the kitchen.

## A.1 The fights

Each cell: p, the seconds a win, the potions a win (alone: the forecast's `used`; a party: its members' `use`); — none (a non-boss takes no party: the game answers 486). **held**: what the bank, bags and heroes hold, the planner's own solves (`reach.ts fightRec`: a fight alone drinks only what a fight alone may; `party.ts partyPlan(…, "held")`: the bank's potions priced at their chain, `kitSec`). **today** / **fifty**: the same solves with every wearable the three crafts make at 46/48/41 (50/50/50), item level 30 up, banked beside (six copies a ring, three the rest), wherever its materials come from — C says where. A party's p is the plan the planner would take (`kitBetter`: at the floor, the fewest seconds a win), not the highest p.

| monster (lvl, type) | kit | First alone | Fifth alone | pair | trio + Second | trio + Third | trio + Fourth |
|---|---|---|---|---|---|---|---|
| Lich (30, boss) | held | 0% | 0% | 99.8% · 2,291 s · 10.3 | 100% · 134 s · 0.0 | 100% · 143 s | 100% · 137 s |
|  | today | 0% | 0% | 100% · 110 s | 100% · 96 s | 100% · 96 s | 100% · 98 s |
|  | fifty | 0% | 0% | 100% · 84 s | 100% · 73 s | 100% · 81 s | 100% · 81 s |
| Rosenblood (40, boss) | held | 0% | 0% | 97.8% · 7,242 s · 23.5 | 79.5% · 885 s · 1.0 | 80.5% · 1,429 s · 6.0 | 75.8% · 1,293 s · 2.0 |
|  | today | 0% | 0% | 50.5% · 12,332 s · 17.9 | 81.3% · 872 s · 1.0 | 76% · 1,194 s · 1.9 | 94.8% · 1,803 s · 3.0 |
|  | fifty | 0% | 0% | 92.8% · 198 s | 100% · 112 s · 0.0 | 100% · 116 s | 100% · 129 s · 0.1 |
| Pixie (40, raid_boss) | held | — | — | 96.3% · 19,120 s · 51.5 | 100% · 4,562 s · 17.2 | 98.3% · 5,937 s · 17.6 | 99.5% · 5,251 s · 17.8 |
|  | today | — | — | 58.5% · 23,792 s · 61.6 | 100% · 5,253 s · 19.8 | 98% · 6,492 s · 21.3 | 96.3% · 16,290 s · 45.2 |
|  | fifty | — | — | 99.8% · 6,857 s · 27.4 | 100% · 955 s · 1.1 | 100% · 4,793 s · 5.7 | 99.5% · 3,403 s · 6.7 |
| Efreet Sultan (42, elite) | held | 0% | 0% | — | — | — | — |
|  | today | 100% · 47 s | 100% · 47 s | — | — | — | — |
|  | fifty | 100% · 43 s | 100% · 43 s | — | — | — | — |
| Sand Snake (44, normal) | held | 98.8% · 625 s · 1.0 | 98.8% · 625 s · 1.0 | — | — | — | — |
|  | today | 100% · 454 s · 1.0 | 100% · 454 s · 1.0 | — | — | — | — |
|  | fifty | 100% · 39 s | 100% · 39 s | — | — | — | — |
| Sea Marauder (45, normal) | held | 96.8% · 3,706 s · 8.0 | 96.8% · 3,706 s · 8.0 | — | — | — | — |
|  | today | 100% · 2,249 s · 5.0 | 100% · 2,249 s · 5.0 | — | — | — | — |
|  | fifty | 98.5% · 39 s | 98.5% · 39 s | — | — | — | — |
| Dusk Beetle (47, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 97.8% · 331 s | 97.8% · 331 s | — | — | — | — |
|  | fifty | 100% · 43 s | 100% · 43 s | — | — | — | — |
| Duskworm (48, boss) | held | 0% | 0% | 0% | 98.5% · 15,515 s · 46.1 | 99% · 16,747 s · 49.8 | 96.5% · 17,220 s · 49.9 |
|  | today | 0% | 0% | 0% | 95.8% · 4,127 s · 14.9 | 94.3% · 1,403 s · 2.0 | 93.3% · 1,416 s · 2.0 |
|  | fifty | 0% | 0% | 90.5% · 4,173 s · 16.0 | 97.3% · 199 s | 96.3% · 204 s | 95.3% · 206 s |
| Sandwarden (50, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 0% | 0% | — | — | — | — |
| Desert Scorpion (50, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 82.5% · 2,643 s | 82.5% · 2,643 s | — | — | — | — |
| Solar Desert Scorpion (50, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 0% | 0% | — | — | — | — |
| Baby Red Dragon (50, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 98.8% · 736 s · 1.0 | 98.8% · 736 s · 1.0 | — | — | — | — |
| Red Dragon (51, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 0% | 0% | — | — | — | — |
| Fennec (52, normal) | held | 0% | 0% | — | — | — | — |
|  | today | 0% | 0% | — | — | — | — |
|  | fifty | 80.8% · 1,736 s · 2.0 | 80.8% · 1,736 s · 2.0 | — | — | — | — |
| Sandwhisper Empress (55, boss) | held | 0% | 0% | 0% | 0% | 0% | 0% |
|  | today | 0% | 0% | 0% | 0% | 0% | 0% |
|  | fifty | 0% | 0% | 0% | 46.8% · 25,914 s · 33.5 | 0% | 0% |
| Sonnengott (55, raid_boss) | held | — | — | 0% | 0% | 0% | 0% |
|  | today | — | — | 0% | 2.3% · 20,166 s · 65.9 | 0% | 0% |
|  | fifty | — | — | 0% | 4.5% · 19,560 s · 67.4 | 1.3% · 20,145 s · 67.8 | 0.5% · 20,177 s · 69.5 |

Won alone at 100% in every kit by both 50s: Chicken (1), Cow (8), Mushmush (10), Corrupted Ogre (20), Imp (28), Corrupted Owlbear (30), Demon (30), Cultist Acolyte (33), Goblin (33), Cultist Emperor (35), Dryad (40), Goblin Wolfrider (40), Grimlet (45).

## A.2 The table

| # | code | pts | listed | asks (today) | group | waits for | the fight: held · today · fifty | source · rate | h planner (who) | h counted | pts/h | gold | those hours bring today |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | a_favored_champion | 4 |  | favor  295/500 | C: counters (time) | offerings | — | favor ×205 | 68.3 (First) | — | 0.059 | — | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 2 | tasks_coins_fan | 5 |  | task  610/1,000 | C: counters (time) | filler not reached | — | task ×390 | 761 (First) | — | 0.007 | — | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 3 | the_planet_thanks_you | 4 |  | recycling  2,278/2,500 | C: counters (time) | filler not reached | — | recycle ×222 | ∞ (—) | — | — | — | — |
| 4 | its_malefic | 4 | ✓ | drop malefic_shard 7/24 | E: an event's window | a level; event cult_of_darkness; a win at cultist_emperor | cultist_emperor: First alone 100%, 35 s · First alone 100%, 22 s · First alone 100%, 22 s | Malefic Shard: Cultist Emperor 1/50 → 17 (850 wins) | 8.3 (First (gated)) | 8.3: 850 wins × 35 s × 1 (First alone, held) | 0.484 | — | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 5 | strange_miner | 2 | ✓ | gathering strange_ore 1,712/3,000 | E: an event's window | in reach; event strange_apparition | — | Strange Ore: Strange Rocks (mining 35) ×1,288 | 6.9 (Fourth (gated)) | — | 0.289 | — | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 6 | magic_lumberjack | 2 | ✓ | gathering magic_wood 607/3,000 | E: an event's window | in reach; event magic_apparition | — | Magic Wood: Magic Tree (woodcutting 35) ×2,393 | 12.8 (Second (gated)) | — | 0.156 | — | its fallback: Maple Wood nothing asks (105): nothing |
| 7 | magic_harvester | 3 | ✓ | gathering magic_sap 75/500 | E: an event's window | in reach; event magic_apparition | — | Magic Sap: Magic Tree (woodcutting 35, 1/10) ×425 | 22.8 (Second (gated)) | — | 0.132 | — | its fallback: Maple Wood nothing asks (105): nothing |
| 8 | secure_the_island | 3 | ✓ | kill sea_marauder 0/50 | E: an event's window | waits for Attacking The Island (a spawn every ~43 h; 0 of 50); event attacking_the_island; the layer of sea_marauder | sea_marauder: First alone 96.8%, 3,706 s, 8.0 pots · First alone 100%, 2,249 s, 5.0 pots · First alone 98.5%, 39 s | Sea Marauder ×50 | 2.2 (Third (gated)) | 51.5: 50 wins × 3,706 s × 1 (First alone, held) | 0.058 | potions a win: 8 Greater Health Potion (brewed) | the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen |
| 9 | corruption_eradicator | 4 |  | drop corrupted_gem 51/800 | E: an event's window | gear (no admitted win within ten levels); event corrupted_portal; a win at grimlet | grimlet: First alone 100%, 768 s, 1.0 pots · First alone 100%, 71 s · First alone 100%, 71 s | Corrupted Gem: Corrupted Ogre 1/75, Corrupted Owlbear 1/50, Grimlet 1/5 → 749 (1,873 wins) | 71.8 (Second (gated)) | 399: 1,873 wins × 768 s × 1 (First alone, held) | 0.010 | potions a win: 1 Water Res Potion (brewed) | its fallback: Maple Wood nothing asks (105): nothing |
| 10 | adamantite_mastery | 1 |  | crafting adamantite_bar 0/500 | I: the island or another layer | in reach | — | Adamantite Bar ×500: 5,000 Adamantite Ore (3,124 banked) | 199 (Fourth) | 49.0: the listing (master_miner, adamantite_mastery, shining_secrets): 6 pts done, its steps in road-b-mine: Fourth 49.0; this one done 12-22 07:25 | 0.122 | fares 3,979 (road-b-mine − base) | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 11 | master_miner | 2 |  | gathering adamantite_ore 3,174/6,000 | I: the island or another layer | in reach | — | Adamantite Ore: Adamantite Rocks (mining 50) ×2,826 | 112 (Fourth) | 49.0: the listing (master_miner, adamantite_mastery, shining_secrets): 6 pts done, its steps in road-b-mine: Fourth 49.0; this one done 12-21 17:48 | 0.122 | fares 3,979 (road-b-mine − base) | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 12 | shining_secrets | 3 |  | crafting alexandrite 0/2 | I: the island or another layer | in reach | — | Alexandrite ×2: 48 Alexandrite Stone (18 banked) | 381 (Fourth) | 49.0: the listing (master_miner, adamantite_mastery, shining_secrets): 6 pts done, its steps in road-b-mine: Fourth 49.0; this one done 12-23 09:22 | 0.122 | fares 3,979 (road-b-mine − base); or 2 Alexandrite at the Gemstone Merchant: 150,000 | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 13 | master_lumberjack | 2 |  | gathering palm_wood 1,395/6,000 | I: the island or another layer | in reach | — | Palm Wood: Palm Tree (woodcutting 50) ×4,605 | 208 (Second) | 37.9: the listing (master_lumberjack, palm_paradise): 4 pts done, its steps in road-b-wood: Second 37.9; this one done 12-15 11:13 | 0.106 | fares 52,708 (road-b-wood − base) | its fallback: Maple Wood nothing asks (105): nothing |
| 14 | palm_paradise | 2 |  | crafting palm_plank 0/500 | I: the island or another layer | in reach | — | Palm Plank ×500: 5,000 Palm Wood (1,345 banked) | 226 (Second) | 37.9: the listing (master_lumberjack, palm_paradise): 4 pts done, its steps in road-b-wood: Second 37.9; this one done 12-15 02:21 | 0.106 | fares 52,708 (road-b-wood − base) | its fallback: Maple Wood nothing asks (105): nothing |
| 15 | catch_and_cook | 2 |  | crafting cooked_swordfish 0/500 | I: the island or another layer | in reach | — | Cooked Swordfish ×500: 500 Swordfish | 21.1 (Third) | 56.6: the listing (master_fisherman, catch_and_cook): 4 pts done, its steps in road-b-fish: Third 56.6; this one done 12-14 17:05 | 0.071 | fares 56,237 (road-b-fish − base) | the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen |
| 16 | master_fisherman | 2 |  | gathering swordfish 0/6,000 | I: the island or another layer | in reach | — | Swordfish: Swordfish Spot (fishing 50) ×6,000 | 245 (Third) | 56.6: the listing (master_fisherman, catch_and_cook): 4 pts done, its steps in road-b-fish: Third 56.6; this one done 12-16 19:58 | 0.071 | fares 56,237 (road-b-fish − base) | the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen |
| 17 | master_alchemist | 2 |  | gathering torch_cactus_flower 0/6,000 | I: the island or another layer | in reach | — | Torch Cactus Flower: Torch Cactus (alchemy 50) ×6,000 | 234 (Third) | 38.9: its steps in road-b-alch: Third 38.9; this one done 12-15 12:41 | 0.051 | fares 60,582 (road-b-alch − base) | the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen |
| 18 | potion_brewer | 2 |  | crafting enhanced_health_potion 0/100; crafting enhanced_health_splash_potion 0/100 | I: the island or another layer | another layer; alchemy 45; alchemy 40; alchemy 50; fishing 50; the layer of lava_fish_spot | — | Enhanced Health Potion ×100: 100 Glowstem Leaf (4,792 banked), 50 Egg, 50 Magic Sap (75 banked), 50 Enchanted Mushroom; Enhanced Health Splash Potion ×100: 50 Torch Cactus Flower, 50 Coconut (72 banked), 50 Magic Sap (75 banked), 50 Lava Fish | 55.8 (Second (gated)) | — | 0.036 | fares 901 (road-b-brew − base) | its fallback: Maple Wood nothing asks (105): nothing |
| 19 | magic_power | 3 |  | crafting magic_shield 0/1 | K50: the crafts at 50 — no makeable set (C) | another layer; gearcrafting 50; woodcutting 50; a win at desert_scorpion; the layer of fennec; event corrupted_portal; a win at grimlet; event attacking_the_island; the layer of sea_marauder | desert_scorpion: 0 admitted (best 0%) · 0 admitted (best 0%) · First alone 82.5%, 2,643 s; fennec: 0 admitted (best 0%) · 0 admitted (best 0%) · First alone 80.8%, 1,736 s, 2.0 pots; grimlet: First alone 100%, 768 s, 1.0 pots · First alone 100%, 71 s · First alone 100%, 71 s; sea_marauder: First alone 96.8%, 3,706 s, 8.0 pots · First alone 100%, 2,249 s, 5.0 pots · First alone 98.5%, 39 s | Magic Shield ×1: 10 Palm Plank, 3 Desert Scorpion Carapace, 2 Fennec Ear, 1 Alexandrite, 4 Grimlet Bone, 4 Marauder Hand (3 banked) | 202 (Fourth (gated)) | — | — | — | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 20 | closing_the_gate | 4 |  | kill efreet_sultan 0/500; kill grimlet 0/500 | K: today's crafts — no makeable set (C) | gear (no admitted win within ten levels); event portal_efreet_sultan; a win at efreet_sultan; event corrupted_portal; a win at grimlet | efreet_sultan: 0 admitted (best 0%) · First alone 100%, 47 s · First alone 100%, 43 s; grimlet: First alone 100%, 768 s, 1.0 pots · First alone 100%, 71 s · First alone 100%, 71 s | Efreet Sultan ×500; Grimlet ×500 | 43.4 (Second (gated)) | 113: 500 wins × 47 s × 1 (First alone, today); 500 wins × 768 s × 1 (First alone, held) | — | — | its fallback: Maple Wood nothing asks (105): nothing |
| 21 | welcome_to_hell | 3 |  | crafting hell_reaper 0/1 | K: today's crafts — no makeable set (C) | gear (no admitted win within ten levels); mining 40; event portal_efreet_sultan; a win at efreet_sultan; event corrupted_portal; a win at grimlet | efreet_sultan: 0 admitted (best 0%) · First alone 100%, 47 s · First alone 100%, 43 s; grimlet: First alone 100%, 768 s, 1.0 pots · First alone 100%, 71 s · First alone 100%, 71 s | Hell Reaper ×1: 11 Mithril Bar (3 banked), 4 Efreet Cloth, 3 Broken Sword (332 banked), 1 Book from Hell, 5 Grimlet Bone | 41.8 (Second (gated)) | — | — | — | its fallback: Maple Wood nothing asks (105): nothing |
| 22 | blood_of_the_cursed | 3 |  | kill rosenblood 0/1 | P: a party, passed today | a group; a party | rosenblood: trio+Se 79.5%, 885 s, 1.0 pots · trio+Se 81.3%, 872 s, 1.0 pots · trio+Se 100%, 112 s, 0.0 pots | Rosenblood ×1 | 0.1 (First (gated)) | 0.7: 1 wins × 885 s × 3 (trio+Se, held) | 4.068 | potions a win: 1 Health Boost Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 23 | the_worm_turns | 3 |  | kill duskworm 0/1 | P: a party, passed today | another layer; event out_of_the_ground; the layer of duskworm; a party | duskworm: trio+Se 98.5%, 15,515 s, 46.1 pots · trio+Th 94.3%, 1,403 s, 2.0 pots · trio+Se 97.3%, 199 s | Duskworm ×1 | 0.1 (First (gated)) | 12.9: 1 wins × 15,515 s × 3 (trio+Se, held) | 0.232 | potions a win: 23.35 Health Splash Potion, 21.64 Greater Health Potion, 1 Water Res Potion, 0.07 Small Health Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 24 | life_lover | 4 |  | drop life_crystal_shard 0/24 | P: a party, passed today | a group; a party | lich: trio+Se 100%, 134 s, 0.0 pots · pair 100%, 110 s · pair 100%, 84 s | Life Crystal Shard: Lich 1/50 → 24 (1,200 wins) | 100 (First (gated)) | 134: 1,200 wins × 134 s × 3 (trio+Se, held) | 0.030 | potions a win: 0.02 Greater Health Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 25 | elementary_book | 4 |  | drop elemental_page 0/30 | P: a party, passed today | a group; a party | rosenblood: trio+Se 79.5%, 885 s, 1.0 pots · trio+Se 81.3%, 872 s, 1.0 pots · trio+Se 100%, 112 s, 0.0 pots | Elemental Page: Rosenblood 1/50 → 30 (1,500 wins) | 125 (First (gated)) | 1,106: 1,500 wins × 885 s × 3 (trio+Se, held) | 0.004 | potions a win: 1 Health Boost Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 26 | queen_of_the_enchanted_forest | 3 | ✓ | kill pixie 30/75 | R: a raid, passed | a raid; a party; the raid (pixie) | pixie: trio+Se 100%, 4,562 s, 17.2 pots · trio+Se 100%, 4,562 s, 17.2 pots · trio+Se 100%, 955 s, 1.1 pots | Pixie ×45 | 3.8 (First (gated)) | 11.1: 45 wins at 6.3 a window (the journal: 8, 5, 6): 7.1 windows × 0.52 h × 3 | 0.271 | potions a win: 1 Air Res Potion, 1 Health Boost Potion, 0.19 Greater Health Potion, 15.04 Health Splash Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 27 | making_a_nether_portal | 2 |  | crafting obsidian_bar 109/250 | T: today | filler not reached | — | Obsidian Bar ×141: 564 Piece of Obsidian (135 banked) | 0.8 (First) | 175: its steps in road-b-portal: Fourth 175; this one done 01-02 18:49 | 0.011 | fares 88 (road-b-portal − base); 381 pieces of obsidian short of 129 bars: 133,350 at the Gemstone Merchant (350) | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 28 | pearl_fisher | 1 |  | gathering small_pearls 214/500 | T: today | filler not reached | — | Small Pearls: Salmon Spot (fishing 40, 1/100) ×286 | 203 (Third) | — | 0.005 | — | the kitchen's Salmon (105: 2,361 caught, 2,744 cooked a day): the kitchen |
| 29 | art_of_teleportation | 2 |  | use recall_potion 0/100; use forest_bank_potion 0/100; use enchanted_potion 19/100; use sandwhisper_potion 0/100 | U: `use` / unhandled | use | — | use Recall Potion ×100 (alchemy 5); use Forest Bank Potion ×100 (alchemy 20); use Enchanted Potion ×81 (alchemy 40), 11 banked; use Sandwhisper Potion ×100 (alchemy 50) | ∞ (—) | — | — | recall and forest bank potions: 200 each at the Herbal Merchant (40,000 for both hundreds) | — |
| 30 | carnivore | 2 |  | use cooked_desert_scorpion_meat 0/100 | U: `use` / unhandled | use | desert_scorpion: 0 admitted (best 0%) · 0 admitted (best 0%) · First alone 82.5%, 2,643 s; solar_desert_scorpion: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 0%) | use Cooked Desert Scorpion Meat ×100 (cooking 50) | ∞ (—) | — | — | — | — |
| 31 | eat_the_forbidden_fruit | 3 |  | use corrupted_fruit 0/100 | U: `use` / unhandled | use | — | use Corrupted Fruit ×100 | ∞ (—) | — | — | — | — |
| 32 | gourmet_chef | 3 |  | use fish_soup 0/300; use mushroom_soup 179/300 | U: `use` / unhandled | use | — | use Fish Soup ×300 (cooking 40); use Mushroom Soup ×121 (cooking 15) | ∞ (—) | — | — | — | — |
| 33 | ultimate_rune | 4 |  | npc_buy powerful_rune 0/1 | U: `use` / unhandled | unhandled | — | currency sonnengott_coin: no field source for sonnengott_coin | 0.0 (First) | — | — | — | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 34 | a_peaceful_island | 4 |  | kill sandwarden 0/250; kill desert_scorpion 0/250; kill sand_snake 0/250; kill dusk_beetle 0/250 | X: no kit passes | gear (no admitted win within ten levels); a win at sandwarden; a win at desert_scorpion; a win at sand_snake; a win at dusk_beetle | sandwarden: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 0%); desert_scorpion: 0 admitted (best 0%) · 0 admitted (best 0%) · First alone 82.5%, 2,643 s; sand_snake: First alone 98.8%, 625 s, 1.0 pots · First alone 100%, 454 s, 1.0 pots · First alone 100%, 39 s; dusk_beetle: 0 admitted (best 0%) · First alone 97.8%, 331 s · First alone 100%, 43 s | Sandwarden ×250; Desert Scorpion ×250; Sand Snake ×250; Dusk Beetle ×250 | 69.0 (Fourth (gated)) | ∞: sandwarden: no kit passes; 250 wins × 2,643 s × 1 (First alone, fifty); 250 wins × 625 s × 1 (First alone, held); 250 wins × 331 s × 1 (First alone, today) | — | — | its fallback: ore no craft asks (105: 171 h in 14 days): nothing |
| 35 | around_the_world | 5 |  | kill rosenblood 0/1; kill duskworm 0/1; kill sandwhisper_empress 0/1 | X: no kit passes | another layer; a party; event out_of_the_ground; the layer of duskworm; the layer of sandwhisper_empress | rosenblood: trio+Se 79.5%, 885 s, 1.0 pots · trio+Se 81.3%, 872 s, 1.0 pots · trio+Se 100%, 112 s, 0.0 pots; duskworm: trio+Se 98.5%, 15,515 s, 46.1 pots · trio+Th 94.3%, 1,403 s, 2.0 pots · trio+Se 97.3%, 199 s; sandwhisper_empress: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 46.8%) | Rosenblood ×1; Duskworm ×1; Sandwhisper Empress ×1 | 0.3 (First (gated)) | ∞: 1 wins × 885 s × 3 (trio+Se, held); 1 wins × 15,515 s × 3 (trio+Se, held); sandwhisper_empress: no kit passes | — | potions a win: 1 Health Boost Potion; 23.35 Health Splash Potion, 21.64 Greater Health Potion, 1 Water Res Potion, 0.07 Small Health Potion (brewed) | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 36 | coin_collector | 4 |  | drop sandwhisper_coin 0/500 | X: no kit passes | another layer; the layer of sandwhisper_empress; a party | sandwhisper_empress: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 46.8%); sea_marauder: First alone 96.8%, 3,706 s, 8.0 pots · First alone 100%, 2,249 s, 5.0 pots · First alone 98.5%, 39 s; sandwarden: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 0%) | Sandwhisper Coin: Sea Marauder 1/30, Sandwarden 1/50, Sandwhisper Empress 1/5 → 500 (1,667 wins) | 139 (First (gated)) | ∞: sandwhisper_empress: no kit passes | — | — | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 37 | draconic_harvest | 4 |  | drop dragon_bone 0/250; drop baby_red_dragon_scale 0/100; drop red_dragon_scale 0/100 | X: no kit passes | an event; a win at baby_red_dragon; event small_becomes_great; a win at red_dragon | baby_red_dragon: 0 admitted (best 0%) · 0 admitted (best 0%) · First alone 98.8%, 736 s, 1.0 pots; red_dragon: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 0%) | Dragon Bone: Baby Red Dragon 1/20, Red Dragon 1/10 → 250 (5,000 wins); Baby Red Dragon Scale: Baby Red Dragon 1/10 → 100 (1,000 wins); Red Dragon Scale: Red Dragon 1/10 → 100 (1,000 wins) | 584 (First (gated)) | ∞: 5,000 wins × 736 s × 1 (First alone, fifty); 1,000 wins × 736 s × 1 (First alone, fifty); red_dragon: no kit passes | — | potions a win: 1 Fire Res Potion; 1 Fire Res Potion (brewed) | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 38 | heartbound | 3 |  | crafting heart_amulet 0/1 | X: no kit passes | another layer; jewelrycrafting 50; event corrupted_portal; a win at grimlet; event out_of_the_ground; the layer of duskworm; a win at sandwarden | grimlet: First alone 100%, 768 s, 1.0 pots · First alone 100%, 71 s · First alone 100%, 71 s; duskworm: trio+Se 98.5%, 15,515 s, 46.1 pots · trio+Th 94.3%, 1,403 s, 2.0 pots · trio+Se 97.3%, 199 s; sandwarden: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 0%) | Heart Amulet ×1: 12 Palm Plank, 3 Corrupted Stone (1,032 banked), 3 Grimlet Bone, 3 Duskworm Skin, 3 Golden Dust, 2 Goblin Eye (280 banked) | 11.9 (Second (gated)) | — | — | — | its fallback: Maple Wood nothing asks (105): nothing |
| 39 | king_of_the_sun | 5 |  | kill sonnengott 0/100 | X: no kit passes | a raid; a party; the raid (sonnengott) | sonnengott: 0 admitted (best 0%) · 0 admitted (best 2.3%) · 0 admitted (best 4.5%) | Sonnengott ×100 | 8.3 (First (gated)) | ∞: sonnengott: no kit passes | — | — | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 40 | sands_of_power | 3 |  | kill sandwhisper_empress 0/1 | X: no kit passes | another layer; the layer of sandwhisper_empress; a party | sandwhisper_empress: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 46.8%) | Sandwhisper Empress ×1 | 0.1 (First (gated)) | ∞: sandwhisper_empress: no kit passes | — | — | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |
| 41 | sandwhispers_hidden_treasure | 4 |  | npc_buy sandwhisper_bag 0/1 | X: no kit passes | another layer; the layer of sandwhisper_empress | — | Sandwhisper Bag: sandwhisper_trader, 230 sandwhisper_coin | 63.9 (First (gated)) | — | — | — | its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12); or a training's kill (a craft's day) |
| 42 | secrets_in_the_sand | 5 |  | drop codex_page 0/24 | X: no kit passes | another layer; the layer of sandwhisper_empress; a party | sandwhisper_empress: 0 admitted (best 0%) · 0 admitted (best 0%) · 0 admitted (best 46.8%) | Codex Page: Sandwhisper Empress 1/50 → 24 (1,200 wins) | 100 (First (gated)) | ∞: sandwhisper_empress: no kit passes | — | — | the 50s' and a third's: its task: 1,478 gold, 4.17 coins an hour (104, the journal 12-10 → 12-12) |

## A.3 The sums by group

| group | achievements | points | of them listed |
|---|---|---|---|
| C: counters (time) | a_favored_champion, tasks_coins_fan, the_planet_thanks_you | 13 | 0 |
| E: an event's window | its_malefic, strange_miner, magic_lumberjack, magic_harvester, secure_the_island, corruption_eradicator | 18 | 14 |
| I: the island or another layer | adamantite_mastery, master_miner, shining_secrets, master_lumberjack, palm_paradise, catch_and_cook, master_fisherman, master_alchemist, potion_brewer | 18 | 0 |
| K50: the crafts at 50 — no makeable set (C) | magic_power | 3 | 0 |
| K: today's crafts — no makeable set (C) | closing_the_gate, welcome_to_hell | 7 | 0 |
| P: a party, passed today | blood_of_the_cursed, the_worm_turns, life_lover, elementary_book | 14 | 0 |
| R: a raid, passed | queen_of_the_enchanted_forest | 3 | 3 |
| T: today | making_a_nether_portal, pearl_fisher | 3 | 0 |
| U: `use` / unhandled | art_of_teleportation, carnivore, eat_the_forbidden_fruit, gourmet_chef, ultimate_rune | 14 | 0 |
| X: no kit passes | a_peaceful_island, around_the_world, coin_collector, draconic_harvest, heartbound, king_of_the_sun, sands_of_power, sandwhispers_hidden_treasure, secrets_in_the_sand | 37 | 0 |
| **all** | 42 | **130** | 17 |

## A.4 The best by points an hour (what passes: not U, not X, not K — C: no K set can be made)

| # | code | pts | group | h | pts/h |
|---|---|---|---|---|---|
| 1 | blood_of_the_cursed | 3 | P: a party, passed today | 0.7 | 4.068 |
| 2 | its_malefic | 4 | E: an event's window | 8.3 | 0.484 |
| 3 | strange_miner | 2 | E: an event's window | 6.9 | 0.289 |
| 4 | queen_of_the_enchanted_forest | 3 | R: a raid, passed | 11.1 | 0.271 |
| 5 | the_worm_turns | 3 | P: a party, passed today | 12.9 | 0.232 |
| 6 | magic_lumberjack | 2 | E: an event's window | 12.8 | 0.156 |
| 7 | magic_harvester | 3 | E: an event's window | 22.8 | 0.132 |
| 8 | adamantite_mastery | 1 | I: the island or another layer | 49.0 | 0.122 |
| 9 | master_miner | 2 | I: the island or another layer | 49.0 | 0.122 |
| 10 | shining_secrets | 3 | I: the island or another layer | 49.0 | 0.122 |
| 11 | master_lumberjack | 2 | I: the island or another layer | 37.9 | 0.106 |
| 12 | palm_paradise | 2 | I: the island or another layer | 37.9 | 0.106 |
| 13 | catch_and_cook | 2 | I: the island or another layer | 56.6 | 0.071 |
| 14 | master_fisherman | 2 | I: the island or another layer | 56.6 | 0.071 |
| 15 | a_favored_champion | 4 | C: counters (time) | 68.3 | 0.059 |
