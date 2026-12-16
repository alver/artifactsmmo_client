# 114 A, B — the God of the Sun on the board

Written by `docs/strategy/114/board.mjs` from the board's raw reads 2026-11-24/0917Z → 2026-12-16/1000Z (266 reads; the raids' read daily since 12-07, the Sun's leaderboard every read since then), the members' counters (`logs/board/counters/intervals.csv`) and the catalog. Definitions in the script's header.

## A.1 The instances

| window (UTC) | status | ended | lasted | pool lost | accounts | the board at its end |
|---|---|---|---|---|---|---|
| 2026-11-25 21:00 | not read | — | — | — | — | — |
| 2026-11-27 21:00 | not read | — | — | — | — | — |
| 2026-11-30 21:00 | finished_failure | 12-01 09:00:00 | 12 h 00 min | 0 | 0 | empty (069) |
| 2026-12-02 21:00 | not read | — | — | — | — | — |
| 2026-12-04 21:00 | finished_failure | 12-05 09:00:00 | 12 h 00 min | 1,501,165 | 2 | Wudagem 957,939 · uaprsf 543,226 |
| 2026-12-07 21:00 | finished_failure | 12-08 09:00:00 | 12 h 00 min | 1,275,281 | 3 | Wudagem 646,378 · uaprsf 581,229 · Turbofish 47,674 |
| 2026-12-09 21:00 | finished_failure | 12-10 09:00:00 | 12 h 00 min | 1,718,624 | 3 | uaprsf 1,099,479 · Wudagem 522,856 · Fox___ 96,289 |
| 2026-12-11 21:00 | finished_success | 12-11 22:39:15 | 1 h 39 min | 2,000,000 | 3 | Wudagem 1,006,427 · uaprsf 897,561 · Fox___ 96,012 |
| 2026-12-14 21:00 | finished_success | 12-14 22:03:38 | 1 h 04 min | 2,000,000 | 4 | uaprsf 809,823 · Wudagem 651,391 · Fox___ 490,068 · aropan 48,718 |

## A.2 The pool's speed: the leaderboard at each read inside a window (the instance's damage by account, thousands)

| read | accounts (k) | sum | left |
|---|---|---|---|
| 2026-12-07/2200Z | uaprsf 581 · Wudagem 448 | 1,029,160 | 970,840 |
| 2026-12-08/0000Z | Wudagem 646 · uaprsf 581 · Turbofish 48 | 1,275,281 | 724,719 |
| 2026-12-08/0200Z | Wudagem 646 · uaprsf 581 · Turbofish 48 | 1,275,281 | 724,719 |
| 2026-12-08/0400Z | Wudagem 646 · uaprsf 581 · Turbofish 48 | 1,275,281 | 724,719 |
| 2026-12-08/0600Z | Wudagem 646 · uaprsf 581 · Turbofish 48 | 1,275,281 | 724,719 |
| 2026-12-08/0800Z | Wudagem 646 · uaprsf 581 · Turbofish 48 | 1,275,281 | 724,719 |
| 2026-12-09/2200Z | uaprsf 725 · Wudagem 523 · Fox___ 96 | 1,344,387 | 655,613 |
| 2026-12-10/0000Z | uaprsf 1099 · Wudagem 523 · Fox___ 96 | 1,718,624 | 281,376 |
| 2026-12-10/0200Z | uaprsf 1099 · Wudagem 523 · Fox___ 96 | 1,718,624 | 281,376 |
| 2026-12-10/0400Z | uaprsf 1099 · Wudagem 523 · Fox___ 96 | 1,718,624 | 281,376 |
| 2026-12-10/0600Z | uaprsf 1099 · Wudagem 523 · Fox___ 96 | 1,718,624 | 281,376 |
| 2026-12-10/0800Z | uaprsf 1099 · Wudagem 523 · Fox___ 96 | 1,718,624 | 281,376 |
| 2026-12-11/2200Z | uaprsf 757 · Wudagem 616 · Fox___ 96 | 1,468,487 | 531,513 |
| 2026-12-14/2200Z | uaprsf 810 · Wudagem 651 · Fox___ 490 · aropan 49 | 2,000,000 | 0 |

