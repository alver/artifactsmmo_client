# 111 A — the locked fights as the board fights them

Written by `docs/strategy/111/board.mjs` from the board's derived reads 2026-11-22/1923Z → 2026-12-14/1600Z (243 whole reads), the members' counters (`logs/board/counters/intervals.csv`, 10040 rows) and the journal's event windows; the definitions in the script's header. **Known** rows: the monster's deaths are known there (a pure row — the monster at least 80% of its kills — or a row with no death); a mixed row's deaths are not the monster's alone (its upper bound in A.3). An event's monster's hours are the spawns' hours inside the row (the journal's windows). Levels are combat's.

## A.1 Who kills it

| monster (lvl) | rows · kills (members) | known rows: kills, deaths, fights, h | kills/h best · median (known rows) | killers' combat levels | sightings (character-reads) · accounts | cheapest steady killer | the first two |
|---|---|---|---|---|---|---|---|
| Efreet Sultan (42, elite) | 85 · 2206 | 56: 1804, 21, 1825, 42.7 h | 103.1 · 29.1 | 40–50 | 65 · 13 | aropan/Orumine at 47: 3 rows, 24 kills, 0 deaths, 19/h | uaprsf (frtWood, 50): adamantite_sword, adamantite_shield, corrupted_crown, adamantite_platebody, sand_snakeskin_pants, adamantite_boots, adamantite_ring, adamantite_ring, prospecting_amulet, perfect_pearl, novice_guide, emerald_book, greater_healing_rune · belt fire_res_potion; Wudagem (Boris, 50): desert_whip, goblin_guard_shield, desert_wrap, white_knight_armor, white_knight_pants, lizard_boots, mithril_ring, mithril_ring, heart_amulet, perfect_pearl, topaz_book, altar_totem, greater_healing_rune |
| Grimlet (45, elite) | 67 · 1991 | 61: 1855, 1, 1856, 61 h | 70 · 28.3 | 39–50 | 62 · 8 | Fox___/Fox_4 at 39: 3 rows, 87 kills, 0 deaths, 38/h — sanguine_edge_of_rosen, gold_shield, lich_crown, cultist_cloak, cultist_pants, cultist_boots, mithril_ring, mithril_ring, masterful_necklace, malefic_crystal, novice_guide, topaz_book, healing_rune · belt health_boost_potion, water_res_potion | uaprsf (frtCraft, 50): desert_whip, water_shield, desert_wrap, skullforged_armor, ancient_jean, enchanter_boots, mithril_ring, mithril_ring, prospecting_amulet, corrupted_skull, topaz_book, sandwhisper_codex, greater_lifesteal_rune; Wudagem (Boris, 50): desert_whip, water_shield, desert_wrap, lizard_skin_armor, enchanter_pants, cultist_boots, mithril_ring, mithril_ring, prospecting_amulet, perfect_pearl, topaz_book, altar_totem, greater_healing_rune |
| Sandwarden (50, normal) | 20 · 848 | 14: 682, 4, 686, 28 h | 77.5 · 8.5 | 50–50 | 18 · 4 | Fox___/Fox_1 at 50: 4 rows, 159 kills, 1 deaths, 67.5/h — adamantite_sword, adamantite_shield, adamantite_mask, sand_snakeskin_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, emerald_book, malefic_crystal, life_crystal, enchanted_rune · belt air_res_potion, health_boost_potion | uaprsf (frtWood, 50): adamantite_sword, adamantite_shield, desert_wrap, sand_snakeskin_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, corrupted_skull, novice_guide, emerald_book, greater_healing_rune · belt fire_res_potion, health_boost_potion; Wudagem (Wudagem, 50): desert_whip, fire_shield, desert_wrap, mesh_armor, hell_legs_armor, darkforged_boots, mithril_ring, mithril_ring, greater_topaz_amulet, altar_totem, topaz_book, malefic_crystal, greater_healing_rune · belt health_splash_potion |
| Sand Snake (44, normal) | 50 · 2045 | 41: 1802, 5, 1807, 82 h | 92 · 15 | 50–50 | 42 · 8 | _zero_/Zero at 50: 3 rows, 48 kills, 0 deaths, 16.5/h — sanguine_edge_of_rosen, mithril_shield, lich_crown, mesh_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, novice_guide, life_crystal, healing_rune · belt health_potion | uaprsf (frtCraft, 50): desert_whip, air_shield, batwing_helmet, skullforged_armor, skullforged_pants, darkforged_boots, skullforged_ring, skullforged_ring, dust_amulet, altar_totem, sandwhisper_codex, topaz_book, greater_lifesteal_rune; Wudagem (Yuri, 50): hell_reaper, air_shield, corrupted_crown, mithril_platebody, mithril_platelegs, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, perfect_pearl, novice_guide, life_crystal, healing_rune |
| Desert Scorpion (50, normal) | 21 · 739 | 13: 459, 0, 459, 26 h | 56 · 9 | 50–50 | 8 · 4 | Fox___/Fox_1 at 50: 5 rows, 121 kills, 0 deaths, 21.5/h | uaprsf (frtCombat, 50): adamantite_sword, earth_shield, adamantite_mask, white_knight_armor, adamantite_platelegs, mithril_boots, mithril_ring, mithril_ring, heart_amulet, corrupted_skull, emerald_book, life_crystal, greater_healing_rune; Wudagem (Zeni, 50): hell_reaper, earth_shield, corrupted_crown, mithril_platebody, ancient_jean, mithril_boots, mithril_ring, mithril_ring, heart_amulet, novice_guide, perfect_pearl, life_crystal, healing_rune · belt earth_res_potion |
| Solar Desert Scorpion (50, normal) | 25 · 753 | 21: 646, 1, 647, 15.6 h | 91.2 · 34.3 | 50–50 | 11 · 3 | Fox___/Fox_2 at 50: 8 rows, 350 kills, 1 deaths, 91.2/h — hell_reaper, fire_shield, mithril_helm, mithril_platebody, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, greater_ruby_amulet, sapphire_book, ruby_book, life_crystal, healing_rune · belt fire_res_potion, health_potion | uaprsf (frtCombat, 50): desert_whip, fire_shield, desert_wrap, malefic_armor, red_dragon_legs_armor, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, corrupted_skull, life_crystal, topaz_book, greater_healing_rune · belt health_boost_potion, fire_res_potion; Wudagem (Wuda, 50): desert_whip, fire_shield, desert_wrap, white_knight_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, altar_totem, topaz_book, healing_rune |
| Dusk Beetle (47, normal) | 33 · 1733 | 27: 1508, 8, 1516, 54 h | 85.5 · 24.5 | 47–50 | 17 · 6 | Fox___/Fox_1 at 50: 5 rows, 355 kills, 0 deaths, 85.5/h — adamantite_sword, darkforged_shield, adamantite_mask, sand_snakeskin_armor, sand_snakeskin_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, corrupted_skull, emerald_book, perfect_pearl, burn_rune | uaprsf (frtCombat, 50): desert_whip, darkforged_shield, batwing_helmet, mesh_armor, skullforged_pants, darkforged_boots, skullforged_ring, skullforged_ring, amulet_of_the_grand_master, sandwhisper_codex, perfect_pearl, topaz_book, greater_lifesteal_rune; Wudagem (Zeni, 50): adamantite_sword, earth_shield, corrupted_crown, white_knight_armor, mesh_legs_armor, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, life_crystal, perfect_pearl, novice_guide, healing_rune |
| Baby Red Dragon (50, normal) | 62 · 2936 | 44: 2236, 20, 2256, 88 h | 74 · 20.5 | 50–50 | 48 · 6 | Turbofish/Orchid at 50: 3 rows, 140 kills, 0 deaths, 35.5/h — wrathsword, fire_shield, gold_helm, white_knight_armor, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, novice_guide, corrupted_skull, perfect_pearl, healing_rune · belt greater_health_potion | uaprsf (frtCombat, 50): desert_whip, fire_shield, desert_wrap, mesh_armor, skullforged_pants, darkforged_boots, mithril_ring, mithril_ring, dust_amulet, altar_totem, topaz_book, sandwhisper_codex, greater_lifesteal_rune; Wudagem (Yuri, 50): desert_whip, fire_shield, desert_wrap, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, topaz_book, perfect_pearl, healing_rune |
| Red Dragon (51, normal) | 24 · 753 | 16: 576, 1, 577, 12.3 h | 75 · 50.9 | 50–50 | 16 · 3 | Fox___/Fox_2 at 50: 2 rows, 82 kills, 0 deaths, 60/h — adamantite_sword, fire_shield, mithril_helm, obsidian_armor, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, greater_emerald_amulet, emerald_book, corrupted_skull, life_crystal, enchanted_rune · belt fire_res_potion, greater_health_potion | uaprsf (frtCraft, 50): adamantite_sword, fire_shield, corrupted_crown, white_knight_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, altar_totem, emerald_book, corrupted_skull, greater_lifesteal_rune · belt fire_res_potion, greater_health_potion; Wudagem (Boris, 50): adamantite_sword, mithril_shield, desert_wrap, mithril_platebody, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, lost_amulet, perfect_pearl, malefic_crystal, altar_totem, healing_rune · belt fire_res_potion, greater_health_potion |
| Fennec (52, normal) | 13 · 200 | 12: 185, 0, 185, 24 h | 16 · 5.5 | 50–50 | 6 · 2 | Fox___/Fox_1 at 50: 4 rows, 58 kills, 0 deaths, 15.5/h | uaprsf (frtFish, 50): dust_sword, magic_shield, corrupted_crown, medic_armor, duskpants, vital_boots, mithril_ring, mithril_ring, heart_amulet, malefic_crystal, ruby_book, sandwhisper_codex, greater_healing_rune; Wudagem (Yuri, 50): desert_whip, earth_shield, desert_wrap, bandit_armor, ancient_jean, mithril_boots, mithril_ring, mithril_ring, heart_amulet, altar_totem, life_crystal, topaz_book, greater_healing_rune · belt greater_health_potion |
| Flameche (52, normal) | 8 · 670 | 3: 470, 1, 471, 6 h | 112.5 · 109 | 50–50 | 3 · 1 | uaprsf/frtFish at 50: 2 rows, 443 kills, 1 deaths, 112.5/h — moonlight_staff, fire_shield, corrupted_crown, white_knight_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, sandwhisper_codex, life_crystal, altar_totem, enchanted_rune · belt fire_res_potion, greater_health_potion | uaprsf (frtFish, 50): adamantite_sword, fire_shield, desert_wrap, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, altar_totem, sandwhisper_codex, enchanted_rune · belt fire_res_potion |
| Duskworm (48, boss) | 24 · 285 | 19: 242, 6, 248, 12.5 h | 35.1 · 19.7 | 50–50 | 36 · 6 | Fox___/Fox_1 at 50: 3 rows, 64 kills, 0 deaths, 35.1/h — sanguine_edge_of_rosen, water_shield, corrupted_crown, dreadful_armor, cultist_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, sandwhisper_codex, altar_totem, enchanted_rune | uaprsf (frtCraft, 50): hell_reaper, magic_shield, jester_hat, darkforged_plate, mesh_legs_armor, adamantite_boots, celest_ring, celest_ring, dust_amulet, corrupted_skull, malefic_crystal, sapphire_book, healing_aura_rune; Wudagem (Yuri, 50): hell_reaper, water_shield, corrupted_crown, lizard_skin_armor, enchanter_pants, cultist_boots, mithril_ring, mithril_ring, heart_amulet, sandwhisper_codex, life_crystal, altar_totem, greater_healing_rune |
| Sandwhisper Empress (55, boss) | 48 · 2175 | 36: 1989, 0, 1989, 72 h | 36.5 · 29 | 50–50 | 107 · 3 | Fox___/Fox_3 at 50: 9 rows, 473 kills, 0 deaths, 29.5/h — adamantite_sword, adamantite_shield, corrupted_crown, cultist_cloak, adamantite_platelegs, adamantite_boots, mithril_ring, mithril_ring, greater_emerald_amulet, life_crystal, emerald_book, altar_totem, healing_aura_rune | uaprsf (frtCraft, 50): adamantite_sword, adamantite_shield, desert_wrap, medic_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, altar_totem, sandwhisper_codex, enchanted_rune · belt fire_res_potion; Wudagem (Yuri, 50): adamantite_sword, mithril_shield, corrupted_crown, sand_snakeskin_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, sandwhisper_codex, life_crystal, altar_totem, greater_healing_rune · belt fire_res_potion, health_boost_potion |
| Sonnengott (55, raid_boss) | 24 · 270 | 17: 227, 4, 231, 34 h | 10.5 · 6.5 | 49–50 | 26 · 3 | uaprsf/frtCraft at 50: 5 rows, 79 kills, 0 deaths, 10.5/h — dust_sword, fire_shield, darkforged_helmet, white_knight_armor, red_dragon_legs_armor, enchanter_boots, sacred_ring, sacred_ring, greater_ruby_amulet, life_crystal, corrupted_skull, sandwhisper_codex, greater_healing_rune · belt health_splash_potion, fire_boost_potion | uaprsf (frtCraft, 50): hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet, altar_totem, sandwhisper_codex, sapphire_book, greater_healing_rune · belt health_splash_potion, water_boost_potion; Wudagem (Yuri, 50): hell_reaper, fire_shield, desert_wrap, malefic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, sandwhisper_codex, altar_totem, novice_guide, greater_healing_rune · belt fire_res_potion, health_boost_potion |

## A.2 In what: the sets seen on its tile, by slot

The three commonest codes of each slot among the sightings (count); the utility slots, the rune and the bag's potions and food (a code in the bag's five largest stacks).

### Efreet Sultan (65 sightings; levels 40–50)

| slot | the commonest (count) |
|---|---|
| weapon | sanguine_edge_of_rosen (26), wrathsword (16), adamantite_sword (10) |
| shield | mithril_shield (35), goblin_guard_shield (18), adamantite_shield (7) |
| helmet | lich_crown (22), jester_hat (16), desert_wrap (6) |
| body_armor | white_knight_armor (12), diamond_armor (10), obsidian_armor (8) |
| leg_armor | enchanter_pants (34), mithril_platelegs (17), white_knight_pants (7) |
| boots | lizard_boots (21), enchanter_boots (20), adamantite_boots (9) |
| rings | mithril_ring (117), royal_skeleton_ring (6), adamantite_ring (2) |
| amulet | amulet_of_the_grand_master (43), greater_topaz_amulet (11), heart_amulet (6) |
| artifacts | novice_guide (54), perfect_pearl (51), lost_world_map (20), life_crystal (18), corrupted_skull (15), altar_totem (12) |
| rune | healing_rune (43), burn_rune (7), enchanted_rune (7) |
| utilities (belt) | empty (76), greater_health_potion (33), earth_boost_potion (4), health_boost_potion (4), health_potion (4), minor_health_potion (4) |
| bag: potions | greater_health_potion (7), enhanced_boost_potion (1), health_boost_potion (1), small_health_potion (1) |
| bag: food | cooked_salmon (22), cooked_swordfish (12), cooked_bass (8), cooked_trout (6) |