## B.1 An account's window: won fights (king_of_the_sun's counter), fights and deaths (the members' counters), damage

| window | account | won (king counter after) | raid fights · by character fights/kills/deaths | damage | damage a fight | its board at the reads in the window |
|---|---|---|---|---|---|---|
| 2026-12-02 21:00 | Wudagem | 11 (11) | no counters | — | — | — |
| 2026-12-04 21:00 | Wudagem | 40 (51) | no counters | 957,939 | — | — |
| 2026-12-04 21:00 | uaprsf | 19 (28) | no counters | 543,226 | — | — |
| 2026-12-07 21:00 | Wudagem | 26 (77) | no counters | 646,378 | — | 12-07/2200Z 448k · 12-08/0000Z 646k · 12-08/0200Z 646k · 12-08/0400Z 646k · 12-08/0600Z 646k · 12-08/0800Z 646k |
| 2026-12-07 21:00 | uaprsf | 20 (48) | 20 · frtCombat 20/20/2, frtCraft 20/20/0, frtFish 20/20/0 | 581,229 | 29,061 | 12-07/2200Z 581k · 12-08/0000Z 581k · 12-08/0200Z 581k · 12-08/0400Z 581k · 12-08/0600Z 581k · 12-08/0800Z 581k |
| 2026-12-07 21:00 | Turbofish | 3 (3) | 3 · Dorothy 3/3/1, Myrtle 3/3/0, Orchid 3/3/0 | 47,674 | 15,891 | 12-07/2200Z 0k · 12-08/0000Z 48k · 12-08/0200Z 48k · 12-08/0400Z 48k · 12-08/0600Z 48k · 12-08/0800Z 48k |
| 2026-12-07 21:00 | hunter2 | 0 (0) | 3 · Aerie 3/0/3, Pablo 3/0/3, Viconia 3/0/4 | — | — | 12-07/2200Z 0k · 12-08/0000Z 0k · 12-08/0200Z 0k · 12-08/0400Z 0k · 12-08/0600Z 0k · 12-08/0800Z 0k |
| 2026-12-09 21:00 | uaprsf | 33 (81) | 33 · frtCombat 33/33/0, frtCraft 33/33/0, frtFish 33/33/0 | 1,099,479 | 33,318 | 12-09/2200Z 725k · 12-10/0000Z 1099k · 12-10/0200Z 1099k · 12-10/0400Z 1099k · 12-10/0600Z 1099k · 12-10/0800Z 1099k |
| 2026-12-09 21:00 | Wudagem | 15 (92) | no counters | 522,856 | — | 12-09/2200Z 523k · 12-10/0000Z 523k · 12-10/0200Z 523k · 12-10/0400Z 523k · 12-10/0600Z 523k · 12-10/0800Z 523k |
| 2026-12-09 21:00 | Fox___ | 4 (4) | 8 · Fox_1 8/4/4, Fox_2 8/4/5, Fox_3 8/4/4 | 96,289 | 12,036 | 12-09/2200Z 96k · 12-10/0000Z 96k · 12-10/0200Z 96k · 12-10/0400Z 96k · 12-10/0600Z 96k · 12-10/0800Z 96k |
| 2026-12-11 21:00 | Wudagem | ≥8 (100) | no counters | 1,006,427 | — | 12-11/2200Z 616k |
| 2026-12-11 21:00 | uaprsf | ≥19 (100) | 26 · frtCombat 26/26/0, frtCraft 26/26/0, frtFish 26/26/0 | 897,561 | 34,522 | 12-11/2200Z 757k |
| 2026-12-11 21:00 | Fox___ | 4 (8) | 8 · Fox_1 8/4/4, Fox_2 8/4/7, Fox_3 8/4/4 | 96,012 | 12,002 | 12-11/2200Z 96k |
| 2026-12-14 21:00 | uaprsf | 0 (100) | 23 · frtCombat 23/23/0, frtCraft 23/23/0, frtFish 23/23/0 | 809,823 | 35,210 | 12-14/2200Z 810k |
| 2026-12-14 21:00 | Wudagem | 0 (100) | no counters | 651,391 | — | 12-14/2200Z 651k |
| 2026-12-14 21:00 | Fox___ | 18 (26) | 18 · Fox_1 18/18/0, Fox_2 18/18/0, Fox_3 18/18/0 | 490,068 | 27,226 | 12-14/2200Z 490k |
| 2026-12-14 21:00 | aropan | 3 (3) | 3 · Arkforge 3/3/0, Bixbrew 3/3/0, Zynfin 3/3/0 | 48,718 | 16,239 | 12-14/2200Z 49k |