### Grimlet (62 sightings; levels 40–50)

| slot | the commonest (count) |
|---|---|
| weapon | sanguine_edge_of_rosen (12), bloodblade (9), adamantite_sword (8) |
| shield | water_shield (30), gold_shield (11), dreadful_shield (6) |
| helmet | jester_hat (10), lich_crown (10), gold_mask (7) |
| body_armor | cultist_cloak (22), sand_snakeskin_armor (8), lizard_skin_armor (7) |
| leg_armor | royal_skeleton_pants (20), enchanter_pants (10), cultist_pants (6) |
| boots | cultist_boots (25), snakeskin_boots (13), mithril_boots (5) |
| rings | mithril_ring (90), royal_skeleton_ring (17), malefic_ring (6) |
| amulet | amulet_of_the_grand_master (22), prospecting_amulet (17), greater_topaz_amulet (6) |
| artifacts | perfect_pearl (50), novice_guide (49), lost_world_map (23), life_crystal (19), altar_doll (13), altar_totem (8) |
| rune | healing_rune (38), lifesteal_rune (7), enchanted_rune (6) |
| utilities (belt) | empty (88), greater_health_potion (14), health_boost_potion (12), water_res_potion (6), health_potion (2), air_boost_potion (1) |
| bag: potions | greater_health_potion (8) |
| bag: food | cooked_bass (25), cooked_swordfish (20), cooked_salmon (15), cooked_chicken (7) |

### Sandwarden (18 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | desert_whip (15), adamantite_sword (2), wrathsword (1) |
| shield | mithril_shield (9), adamantite_shield (7), fire_shield (1) |
| helmet | desert_wrap (14), corrupted_crown (2), adamantite_mask (1) |
| body_armor | mesh_armor (13), diamond_armor (2), sand_snakeskin_armor (2) |
| leg_armor | enchanter_pants (9), white_knight_pants (5), skullforged_pants (2) |
| boots | adamantite_boots (17), darkforged_boots (1) |
| rings | mithril_ring (32), skullforged_ring (4) |
| amulet | heart_amulet (16), amulet_of_the_grand_master (1), greater_topaz_amulet (1) |
| artifacts | topaz_book (15), life_crystal (14), altar_totem (8), perfect_pearl (7), malefic_crystal (3), novice_guide (3) |
| rune | healing_rune (9), greater_healing_rune (6), enchanted_rune (3) |
| utilities (belt) | empty (19), health_boost_potion (6), greater_health_potion (5), air_res_potion (2), fire_res_potion (2), health_splash_potion (1) |
| bag: potions | greater_health_potion (3), health_splash_potion (1) |
| bag: food | cooked_salmon (6), cooked_swordfish (6), cooked_beef (3), cooked_bass (2) |

### Sand Snake (42 sightings; levels 48–50)

| slot | the commonest (count) |
|---|---|
| weapon | sanguine_edge_of_rosen (13), mithril_sword (9), hell_reaper (8) |
| shield | air_shield (37), mithril_shield (3), adamantite_shield (2) |
| helmet | jester_hat (11), desert_wrap (8), lich_crown (6) |
| body_armor | sand_snakeskin_armor (10), cultist_cloak (7), mesh_armor (7) |
| leg_armor | mithril_platelegs (19), hell_legs_armor (6), mesh_legs_armor (6) |
| boots | cultist_boots (15), adamantite_boots (11), darkforged_boots (8) |
| rings | mithril_ring (67), skullforged_ring (6), adamantite_ring (4) |
| amulet | amulet_of_the_grand_master (34), heart_amulet (4), dust_amulet (3) |
| artifacts | life_crystal (28), novice_guide (23), perfect_pearl (21), altar_totem (13), corrupted_skull (8), malefic_crystal (8) |
| rune | healing_rune (16), burn_rune (10), enchanted_rune (10) |
| utilities (belt) | empty (58), health_boost_potion (9), greater_health_potion (5), small_antidote (5), air_res_potion (3), earth_boost_potion (1) |
| bag: potions | health_boost_potion (7) |
| bag: food | cooked_salmon (21), cooked_beef (7), cooked_swordfish (7), cooked_bass (5) |

### Desert Scorpion (8 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | hell_reaper (4), adamantite_sword (2), desert_whip (1) |
| shield | earth_shield (8) |
| helmet | adamantite_mask (2), corrupted_crown (2), dark_horned_helmet (1) |
| body_armor | mithril_platebody (4), cultist_cloak (1), duskarmor (1) |
| leg_armor | ancient_jean (3), adamantite_platelegs (1), cultist_pants (1) |
| boots | mithril_boots (7), vital_boots (1) |
| rings | mithril_ring (16) |
| amulet | heart_amulet (3), amulet_of_the_grand_master (2), dust_amulet (2) |
| artifacts | novice_guide (6), life_crystal (5), perfect_pearl (4), corrupted_skull (3), malefic_crystal (2), emerald_book (1) |
| rune | enchanted_rune (3), healing_rune (3), burn_rune (1) |
| utilities (belt) | empty (8), earth_res_potion (4), greater_health_potion (3), minor_health_potion (1) |
| bag: potions | greater_health_potion (1) |
| bag: food | cooked_salmon (6), cooked_bass (2), cooked_desert_scorpion_meat (2), cooked_swordfish (2) |

### Solar Desert Scorpion (11 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | desert_whip (6), adamantite_sword (4), hell_reaper (1) |
| shield | fire_shield (11) |
| helmet | desert_wrap (6), corrupted_crown (2), mithril_helm (2) |
| body_armor | malefic_armor (3), obsidian_armor (3), mithril_platebody (2) |
| leg_armor | enchanter_pants (6), sand_snakeskin_pants (2), adamantite_platelegs (1) |
| boots | adamantite_boots (9), lizard_boots (1), mithril_boots (1) |
| rings | mithril_ring (22) |
| amulet | heart_amulet (6), greater_emerald_amulet (3), amulet_of_the_grand_master (1) |
| artifacts | life_crystal (9), altar_totem (5), topaz_book (5), emerald_book (4), malefic_crystal (4), perfect_pearl (3) |
| rune | enchanted_rune (5), greater_healing_rune (3), healing_rune (3) |
| utilities (belt) | empty (11), fire_res_potion (5), health_boost_potion (3), health_potion (2), greater_health_potion (1) |
| bag: potions | — |
| bag: food | cooked_swordfish (7), cooked_bass (4), cooked_salmon (4), cooked_chicken (3) |

### Dusk Beetle (17 sightings; levels 43–50)