## B.2 Every character on the tiles (maps 344, 347): 35 sightings, 11 characters, 4 accounts

Role: the trio's highest threat is its tank. Kit: the nine pieces' mean level. HP as read (the read may fall between fights).

| read | account/character | lvl | role | HP | threat · fire res | weapon, shield, helmet, body, legs, boots, rings, amulet | artifacts | rune | belt | bag: potions · food · coins · keys | kit |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-03/0200Z | Wudagem/Wudagem | 50 | tank | 924/1740 | 40 · 56 | mithril_sword, fire_shield, corrupted_crown, mithril_platebody, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, greater_dreadful_amulet | lost_world_map, novice_guide, — | healing_rune | fire_res_potion×97, greater_health_potion×63 | health_splash_potion×16 · cooked_salmon×178 · 0 · 0 | 38.9 |
| 2026-12-03/0200Z | Wudagem/Zeni | 50 | striker | 1800/1800 | 34 · 13 | mithril_sword, mithril_shield, jester_hat, conjurer_cloak, hell_legs_armor, mithril_boots, mithril_ring, mithril_ring, greater_sapphire_amulet | novice_guide, life_crystal, lost_world_map | healing_aura_rune | water_boost_potion×97, health_splash_potion×80 | greater_health_potion×43 · cooked_salmon×152 · 0 · 0 | 38.9 |
| 2026-12-03/0200Z | Wudagem/Yuri | 50 | striker | 1775/1775 | 39 · 33 | hell_reaper, fire_shield, mithril_helm, conjurer_cloak, mithril_platelegs, darkforged_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master | novice_guide, malefic_crystal, lost_world_map | healing_aura_rune | water_boost_potion×97, health_splash_potion×77 | greater_health_potion×70, health_splash_potion×79 · — · 0 · 0 | 41.1 |
| 2026-12-04/2200Z | uaprsf/frtCombat | 50 | tank | 921/2160 | 39 · 54 | hell_reaper, fire_shield, corrupted_crown, mithril_platebody, red_dragon_legs_armor, adamantite_boots, mithril_ring, mithril_ring, dust_amulet | corrupted_skull, novice_guide, sandwhisper_codex | enchanted_rune | greater_health_potion×66, fire_res_potion×92 | greater_health_potion×15 · cooked_swordfish×63 · 0 · 0 | 44.4 |
| 2026-12-04/2200Z | uaprsf/frtFish | 50 | striker | 1/1420 | 21 · 43 | moonlight_staff, fire_shield, jester_hat, adamantite_platebody, sand_snakeskin_pants, adamantite_boots, skullforged_ring, skullforged_ring, greater_sapphire_amulet | corrupted_skull, malefic_crystal, novice_guide | healing_aura_rune | health_splash_potion×10, water_boost_potion×92 | health_splash_potion×115 · cooked_desert_scorpion_meat×6, cooked_hellhound_meat×72, cooked_swordfish×10 · 0 · 0 | 45.6 |
| 2026-12-04/2200Z | uaprsf/frtCraft | 50 | striker | 1655/1655 | 9 · 25 | hell_reaper, fire_shield, darkforged_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, heart_amulet | corrupted_skull, sapphire_book, life_crystal | healing_aura_rune | health_splash_potion×66, fire_boost_potion×92 | health_splash_potion×121 · cooked_salmon×81, cooked_swordfish×10 · 0 · 0 | 43.9 |
| 2026-12-05/0000Z | Wudagem/Wudagem | 50 | striker | 1775/1775 | 40 · 52 | mithril_sword, fire_shield, mithril_helm, mithril_platebody, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master | novice_guide, lost_world_map, — | healing_aura_rune | greater_health_potion×100, health_splash_potion×44 | — · — · 0 · 0 | 40.6 |
| 2026-12-05/0000Z | Wudagem/Zeni | 50 | striker | 1890/1890 | 39 · 13 | hell_reaper, mithril_shield, jester_hat, mithril_platebody, hell_legs_armor, darkforged_boots, mithril_ring, mithril_ring, heart_amulet | novice_guide, malefic_crystal, lost_world_map | healing_aura_rune | health_splash_potion×64, fire_boost_potion×91 | health_splash_potion×30 · cooked_salmon×20 · 0 · 0 | 42.2 |
| 2026-12-05/0000Z | Wudagem/Yuri | 50 | tank | 2160/2160 | 44 · 58 | mithril_sword, fire_shield, corrupted_crown, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | life_crystal, novice_guide, lost_world_map | healing_rune | fire_res_potion×91, health_splash_potion×100 | — · cooked_salmon×114 · 0 · 0 | 41.7 |
| 2026-12-07/2200Z | hunter2/Viconia | 50 | tank | 1639/1675 | 34 · 48 | mithril_sword, mithril_shield, obsidian_helmet, malefic_armor, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, greater_sapphire_amulet | sapphire_book, life_crystal, malefic_crystal | enchanted_rune | fire_res_potion×100, health_boost_potion×100 | — · cooked_swordfish×83, cooked_salmon×19, cooked_bass×28, cooked_chicken×28 · 0 · 0 | 36.7 |
| 2026-12-07/2200Z | hunter2/Aerie | 50 | striker | 1525/1525 | 18 · 35 | mithril_sword, mithril_shield, jester_hat, malefic_armor, mithril_platelegs, mithril_boots, sapphire_ring, sapphire_ring, amulet_of_the_grand_master | life_crystal, malefic_crystal, novice_guide | healing_aura_rune | health_splash_potion×100, fire_res_potion×100 | — · cooked_swordfish×50 · 0 · 0 | 37.8 |
| 2026-12-07/2200Z | uaprsf/frtCombat | 50 | tank | 1123/2210 | 35 · 50 | hell_reaper, fire_shield, desert_wrap, skullforged_armor, adamantite_platelegs, adamantite_boots, mithril_ring, mithril_ring, dust_amulet | novice_guide, corrupted_skull, sandwhisper_codex | enchanted_rune | greater_health_potion×38, fire_res_potion×80 | greater_health_potion×15 · cooked_hellhound_meat×60 · 0 · 0 | 46.1 |
| 2026-12-07/2200Z | uaprsf/frtFish | 50 | striker | 1610/1610 | 14 · 33 | hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, adamantite_boots, celest_ring, celest_ring, heart_amulet | novice_guide, corrupted_skull, sapphire_book | greater_healing_rune | health_splash_potion×94, water_boost_potion×80 | health_splash_potion×5 · cooked_beef×54, cooked_wolf_meat×2, cooked_hellhound_meat×26 · 0 · 0 | 45.0 |
| 2026-12-07/2200Z | uaprsf/frtCraft | 50 | striker | 1665/1665 | 5 · 40 | dust_sword, fire_shield, darkforged_helmet, white_knight_armor, red_dragon_legs_armor, enchanter_boots, sacred_ring, sacred_ring, greater_ruby_amulet | life_crystal, corrupted_skull, sandwhisper_codex | greater_healing_rune | health_splash_potion×36, fire_boost_potion×92 | health_splash_potion×27 · cooked_hellhound_meat×100 · 0 · 0 | 42.2 |
| 2026-12-07/2200Z | Wudagem/Wudagem | 50 | striker | 1775/1775 | 40 · 52 | mithril_sword, fire_shield, mithril_helm, mithril_platebody, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master | novice_guide, lost_world_map, — | healing_aura_rune | greater_health_potion×96, health_splash_potion×47 | — · — · 0 · 0 | 40.6 |
| 2026-12-07/2200Z | Wudagem/Zeni | 50 | striker | 1890/1890 | 39 · 13 | hell_reaper, mithril_shield, jester_hat, mithril_platebody, hell_legs_armor, darkforged_boots, mithril_ring, mithril_ring, heart_amulet | novice_guide, malefic_crystal, lost_world_map | healing_aura_rune | health_splash_potion×78, fire_boost_potion×84 | health_splash_potion×99 · — · 0 · 0 | 42.2 |
| 2026-12-07/2200Z | Wudagem/Yuri | 50 | tank | 2160/2160 | 44 · 58 | mithril_sword, fire_shield, corrupted_crown, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | life_crystal, novice_guide, lost_world_map | healing_rune | fire_res_potion×84, health_splash_potion×90 | health_splash_potion×148 · — · 0 · 0 | 41.7 |
| 2026-12-09/2200Z | uaprsf/frtCombat | 50 | tank | 1496/2515 | 50 · 58 | hell_reaper, fire_shield, corrupted_crown, medic_armor, red_dragon_legs_armor, adamantite_boots, mithril_ring, mithril_ring, dust_amulet | sandwhisper_codex, life_crystal, altar_totem | enchanted_rune | greater_health_potion×70, fire_res_potion×90 | greater_health_potion×116 · cooked_beef×13 · 0 · 0 | 45.6 |
| 2026-12-09/2200Z | uaprsf/frtFish | 50 | striker | 1505/1505 | 6 · 40 | dust_sword, fire_shield, jester_hat, skullforged_armor, enchanter_pants, enchanter_boots, sacred_ring, sacred_ring, greater_ruby_amulet | malefic_crystal, ruby_book, sandwhisper_codex | greater_healing_rune | health_splash_potion×86, fire_boost_potion×97 | health_splash_potion×116 · cooked_beef×20, cooked_swordfish×68 · 0 · 0 | 40.6 |
| 2026-12-09/2200Z | uaprsf/frtCraft | 50 | striker | 1725/1725 | 14 · 30 | hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, enchanter_boots, celest_ring, celest_ring, heart_amulet | altar_totem, sandwhisper_codex, sapphire_book | greater_healing_rune | enhanced_health_splash_potion×79, water_boost_potion×81 | — · cooked_hellhound_meat×122, cooked_swordfish×94 · 0 · 0 | 43.3 |
| 2026-12-11/2200Z | uaprsf/frtCombat | 50 | tank | 2160/2565 | 56 · 55 | moonlight_staff, fire_shield, corrupted_crown, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | life_crystal, malefic_crystal, sandwhisper_codex | greater_healing_rune | greater_health_potion×75, fire_res_potion×80 | greater_health_potion×126 · cooked_swordfish×51 · 0 · 0 | 44.4 |
| 2026-12-11/2200Z | uaprsf/frtFish | 50 | striker | 1261/1525 | 4 · 30 | hell_reaper, fire_shield, jester_hat, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet | sandwhisper_codex, ruby_book, altar_totem | greater_healing_rune | health_splash_potion×79, water_boost_potion×89 | health_splash_potion×101 · cooked_swordfish×88 · 0 · 0 | 42.8 |
| 2026-12-11/2200Z | uaprsf/frtCraft | 50 | striker | 1625/1625 | 9 · 30 | hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet | altar_totem, sandwhisper_codex, sapphire_book | greater_healing_rune | health_splash_potion×46, water_boost_potion×80 | health_splash_potion×9 · cooked_beef×95, cooked_swordfish×6 · 0 · 0 | 44.4 |
| 2026-12-11/2200Z | Wudagem/Wudagem | 50 | striker | 1530/1530 | 19 · 48 | mithril_sword, fire_shield, jester_hat, mithril_platebody, mithril_platelegs, mithril_boots, sapphire_ring, celest_ring, amulet_of_the_grand_master | life_crystal, altar_totem, lost_world_map | greater_healing_rune | enhanced_health_potion×20, health_splash_potion×100 | — · cooked_rat_meat×5 · 0 · 0 | 39.4 |
| 2026-12-11/2200Z | Wudagem/Zeni | 50 | striker | 1590/1590 | 34 · -10 | hell_reaper, magic_shield, jester_hat, conjurer_cloak, hell_legs_armor, darkforged_boots, mithril_ring, celest_ring, amulet_of_the_grand_master | altar_totem, novice_guide, malefic_crystal | healing_aura_rune | water_boost_potion×99, health_splash_potion×100 | — · cooked_rat_meat×1 · 0 · 0 | 42.2 |
| 2026-12-11/2200Z | Wudagem/Yuri | 50 | tank | 1825/2130 | 41 · 65 | hell_reaper, fire_shield, desert_wrap, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | sandwhisper_codex, altar_totem, novice_guide | greater_healing_rune | fire_res_potion×99, health_boost_potion×99 | — · cooked_rat_meat×36 · 0 · 0 | 42.8 |
| 2026-12-14/2200Z | Fox___/Fox_1 | 50 | tank | 2365/2365 | 45 · 61 | dust_sword, fire_shield, corrupted_crown, mithril_platebody, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | life_crystal, sandwhisper_codex, altar_totem | enchanted_rune | health_boost_potion×8, fire_res_potion×8 | — · — · 0 · 0 | 43.3 |
| 2026-12-14/2200Z | Fox___/Fox_2 | 50 | striker | 2115/2115 | 32 · 57 | hell_reaper, fire_shield, desert_wrap, skullforged_armor, mithril_platelegs, adamantite_boots, mithril_ring, mithril_ring, dust_amulet | corrupted_skull, altar_totem, life_crystal | greater_healing_rune | — | — · — · 0 · 0 | 45.0 |
| 2026-12-14/2200Z | Fox___/Fox_3 | 50 | striker | 2145/2145 | 36 · 40 | mithril_sword, adamantite_shield, dark_horned_helmet, adamantite_platebody, skullforged_pants, adamantite_boots, mithril_ring, mithril_ring, greater_sapphire_amulet | altar_totem, life_crystal, sapphire_book | greater_healing_rune | health_boost_potion×8, fire_res_potion×8 | — · — · 0 · 0 | 45.6 |
| 2026-12-14/2200Z | uaprsf/frtCombat | 50 | tank | 1348/2515 | 50 · 58 | hell_reaper, fire_shield, corrupted_crown, medic_armor, red_dragon_legs_armor, adamantite_boots, mithril_ring, mithril_ring, dust_amulet | life_crystal, altar_totem, sandwhisper_codex | enchanted_rune | greater_health_potion×76, fire_res_potion×79 | greater_health_potion×126 · cooked_wolf_meat×10, cooked_swordfish×71 · 0 · 0 | 45.6 |
| 2026-12-14/2200Z | uaprsf/frtFish | 50 | striker | 1375/1375 | 19 · 45 | moonlight_staff, fire_shield, jester_hat, malefic_armor, enchanter_pants, enchanter_boots, skullforged_ring, skullforged_ring, greater_sapphire_amulet | corrupted_skull, malefic_crystal, sandwhisper_codex | greater_healing_rune | health_splash_potion×76, water_boost_potion×79 | health_splash_potion×126 · cooked_desert_scorpion_meat×71, cooked_hellhound_meat×18 · 0 · 0 | 41.1 |
| 2026-12-14/2200Z | uaprsf/frtCraft | 50 | striker | 1625/1625 | 9 · 30 | hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet | altar_totem, sandwhisper_codex, sapphire_book | greater_healing_rune | health_splash_potion×92, water_boost_potion×79 | health_splash_potion×28 · cooked_hellhound_meat×102 · 0 · 0 | 44.4 |
| 2026-12-14/2200Z | Wudagem/Wudagem | 50 | striker | 1860/1860 | 39 · 26 | hell_reaper, adamantite_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master | altar_totem, corrupted_skull, malefic_crystal | greater_healing_rune | health_splash_potion×90, fire_boost_potion×83 | — · cooked_wolf_meat×1 · 0 · 0 | 46.1 |
| 2026-12-14/2200Z | Wudagem/Zeni | 50 | striker | 1855/1855 | 29 · 52 | mithril_sword, adamantite_shield, mithril_helm, mithril_platebody, mithril_platelegs, mithril_boots, mithril_ring, mithril_ring, greater_sapphire_amulet | altar_totem, malefic_crystal, corrupted_skull | greater_healing_rune | water_boost_potion×83, health_splash_potion×73 | — · cooked_wolf_meat×11 · 0 · 0 | 41.1 |
| 2026-12-14/2200Z | Wudagem/Yuri | 50 | tank | 2240/2285 | 41 · 65 | hell_reaper, fire_shield, desert_wrap, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet | sandwhisper_codex, life_crystal, altar_totem | greater_healing_rune | fire_res_potion×83, health_boost_potion×83 | — · cooked_wolf_meat×122 · 0 · 0 | 42.8 |