| slot | the commonest (count) |
|---|---|
| weapon | adamantite_sword (7), wrathsword (5), desert_whip (3) |
| shield | darkforged_shield (7), fire_shield (5), earth_shield (2) |
| helmet | adamantite_mask (6), jester_hat (4), desert_wrap (2) |
| body_armor | white_knight_armor (7), mesh_armor (3), sand_snakeskin_armor (3) |
| leg_armor | sand_snakeskin_pants (5), enchanter_pants (4), mesh_legs_armor (3) |
| boots | mithril_boots (9), darkforged_boots (3), adamantite_boots (1) |
| rings | mithril_ring (23), skullforged_ring (6), adamantite_ring (2) |
| amulet | amulet_of_the_grand_master (16), lost_amulet (1) |
| artifacts | perfect_pearl (13), novice_guide (9), corrupted_skull (8), emerald_book (5), life_crystal (5), topaz_book (4) |
| rune | healing_rune (7), enchanted_rune (4), greater_lifesteal_rune (2) |
| utilities (belt) | empty (26), greater_health_potion (6), earth_boost_potion (1), health_boost_potion (1) |
| bag: potions | — |
| bag: food | cooked_swordfish (8), cooked_salmon (6), cooked_porkchop (3), cooked_wolf_meat (3) |

### Baby Red Dragon (48 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | desert_whip (24), adamantite_sword (12), sanguine_edge_of_rosen (7) |
| shield | fire_shield (47), mithril_shield (1) |
| helmet | desert_wrap (30), corrupted_crown (9), adamantite_mask (3) |
| body_armor | malefic_armor (18), white_knight_armor (13), obsidian_armor (5) |
| leg_armor | enchanter_pants (30), red_dragon_legs_armor (4), skullforged_pants (4) |
| boots | adamantite_boots (29), lizard_boots (13), mithril_boots (4) |
| rings | mithril_ring (88), adamantite_ring (4), skullforged_ring (4) |
| amulet | heart_amulet (21), amulet_of_the_grand_master (12), dust_amulet (8) |
| artifacts | life_crystal (33), perfect_pearl (26), malefic_crystal (17), topaz_book (17), corrupted_skull (12), novice_guide (12) |
| rune | healing_rune (23), enchanted_rune (10), burn_rune (7) |
| utilities (belt) | empty (74), fire_res_potion (14), greater_health_potion (5), health_boost_potion (2), health_potion (1) |
| bag: potions | fire_res_potion (4), greater_health_potion (1) |
| bag: food | cooked_salmon (30), cooked_swordfish (11), cooked_chicken (4), cooked_bass (2) |

### Red Dragon (16 sightings; levels 48–50)

| slot | the commonest (count) |
|---|---|
| weapon | desert_whip (6), adamantite_sword (5), moonlight_staff (3) |
| shield | fire_shield (13), mithril_shield (3) |
| helmet | desert_wrap (10), corrupted_crown (4), mithril_helm (2) |
| body_armor | malefic_armor (5), white_knight_armor (3), medic_armor (2) |
| leg_armor | enchanter_pants (11), wrathpants (2), cultist_pants (1) |
| boots | adamantite_boots (11), mithril_boots (3), lizard_boots (2) |
| rings | mithril_ring (32) |
| amulet | heart_amulet (8), amulet_of_the_grand_master (3), dust_amulet (1) |
| artifacts | altar_totem (8), corrupted_skull (8), perfect_pearl (8), novice_guide (6), life_crystal (5), topaz_book (4) |
| rune | healing_rune (9), greater_healing_rune (4), enchanted_rune (2) |
| utilities (belt) | fire_res_potion (14), greater_health_potion (9), empty (8), health_boost_potion (1) |
| bag: potions | greater_health_potion (7) |
| bag: food | cooked_swordfish (13), cooked_salmon (4), cooked_wolf_meat (2), cooked_chicken (1) |

### Fennec (6 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | dust_sword (3), hell_reaper (2), desert_whip (1) |
| shield | earth_shield (3), magic_shield (3) |
| helmet | corrupted_crown (3), adamantite_mask (1), dark_horned_helmet (1) |
| body_armor | medic_armor (2), white_knight_armor (2), bandit_armor (1) |
| leg_armor | ancient_jean (3), duskpants (3) |
| boots | vital_boots (5), mithril_boots (1) |
| rings | mithril_ring (12) |
| amulet | heart_amulet (5), dust_amulet (1) |
| artifacts | life_crystal (4), malefic_crystal (4), corrupted_skull (3), ruby_book (2), sandwhisper_codex (2), altar_totem (1) |
| rune | greater_healing_rune (5), healing_rune (1) |
| utilities (belt) | empty (8), greater_health_potion (4) |
| bag: potions | greater_health_potion (5) |
| bag: food | cooked_swordfish (5), cooked_beef (2), cooked_chicken (1), cooked_desert_scorpion_meat (1) |

### Flameche (3 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | adamantite_sword (2), moonlight_staff (1) |
| shield | fire_shield (3) |
| helmet | corrupted_crown (2), desert_wrap (1) |
| body_armor | malefic_armor (1), medic_armor (1), white_knight_armor (1) |
| leg_armor | enchanter_pants (3) |
| boots | adamantite_boots (3) |
| rings | mithril_ring (6) |
| amulet | heart_amulet (3) |
| artifacts | altar_totem (3), life_crystal (3), sandwhisper_codex (3) |
| rune | enchanted_rune (2), greater_healing_rune (1) |
| utilities (belt) | fire_res_potion (3), empty (2), greater_health_potion (1) |
| bag: potions | greater_health_potion (2) |
| bag: food | cooked_swordfish (3) |

### Duskworm (36 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | hell_reaper (10), bloodblade (6), mithril_sword (6) |
| shield | water_shield (25), gold_shield (4), adamantite_shield (2) |
| helmet | corrupted_crown (10), jester_hat (8), desert_wrap (7) |
| body_armor | cultist_cloak (7), lizard_skin_armor (7), conjurer_cloak (6) |
| leg_armor | royal_skeleton_pants (10), mithril_platelegs (6), mesh_legs_armor (5) |
| boots | cultist_boots (13), sand_snakeskin_boots (7), enchanter_boots (4) |
| rings | mithril_ring (55), sapphire_ring (7), divinity_ring (4) |
| amulet | amulet_of_the_grand_master (13), greater_sapphire_amulet (6), heart_amulet (6) |
| artifacts | novice_guide (26), perfect_pearl (21), life_crystal (15), lost_world_map (10), altar_totem (8), corrupted_skull (7) |
| rune | healing_aura_rune (21), healing_rune (9), greater_healing_rune (4) |
| utilities (belt) | empty (46), greater_health_potion (8), health_splash_potion (8), health_boost_potion (5), minor_health_potion (2), earth_boost_potion (1) |
| bag: potions | greater_health_potion (1) |
| bag: food | cooked_bass (12), cooked_salmon (12), cooked_chicken (7), cooked_swordfish (7) |

### Sandwhisper Empress (107 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | adamantite_sword (45), desert_whip (35), hell_reaper (25) |
| shield | adamantite_shield (83), mithril_shield (21), fire_shield (3) |
| helmet | desert_wrap (56), corrupted_crown (33), dark_horned_helmet (11) |
| body_armor | mesh_armor (30), adamantite_platebody (21), darkforged_plate (19) |
| leg_armor | skullforged_pants (24), mesh_legs_armor (23), mithril_platelegs (22) |
| boots | adamantite_boots (61), darkforged_boots (23), vital_boots (15) |
| rings | mithril_ring (136), celest_ring (44), skullforged_ring (32) |
| amulet | heart_amulet (46), amulet_of_the_grand_master (17), dust_amulet (17) |
| artifacts | altar_totem (60), novice_guide (51), perfect_pearl (50), life_crystal (48), topaz_book (29), emerald_book (19) |
| rune | greater_healing_rune (60), enchanted_rune (24), healing_aura_rune (21) |
| utilities (belt) | empty (81), fire_res_potion (31), health_splash_potion (21), earth_boost_potion (16), water_boost_potion (16), air_res_potion (15) |
| bag: potions | greater_health_potion (9), health_splash_potion (9), fire_res_potion (3), health_boost_potion (3) |
| bag: food | cooked_salmon (36), cooked_swordfish (36), cooked_wolf_meat (19), cooked_beef (15) |