## B.3 The pieces by slot (sightings)

| slot | codes (count) |
|---|---|
| weapon | hell_reaper (18), mithril_sword (11), moonlight_staff (3), dust_sword (3) |
| shield | fire_shield (26), mithril_shield (5), adamantite_shield (3), magic_shield (1) |
| helmet | jester_hat (10), corrupted_crown (8), dark_horned_helmet (6), mithril_helm (4), desert_wrap (4), darkforged_helmet (2), obsidian_helmet (1) |
| body_armor | mithril_platebody (9), darkforged_plate (7), malefic_armor (7), conjurer_cloak (3), skullforged_armor (3), medic_armor (3), adamantite_platebody (2), white_knight_armor (1) |
| leg_armor | enchanter_pants (12), mesh_legs_armor (7), mithril_platelegs (5), hell_legs_armor (4), red_dragon_legs_armor (4), sand_snakeskin_pants (1), adamantite_platelegs (1), skullforged_pants (1) |
| boots | adamantite_boots (15), darkforged_boots (8), mithril_boots (7), enchanter_boots (4), lizard_boots (1) |
| rings | mithril_ring (45), celest_ring (14), skullforged_ring (4), sacred_ring (4), sapphire_ring (3) |
| amulet | heart_amulet (11), dust_amulet (8), amulet_of_the_grand_master (7), greater_sapphire_amulet (6), greater_ruby_amulet (2), greater_dreadful_amulet (1) |
| artifacts | novice_guide (16), life_crystal (15), sandwhisper_codex (15), altar_totem (15), malefic_crystal (12), lost_world_map (10), corrupted_skull (10), sapphire_book (7), ruby_book (2) |
| rune | greater_healing_rune (16), healing_aura_rune (10), enchanted_rune (6), healing_rune (3) |
| belt | health_splash_potion (22), fire_res_potion (14), water_boost_potion (11), greater_health_potion (8), fire_boost_potion (6), health_boost_potion (5), enhanced_health_splash_potion (1), enhanced_health_potion (1) |
| bag potions | health_splash_potion (14), greater_health_potion (7) |
| food | cooked_swordfish (11), cooked_hellhound_meat (7), cooked_salmon (6), cooked_wolf_meat (5), cooked_beef (4), cooked_rat_meat (3), cooked_desert_scorpion_meat (2), cooked_bass (1), cooked_chicken (1) |

## B.4 The weakest that stood

The six lowest kits among the sightings, with their account's window (won fights, deaths):

| read | account/character | lvl | kit | HP | role | set | its window |
|---|---|---|---|---|---|---|---|
| 2026-12-07/2200Z | hunter2/Viconia | 50 | 36.7 | 1675 | tank | mithril_sword, mithril_shield, obsidian_helmet, malefic_armor, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, greater_sapphire_amulet · enchanted_rune · belt fire_res_potion×100, health_boost_potion×100 | won 0, Aerie 3/0/3, Pablo 3/0/3, Viconia 3/0/4 |
| 2026-12-07/2200Z | hunter2/Aerie | 50 | 37.8 | 1525 | striker | mithril_sword, mithril_shield, jester_hat, malefic_armor, mithril_platelegs, mithril_boots, sapphire_ring, sapphire_ring, amulet_of_the_grand_master · healing_aura_rune · belt health_splash_potion×100, fire_res_potion×100 | won 0, Aerie 3/0/3, Pablo 3/0/3, Viconia 3/0/4 |
| 2026-12-03/0200Z | Wudagem/Wudagem | 50 | 38.9 | 1740 | tank | mithril_sword, fire_shield, corrupted_crown, mithril_platebody, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, greater_dreadful_amulet · healing_rune · belt fire_res_potion×97, greater_health_potion×63 | won 11, no counters |
| 2026-12-03/0200Z | Wudagem/Zeni | 50 | 38.9 | 1800 | striker | mithril_sword, mithril_shield, jester_hat, conjurer_cloak, hell_legs_armor, mithril_boots, mithril_ring, mithril_ring, greater_sapphire_amulet · healing_aura_rune · belt water_boost_potion×97, health_splash_potion×80 | won 11, no counters |
| 2026-12-11/2200Z | Wudagem/Wudagem | 50 | 39.4 | 1530 | striker | mithril_sword, fire_shield, jester_hat, mithril_platebody, mithril_platelegs, mithril_boots, sapphire_ring, celest_ring, amulet_of_the_grand_master · greater_healing_rune · belt enhanced_health_potion×20, health_splash_potion×100 | won ≥8, no counters |
| 2026-12-09/2200Z | uaprsf/frtFish | 50 | 40.6 | 1505 | striker | dust_sword, fire_shield, jester_hat, skullforged_armor, enchanter_pants, enchanter_boots, sacred_ring, sacred_ring, greater_ruby_amulet · greater_healing_rune · belt health_splash_potion×86, fire_boost_potion×97 | won 33, frtCombat 33/33/0, frtCraft 33/33/0, frtFish 33/33/0 |