### Sonnengott (26 sightings; levels 50–50)

| slot | the commonest (count) |
|---|---|
| weapon | hell_reaper (13), mithril_sword (9), dust_sword (2) |
| shield | fire_shield (20), mithril_shield (5), magic_shield (1) |
| helmet | jester_hat (9), corrupted_crown (6), dark_horned_helmet (3) |
| body_armor | mithril_platebody (7), darkforged_plate (5), malefic_armor (5) |
| leg_armor | enchanter_pants (9), mesh_legs_armor (5), hell_legs_armor (4) |
| boots | adamantite_boots (9), darkforged_boots (7), mithril_boots (6) |
| rings | mithril_ring (31), celest_ring (12), sacred_ring (4) |
| amulet | heart_amulet (9), amulet_of_the_grand_master (6), dust_amulet (5) |
| artifacts | novice_guide (16), life_crystal (10), lost_world_map (10), sandwhisper_codex (10), malefic_crystal (9), altar_totem (7) |
| rune | healing_aura_rune (10), greater_healing_rune (9), enchanted_rune (4) |
| utilities (belt) | health_splash_potion (18), fire_res_potion (10), water_boost_potion (8), greater_health_potion (7), fire_boost_potion (5), health_boost_potion (2) |
| bag: potions | health_splash_potion (12), greater_health_potion (6) |
| bag: food | cooked_swordfish (10), cooked_salmon (6), cooked_hellhound_meat (5), cooked_beef (4) |

## A.3 The killers by character (members' rows)

| monster | character | combat | rows (known) | kills | deaths known (+ up to, mixed rows) | best kills/h | `use` actions (known rows) | set on the tile (latest) |
|---|---|---|---|---|---|---|---|---|
| Efreet Sultan | Fox___/Fox_2 | 50–50 | 7 (6) | 481 | 0 (+ up to 4) | 103.1 | 1086 | adamantite_sword, adamantite_shield, adamantite_mask, sand_snakeskin_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, greater_emerald_amulet, emerald_book, life_crystal, corrupted_skull, enchanted_rune |
| Efreet Sultan | Fox___/Fox_1 | 50–50 | 7 (6) | 450 | 0 (+ up to 1) | 101 | 1016 | adamantite_sword, adamantite_shield, adamantite_mask, cultist_cloak, sand_snakeskin_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, malefic_crystal, emerald_book, perfect_pearl, enchanted_rune |
| Efreet Sultan | Fox___/Fox_3 | 50–50 | 7 (5) | 328 | 0 (+ up to 3) | 93 | 459 | sanguine_edge_of_rosen, adamantite_shield, mithril_helm, mesh_armor, mithril_platelegs, sand_snakeskin_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, topaz_book, novice_guide, healing_rune · belt health_boost_potion |
| Efreet Sultan | TheCarriedOne/Carried | 50–50 | 5 (3) | 103 | 0 (+ up to 2) | 46.9 | 435 | wrathsword, mithril_shield, mithril_helm, mithril_platebody, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, life_crystal, novice_guide, altar_totem, healing_rune · belt earth_boost_potion, greater_health_potion |
| Efreet Sultan | hunter2/Pablo | 50–50 | 4 (2) | 100 | 18 (+ up to 10) | 49 | 160 | — |
| Efreet Sultan | _zero_/Bodger | 49–50 | 5 (2) | 99 | 0 (+ up to 17) | 47.1 | 91 | sanguine_edge_of_rosen, mithril_shield, lich_crown, obsidian_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, corrupted_skull, novice_guide, malefic_crystal, healing_rune · belt minor_health_potion |
| Efreet Sultan | _zero_/Zero | 50–50 | 6 (2) | 77 | 0 (+ up to 18) | 43 | 212 | wrathsword, mithril_shield, mithril_helm, obsidian_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, novice_guide, life_crystal, perfect_pearl · belt earth_boost_potion, health_potion |
| Efreet Sultan | Turbofish/Orchid | 50–50 | 5 (5) | 75 | 0 | 40.7 | 418 | obsidian_battleaxe, goblin_guard_shield, jester_hat, white_knight_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, altar_doll, malefic_crystal, novice_guide, healing_rune · belt minor_health_potion |
| Efreet Sultan | _zero_/Aloy | 47–50 | 6 (1) | 70 | 0 (+ up to 19) | 42.9 | 59 | wrathsword, mithril_shield, lich_crown, obsidian_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, corrupted_skull, perfect_pearl, novice_guide, healing_rune · belt health_potion |
| Efreet Sultan | hunter2/Aerie | 50–50 | 2 (2) | 67 | 0 | 96.4 | 311 | adamantite_sword, air_shield, hork_helmet, cultist_cloak, cultist_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, life_crystal, malefic_crystal, corrupted_skull, enchanted_rune · belt air_boost_potion |
| Efreet Sultan | Turbofish/Dorothy | 50–50 | 4 (3) | 61 | 0 (+ up to 1) | 28.1 | 182 | wrathsword, goblin_guard_shield, gold_helm, bandit_armor, mithril_platelegs, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, perfect_pearl, novice_guide, corrupted_skull, burn_rune · belt greater_health_potion |
| Efreet Sultan | Turbofish/Jade | 40–40 | 1 (1) | 45 | 0 | 45 | 37 | — |
| Efreet Sultan | Trobyss/Proton | 49–50 | 2 (0) | 39 | 0 (+ up to 9) | 42.9 | 0 | sanguine_edge_of_rosen, goblin_guard_shield, lich_crown, white_knight_armor, mesh_legs_armor, cultist_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, novice_guide, altar_doll, perfect_pearl, burn_rune |
| Efreet Sultan | aropan/Bixbrew | 49–50 | 3 (3) | 38 | 0 | 40.7 | 38 | — |
| Efreet Sultan | Turbofish/Turbofish | 40–40 | 3 (2) | 33 | 3 (+ up to 5) | 23.6 | 26 | gold_sword, goblin_guard_shield, jester_hat, royal_skeleton_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, novice_guide, altar_doll, lost_world_map, healing_rune · belt minor_health_potion |
| Grimlet | Fox___/Fox_1 | 50–50 | 3 (3) | 200 | 0 | 70 | 413 | adamantite_sword, water_shield, adamantite_mask, sand_snakeskin_armor, sand_snakeskin_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, greater_emerald_amulet, perfect_pearl, emerald_book, corrupted_skull, lifesteal_rune |
| Grimlet | Fox___/Fox_3 | 50–50 | 3 (3) | 177 | 0 | 61 | 259 | adamantite_sword, water_shield, sand_snakeskin_bandana, sand_snakeskin_armor, sand_snakeskin_pants, sand_snakeskin_boots, malefic_ring, malefic_ring, amulet_of_the_grand_master, life_crystal, novice_guide, perfect_pearl, enchanted_rune |
| Grimlet | hunter2/Aerie | 50–50 | 3 (3) | 154 | 0 | 61 | 403 | — |
| Grimlet | Fox___/Fox_2 | 50–50 | 3 (3) | 152 | 0 | 65 | 312 | lightning_sword, water_shield, corrupted_crown, cultist_cloak, sand_snakeskin_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, perfect_pearl, emerald_book, life_crystal, enchanted_rune |
| Grimlet | uaprsf/frtCombat | 50–50 | 2 (2) | 120 | 0 | 62.1 | 165 | — |
| Grimlet | uaprsf/frtFish | 50–50 | 2 (2) | 109 | 0 | 59.1 | 113 | hell_reaper, water_shield, jester_hat, medic_armor, duskpants, enchanter_boots, mithril_ring, mithril_ring, prospecting_amulet, sapphire_book, ruby_book, altar_totem, greater_lifesteal_rune |
| Grimlet | uaprsf/frtMiner | 50–50 | 2 (2) | 98 | 0 | 58.8 | 103 | adamantite_sword, water_shield, dark_horned_helmet, diamond_armor, enchanter_pants, enchanter_boots, mithril_ring, mithril_ring, prospecting_amulet, altar_totem, perfect_pearl, sandwhisper_codex, greater_healing_rune |
| Grimlet | uaprsf/frtWood | 50–50 | 2 (2) | 97 | 0 | 51.8 | 102 | desert_whip, water_shield, desert_wrap, duskarmor, skullforged_pants, enchanter_boots, skullforged_ring, skullforged_ring, prospecting_amulet, malefic_crystal, life_crystal, altar_totem, enchanted_rune |
| Grimlet | uaprsf/frtCraft | 50–50 | 2 (1) | 94 | 0 (+ up to 1) | 52.3 | 89 | desert_whip, water_shield, desert_wrap, skullforged_armor, ancient_jean, enchanter_boots, mithril_ring, mithril_ring, prospecting_amulet, corrupted_skull, topaz_book, sandwhisper_codex, greater_lifesteal_rune |
| Grimlet | hunter2/Imoen | 50–50 | 2 (2) | 93 | 0 | 54 | 275 | — |
| Grimlet | Fox___/Fox_4 | 39–41 | 3 (3) | 87 | 0 | 38 | 129 | sanguine_edge_of_rosen, gold_shield, lich_crown, cultist_cloak, cultist_pants, cultist_boots, mithril_ring, mithril_ring, masterful_necklace, malefic_crystal, novice_guide, topaz_book, healing_rune · belt health_boost_potion, water_res_potion |
| Grimlet | hunter2/Pablo | 50–50 | 1 (1) | 61 | 0 | 61 | 127 | — |
| Grimlet | _zero_/Bodger | 50–50 | 3 (3) | 57 | 1 | 28.3 | 47 | sanguine_edge_of_rosen, dreadful_shield, lich_crown, cultist_cloak, royal_skeleton_pants, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, novice_guide, life_crystal, corrupted_skull, healing_rune · belt greater_health_potion, water_res_potion |
| Grimlet | br_lemes/br1 | 50–50 | 3 (3) | 56 | 0 | 43.6 | 88 | — |
| Grimlet | br_lemes/br2 | 50–50 | 3 (2) | 55 | 0 (+ up to 1) | 42.5 | 14 | — |
| Sandwarden | Fox___/Fox_2 | 50–50 | 4 (4) | 306 | 3 | 77.5 | 767 | — |
| Sandwarden | Fox___/Fox_1 | 50–50 | 7 (4) | 296 | 1 (+ up to 10) | 67.5 | 695 | adamantite_sword, adamantite_shield, adamantite_mask, sand_snakeskin_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, emerald_book, malefic_crystal, life_crystal, enchanted_rune · belt air_res_potion, health_boost_potion |
| Sandwarden | Turbofish/Dorothy | 50–50 | 4 (3) | 129 | 0 (+ up to 1) | 49 | 173 | wrathsword, goblin_guard_shield, jester_hat, white_knight_armor, mithril_platelegs, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, novice_guide, corrupted_skull, healing_rune · belt greater_health_potion, minor_health_potion |
| Sandwarden | uaprsf/frtCombat | 50–50 | 1 (1) | 68 | 0 | 34 | 80 | — |
| Sandwarden | Fox___/Fox_3 | 50–50 | 4 (2) | 49 | 0 (+ up to 5) | 14 | 57 | — |
| Sand Snake | aropan/Arkforge | 50–50 | 16 (13) | 468 | 4 (+ up to 3) | 35.5 | 406 | sanguine_edge_of_rosen, air_shield, desert_wrap, sand_snakeskin_armor, hell_legs_armor, cultist_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, altar_totem, novice_guide, perfect_pearl, burn_rune · belt health_boost_potion |
| Sand Snake | Fox___/Fox_1 | 50–50 | 7 (6) | 466 | 1 (+ up to 1) | 92 | 1211 | adamantite_sword, adamantite_shield, adamantite_mask, sand_snakeskin_armor, white_knight_pants, adamantite_boots, malefic_ring, malefic_ring, amulet_of_the_grand_master, emerald_book, malefic_crystal, life_crystal, enchanted_rune |
| Sand Snake | uaprsf/frtCraft | 50–50 | 5 (5) | 257 | 0 | 37 | 359 | desert_whip, air_shield, batwing_helmet, skullforged_armor, skullforged_pants, darkforged_boots, skullforged_ring, skullforged_ring, dust_amulet, altar_totem, sandwhisper_codex, topaz_book, greater_lifesteal_rune |
| Sand Snake | Turbofish/Dorothy | 50–50 | 3 (3) | 250 | 0 | 66.5 | 287 | — |
| Sand Snake | uaprsf/frtCombat | 50–50 | 4 (4) | 207 | 0 | 39.5 | 361 | desert_whip, air_shield, desert_wrap, skullforged_armor, ancient_jean, darkforged_boots, skullforged_ring, skullforged_ring, dust_amulet, altar_totem, corrupted_skull, sandwhisper_codex, greater_lifesteal_rune |
| Sand Snake | Fox___/Fox_3 | 50–50 | 3 (2) | 183 | 0 (+ up to 1) | 87.5 | 317 | hell_reaper, air_shield, jester_hat, cultist_cloak, mesh_legs_armor, sand_snakeskin_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, life_crystal, sapphire_book, ruby_book, burn_rune |
| Sand Snake | _zero_/Zero | 50–50 | 5 (3) | 92 | 0 (+ up to 4) | 16.5 | 130 | sanguine_edge_of_rosen, mithril_shield, lich_crown, mesh_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, novice_guide, life_crystal, healing_rune · belt health_potion |
| Sand Snake | _zero_/Aloy | 50–50 | 2 (1) | 55 | 0 (+ up to 2) | 24.5 | 34 | — |
| Sand Snake | aropan/Vexwood | 50–50 | 2 (2) | 42 | 0 | 14.5 | 139 | — |
| Desert Scorpion | Turbofish/Dorothy | 50–50 | 4 (4) | 250 | 0 | 56 | 404 | mithril_sword, earth_shield, jester_hat, mithril_platebody, mithril_platelegs, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, novice_guide, corrupted_skull, burn_rune · belt greater_health_potion, minor_health_potion |
| Desert Scorpion | Fox___/Fox_1 | 50–50 | 7 (5) | 153 | 0 (+ up to 7) | 21.5 | 626 | — |
| Desert Scorpion | uaprsf/frtCombat | 50–50 | 2 (1) | 129 | 0 (+ up to 1) | 33 | 77 | — |
| Desert Scorpion | hunter2/Viconia | 50–50 | 3 (0) | 115 | 0 (+ up to 15) | 30 | 0 | adamantite_sword, earth_shield, hork_helmet, cultist_cloak, cultist_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, life_crystal, corrupted_skull, novice_guide, enchanted_rune · belt earth_res_potion, greater_health_potion |
| Desert Scorpion | hunter2/Imoen | 50–50 | 1 (0) | 64 | 0 (+ up to 3) | 32 | 0 | desert_whip, earth_shield, obsidian_helmet, gold_platebody, gold_platelegs, mithril_boots, mithril_ring, mithril_ring, greater_topaz_amulet, topaz_book, malefic_crystal, life_crystal, enchanted_rune · belt earth_res_potion, greater_health_potion |
| Solar Desert Scorpion | Fox___/Fox_2 | 50–50 | 8 (8) | 350 | 1 | 91.2 | 738 | desert_whip, fire_shield, desert_wrap, skullforged_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, topaz_book, malefic_crystal, life_crystal, enchanted_rune · belt fire_res_potion |
| Solar Desert Scorpion | Fox___/Fox_3 | 50–50 | 6 (4) | 202 | 0 (+ up to 2) | 88.8 | 297 | adamantite_sword, fire_shield, corrupted_crown, obsidian_armor, adamantite_platelegs, adamantite_boots, mithril_ring, mithril_ring, greater_emerald_amulet, life_crystal, emerald_book, altar_totem, enchanted_rune · belt health_boost_potion |
| Solar Desert Scorpion | br_lemes/br1 | 50–50 | 1 (1) | 28 | 0 | 31.7 | 73 | — |
| Solar Desert Scorpion | br_lemes/br3 | 50–50 | 1 (1) | 27 | 0 | 30.6 | 70 | — |
| Solar Desert Scorpion | br_lemes/br5 | 50–50 | 1 (1) | 27 | 0 | 30.6 | 69 | — |
| Solar Desert Scorpion | br_lemes/br2 | 50–50 | 1 (0) | 26 | 0 (+ up to 1) | 29.5 | 0 | — |
| Solar Desert Scorpion | br_lemes/br4 | 50–50 | 1 (1) | 26 | 0 | 29.5 | 69 | — |
| Solar Desert Scorpion | aropan/Zynfin | 50–50 | 2 (2) | 21 | 0 | 14.2 | 51 | — |
| Dusk Beetle | Fox___/Fox_1 | 50–50 | 5 (5) | 355 | 0 | 85.5 | 1269 | adamantite_sword, darkforged_shield, adamantite_mask, sand_snakeskin_armor, sand_snakeskin_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, corrupted_skull, emerald_book, perfect_pearl, burn_rune |
| Dusk Beetle | Fox___/Fox_2 | 50–50 | 5 (4) | 350 | 0 (+ up to 5) | 64.5 | 593 | adamantite_sword, earth_shield, adamantite_mask, sand_snakeskin_armor, sand_snakeskin_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, perfect_pearl, corrupted_skull, emerald_book, enchanted_rune |
| Dusk Beetle | Turbofish/Dorothy | 50–50 | 7 (7) | 330 | 0 | 54.5 | 457 | wrathsword, fire_shield, jester_hat, white_knight_armor, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, perfect_pearl, novice_guide, corrupted_skull, healing_rune · belt greater_health_potion |
| Dusk Beetle | Fox___/Fox_3 | 50–50 | 3 (2) | 164 | 0 (+ up to 1) | 71.5 | 267 | — |
| Dusk Beetle | uaprsf/frtCraft | 50–50 | 3 (3) | 154 | 0 | 37.5 | 167 | adamantite_sword, darkforged_shield, adamantite_mask, medic_armor, adamantite_platelegs, vital_boots, adamantite_ring, adamantite_ring, amulet_of_the_grand_master, perfect_pearl, emerald_book, sandwhisper_codex, greater_lifesteal_rune |
| Dusk Beetle | uaprsf/frtFish | 50–50 | 2 (1) | 124 | 0 (+ up to 1) | 34.5 | 77 | — |
| Dusk Beetle | uaprsf/frtCombat | 50–50 | 3 (2) | 120 | 0 (+ up to 1) | 34.5 | 87 | desert_whip, darkforged_shield, batwing_helmet, mesh_armor, skullforged_pants, darkforged_boots, skullforged_ring, skullforged_ring, amulet_of_the_grand_master, sandwhisper_codex, perfect_pearl, topaz_book, greater_lifesteal_rune |
| Dusk Beetle | hunter2/Viconia | 50–50 | 2 (1) | 71 | 8 (+ up to 4) | 26.5 | 78 | sanguine_edge_of_rosen, gold_shield, lich_crown, diamond_armor, mesh_legs_armor, cultist_boots, mithril_ring, topaz_ring, amulet_of_the_grand_master, topaz_book, malefic_crystal, life_crystal, enchanted_rune · belt health_boost_potion, greater_health_potion |
| Dusk Beetle | TheCarriedOne/Carried | 50–50 | 2 (1) | 57 | 0 (+ up to 1) | 24.5 | 174 | — |
| Baby Red Dragon | Fox___/Fox_2 | 50–50 | 20 (15) | 1235 | 3 (+ up to 9) | 74 | 2400 | desert_whip, fire_shield, desert_wrap, skullforged_armor, skullforged_pants, enchanter_boots, mithril_ring, mithril_ring, heart_amulet, sandwhisper_codex, perfect_pearl, altar_totem, enchanted_rune |
| Baby Red Dragon | uaprsf/frtCombat | 50–50 | 8 (7) | 467 | 1 (+ up to 1) | 56.5 | 562 | desert_whip, fire_shield, desert_wrap, mesh_armor, skullforged_pants, darkforged_boots, mithril_ring, mithril_ring, dust_amulet, altar_totem, topaz_book, sandwhisper_codex, greater_lifesteal_rune |
| Baby Red Dragon | uaprsf/frtCraft | 50–50 | 6 (2) | 444 | 9 (+ up to 7) | 69.5 | 336 | adamantite_sword, fire_shield, corrupted_crown, adamantite_platebody, red_dragon_legs_armor, adamantite_boots, adamantite_ring, adamantite_ring, dust_amulet, corrupted_skull, emerald_book, life_crystal, greater_lifesteal_rune |
| Baby Red Dragon | uaprsf/frtFish | 50–50 | 4 (2) | 267 | 0 (+ up to 2) | 47 | 179 | desert_whip, fire_shield, desert_wrap, mesh_armor, skullforged_pants, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, corrupted_skull, perfect_pearl, sandwhisper_codex, enchanted_rune |
| Baby Red Dragon | aropan/Zynfin | 50–50 | 10 (8) | 238 | 7 (+ up to 2) | 23.5 | 148 | sanguine_edge_of_rosen, fire_shield, desert_wrap, malefic_armor, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, altar_totem, life_crystal, burn_rune · belt fire_res_potion |
| Baby Red Dragon | Turbofish/Orchid | 50–50 | 5 (3) | 153 | 0 (+ up to 51) | 35.5 | 169 | wrathsword, fire_shield, gold_helm, white_knight_armor, enchanter_pants, lizard_boots, mithril_ring, mithril_ring, greater_topaz_amulet, novice_guide, corrupted_skull, perfect_pearl, healing_rune · belt greater_health_potion |
| Baby Red Dragon | uaprsf/frtWood | 50–50 | 1 (1) | 76 | 0 | 38 | 93 | — |
| Baby Red Dragon | aropan/Bixbrew | 50–50 | 6 (6) | 51 | 0 | 9.5 | 197 | sanguine_edge_of_rosen, fire_shield, desert_wrap, malefic_armor, mithril_platelegs, lizard_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, malefic_crystal, altar_totem, life_crystal, burn_rune · belt fire_res_potion, greater_health_potion |
| Red Dragon | uaprsf/frtCombat | 50–50 | 4 (4) | 182 | 0 | 75 | 213 | moonlight_staff, fire_shield, desert_wrap, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, dust_amulet, sandwhisper_codex, corrupted_skull, altar_totem, greater_healing_rune · belt fire_res_potion |
| Red Dragon | Fox___/Fox_2 | 50–50 | 5 (2) | 151 | 0 (+ up to 9) | 60 | 419 | adamantite_sword, fire_shield, mithril_helm, obsidian_armor, enchanter_pants, mithril_boots, mithril_ring, mithril_ring, greater_emerald_amulet, emerald_book, corrupted_skull, life_crystal, enchanted_rune · belt fire_res_potion, greater_health_potion |
| Red Dragon | uaprsf/frtCraft | 50–50 | 4 (3) | 148 | 0 (+ up to 1) | 60 | 177 | adamantite_sword, fire_shield, corrupted_crown, white_knight_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, amulet_of_the_grand_master, altar_totem, emerald_book, corrupted_skull, greater_lifesteal_rune · belt fire_res_potion, greater_health_potion |
| Red Dragon | uaprsf/frtFish | 50–50 | 4 (2) | 144 | 0 (+ up to 3) | 72 | 326 | hell_reaper, fire_shield, desert_wrap, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, malefic_crystal, altar_totem, sandwhisper_codex, greater_healing_rune |
| Red Dragon | uaprsf/frtMiner | 50–50 | 3 (3) | 86 | 1 | 57 | 95 | — |
| Red Dragon | Fox___/Fox_3 | 50–50 | 1 (0) | 28 | 0 (+ up to 2) | 28 | 0 | — |
| Fennec | uaprsf/frtFish | 50–50 | 5 (4) | 88 | 0 (+ up to 1) | 16 | 118 | dust_sword, magic_shield, corrupted_crown, medic_armor, duskpants, vital_boots, mithril_ring, mithril_ring, heart_amulet, malefic_crystal, ruby_book, sandwhisper_codex, greater_healing_rune |
| Fennec | Fox___/Fox_1 | 50–50 | 4 (4) | 58 | 0 | 15.5 | 712 | — |
| Fennec | uaprsf/frtCraft | 50–50 | 3 (3) | 49 | 0 | 13.5 | 165 | dust_sword, magic_shield, corrupted_crown, medic_armor, duskpants, vital_boots, mithril_ring, mithril_ring, heart_amulet, malefic_crystal, ruby_book, sandwhisper_codex, greater_healing_rune |
| Flameche | uaprsf/frtFish | 50–50 | 5 (2) | 633 | 1 (+ up to 5) | 112.5 | 482 | adamantite_sword, fire_shield, desert_wrap, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, altar_totem, sandwhisper_codex, enchanted_rune · belt fire_res_potion |
| Flameche | Fox___/Fox_1 | 50–50 | 2 (1) | 32 | 0 (+ up to 1) | 13.5 | 118 | — |
| Duskworm | Fox___/Fox_1 | 50–50 | 3 (3) | 64 | 0 | 35.1 | 222 | sanguine_edge_of_rosen, water_shield, corrupted_crown, dreadful_armor, cultist_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, sandwhisper_codex, altar_totem, enchanted_rune |
| Duskworm | Fox___/Fox_2 | 50–50 | 3 (2) | 64 | 0 (+ up to 1) | 35.1 | 236 | adamantite_sword, water_shield, sand_snakeskin_bandana, sand_snakeskin_armor, sand_snakeskin_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, greater_emerald_amulet, life_crystal, emerald_book, altar_totem, greater_healing_rune |
| Duskworm | Fox___/Fox_3 | 50–50 | 3 (3) | 64 | 0 | 35.1 | 253 | desert_whip, water_shield, corrupted_crown, mesh_armor, skullforged_pants, sand_snakeskin_boots, mithril_ring, mithril_ring, greater_topaz_amulet, life_crystal, topaz_book, altar_totem, greater_healing_rune |
| Sandwhisper Empress | Fox___/Fox_1 | 50–50 | 12 (9) | 497 | 0 (+ up to 5) | 29.5 | 595 | adamantite_sword, adamantite_shield, corrupted_crown, adamantite_platebody, mithril_platelegs, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, novice_guide, altar_totem, enchanted_rune · belt air_res_potion, fire_res_potion |
| Sandwhisper Empress | Fox___/Fox_2 | 50–50 | 12 (9) | 497 | 0 (+ up to 6) | 29.5 | 20 | desert_whip, adamantite_shield, desert_wrap, mesh_armor, skullforged_pants, adamantite_boots, mithril_ring, mithril_ring, greater_topaz_amulet, life_crystal, topaz_book, altar_totem, greater_healing_rune |
| Sandwhisper Empress | Fox___/Fox_3 | 50–50 | 12 (9) | 497 | 0 (+ up to 5) | 29.5 | 29 | adamantite_sword, adamantite_shield, corrupted_crown, cultist_cloak, adamantite_platelegs, adamantite_boots, mithril_ring, mithril_ring, greater_emerald_amulet, life_crystal, emerald_book, altar_totem, healing_aura_rune |
| Sandwhisper Empress | uaprsf/frtCombat | 50–50 | 4 (3) | 228 | 0 (+ up to 1) | 36.5 | 66 | desert_whip, adamantite_shield, desert_wrap, mesh_armor, skullforged_pants, vital_boots, skullforged_ring, skullforged_ring, amulet_of_the_grand_master, perfect_pearl, topaz_book, altar_totem, greater_healing_rune · belt earth_boost_potion |
| Sandwhisper Empress | uaprsf/frtCraft | 50–50 | 4 (3) | 228 | 0 (+ up to 1) | 36.5 | 195 | adamantite_sword, adamantite_shield, desert_wrap, medic_armor, white_knight_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, altar_totem, sandwhisper_codex, enchanted_rune · belt fire_res_potion |
| Sandwhisper Empress | uaprsf/frtFish | 50–50 | 4 (3) | 228 | 0 (+ up to 1) | 36.5 | 4 | hell_reaper, adamantite_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet, altar_totem, ruby_book, sandwhisper_codex, greater_healing_rune · belt water_boost_potion |
| Sonnengott | uaprsf/frtCombat | 50–50 | 5 (4) | 79 | 0 (+ up to 2) | 10.5 | 76 | moonlight_staff, fire_shield, corrupted_crown, medic_armor, enchanter_pants, adamantite_boots, mithril_ring, mithril_ring, heart_amulet, life_crystal, malefic_crystal, sandwhisper_codex, greater_healing_rune · belt greater_health_potion, fire_res_potion |
| Sonnengott | uaprsf/frtCraft | 50–50 | 5 (5) | 79 | 0 | 10.5 | 52 | hell_reaper, fire_shield, dark_horned_helmet, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet, altar_totem, sandwhisper_codex, sapphire_book, greater_healing_rune · belt health_splash_potion, water_boost_potion |
| Sonnengott | uaprsf/frtFish | 50–50 | 5 (5) | 79 | 0 | 10.5 | 56 | hell_reaper, fire_shield, jester_hat, darkforged_plate, mesh_legs_armor, darkforged_boots, celest_ring, celest_ring, dust_amulet, sandwhisper_codex, ruby_book, altar_totem, greater_healing_rune · belt health_splash_potion, water_boost_potion |