The trios (three on the tiles at one read) by their mean kit, lowest first:

| read | account | members (role, kit) | mean kit | its window |
|---|---|---|---|---|
| 2026-12-03/0200Z | Wudagem | Wudagem (tank, 38.9), Zeni (striker, 38.9), Yuri (striker, 41.1) | 39.6 | won 11, no counters |
| 2026-12-05/0000Z | Wudagem | Wudagem (striker, 40.6), Zeni (striker, 42.2), Yuri (tank, 41.7) | 41.5 | won 40, no counters |
| 2026-12-07/2200Z | Wudagem | Wudagem (striker, 40.6), Zeni (striker, 42.2), Yuri (tank, 41.7) | 41.5 | won 26, no counters |
| 2026-12-11/2200Z | Wudagem | Wudagem (striker, 39.4), Zeni (striker, 42.2), Yuri (tank, 42.8) | 41.5 | won ≥8, no counters |
| 2026-12-09/2200Z | uaprsf | frtCombat (tank, 45.6), frtFish (striker, 40.6), frtCraft (striker, 43.3) | 43.1 | won 33, frtCombat 33/33/0, frtCraft 33/33/0, frtFish 33/33/0 |
| 2026-12-14/2200Z | Wudagem | Wudagem (striker, 46.1), Zeni (striker, 41.1), Yuri (tank, 42.8) | 43.3 | won 0, no counters |

## B.5 The Powerful Rune, the Sonnengott Cloak and ultimate_rune (its completion: the rune bought)

Every character of every read; "most at one read": the copies the account's characters hold together at one read (a rune moved through the bank shows on several characters).

| account/character | code | first seen | last seen | where worn (reads) | in a bag (reads) | most at one read (account) |
|---|---|---|---|---|---|---|
| Wudagem/— | ultimate_rune | 2026-12-14T22:04:30.604Z | 2026-12-16/1000Z | — | — | — |
| uaprsf/— | ultimate_rune | 2026-12-14T22:04:39.046Z | 2026-12-16/1000Z | — | — | — |
| uaprsf/frtWood | powerful_rune | 2026-12-15/0200Z | 2026-12-16/0000Z | monster:sheep 1, monster:green_slime 2, monster:yellow_slime 1, monster:chicken 1, monster:flying_snake 1, monster:blue_slime 1 | — | 1 |
| uaprsf/frtCraft | powerful_rune | 2026-12-15/1000Z | 2026-12-16/0200Z | monster:blue_slime 1, bank:bank 1, monster:ogre 1 | — | 1 |
| uaprsf/frtMiner | powerful_rune | 2026-12-15/2200Z | 2026-12-16/1000Z | monster:green_slime 1, monster:red_slime 1, tasks_master:monsters 1, monster:blue_slime 1, map 1093 1 | — | 1 |

No character of any read wears or carries a Sonnengott Cloak.
