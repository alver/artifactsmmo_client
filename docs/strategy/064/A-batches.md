# A — the batches of a day: 80k+ of one gear craft in a UTC day, and the fleet's three days before

Source: the raw reads `logs/board/<day>/<hhmm>Z/` (two-hourly). An interval counts on the day of its midpoint; a gap of more than 3 h is not counted. Hours by monster = hours whose two reads both stand on the monster's tile (one read: half); an event's monster on a tile with no base content is counted apart, as reads that found the character on its tile (`demon* ×n`; an event lasts 60 min, the reads are 2 h apart, so a read there means a visit of up to an hour) (demon = the Portal, bandit_lizard = the Bandit Camp, grimlet = the Corrupted Portal …); the ogre/owlbear/vampire/bat tiles also host events, so a corrupted variant there reads as the base monster. XP by skill: cb mi wo fi wc gc jc co al (planks are woodcutting XP, bars mining XP). Bag in = units that came into the character's bag across the day's reads, only the materials and products of the level-25–35 gear recipes (what passed between two reads is not seen). Account counters = the achievement objectives that moved that day (account-wide, capped at their totals).

All 37 character-days of 80k+: 18 start the day at 30–40 (detailed below); outside the band (started at 41+): Wudagem/Zeni gearcrafting 2026-11-25 41→45 178k; uaprsf/frtCraft weaponcrafting 2026-11-25 41→45 155k; uaprsf/frtCraft jewelrycrafting 2026-11-26 41→44 107k; uaprsf/frtCraft weaponcrafting 2026-11-27 45→50 249k; Wudagem/Boris weaponcrafting 2026-11-27 41→45 164k; uaprsf/frtCraft gearcrafting 2026-11-27 47→50 145k; automode/daemon gearcrafting 2026-11-27 42→44 113k; Everywon/Everywon1 weaponcrafting 2026-11-27 23→30 100k; aropan/Arkforge gearcrafting 2026-11-27 42→44 90k; Fox___/Fox_1 gearcrafting 2026-11-28 42→45 134k; Pischke/Thurolf jewelrycrafting 2026-11-28 29→34 107k; uaprsf/frtCraft jewelrycrafting 2026-11-29 46→48 98k; Zetark/Sunbloom jewelrycrafting 2026-11-29 27→31 81k; Wudagem/Yuri jewelrycrafting 2026-11-30 42→48 301k; uaprsf/frtCraft jewelrycrafting 2026-11-30 48→50 93k; brinko/Botvinnik gearcrafting 2026-11-30 42→44 90k; hunter2/Jaheira gearcrafting 2026-11-30 42→44 84k; Wudagem/Zeni gearcrafting 2026-12-01 46→50 194k; Fox___/Fox_1 weaponcrafting 2026-12-01 46→50 166k.

Earlier than the raw reads: Elemental/Ron's 145k of 11-23 (summary.json) predates the first raw read (11-24 09:17) — not analysable here.

## _zero_/Zero — gearcrafting 36→40, 127,647 XP on 2026-11-25 (combat 41)
- 00:00→02:00 36→36 +8393 (wis 75/25): L30/15 ingr. ×1 + offering (2 recipes: royal_skeleton_armor, royal_skeleton_pants) | L35/19 ingr. ×1 + offering (1 recipes: malefic_armor) — XP divides, the bag silent; recycles (account) 1
- 02:00→04:00 36→38 +62920 (wis 25/365): not seen; recycles (account) 59
- 04:00→06:00 38→38 +12768 (wis 365/125): L30/15 ingr. ×12 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) | L35/19 ingr. ×12 (1 recipes: malefic_armor) — XP divides, the bag silent; recycles (account) 12
- 08:00→10:00 38→39 +29760 (wis 45/95): royal_skeleton_helmet×25 + offering — XP divides; recycles (account) 28
- 10:00→12:00 39→39 +1062 (wis 95/95): L30/15 ingr. ×1 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) | L35/19 ingr. ×1 (1 recipes: malefic_armor) — XP divides, the bag silent; recycles (account) 1
- 12:00→14:00 39→40 +12744 (wis 95/25): L30/15 ingr. ×12 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) | L35/19 ingr. ×12 (1 recipes: malefic_armor) — XP divides, the bag silent; recycles (account) 12
- **2026-11-22** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | | no reads | | |
  | Bodger | | no reads | | |
  | Baelin | | no reads | | |
  | Aloy | | no reads | | |
  | Bulma | | no reads | | |

- **2026-11-23** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | | no reads | | |
  | Bodger | | no reads | | |
  | Baelin | | no reads | | |
  | Aloy | | no reads | | |
  | Bulma | | no reads | | |

- **2026-11-24** — account counters: the_planet_thanks_you +28

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | bandit_lizard* ×1 | mi 56k gc 14k jc 12k | gold_ore 321, demon_horn 6, piece_of_obsidian 6, lizard_skin 5, lizard_eye 3 |
  | Bodger | 39 | bandit_lizard* ×1 | mi 28k fi 18k co 48k | gold_ore 214, lizard_eye 7, lizard_skin 5 |
  | Baelin | 23 |  |  |  |
  | Aloy | 37 | bandit_lizard* ×1 | mi 52k | gold_ore 223, lizard_eye 9, lizard_skin 7, demon_horn 2, piece_of_obsidian 1 |
  | Bulma | 39 | chicken 2.0; bandit_lizard* ×1 | mi 18k wo 29k | lizard_eye 6, lizard_skin 6, piece_of_obsidian 6, demon_horn 3 |

- **2026-11-25 (the day)** — account counters: a_favored_champion +15, the_planet_thanks_you +155

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | cyclops 7.0, death_knight 4.0, skeleton 2.0, owlbear 2.0; demon* ×2 | mi 15k gc 128k co 0k wc 50k | gold_ore 170, cyclops_eye 24, red_cloth 20, steel_bar 17, sap 4, piece_of_obsidian 1, skeleton_bone 1, skeleton_skull 1 |
  | Bodger | 40 | death_knight 2.0, skeleton 2.0, owlbear 2.0; demon* ×2 | gc 0k co 55k mi 27k fi 28k | gold_ore 170, red_cloth 22, sap 4, demon_horn 4, skeleton_bone 3, piece_of_obsidian 2 |
  | Baelin | 23 | vampire 2.0 | gc 0k |  |
  | Aloy | 38 | death_knight 2.0, skeleton 2.0, chicken 1.0; demon* ×2 | gc 0k co 0k fi 23k mi 13k | gold_ore 170, sap 7, piece_of_obsidian 2, demon_horn 2, skeleton_bone 2 |
  | Bulma | 39 | death_knight 2.0, skeleton 2.0; demon* ×2 | gc 0k co 0k al 27k wo 73k | red_cloth 6, piece_of_obsidian 5, skeleton_bone 3, demon_horn 1, skeleton_skull 1 |


## automode/daemon — gearcrafting 37→40, 102,336 XP on 2026-11-25 (combat 36)
- 00:00→02:00 37→37 +6510 (wis 390/200): gold_mask — bag (product moved); recycles (account) 7
- 02:00→04:00 37→37 +6510 (wis 200/390): gold_mask — bag (product moved); recycles (account) 6
- 04:00→06:00 37→37 +7595 (wis 390/170): gold_mask — bag (product moved); recycles (account) 11
- 06:00→08:00 37→38 +8992 (wis 170/330): gold_mask — bag (product moved); recycles (account) 11
- 08:00→10:00 38→38 +6551 (wis 330/200): gold_mask — bag (product moved); recycles (account) 10
- 10:00→12:00 38→38 +9517 (wis 200/170): not seen; recycles (account) 10
- 12:00→14:00 38→38 +8664 (wis 170/200): L30/15 ingr. ×8 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) — XP divides, the bag silent; recycles (account) 10
- 14:00→16:00 38→39 +5414 (wis 200/200): L30/15 ingr. ×5 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) — XP divides, the bag silent; recycles (account) 8
- 16:00→18:00 39→39 +6492 (wis 200/390): gold_mask — bag (product moved); recycles (account) 8
- 18:00→20:00 39→39 +11667 (wis 390/200): royal_skeleton_pants — bag (consumed + product); recycles (account) 11
- 20:00→22:00 39→39 +9644 (wis 200/390): gold_mask — bag (product moved); recycles (account) 11
- 22:00→00:00 39→40 +14780 (wis 390/170): gold_mask — bag (product moved); recycles (account) 9
- **2026-11-22** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | pilot | | no reads | | |
  | cruise | | no reads | | |
  | macro | | no reads | | |
  | daemon | | no reads | | |
  | yolo | | no reads | | |

- **2026-11-23** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | pilot | | no reads | | |
  | cruise | | no reads | | |
  | macro | | no reads | | |
  | daemon | | no reads | | |
  | yolo | | no reads | | |

- **2026-11-24** — account counters: a_favored_champion +1, tasks_coins_fan +1, the_planet_thanks_you +53

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | pilot | 19 |  |  | gold_ore 119 |
  | cruise | 41 | vampire 4.4, owlbear 4.3, imp 2.0; bandit_lizard* ×1 | wc 6k | lizard_skin 6, owlbear_hair 4, snakeskin_armor 3, owlbear_claw 3, gold_mask 2, stormforged_armor 2, lizard_eye 2, vampire_blood 2, demoniac_dust 2, imp_tail 1 |
  | macro | 21 |  | fi 31k mi 2k wo 1k | sap 12, golden_gloves 1 |
  | daemon | 33 | skeleton 1.4 | mi 49k gc 52k | gold_ore 200, skeleton_bone 3, owlbear_hair 2, gold_mask 1, gold_sword 1, dreadful_amulet 1, gold_ring 1, gold_bar 1 |
  | yolo | 28 | rat 1.4 | fi 2k | sap 20, dreadful_staff 1, lizard_skin_armor 1 |

- **2026-11-25 (the day)** — account counters: a_favored_champion +4, the_planet_thanks_you +112

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | pilot | 19 |  | co 2k | gold_ore 314, gold_pickaxe 1 |
  | cruise | 41 | vampire 7.0, imp 4.0, owlbear 4.0; demon* ×1 | wc 25k wo 0k | gold_bar 16, vampire_blood 12, imp_tail 11, owlbear_hair 9, demon_horn 8, vampire_tooth 6, dead_wood_plank 6, gold_mask 4, demoniac_dust 4, royal_skeleton_ring 4, piece_of_obsidian 4, snakeskin_armor 3, gold_platelegs 3, red_cloth 3, stormforged_armor 2, gold_sword 2, owlbear_claw 2, greater_dreadful_staff 1 |
  | macro | 22 |  | wo 0k | dreadful_amulet 1, gold_fishing_rod 1 |
  | daemon | 36 | owlbear 8.0, skeleton 6.0 | mi 14k gc 102k | skeleton_bone 65, gold_ore 32, gold_bar 17, owlbear_hair 16, gold_ring 9, vampire_blood 7, skeleton_skull 5, gold_mask 4, owlbear_claw 4, dreadful_amulet 3, gold_pickaxe 2, skeleton_pants 2, gold_sword 1, obsidian_battleaxe 1 |
  | yolo | 28 | chicken 2.0 | fi 4k co 11k | sap 25, dead_wood 21, gold_axe 1, dreadful_staff 1 |


## Turbofish/Dorothy — jewelrycrafting 37→40, 89,239 XP on 2026-11-25 (combat 44)
- 00:00→02:00 37→38 +26431 (wis 155/185): L30/20 ingr. ×21 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 21
- 10:00→12:00 38→38 +25140 (wis 445/445): L30/20 ingr. ×20 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 20
- 14:00→16:00 38→39 +25118 (wis 445/445): not seen; recycles (account) 20
- 18:00→20:00 39→40 +12550 (wis 445/175): L30/20 ingr. ×10 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 10
- **2026-11-22** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | | no reads | | |
  | Turbofish | | no reads | | |
  | Orchid | | no reads | | |
  | Myrtle | | no reads | | |
  | Jade | | no reads | | |

- **2026-11-23** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | | no reads | | |
  | Turbofish | | no reads | | |
  | Orchid | | no reads | | |
  | Myrtle | | no reads | | |
  | Jade | | no reads | | |

- **2026-11-24** — account counters: a_favored_champion +3, the_planet_thanks_you +33

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 44 | vampire 7.7 | wo 58k jc 42k | dead_wood 241, sap 28, vampire_blood 6, vampire_tooth 5, perfect_bow 1, obsidian_helmet 1 |
  | Turbofish | 23 | blue_slime 4.0 |  | gold_fishing_rod 1 |
  | Orchid | 45 | goblin_wolfrider 7.7, skeleton 6.0 | mi 3k wo 7k | skeleton_bone 37, skeleton_skull 26, magical_plank 8, piece_of_obsidian 7, demon_horn 6, flying_boots 1, gold_axe 1, topaz_ring 1, stormforged_armor 1, dreadful_shield 1, gold_boots 1, gold_platelegs 1, obsidian_battleaxe 1 |
  | Myrtle | 42 | goblin_guard 7.7 | mi 5k | goblin_guard_foot 5, gold_ring 2, obsidian_battleaxe 2, royal_skeleton_ring 2, greater_dreadful_amulet 1, gold_boots 1, stormforged_armor 1, gold_helm 1, flying_boots 1 |
  | Jade | 22 |  |  | gold_ore 199 |

- **2026-11-25 (the day)** — account counters: a_favored_champion +15, tasks_coins_fan +35, the_planet_thanks_you +71

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 44 | skeleton 3.0, wolf 2.0, cow 2.0 | wo 119k gc 9k jc 89k co 7k | dead_wood 95, skeleton_bone 10, wolf_hair 7, wolf_bone 7, skeleton_skull 7, sap 6, owlbear_hair 2, owlbear_claw 2, obsidian_helmet 1, conjurer_skirt 1, dreadful_shield 1, gold_helm 1 |
  | Turbofish | 24 | chicken 10.0 | gc 0k al 0k |  |
  | Orchid | 46 | goblin_wolfrider 6.0, yellow_slime 4.0, vampire 2.0, highwayman 2.0, owlbear 2.0, ogre 2.0, cyclops 2.0; demon* ×2 | co 7k gc 0k | vampire_tooth 20, vampire_blood 19, ogre_eye 17, ogre_skin 17, royal_skeleton_ring 4, gold_mask 2, snakeskin_armor 2, gold_platebody 2, cyclops_eye 2, greater_dreadful_amulet 1, stormforged_armor 1, gold_ring 1, gold_sword 1, dreadful_shield 1, ruby_amulet 1, obsidian_helmet 1, topaz_ring 1, gold_boots 1, gold_shield 1, gold_helm 1, gold_platelegs 1 |
  | Myrtle | 42 | demon* ×1 | co 5k gc 0k mi 21k fi 20k | snakeskin 62, gold_ore 44, snakeskin_armor 2, gold_ring 2, gold_shield 1, gold_platelegs 1, greater_dreadful_amulet 1 |
  | Jade | 23 |  | gc 0k co 3k mi 11k | gold_ore 274 |


## _zero_/Zero — weaponcrafting 36→40, 105,669 XP on 2026-11-26 (combat 41)
- 00:00→02:00 36→37 +8335 (wis 25/175): L30/20 ingr. ×7 (4 recipes: gold_sword, obsidian_battleaxe, elderwood_staff, perfect_bow) | L35/20 ingr. ×7 (2 recipes: dreadful_battleaxe, cursed_sceptre) — XP divides, the bag silent; recycles (account) 7
- 02:00→04:00 37→37 +2378 (wis 175/145): L30/20 ingr. ×2 (4 recipes: gold_sword, obsidian_battleaxe, elderwood_staff, perfect_bow) | L35/20 ingr. ×2 (2 recipes: dreadful_battleaxe, cursed_sceptre) — XP divides, the bag silent; recycles (account) 2
- 12:00→14:00 37→38 +43969 (wis 45/125): not seen; recycles (account) 37
- 14:00→16:00 38→38 +9496 (wis 125/75): L30/20 ingr. ×8 (4 recipes: gold_sword, obsidian_battleaxe, elderwood_staff, perfect_bow) | L35/20 ingr. ×8 (2 recipes: dreadful_battleaxe, cursed_sceptre) — XP divides, the bag silent; recycles (account) 8
- 18:00→20:00 38→39 +26086 (wis 75/125): not seen; recycles (account) 22
- 20:00→22:00 39→40 +15405 (wis 125/75): L30/20 ingr. ×13 (4 recipes: gold_sword, obsidian_battleaxe, elderwood_staff, perfect_bow) | L35/20 ingr. ×13 (2 recipes: dreadful_battleaxe, cursed_sceptre) — XP divides, the bag silent; recycles (account) 13
- **2026-11-23** — account counters: none read

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | | no reads | | |
  | Bodger | | no reads | | |
  | Baelin | | no reads | | |
  | Aloy | | no reads | | |
  | Bulma | | no reads | | |

- **2026-11-24** — account counters: the_planet_thanks_you +28

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | bandit_lizard* ×1 | mi 56k gc 14k jc 12k | gold_ore 321, demon_horn 6, piece_of_obsidian 6, lizard_skin 5, lizard_eye 3 |
  | Bodger | 39 | bandit_lizard* ×1 | mi 28k fi 18k co 48k | gold_ore 214, lizard_eye 7, lizard_skin 5 |
  | Baelin | 23 |  |  |  |
  | Aloy | 37 | bandit_lizard* ×1 | mi 52k | gold_ore 223, lizard_eye 9, lizard_skin 7, demon_horn 2, piece_of_obsidian 1 |
  | Bulma | 39 | chicken 2.0; bandit_lizard* ×1 | mi 18k wo 29k | lizard_eye 6, lizard_skin 6, piece_of_obsidian 6, demon_horn 3 |

- **2026-11-25** — account counters: a_favored_champion +15, the_planet_thanks_you +155

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | cyclops 7.0, death_knight 4.0, skeleton 2.0, owlbear 2.0; demon* ×2 | mi 15k gc 128k co 0k wc 50k | gold_ore 170, cyclops_eye 24, red_cloth 20, steel_bar 17, sap 4, piece_of_obsidian 1, skeleton_bone 1, skeleton_skull 1 |
  | Bodger | 40 | death_knight 2.0, skeleton 2.0, owlbear 2.0; demon* ×2 | gc 0k co 55k mi 27k fi 28k | gold_ore 170, red_cloth 22, sap 4, demon_horn 4, skeleton_bone 3, piece_of_obsidian 2 |
  | Baelin | 23 | vampire 2.0 | gc 0k |  |
  | Aloy | 38 | death_knight 2.0, skeleton 2.0, chicken 1.0; demon* ×2 | gc 0k co 0k fi 23k mi 13k | gold_ore 170, sap 7, piece_of_obsidian 2, demon_horn 2, skeleton_bone 2 |
  | Bulma | 39 | death_knight 2.0, skeleton 2.0; demon* ×2 | gc 0k co 0k al 27k wo 73k | red_cloth 6, piece_of_obsidian 5, skeleton_bone 3, demon_horn 1, skeleton_skull 1 |

- **2026-11-26 (the day)** — account counters: a_favored_champion +11, making_a_nether_portal/obsidian_bar +4, the_planet_thanks_you +89

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | death_knight 2.0, owlbear 2.0, cyclops 1.0, vampire 1.0; cultist_emperor* ×1, bandit_lizard* ×1, strange_rocks* ×1 | fi 2k wc 106k wo 5k mi 9k jc 9k | gold_ore 227, lizard_eye 11, vampire_tooth 7, red_cloth 6, lizard_skin 6, vampire_blood 5, lizard_skin_armor 1, conjurer_skirt 1 |
  | Bodger | 40 | ogre 2.0; bandit_lizard* ×1 | mi 48k fi 20k wo 4k co 47k | gold_ore 142, lizard_eye 21, lizard_skin 14, ogre_skin 2 |
  | Baelin | 24 |  |  | gold_fishing_rod 1 |
  | Aloy | 38 | ogre 2.0, chicken 1.0, vampire 1.0; bandit_lizard* ×1, strange_rocks* ×1 | fi 9k wo 4k mi 21k | gold_ore 132, vampire_tooth 9, vampire_blood 6, ogre_eye 3, ogre_skin 2, lizard_skin 2, lizard_eye 1, stormforged_armor 1 |
  | Bulma | 40 | death_knight 6.0, ogre 2.0; bandit_lizard* ×1 | fi 7k mi 53k | red_cloth 8, ogre_eye 6, ogre_skin 4, lizard_skin 4, lizard_eye 2 |


## Fox___/Fox_1 — weaponcrafting 40→45, 172,395 XP on 2026-11-27 (combat 50)
- 04:00→06:00 40→41 +14642 (wis 25/225): not seen; recycles (account) 3
- **2026-11-24** — account counters: a_favored_champion +2

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Fox_1 | 47 | bat 1.0 | mi 131k | prospecting_amulet 1 |
  | Fox_2 | 45 |  | wo 165k |  |
  | Fox_3 | 45 | bat 2.0 | wo 64k mi 53k | dead_wood 140, sap 10, piece_of_obsidian 6, demon_horn 2 |
  | Fox_4 | 31 |  | wo 77k | dead_wood 74, sap 13 |
  | Fox_5 | 24 |  |  |  |

- **2026-11-25** — account counters: a_favored_champion +15, tasks_coins_fan +8, the_planet_thanks_you +7

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Fox_1 | 47 | lich 16.0, bat 1.0; demon* ×1 | co 0k gc 14k mi 10k wc 12k jc 10k | piece_of_obsidian 4, conjurer_skirt 2, demon_horn 2, conjurer_cloak 1 |
  | Fox_2 | 45 | lich 16.0, sheep 2.0; demon* ×1, grimlet* ×1 | gc 0k co 0k mi 5k | conjurer_skirt 1, conjurer_cloak 1 |
  | Fox_3 | 46 | lich 16.0, death_knight 2.0; demon* ×1, grimlet* ×1 | gc 0k co 0k mi 4k | red_cloth 2, vermin_leather 1 |
  | Fox_4 | 31 | chicken 4.0, yellow_slime 2.0, spider 2.0 | gc 0k | spider_leg 6 |
  | Fox_5 | 24 |  | co 0k gc 0k |  |

- **2026-11-26** — account counters: a_favored_champion +10, the_planet_thanks_you +1

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Fox_1 | 49 | rosenblood 11.0; cultist_emperor* ×1 | mi 26k fi 0k gc 12k wo 13k jc 11k wc 2k | dead_wood 31, sap 4, malefic_cloth 2, diamond 1, ancestral_talisman 1, enchanter_boots 1, enchanter_pants 1 |
  | Fox_2 | 48 | rosenblood 9.0, owlbear 2.0, hellhound 2.0; cultist_emperor* ×1 | mi 56k wo 12k fi 1k | owlbear_hair 2, malefic_cloth 1 |
  | Fox_3 | 48 | rosenblood 11.0, owlbear 2.0, hellhound 2.0; cultist_emperor* ×1 | mi 64k wo 6k fi 0k | owlbear_hair 3, owlbear_claw 2, malefic_cloth 1, flying_boots 1, masterful_necklace 1, obsidian_legs_armor 1 |
  | Fox_4 | 31 | chicken 4.0 | fi 1k wo 5k | lizard_skin_armor 1, prospecting_amulet 1 |
  | Fox_5 | 24 |  |  |  |

- **2026-11-27 (the day)** — account counters: a_favored_champion +8, making_a_nether_portal/obsidian_bar +50, tasks_coins_fan +1, the_planet_thanks_you +80

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Fox_1 | 50 | rosenblood 5.0, goblin_wolfrider 4.0, owlbear 2.0, cultist_acolyte 2.0, vampire 1.0; demon* ×1, strange_rocks* ×1 | wc 172k mi 72k gc 29k | owlbear_hair 25, corrupted_stone 25, owlbear_claw 18, cursed_book 18, demon_horn 12, piece_of_obsidian 7, gold_ore 7, conjurer_skirt 1, conjurer_cloak 1 |
  | Fox_2 | 50 | rosenblood 5.0, cultist_alchemist 4.0, vampire 1.0; demon* ×1, strange_rocks* ×1 | mi 31k wo 101k | vampire_tooth 9, vampire_blood 9, piece_of_obsidian 8, demon_horn 7 |
  | Fox_3 | 50 | rosenblood 5.0, bat 2.0, cultist_alchemist 2.0, vampire 1.0; demon* ×1, strange_rocks* ×1 | mi 32k wo 101k | vampire_blood 36, vampire_tooth 11, piece_of_obsidian 8, demon_horn 6, masterful_necklace 1, obsidian_helmet 1, prospecting_amulet 1, enchanter_boots 1 |
  | Fox_4 | 32 | chicken 10.0 | wo 7k fi 11k | red_cloth 2 |
  | Fox_5 | 24 |  | wo 0k |  |


## _zero_/Zero — jewelrycrafting 35→38, 91,677 XP on 2026-11-27 (combat 42)
- 06:00→08:00 35→35 +13123 (wis 125/125): L30/20 ingr. ×11 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 11
- 12:00→14:00 35→37 +45268 (wis 75/175): not seen; recycles (account) 38
- 18:00→20:00 37→38 +33286 (wis 25/55): not seen; recycles (account) 28
- **2026-11-24** — account counters: the_planet_thanks_you +28

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | bandit_lizard* ×1 | mi 56k gc 14k jc 12k | gold_ore 321, demon_horn 6, piece_of_obsidian 6, lizard_skin 5, lizard_eye 3 |
  | Bodger | 39 | bandit_lizard* ×1 | mi 28k fi 18k co 48k | gold_ore 214, lizard_eye 7, lizard_skin 5 |
  | Baelin | 23 |  |  |  |
  | Aloy | 37 | bandit_lizard* ×1 | mi 52k | gold_ore 223, lizard_eye 9, lizard_skin 7, demon_horn 2, piece_of_obsidian 1 |
  | Bulma | 39 | chicken 2.0; bandit_lizard* ×1 | mi 18k wo 29k | lizard_eye 6, lizard_skin 6, piece_of_obsidian 6, demon_horn 3 |

- **2026-11-25** — account counters: a_favored_champion +15, the_planet_thanks_you +155

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | cyclops 7.0, death_knight 4.0, skeleton 2.0, owlbear 2.0; demon* ×2 | mi 15k gc 128k co 0k wc 50k | gold_ore 170, cyclops_eye 24, red_cloth 20, steel_bar 17, sap 4, piece_of_obsidian 1, skeleton_bone 1, skeleton_skull 1 |
  | Bodger | 40 | death_knight 2.0, skeleton 2.0, owlbear 2.0; demon* ×2 | gc 0k co 55k mi 27k fi 28k | gold_ore 170, red_cloth 22, sap 4, demon_horn 4, skeleton_bone 3, piece_of_obsidian 2 |
  | Baelin | 23 | vampire 2.0 | gc 0k |  |
  | Aloy | 38 | death_knight 2.0, skeleton 2.0, chicken 1.0; demon* ×2 | gc 0k co 0k fi 23k mi 13k | gold_ore 170, sap 7, piece_of_obsidian 2, demon_horn 2, skeleton_bone 2 |
  | Bulma | 39 | death_knight 2.0, skeleton 2.0; demon* ×2 | gc 0k co 0k al 27k wo 73k | red_cloth 6, piece_of_obsidian 5, skeleton_bone 3, demon_horn 1, skeleton_skull 1 |

- **2026-11-26** — account counters: a_favored_champion +11, making_a_nether_portal/obsidian_bar +4, the_planet_thanks_you +89

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 41 | death_knight 2.0, owlbear 2.0, cyclops 1.0, vampire 1.0; cultist_emperor* ×1, bandit_lizard* ×1, strange_rocks* ×1 | fi 2k wc 106k wo 5k mi 9k jc 9k | gold_ore 227, lizard_eye 11, vampire_tooth 7, red_cloth 6, lizard_skin 6, vampire_blood 5, lizard_skin_armor 1, conjurer_skirt 1 |
  | Bodger | 40 | ogre 2.0; bandit_lizard* ×1 | mi 48k fi 20k wo 4k co 47k | gold_ore 142, lizard_eye 21, lizard_skin 14, ogre_skin 2 |
  | Baelin | 24 |  |  | gold_fishing_rod 1 |
  | Aloy | 38 | ogre 2.0, chicken 1.0, vampire 1.0; bandit_lizard* ×1, strange_rocks* ×1 | fi 9k wo 4k mi 21k | gold_ore 132, vampire_tooth 9, vampire_blood 6, ogre_eye 3, ogre_skin 2, lizard_skin 2, lizard_eye 1, stormforged_armor 1 |
  | Bulma | 40 | death_knight 6.0, ogre 2.0; bandit_lizard* ×1 | fi 7k mi 53k | red_cloth 8, ogre_eye 6, ogre_skin 4, lizard_skin 4, lizard_eye 2 |

- **2026-11-27 (the day)** — account counters: a_favored_champion +10, tasks_coins_fan +4, the_planet_thanks_you +77

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Zero | 42 | lich 3.0, spider 2.0, cyclops 2.0, vampire 1.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 7k jc 92k mi 4k wc 9k gc 2k | gold_ore 173, spider_leg 22, gold_bar 17, lizard_skin 14, lizard_eye 9, demon_horn 5, cyclops_eye 4, piece_of_obsidian 2 |
  | Bodger | 41 | owlbear 4.0, lich 3.0; bandit_lizard* ×1 | fi 11k co 46k mi 36k wo 7k wc 0k | gold_ore 212, owlbear_hair 16, lizard_eye 12, owlbear_claw 9, lizard_skin 8, conjurer_skirt 1 |
  | Baelin | 24 | yellow_slime 2.0, ogre 1.0 | wo 0k wc 0k | ogre_eye 5 |
  | Aloy | 39 | lich 3.0, spider 2.0, owlbear 2.0, vampire 1.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 10k mi 7k wc 0k | gold_ore 174, spider_leg 14, demon_horn 4, owlbear_claw 3, piece_of_obsidian 2, owlbear_hair 2, lizard_eye 1 |
  | Bulma | 40 | owlbear 4.0; bandit_lizard* ×1, demon* ×1 | mi 60k wo 13k wc 0k al 1k fi 9k | gold_ore 94, gold_bar 17, lizard_eye 9, lizard_skin 6, owlbear_claw 2, owlbear_hair 1 |


## Elaus_/Broey — weaponcrafting 31→35, 87,489 XP on 2026-11-27 (combat 42)
- 20:00→22:00 31→32 +22464 (wis 145/415): not seen; recycles (account) 5
- 22:00→00:00 32→35 +65025 (wis 415/415): elderwood_staff — bag (consumed + product); recycles (account) 0
- **2026-11-24** — account counters: a_favored_champion +14, cabinet_maker/dead_wood_plank +2, closing_the_gate/demon +60, ecologist +90, tasks_coins_fan +5, the_planet_thanks_you +90, worker/gold_bar +7

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Elaus | 40 | imp 4.7, skeleton 2.0, cultist_acolyte 2.0 | mi 13k wo 1k | imp_tail 43, demoniac_dust 36, skeleton_bone 9, piece_of_obsidian 6, skeleton_skull 6, demon_horn 3 |
  | Broey | 40 | imp 4.0, flying_snake 2.0 | mi 14k wo 1k jc 71k | imp_tail 12, demoniac_dust 7 |
  | Bluey | 35 | death_knight 5.0, imp 4.7 | mi 15k wo 10k | demoniac_dust 51, imp_tail 40, piece_of_obsidian 12, red_cloth 10, demon_horn 1 |
  | Spicy | 39 | imp 7.7, skeleton 2.0 | mi 10k wo 9k | imp_tail 41, demoniac_dust 33, piece_of_obsidian 6, skeleton_bone 3 |
  | Salty | 38 | imp 4.7, cultist_acolyte 3.0, skeleton 2.0 | wo 9k mi 17k | skeleton_bone 39, demoniac_dust 24, skeleton_skull 21, gold_ore 21, imp_tail 20, piece_of_obsidian 4 |

- **2026-11-25** — account counters: a_favored_champion +15, cabinet_maker/dead_wood_plank +46, closing_the_gate/demon +165, ecologist +21, making_a_nether_portal/obsidian_bar +4, tasks_coins_fan +20, the_planet_thanks_you +21, worker/gold_bar +122

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Elaus | 41 | goblin 9.0, cultist_acolyte 4.0, skeleton 2.0, vampire 2.0; demon* ×2 | mi 2k gc 0k co 0k | goblin_eye 21, goblin_tooth 12, skeleton_bone 11, corrupted_stone 10, vermin_leather 9, cursed_book 8, full_moon_vampire_cape 7, skeleton_skull 4, vampire_tooth 4, piece_of_obsidian 2 |
  | Broey | 40 | imp 12.0, cultist_acolyte 6.0, vampire 2.0; demon* ×1 | mi 21k jc 55k gc 40k wo 0k co 9k | imp_tail 36, demoniac_dust 30, gold_bar 17, piece_of_obsidian 14, cursed_book 8, full_moon_vampire_cape 7, corrupted_stone 6, vampire_tooth 6, demon_horn 1 |
  | Bluey | 37 | imp 8.0, cursed_tree 6.0, vampire 2.0; demon* ×2 | mi 21k wo 3k fi 2k gc 0k co 10k | imp_tail 36, demoniac_dust 29, piece_of_obsidian 5, full_moon_vampire_cape 5, vampire_tooth 1 |
  | Spicy | 39 | cyclops 6.0, cultist_acolyte 4.0, vampire 4.0, pig 2.0, cow 2.0, ogre 2.0, green_slime 1.0; demon* ×2 | mi 8k wo 2k gc 0k co 14k | cyclops_eye 25, ogre_eye 13, ogre_skin 13, pig_skin 9, corrupted_stone 8, cursed_book 7, full_moon_vampire_cape 5, demon_horn 1 |
  | Salty | 39 | imp 13.0, vampire 2.0; demon* ×1 | mi 32k wo 13k gc 0k co 0k | gold_ore 130, imp_tail 43, demoniac_dust 40, piece_of_obsidian 11, vampire_tooth 10, full_moon_vampire_cape 4, demon_horn 1 |

- **2026-11-26** — account counters: a_favored_champion +15, cabinet_maker/dead_wood_plank +35, ecologist +55, making_a_nether_portal/obsidian_bar +12, tasks_coins_fan +24, the_planet_thanks_you +55

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Elaus | 42 | cultist_acolyte 7.0, goblin 5.0, mushmush 4.0, owlbear 2.0, cursed_tree 2.0; bandit_lizard* ×1 | fi 0k mi 9k jc 0k | corrupted_stone 14, goblin_tooth 9, cursed_book 9, goblin_eye 7, lizard_eye 6, lizard_skin 3, owlbear_claw 1 |
  | Broey | 41 | cultist_acolyte 10.0, goblin 3.0, cursed_tree 2.0, owlbear 2.0, king_slime 2.0, imp 1.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 0k fi 0k mi 9k wc 8k jc 11k | corrupted_stone 27, cursed_book 22, lizard_skin 10, lizard_eye 5, owlbear_hair 2, goblin_tooth 1 |
  | Bluey | 38 | imp 8.0, owlbear 2.0; bandit_lizard* ×1 | wo 7k fi 48k mi 13k co 124k al 3k jc 0k | imp_tail 42, demoniac_dust 33, strangold_bar 13, lizard_skin 6, piece_of_obsidian 5, lizard_eye 3, owlbear_claw 2 |
  | Spicy | 40 | imp 8.0, highwayman 2.0, owlbear 2.0, vampire 2.0, green_slime 1.0, rat 1.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 9k fi 0k mi 8k jc 0k | vampire_blood 37, imp_tail 29, demoniac_dust 26, vampire_tooth 19, piece_of_obsidian 5, lizard_skin 5, lizard_eye 3, sap 3, owlbear_claw 2, rat_hide 2, owlbear_hair 1 |
  | Salty | 39 | imp 13.0, cursed_tree 3.0, owlbear 2.0; bandit_lizard* ×1 | wo 35k fi 0k jc 0k | imp_tail 53, demoniac_dust 27, piece_of_obsidian 13, owlbear_claw 10, lizard_eye 9, lizard_skin 8, owlbear_hair 2, sap 2 |

- **2026-11-27 (the day)** — account counters: a_favored_champion +15, cabinet_maker/dead_wood_plank +150, closing_the_gate/demon +173, ecologist +5, tasks_coins_fan +20, the_planet_thanks_you +5

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Elaus | 43 | cultist_acolyte 9.0, goblin_guard 8.0, spider 2.0; bandit_lizard* ×1, demon* ×1 | mi 5k wo 1k wc 0k | corrupted_stone 23, spider_leg 16, cursed_book 12, lizard_skin 12, lizard_eye 11, goblin_guard_foot 5, piece_of_obsidian 3, royal_skeleton_ring 2, demon_horn 1, gold_boots 1, gold_helm 1, gold_platelegs 1, topaz_amulet 1 |
  | Broey | 42 | goblin 11.0, cursed_tree 2.0, cultist_acolyte 2.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 4k wo 1k wc 87k | dead_wood_plank 45, cyclops_eye 45, lizard_skin 38, goblin_tooth 35, strangold_bar 28, red_cloth 27, skeleton_skull 27, corrupted_stone 16, goblin_eye 12, goblin_guard_foot 12, magical_cure 8, lizard_eye 2, demon_horn 2, cursed_book 2, royal_skeleton_pants 1 |
  | Bluey | 38 | bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | fi 60k al 1k mi 5k co 120k wo 10k wc 0k | lizard_skin 9, lizard_eye 6, piece_of_obsidian 2, demon_horn 1 |
  | Spicy | 40 | imp 8.0, cursed_tree 4.0, rat 1.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 2k wo 44k al 2k wc 0k | imp_tail 52, demoniac_dust 43, piece_of_obsidian 8, lizard_eye 8, lizard_skin 6, demon_horn 1 |
  | Salty | 40 | cursed_tree 9.0, goblin 4.0, imp 2.0; bandit_lizard* ×1, demon* ×1 | wo 44k wc 0k | imp_tail 12, demoniac_dust 9, goblin_eye 8, lizard_eye 6, lizard_skin 4, piece_of_obsidian 4, goblin_tooth 4, demon_horn 2 |


## krolov/Karina — jewelrycrafting 36→38, 86,457 XP on 2026-11-27 (combat 21)
- 00:00→02:00 36→36 +12624 (wis 135/365): L30/20 ingr. ×12 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 12
- 02:00→04:00 36→36 +9528 (wis 365/365): L30/20 ingr. ×8 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) | L35/20 ingr. ×8 (5 recipes: masterful_necklace, ancestral_talisman, corrupted_stone_amulet, diamond_amulet, malefic_ring) — XP divides, the bag silent; recycles (account) 12
- 06:00→08:00 36→37 +9108 (wis 305/305): not seen; recycles (account) 11
- 08:00→10:00 37→37 +17055 (wis 305/305): L30/20 ingr. ×15 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) | L30/18 ingr. ×10 + offering (1 recipes: prospecting_amulet) — XP divides, the bag silent; recycles (account) 22
- 10:00→12:00 37→38 +13422 (wis 305/185): not seen; recycles (account) 13
- 16:00→18:00 38→38 +6180 (wis 185/185): L30/20 ingr. ×6 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) — XP divides, the bag silent; recycles (account) 6
- 18:00→20:00 38→38 +9270 (wis 185/185): L30/20 ingr. ×9 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) | L30/18 ingr. ×10 (1 recipes: prospecting_amulet) — XP divides, the bag silent; recycles (account) 13
- 20:00→22:00 38→38 +9270 (wis 185/185): L30/20 ingr. ×9 (7 recipes: ruby_ring, topaz_ring, gold_ring, emerald_ring, royal_skeleton_ring, sapphire_ring, …) | L30/18 ingr. ×10 (1 recipes: prospecting_amulet) — XP divides, the bag silent; recycles (account) 14
- **2026-11-24** — account counters: closing_the_gate/demon +13, tasks_coins_fan +15

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 16 | cow 5.0 | mi 12k wc 1k jc 67k |  |
  | Zarina | 43 | cultist_acolyte 11.7; bandit_lizard* ×1 | wo 5k | corrupted_stone 20, cursed_book 14, lizard_eye 1, piece_of_obsidian 1, demon_horn 1 |
  | Marina | 45 | rat 4.3, spider 3.4, cow 2.0, ogre 2.0; bandit_lizard* ×1 |  | ogre_eye 36, ogre_skin 25, rat_hide 21, spider_leg 11, piece_of_obsidian 9, demon_horn 2, lizard_eye 1 |
  | Tarina | 45 | vampire 4.0, cultist_acolyte 3.7, death_knight 2.0; bandit_lizard* ×1 | mi 4k | vampire_blood 31, vampire_tooth 16, cursed_book 11, corrupted_stone 8, red_cloth 2, piece_of_obsidian 2, lizard_eye 1, lizard_skin 1, demon_horn 1 |
  | Darina | 22 | wolf 6.3 | fi 21k | gold_ore 74, wolf_bone 4 |

- **2026-11-25** — account counters: a_favored_champion +13, tasks_coins_fan +6

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 17 | cow 14.0 | mi 64k fi 0k co 10k jc 32k wc 22k wo 0k | gold_ore 83, gold_bar 4 |
  | Zarina | 44 | cursed_tree 19.0, cultist_acolyte 2.0; demon* ×2 | gc 0k wo 8k |  |
  | Marina | 45 | ogre 8.0, spider 4.0, death_knight 3.0, skeleton 2.0, pig 2.0, cyclops 2.0; demon* ×2 | co 0k gc 0k | ogre_eye 38, ogre_skin 37, pig_skin 34, skeleton_bone 23, red_cloth 19, cyclops_eye 15, spider_leg 14, skeleton_skull 11, demon_horn 1 |
  | Tarina | 45 | vampire 2.0; demon* ×2 | mi 70k gc 0k co 0k wo 0k | gold_ore 59, vampire_tooth 5, full_moon_vampire_cape 4, demon_horn 2 |
  | Darina | 23 | wolf 4.0, rat 3.0 | gc 0k co 0k | gold_ore 178, wolf_bone 8, wolf_hair 4, rat_hide 2 |

- **2026-11-26** — account counters: a_favored_champion +10, making_a_nether_portal/obsidian_bar +48, tasks_coins_fan +4, the_planet_thanks_you +167

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 19 | mushmush 18.0, cow 1.0 | fi 8k mi 27k wc 8k gc 5k jc 33k | gold_bar 51, skeleton_bone 20, vampire_blood 19, dead_wood_plank 19, wolf_bone 19 |
  | Zarina | 46 | goblin_guard 14.0, owlbear 4.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 0k wo 8k mi 5k | goblin_guard_foot 35, lizard_skin 4, lizard_eye 3, owlbear_hair 2, owlbear_claw 1 |
  | Marina | 46 | goblin_guard 6.0, ogre 2.0, death_knight 1.0, wolf 1.0; bandit_lizard* ×1 | fi 44k | goblin_guard_foot 34, ogre_eye 9, wolf_bone 6, wolf_hair 4, ogre_skin 3, lizard_eye 3, lizard_skin 2, gold_platelegs 1, greater_dreadful_staff 1, lizard_skin_armor 1 |
  | Tarina | 46 | goblin_guard 2.0; bandit_lizard* ×1 | mi 77k fi 1k | gold_ore 353, goblin_guard_foot 5 |
  | Darina | 27 | rat 13.0, imp 10.0 | fi 7k | rat_hide 30, imp_tail 29, demoniac_dust 22, gold_ore 4, piece_of_obsidian 1 |

- **2026-11-27 (the day)** — account counters: a_favored_champion +10, the_planet_thanks_you +133

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 21 | wolf 8.0 | wo 2k jc 86k gc 37k mi 91k wc 16k | gold_ore 274, wolf_hair 19, gold_bar 13, wolf_bone 9 |
  | Zarina | 46 | vampire 4.0; bandit_lizard* ×1, demon* ×1 | mi 43k wo 24k | gold_ore 149, dead_wood 117, vampire_blood 36, vampire_tooth 20, sap 16, lizard_eye 2, lizard_skin 2, demon_horn 1 |
  | Marina | 46 | skeleton 8.0, cyclops 5.0, ogre 4.0, vampire 2.0, wolf 1.0; bandit_lizard* ×1, demon* ×1 | wo 2k | skeleton_bone 85, skeleton_skull 68, cyclops_eye 36, ogre_eye 9, ogre_skin 9, lizard_skin 3, lizard_eye 3, piece_of_obsidian 3, demon_horn 2, vampire_tooth 1 |
  | Tarina | 46 | vampire 4.0, cyclops 3.0; bandit_lizard* ×1, demon* ×1 | mi 53k wo 0k | gold_ore 168, vampire_blood 29, cyclops_eye 26, vampire_tooth 9, lizard_eye 3, lizard_skin 1 |
  | Darina | 28 | vampire 10.0 | wo 1k | gold_ore 408, vampire_blood 21, vampire_tooth 12 |


## Sathallrin/Sathallrin3 — gearcrafting 33→36, 85,057 XP on 2026-11-27 (combat 39)
- 12:00→14:00 33→34 +40485 (wis 155/190): conjurer_skirt — bag (product moved); recycles (account) 15
- 14:00→16:00 34→36 +39528 (wis 190/225): L30/20 ingr. ×29 + offering (13 recipes: gold_shield, gold_boots, gold_platebody, gold_mask, gold_platelegs, lizard_boots, …) — XP divides, the bag silent; recycles (account) 75
- 16:00→18:00 36→36 +3783 (wis 225/125): flying_boots×3 | conjurer_skirt×3 — bag + XP divides (product moved); recycles (account) 1
- 22:00→00:00 36→36 +1261 (wis 305/185): flying_boots×1 | obsidian_helmet×1 — bag + XP divides (product moved); recycles (account) 2
- **2026-11-24** — account counters: a_favored_champion +7, making_a_nether_portal/obsidian_bar +48, tasks_coins_fan +16

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Sathallrin1 | 38 | imp 8.7 | mi 5k co 48k | imp_tail 31, demoniac_dust 29, piece_of_obsidian 6, skull_wand 1, snakeskin_legs_armor 1, skeleton_helmet 1 |
  | Sathallrin2 | 38 | imp 10.7 | wo 7k | imp_tail 40, demoniac_dust 39, piece_of_obsidian 5, stormforged_armor 1, snakeskin_legs_armor 1 |
  | Sathallrin3 | 38 | imp 8.3, spider 1.4, owlbear 1.0 | gc 11k wc 3k mi 0k | imp_tail 27, demoniac_dust 10, owlbear_claw 4, piece_of_obsidian 2, owlbear_hair 2, skeleton_helmet 1 |
  | Sathallrin4 | 39 | imp 5.7, death_knight 2.0, flying_snake 2.0, rat 1.0 | wo 0k | snake_hide 22, imp_tail 11, rat_hide 4, demoniac_dust 3, red_cloth 3 |
  | Sathallrin5 | 37 | highwayman 3.3, spider 3.0, cyclops 2.0, vampire 1.4, death_knight 1.0 | wo 1k | spider_leg 14, cyclops_eye 11, red_cloth 10, snakeskin_legs_armor 1, royal_skeleton_pants 1 |

- **2026-11-25** — account counters: a_favored_champion +10, cabinet_maker/dead_wood_plank +31, expert_miner/gold_ore +54, making_a_nether_portal/obsidian_bar +16, tasks_coins_fan +6

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Sathallrin1 | 39 | imp 13.0, king_slime 4.0 | mi 3k | imp_tail 63, demoniac_dust 35, piece_of_obsidian 6, skull_wand 1, royal_skeleton_armor 1, piggy_armor 1, conjurer_skirt 1, lizard_skin_armor 1, dreadful_amulet 1 |
  | Sathallrin2 | 39 | imp 13.0, king_slime 4.0, cyclops 2.0 | wo 3k | imp_tail 57, demoniac_dust 27, sap 21, dead_wood 20, piece_of_obsidian 4, skeleton_helmet 2, cyclops_eye 2, skeleton_pants 1, gold_platelegs 1, stormforged_armor 1, gold_boots 1, lizard_boots 1 |
  | Sathallrin3 | 39 | imp 13.0, owlbear 3.0, king_slime 2.0, cyclops 2.0 | gc 17k wc 22k jc 4k | imp_tail 68, demoniac_dust 37, piece_of_obsidian 10, conjurer_skirt 3, cyclops_eye 3, lizard_skin_armor 2, ogre_skin 2, owlbear_claw 1, royal_skeleton_pants 1, stormforged_armor 1, obsidian_helmet 1, flying_boots 1, gold_boots 1, skeleton_helmet 1, royal_skeleton_armor 1, obsidian_armor 1 |
  | Sathallrin4 | 39 | imp 10.0, vampire 6.0, ogre 4.0, spider 3.0, rat 1.0 | gc 0k | ogre_eye 47, demoniac_dust 43, ogre_skin 41, snake_hide 37, imp_tail 36, spider_leg 22, vampire_blood 15, vampire_tooth 11, piece_of_obsidian 5, gold_platelegs 1, royal_skeleton_pants 1, flying_boots 1 |
  | Sathallrin5 | 39 | imp 12.0, death_knight 9.0, king_slime 2.0 | gc 0k | imp_tail 59, demoniac_dust 41, red_cloth 34, piece_of_obsidian 9, royal_skeleton_armor 1, royal_skeleton_pants 1, gold_boots 1 |

- **2026-11-26** — account counters: a_favored_champion +12, cabinet_maker/dead_wood_plank +1, expert_lumberjack/dead_wood +8, expert_miner/gold_ore +928, making_a_nether_portal/obsidian_bar +8, tasks_coins_fan +3, the_new_bandit/bandit_lizard +10, the_planet_thanks_you +99, worker/gold_bar +15

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Sathallrin1 | 39 | imp 4.0, cyclops 2.0 | mi 37k fi 0k jc 0k | gold_ore 175, demoniac_dust 25, imp_tail 23, gold_bar 15, ogre_eye 6, cyclops_eye 3, flying_boots 2, piece_of_obsidian 2, skeleton_bone 2, gold_boots 1, skeleton_helmet 1 |
  | Sathallrin2 | 39 | imp 6.0, owlbear 4.0, ogre 2.0 | fi 3k jc 0k wo 7k | imp_tail 41, demoniac_dust 27, owlbear_claw 23, ogre_eye 10, piece_of_obsidian 7, ogre_skin 7, owlbear_hair 4, sap 4, royal_skeleton_armor 2, dreadful_amulet 1, conjurer_skirt 1, lizard_boots 1, obsidian_helmet 1 |
  | Sathallrin3 | 39 | imp 7.0, owlbear 4.0, ogre 4.0, cyclops 2.0 | fi 2k wc 18k gc 18k jc 7k | ogre_skin 30, imp_tail 28, demoniac_dust 11, owlbear_hair 9, owlbear_claw 7, piece_of_obsidian 3, cyclops_eye 3, ogre_eye 2, skeleton_bone 2, gold_platelegs 1, obsidian_armor 1, gold_boots 1 |
  | Sathallrin4 | 40 | owlbear 8.0, imp 6.0, ogre 4.0, spider 1.0 | fi 4k jc 0k | imp_tail 32, demoniac_dust 29, owlbear_claw 19, owlbear_hair 17, ogre_eye 11, ogre_skin 7, piece_of_obsidian 5, skeleton_bone 2, conjurer_skirt 1, lizard_boots 1, obsidian_armor 1, royal_skeleton_armor 1, gold_boots 1 |
  | Sathallrin5 | 39 | imp 8.0, owlbear 4.0, ogre 4.0, spider 3.0 | fi 0k jc 0k | imp_tail 44, demoniac_dust 27, owlbear_hair 16, piece_of_obsidian 15, owlbear_claw 15, spider_leg 10, ogre_eye 8, ogre_skin 6, gold_boots 2, conjurer_skirt 1, stormforged_armor 1, flying_boots 1, royal_skeleton_pants 1, piggy_armor 1, dreadful_amulet 1 |

- **2026-11-27 (the day)** — account counters: a_favored_champion +12, cabinet_maker/dead_wood_plank +4, expert_lumberjack/dead_wood +130, expert_miner/gold_ore +58, making_a_nether_portal/obsidian_bar +32, tasks_coins_fan +15, the_planet_thanks_you +95

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Sathallrin1 | 39 | imp 17.0, rat 4.0 | wo 0k wc 0k mi 14k co 53k | imp_tail 48, demoniac_dust 30, gold_bar 29, wolf_hair 19, wolf_bone 14, piece_of_obsidian 7, rat_hide 6, gold_platelegs 2, gold_boots 2, royal_skeleton_armor 1, lizard_boots 1, flying_boots 1, dreadful_amulet 1, obsidian_armor 1 |
  | Sathallrin2 | 39 | imp 11.0, mushmush 2.0 | fi 3k wo 12k | imp_tail 39, demoniac_dust 20, sap 12, piece_of_obsidian 7, dead_wood 3, flying_boots 1, royal_skeleton_armor 1, piggy_armor 1, lizard_skin_armor 1, lizard_boots 1, obsidian_armor 1, gold_platelegs 1, gold_boots 1 |
  | Sathallrin3 | 39 | imp 14.0, king_slime 2.0, owlbear 2.0 | wo 1k wc 21k gc 85k fi 1k jc 9k al 1k | imp_tail 68, demoniac_dust 47, piece_of_obsidian 9, ogre_eye 6, ogre_skin 5, gold_boots 2, conjurer_skirt 2, flying_boots 2, corrupted_stone 1, cursed_book 1, royal_skeleton_armor 1, obsidian_armor 1, royal_skeleton_pants 1, piggy_armor 1, dreadful_amulet 1, obsidian_helmet 1 |
  | Sathallrin4 | 40 | imp 17.0, king_slime 2.0, owlbear 2.0 | wo 0k | imp_tail 50, demoniac_dust 32, wolf_hair 11, piece_of_obsidian 8, wolf_bone 7, royal_skeleton_helmet 2, gold_boots 2, conjurer_skirt 2, obsidian_armor 1, dreadful_amulet 1, royal_skeleton_pants 1, ogre_skin 1, piggy_armor 1 |
  | Sathallrin5 | 39 | imp 19.0, king_slime 2.0, spider 1.0 | wo 1k | imp_tail 51, demoniac_dust 31, piece_of_obsidian 7, obsidian_armor 2, gold_boots 2, ogre_skin 2, skeleton_helmet 1, royal_skeleton_pants 1, dreadful_amulet 1, piggy_armor 1, royal_skeleton_armor 1 |


## shuxart/Kellhus — jewelrycrafting 31→37, 161,379 XP on 2026-11-28 (combat 37)
- 10:00→12:00 31→37 +161379 (wis 125/365): royal_skeleton_ring | greater_dreadful_amulet — bag (product moved); recycles (account) 135
- **2026-11-25** — account counters: a_favored_champion +10, making_a_nether_portal/obsidian_bar +6, the_planet_thanks_you +82

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Kellhus | 36 | vampire 8.0, flying_snake 6.0, cow 4.0, cyclops 4.0 | co 10k mi 41k gc 70k wc 4k jc 2k | snake_hide 70, cyclops_eye 19, gold_bar 19, vampire_blood 10, vampire_tooth 9, lizard_boots 1, perfect_bow 1, lost_amulet 1, obsidian_helmet 1, royal_skeleton_armor 1, gold_helm 1, gold_boots 1, royal_skeleton_pants 1 |
  | Achamian | 30 |  | mi 52k co 10k | gold_ore 394, greater_dreadful_staff 1 |
  | Esmenet | 27 | skeleton 24.0 | co 6k | skeleton_bone 19, skeleton_skull 13 |
  | Mimara | 28 |  | mi 30k co 6k fi 8k | gold_ore 195, gold_fishing_rod 1 |
  | Sorweel | 21 | wolf 5.0 | co 10k fi 8k | wolf_bone 21, wolf_hair 20 |

- **2026-11-26** — account counters: a_favored_champion +10

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Kellhus | 37 | owlbear 8.0, vampire 7.0 | fi 0k gc 2k | vampire_blood 18, owlbear_claw 11, vampire_tooth 10, owlbear_hair 7, greater_dreadful_staff 1, obsidian_helmet 1 |
  | Achamian | 30 | strange_rocks* ×1 | mi 36k fi 0k | gold_ore 268 |
  | Esmenet | 28 | skeleton 5.0, spider 5.0; strange_rocks* ×1 | mi 2k fi 0k | skeleton_bone 9, spider_leg 5 |
  | Mimara | 28 |  | fi 28k |  |
  | Sorweel | 25 | wolf 20.0 | fi 8k | wolf_hair 52, wolf_bone 31 |

- **2026-11-27** — account counters: cabinet_maker/dead_wood_plank +14, closing_the_gate/demon +49

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Kellhus | 37 | vampire 15.0, death_knight 4.0; bandit_lizard* ×2 |  | vampire_blood 41, vampire_tooth 24, red_cloth 6, gold_helm 1, gold_platelegs 1, gold_sword 1, lizard_eye 1 |
  | Achamian | 30 | bandit_lizard* ×2, strange_rocks* ×1 | wo 48k mi 3k | dead_wood_plank 14, dead_wood 8, sap 5, demon_horn 5, lizard_eye 3, gold_pickaxe 2, lizard_skin 2, piece_of_obsidian 2, skeleton_pants 1, greater_dreadful_staff 1, gold_boots 1, gold_axe 1 |
  | Esmenet | 29 | skeleton 10.0, vampire 6.0, spider 5.0; strange_rocks* ×1 | mi 2k | skeleton_skull 9, skeleton_bone 4, vampire_blood 4, vampire_tooth 4 |
  | Mimara | 28 |  | fi 37k |  |
  | Sorweel | 26 | wolf 13.0, ogre 8.0 |  | wolf_bone 35, wolf_hair 23, ogre_skin 7, ogre_eye 7 |

- **2026-11-28 (the day)** — account counters: cabinet_maker/dead_wood_plank +65, closing_the_gate/demon +55, the_planet_thanks_you +135

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Kellhus | 37 | vampire 4.0 | mi 82k jc 161k | gold_bar 19, vampire_blood 11, piece_of_obsidian 6, vampire_tooth 5, demon_horn 4, royal_skeleton_ring 2, greater_dreadful_staff 1, greater_dreadful_amulet 1, lizard_boots 1, obsidian_helmet 1 |
  | Achamian | 30 |  | wo 41k mi 14k | gold_ore 172, dead_wood_plank 15 |
  | Esmenet | 30 | vampire 8.0 | wo 10k | sap 16, vampire_blood 1 |
  | Mimara | 29 | ogre 5.0 | fi 13k | ogre_skin 6, ogre_eye 5 |
  | Sorweel | 26 |  |  |  |


## Turbofish/Dorothy — weaponcrafting 35→40, 148,460 XP on 2026-11-28 (combat 45)
- 12:00→14:00 35→36 +26509 (wis 205/445): not seen; recycles (account) 0
- 14:00→16:00 36→40 +121951 (wis 445/445): perfect_bow — bag (consumed + product); recycles (account) 114
- **2026-11-25** — account counters: a_favored_champion +15, tasks_coins_fan +35, the_planet_thanks_you +71

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 44 | skeleton 3.0, wolf 2.0, cow 2.0 | wo 119k gc 9k jc 89k co 7k | dead_wood 95, skeleton_bone 10, wolf_hair 7, wolf_bone 7, skeleton_skull 7, sap 6, owlbear_hair 2, owlbear_claw 2, obsidian_helmet 1, conjurer_skirt 1, dreadful_shield 1, gold_helm 1 |
  | Turbofish | 24 | chicken 10.0 | gc 0k al 0k |  |
  | Orchid | 46 | goblin_wolfrider 6.0, yellow_slime 4.0, vampire 2.0, highwayman 2.0, owlbear 2.0, ogre 2.0, cyclops 2.0; demon* ×2 | co 7k gc 0k | vampire_tooth 20, vampire_blood 19, ogre_eye 17, ogre_skin 17, royal_skeleton_ring 4, gold_mask 2, snakeskin_armor 2, gold_platebody 2, cyclops_eye 2, greater_dreadful_amulet 1, stormforged_armor 1, gold_ring 1, gold_sword 1, dreadful_shield 1, ruby_amulet 1, obsidian_helmet 1, topaz_ring 1, gold_boots 1, gold_shield 1, gold_helm 1, gold_platelegs 1 |
  | Myrtle | 42 | demon* ×1 | co 5k gc 0k mi 21k fi 20k | snakeskin 62, gold_ore 44, snakeskin_armor 2, gold_ring 2, gold_shield 1, gold_platelegs 1, greater_dreadful_amulet 1 |
  | Jade | 23 |  | gc 0k co 3k mi 11k | gold_ore 274 |

- **2026-11-26** — account counters: a_favored_champion +10, making_a_nether_portal/obsidian_bar +4, tasks_coins_fan +43

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 44 | red_slime 4.0, ogre 2.0, mushmush 2.0, owlbear 2.0, skeleton 1.0 | wo 41k fi 1k | vampire_blood 13, wolf_bone 11, wolf_hair 7, vampire_tooth 5, ogre_skin 3, gold_platebody 3, gold_helm 3, ogre_eye 2, topaz_amulet 2, snakeskin_legs_armor 1, strangold_sword 1, ruby_amulet 1, gold_shield 1, obsidian_helmet 1, gold_ring 1, royal_skeleton_ring 1, obsidian_battleaxe 1, lizard_boots 1, dreadful_amulet 1, gold_axe 1, conjurer_skirt 1, snakeskin_armor 1 |
  | Turbofish | 26 | pig 9.0 |  | pig_skin 9, gold_fishing_rod 1 |
  | Orchid | 46 | green_slime 4.0, death_knight 4.0, cow 2.0, wolf 2.0, red_slime 2.0, blue_slime 2.0, owlbear 2.0 | fi 0k | spider_leg 32, skeleton_bone 25, imp_tail 14, owlbear_hair 7, owlbear_claw 7, red_cloth 7, skeleton_skull 6, demoniac_dust 5, gold_ring 4, royal_skeleton_ring 3, wolf_bone 3, gold_shield 2, gold_boots 2, gold_platelegs 2, dreadful_shield 2, flying_boots 1, greater_dreadful_staff 1, stormforged_armor 1, snakeskin_armor 1, wolf_hair 1, greater_dreadful_amulet 1, obsidian_helmet 1, diamond_sword 1, lizard_boots 1, gold_sword 1, gold_mask 1, obsidian_battleaxe 1 |
  | Myrtle | 42 | owlbear 2.0; strange_rocks* ×1 | fi 5k mi 26k | gold_ore 228, gold_ring 3, owlbear_claw 2, owlbear_hair 1, gold_platelegs 1 |
  | Jade | 25 | pig 7.0; strange_rocks* ×1 | mi 15k wo 5k al 4k fi 1k | pig_skin 14 |

- **2026-11-27** — account counters: a_favored_champion +15

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 45 | cow 8.0; demon* ×1 | wo 11k wc 7k | demon_horn 4, snakeskin_legs_armor 1, snakeskin_armor 1, prospecting_amulet 1, gold_sword 1 |
  | Turbofish | 31 | pig 17.0, rat 5.0 | wo 1k wc 0k | pig_skin 21, rat_hide 5 |
  | Orchid | 46 | flying_snake 19.0, death_knight 2.0; demon* ×1 | wc 0k | snake_hide 160, red_cloth 18, demon_horn 5, piece_of_obsidian 5, gold_shield 1, lizard_boots 1, gold_platelegs 1, gold_mask 1, greater_dreadful_staff 1, stormforged_armor 1, greater_dreadful_amulet 1, royal_skeleton_ring 1, ruby_amulet 1, perfect_bow 1, gold_boots 1 |
  | Myrtle | 42 | strange_rocks* ×1 | wo 1k wc 0k mi 5k | gold_ore 350, gold_bar 17, gold_ring 2 |
  | Jade | 31 | pig 15.0, rat 7.0; strange_rocks* ×1 | wo 7k wc 0k | pig_skin 20, rat_hide 6 |

- **2026-11-28 (the day)** — account counters: a_favored_champion +15, making_a_nether_portal/obsidian_bar +53, the_planet_thanks_you +118

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Dorothy | 45 | cow 9.0, orc 4.0 | mi 0k al 1k wc 148k co 244k gc 3k jc 11k | gold_bar 56, ogre_eye 28, spider_leg 21, red_cloth 21, demon_horn 14, prospecting_amulet 1, royal_skeleton_ring 1 |
  | Turbofish | 35 | rat 13.0 | mi 3k al 0k | rat_hide 38, lizard_boots 1, obsidian_battleaxe 1 |
  | Orchid | 47 | death_knight 8.0, orc 6.0, flying_snake 3.0, cursed_tree 1.0; bandit_lizard* ×1 | mi 3k al 1k | red_cloth 19, lizard_eye 10, orc_bone 7, royal_skeleton_ring 2, royal_skeleton_armor 1, ruby_amulet 1, perfect_bow 1, gold_boots 1, lizard_skin 1 |
  | Myrtle | 43 | hellhound 4.0, death_knight 2.0, orc 2.0, cursed_tree 1.0; strange_rocks* ×1 | mi 14k | gold_ore 146, red_cloth 9, gold_sword 1, snakeskin_armor 1 |
  | Jade | 36 | rat 11.0, spider 2.0; strange_rocks* ×1 | al 0k wo 18k | dead_wood 195, gold_ore 72, sap 31, rat_hide 10, gold_ring 1, topaz_ring 1, gold_axe 1, gold_pickaxe 1 |


## br_lemes/br1 — weaponcrafting 31→40, 241,546 XP on 2026-11-29 (combat 42)
- 00:00→02:00 31→34 +66114 (wis 125/445): not seen; recycles (account) 0
- 02:00→04:00 34→35 +42990 (wis 445/125): gold_sword×34 — bag + XP divides (consumed + product); recycles (account) 0
- 04:00→06:00 35→36 +31324 (wis 125/435): gold_pickaxe×28 + offering — XP divides; recycles (account) 0
- 12:00→14:00 36→38 +59984 (wis 125/435): not seen; recycles (account) 0
- 14:00→16:00 38→40 +41134 (wis 435/435): not seen; recycles (account) 0
- **2026-11-26** — account counters: a_favored_champion +15, tasks_coins_fan +6, the_planet_thanks_you +22

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | br1 | 40 | owlbear 2.0, imp 2.0, cursed_tree 1.0; bandit_lizard* ×1, strange_rocks* ×1 | fi 89k jc 6k al 63k mi 7k gc 30k | demoniac_dust 15, lizard_eye 3, owlbear_hair 2, lizard_skin 2, imp_tail 2 |
  | br2 | 40 | owlbear 2.0, imp 2.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 101k jc 0k al 63k | lizard_skin 3, lizard_eye 1 |
  | br3 | 40 | imp 6.0, owlbear 2.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 74k jc 0k al 149k | imp_tail 20, demoniac_dust 19, lizard_skin 3, lizard_eye 2, piece_of_obsidian 2 |
  | br4 | 40 | imp 6.0, owlbear 2.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 75k jc 0k al 149k | imp_tail 16, demoniac_dust 15, lizard_eye 2, piece_of_obsidian 2, owlbear_claw 1, lizard_skin 1 |
  | br5 | 40 | owlbear 2.0, imp 2.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 108k jc 0k al 63k | demoniac_dust 26, imp_tail 23, lizard_eye 5, piece_of_obsidian 4, lizard_skin 2 |

- **2026-11-27** — account counters: a_favored_champion +15, expert_lumberjack/dead_wood +1179

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | br1 | 41 | cursed_tree 1.0; demon* ×1, strange_rocks* ×1 | wo 69k wc 9k fi 42k co 117k mi 3k al 15k | dead_wood 148, sap 16, demon_horn 2, piece_of_obsidian 2 |
  | br2 | 41 | cursed_tree 1.0; demon* ×1 | wo 72k wc 0k fi 22k co 116k mi 27k al 15k | gold_ore 190, dead_wood 142, sap 9, demon_horn 2, piece_of_obsidian 2 |
  | br3 | 41 | cursed_tree 1.0; demon* ×1 | wo 68k wc 0k fi 22k co 117k mi 17k al 15k | dead_wood 126, gold_ore 122, sap 16, piece_of_obsidian 3, demon_horn 2 |
  | br4 | 40 | cursed_tree 1.0; demon* ×1 | wo 68k wc 0k fi 22k co 117k mi 17k al 15k | dead_wood 151, gold_ore 121, sap 18, demon_horn 3, piece_of_obsidian 3 |
  | br5 | 40 | cursed_tree 1.0; demon* ×1 | wo 68k wc 0k fi 22k co 117k mi 17k al 15k | dead_wood 160, gold_ore 118, sap 26, piece_of_obsidian 2, demon_horn 1 |

- **2026-11-28** — account counters: a_favored_champion +15, tasks_coins_fan +10, the_planet_thanks_you +55

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | br1 | 42 | cursed_tree 1.0; grimlet* ×1 | mi 96k co 50k al 117k fi 7k | gold_ore 36, gold_ring 2, obsidian_helmet 1, flying_boots 1 |
  | br2 | 41 | lich 2.0, cursed_tree 1.0; strange_rocks* ×1 | mi 70k co 50k al 124k fi 6k | gold_ore 331 |
  | br3 | 41 | cursed_tree 3.0; grimlet* ×1, strange_rocks* ×1 | mi 70k co 50k al 77k fi 7k | gold_ore 350 |
  | br4 | 41 | lich 2.0, cursed_tree 1.0; grimlet* ×1, strange_rocks* ×1 | mi 71k co 50k al 76k fi 7k | gold_ore 343, obsidian_armor 1, conjurer_skirt 1, prospecting_amulet 1 |
  | br5 | 41 | lich 2.0, cursed_tree 1.0; strange_rocks* ×1 | mi 70k co 50k al 125k fi 7k | gold_ore 203, obsidian_armor 1, conjurer_skirt 1, prospecting_amulet 1 |

- **2026-11-29 (the day)** — account counters: a_favored_champion +15, tasks_coins_fan +15

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | br1 | 42 | cyclops 2.0, death_knight 2.0 | wo 142k wc 242k al 44k mi 32k co 93k fi 13k gc 9k | dead_wood 165, gold_bar 67, dead_wood_plank 51, imp_tail 46, red_cloth 43, sap 25, demon_horn 22, cyclops_eye 2 |
  | br2 | 42 | cyclops 2.0, death_knight 2.0 | wo 60k al 58k fi 22k co 171k mi 4k | dead_wood 186, sap 17, red_cloth 17, cyclops_eye 3 |
  | br3 | 42 | cyclops 2.0, death_knight 2.0 | wo 67k fi 22k co 185k mi 4k | dead_wood 237, sap 21, red_cloth 12, cyclops_eye 5 |
  | br4 | 42 | cyclops 2.0 | wo 60k fi 33k co 230k mi 4k | dead_wood 183, sap 21, cyclops_eye 6 |
  | br5 | 42 | cyclops 2.0 | wo 59k al 35k fi 34k co 196k mi 4k | dead_wood 203, sap 19, cyclops_eye 4 |


## hunter2/Jaheira — weaponcrafting 37→41, 116,184 XP on 2026-11-29 (combat 50)
- 12:00→14:00 37→40 +103565 (wis 755/605): not seen; recycles (account) 64
- 16:00→18:00 40→41 +12619 (wis 605/375): not seen; recycles (account) 3
- **2026-11-26** — account counters: a_favored_champion +15, making_a_nether_portal/obsidian_bar +31, tasks_coins_fan +3, the_planet_thanks_you +54

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 46 | cultist_acolyte 3.0, owlbear 2.0; bandit_lizard* ×1, strange_rocks* ×1 | fi 165k mi 11k jc 0k | lizard_skin 15, lizard_eye 11, corrupted_stone 5, cursed_book 4, owlbear_hair 2 |
  | Imoen | 42 | lich 4.0, owlbear 2.0; cultist_emperor* ×1, bandit_lizard* ×1, strange_rocks* ×1 | mi 74k al 104k wo 0k jc 0k | gold_ore 237, lizard_eye 13, lizard_skin 8, malefic_cloth 4 |
  | Jaheira | 50 | lich 4.0, owlbear 2.0, cow 2.0, highwayman 1.0; cultist_emperor* ×1, bandit_lizard* ×1 | fi 67k jc 38k wc 44k gc 48k al 57k | lizard_eye 19, lizard_skin 15, emerald 7, malefic_cloth 2, owlbear_hair 2, gold_ring 2, conjurer_cloak 1, piggy_armor 1, gold_fishing_rod 1, royal_skeleton_ring 1 |
  | Viconia | 46 | hellhound 4.0, owlbear 2.0, chicken 2.0, goblin_guard 1.0; bandit_lizard* ×1, strange_rocks* ×1 | fi 6k al 38k wo 6k mi 11k jc 0k | lizard_skin 11, lizard_eye 9, topaz 8, piece_of_obsidian 2, vampire_blood 2, cyclops_eye 2, royal_skeleton_ring 1, ruby_ring 1 |
  | Aerie | 45 | lich 4.0, owlbear 2.0, chicken 2.0; bandit_lizard* ×1 | fi 53k wo 14k al 43k jc 0k | dead_wood 7, owlbear_claw 4, owlbear_hair 4, lizard_eye 1 |

- **2026-11-27** — account counters: a_favored_champion +11, tasks_coins_fan +5

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 46 | cyclops 4.0, vampire 3.0, goblin_guard 2.0, lich 2.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 6k wo 11k fi 16k | cyclops_eye 36, vampire_blood 31, vampire_tooth 21, piece_of_obsidian 6, demon_horn 4, sap 2 |
  | Imoen | 43 | bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 45k mi 5k wc 0k | sap 27, piece_of_obsidian 9, demon_horn 6, gold_platebody 3, lizard_eye 1 |
  | Jaheira | 50 | lich 4.0, cow 3.0; demon* ×1 | wo 101k fi 4k mi 2k wc 8k | dead_wood 280, sap 31, demon_horn 6, piece_of_obsidian 6, topaz 1, ruby 1 |
  | Viconia | 46 | bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 246k mi 7k wc 0k | piece_of_obsidian 6, demon_horn 3, lizard_skin 1 |
  | Aerie | 46 | lich 4.0, wolf 2.0, goblin_guard 2.0; bandit_lizard* ×1, demon* ×1 | wo 62k fi 4k wc 0k | dead_wood 131, sap 21, wolf_hair 12, goblin_guard_foot 6, wolf_bone 5, sapphire_amulet 5, demon_horn 3, piece_of_obsidian 2, lizard_skin 1, lizard_eye 1 |

- **2026-11-28** — account counters: a_favored_champion +13, tasks_coins_fan +8, the_planet_thanks_you +49

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 47 | chicken 8.0, vampire 1.0; bandit_lizard* ×1, strange_rocks* ×1 | al 34k mi 16k | lizard_skin 9, lizard_eye 4 |
  | Imoen | 43 | vampire 4.0, yellow_slime 2.0, rat 1.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 31k al 13k | gold_ore 179, vampire_blood 24, rat_hide 15, lizard_eye 13, lizard_skin 12, vampire_tooth 10, jasper_crystal 9, prime_fabric 5, diamond 4 |
  | Jaheira | 50 | chicken 6.0, cow 1.0; bandit_lizard* ×1 | wc 6k mi 48k al 149k | lizard_skin 16, lizard_eye 10, ruby 3, topaz 2, emerald 2 |
  | Viconia | 47 | dryad 1.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 139k wo 5k al 1k | gold_ore 505, lizard_skin 14, lizard_eye 8 |
  | Aerie | 46 | hellhound 2.0, vampire 2.0, yellow_slime 2.0; bandit_lizard* ×1 | mi 16k | vampire_blood 20, vampire_tooth 14, lizard_eye 12, lizard_skin 12, obsidian_battleaxe 1, prospecting_amulet 1, enchanter_pants 1, royal_skeleton_ring 1, ruby 1, emerald 1, topaz 1 |

- **2026-11-29 (the day)** — account counters: a_favored_champion +8, tasks_coins_fan +22, the_planet_thanks_you +67

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 47 | cursed_tree 3.0; cultist_emperor* ×1 | al 52k mi 30k wo 4k | malefic_cloth 4, orc_bone 4, diamond 1 |
  | Imoen | 44 | cursed_tree 6.0, pig 4.0, wolf 2.0, rat 1.0; cultist_emperor* ×1 |  | wolf_bone 14, wolf_hair 12, pig_skin 8, malefic_cloth 2 |
  | Jaheira | 50 | cow 2.0; cultist_emperor* ×1 | mi 96k al 408k wc 116k co 68k wo 1k fi 0k gc 4k jc 9k | gold_ore 282, malefic_cloth 10, cursed_plank 3, prime_fabric 2, ruby 1 |
  | Viconia | 49 | hellhound 8.0, goblin_wolfrider 6.0, dryad 3.0, red_slime 2.0; cultist_emperor* ×1 | wo 2k fi 8k al 3k | malefic_cloth 3 |
  | Aerie | 47 | yellow_slime 2.0 | mi 42k fi 22k | gold_ore 125 |


## Alrick00/Josh — gearcrafting 36→40, 103,900 XP on 2026-11-29 (combat 45)
- 00:00→02:00 36→40 +103900 (wis 445/75): not seen; recycles (account) 85
- **2026-11-26** — account counters: a_favored_champion +15, tasks_coins_fan +6

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cursed_tree 8.0, goblin_priestess 6.0, owlbear 2.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 9k wo 5k fi 0k jc 0k | full_moon_vampire_cape 30, vampire_tooth 24, lizard_skin 9, lizard_eye 9, owlbear_hair 2, vampire_blood 2, priestess_orb 1 |
  | Helena | 38 | imp 17.0, owlbear 2.0; bandit_lizard* ×1 | jc 0k | demoniac_dust 121, imp_tail 109, piece_of_obsidian 29, owlbear_claw 5, lizard_skin 5, lizard_eye 2, owlbear_hair 1 |
  | Josh | 44 | goblin_priestess 6.0, owlbear 2.0; bandit_lizard* ×1 | wo 69k gc 6k fi 0k jc 0k | lizard_eye 10, owlbear_hair 8, priestess_orb 7, lizard_skin 5, owlbear_claw 4 |
  | Thelebos | 40 | chicken 5.0, cursed_tree 4.0, sheep 2.0, cyclops 2.0, owlbear 2.0, imp 1.0; bandit_lizard* ×1 | wo 5k jc 8k al 73k fi 0k | cyclops_eye 41, full_moon_vampire_cape 21, vampire_tooth 12, lizard_eye 11, lizard_skin 11, owlbear_hair 3, owlbear_claw 2, imp_tail 2, demoniac_dust 2, vampire_blood 1 |
  | Astrid | 44 | goblin_priestess 6.0, owlbear 2.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 61k fi 0k jc 0k | lizard_eye 7, lizard_skin 5, priestess_orb 2, owlbear_claw 2 |

- **2026-11-27** — account counters: a_favored_champion +15, tasks_coins_fan +9

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cursed_tree 3.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 96k mi 4k wc 0k | dead_wood 412, sap 44, lizard_eye 8, lizard_skin 7, piece_of_obsidian 7, demon_horn 2 |
  | Helena | 40 | cursed_tree 6.0, goblin_guard 4.0, spider 2.0, ogre 2.0, cyclops 2.0, imp 1.0; bandit_lizard* ×1, demon* ×1 | wo 2k wc 0k | ogre_eye 36, ogre_skin 35, goblin_guard_foot 35, cyclops_eye 17, spider_leg 13, lizard_eye 13, lizard_skin 10, piece_of_obsidian 5, demon_horn 5, gold_knife 1 |
  | Josh | 44 | goblin_guard 1.0; bandit_lizard* ×1, demon* ×1 | wo 118k gc 12k wc 0k | goblin_guard_foot 15, lizard_skin 10, lizard_eye 8, piece_of_obsidian 5, demon_horn 5 |
  | Thelebos | 40 | chicken 16.0; bandit_lizard* ×1 | wo 8k wc 0k | lizard_skin 14, lizard_eye 12, hardwood_plank 11, piece_of_obsidian 7, demon_horn 1, sap 1 |
  | Astrid | 45 | highwayman 2.0, flying_snake 1.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 127k wo 2k wc 7k | snake_hide 79, lizard_skin 16, lizard_eye 4, demon_horn 4, piece_of_obsidian 3 |

- **2026-11-28** — account counters: a_favored_champion +15, tasks_coins_fan +6, the_planet_thanks_you +4

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cow 7.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 46k mi 16k al 0k | dead_wood 212, sap 25, lizard_skin 9, lizard_eye 7 |
  | Helena | 40 | bandit_lizard* ×1 | mi 104k al 0k | lizard_eye 7, lizard_skin 7, gold_fishing_rod 1 |
  | Josh | 45 | imp 2.0, goblin_guard 1.0; bandit_lizard* ×1 | mi 172k al 0k | gold_ore 158, lizard_eye 6, lizard_skin 4, imp_tail 1, demoniac_dust 1 |
  | Thelebos | 41 | chicken 1.0; bandit_lizard* ×1 | mi 139k | gold_ore 447, lizard_eye 10, lizard_skin 7 |
  | Astrid | 45 | flying_snake 1.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 72k al 0k | sap 73, spider_leg 21, lizard_eye 12, lizard_skin 8 |

- **2026-11-29 (the day)** — account counters: a_favored_champion +15, tasks_coins_fan +1, the_planet_thanks_you +85

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 46 | cow 11.0, death_knight 7.0; bandit_lizard* ×1 | wo 9k al 0k | red_cloth 135, lizard_skin 41, lizard_eye 37 |
  | Helena | 41 | vampire 6.0 | mi 96k wo 3k al 0k | gold_ore 187, gold_bar 19, vampire_blood 17, vampire_tooth 14, lizard_eye 6, lizard_skin 2, conjurer_skirt 1, gold_knife 1 |
  | Josh | 45 | bandit_lizard* ×1 | mi 11k gc 104k al 0k | sap 91, lizard_skin 4, lizard_eye 1 |
  | Thelebos | 41 | bandit_lizard* ×1 | mi 66k wo 39k | gold_ore 296, dead_wood 84, sap 13, lizard_eye 5, lizard_skin 4 |
  | Astrid | 45 |  | wo 70k al 0k | gold_ore 477, dead_wood 83, hardwood_plank 40, sap 15, lizard_skin 7, lizard_eye 4 |


## krolov/Karina — gearcrafting 35→38, 82,828 XP on 2026-11-29 (combat 21)
- 00:00→02:00 35→36 +20476 (wis 145/205): not seen; recycles (account) 22
- 08:00→10:00 36→36 +17920 (wis 145/145): L30/15 ingr. ×20 (2 recipes: royal_skeleton_armor, royal_skeleton_pants) — XP divides, the bag silent; recycles (account) 20
- 18:00→20:00 36→38 +44432 (wis 185/185): not seen; recycles (account) ?
- **2026-11-26** — account counters: a_favored_champion +10, making_a_nether_portal/obsidian_bar +48, tasks_coins_fan +4, the_planet_thanks_you +167

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 19 | mushmush 18.0, cow 1.0 | fi 8k mi 27k wc 8k gc 5k jc 33k | gold_bar 51, skeleton_bone 20, vampire_blood 19, dead_wood_plank 19, wolf_bone 19 |
  | Zarina | 46 | goblin_guard 14.0, owlbear 4.0, cursed_tree 1.0; bandit_lizard* ×1 | fi 0k wo 8k mi 5k | goblin_guard_foot 35, lizard_skin 4, lizard_eye 3, owlbear_hair 2, owlbear_claw 1 |
  | Marina | 46 | goblin_guard 6.0, ogre 2.0, death_knight 1.0, wolf 1.0; bandit_lizard* ×1 | fi 44k | goblin_guard_foot 34, ogre_eye 9, wolf_bone 6, wolf_hair 4, ogre_skin 3, lizard_eye 3, lizard_skin 2, gold_platelegs 1, greater_dreadful_staff 1, lizard_skin_armor 1 |
  | Tarina | 46 | goblin_guard 2.0; bandit_lizard* ×1 | mi 77k fi 1k | gold_ore 353, goblin_guard_foot 5 |
  | Darina | 27 | rat 13.0, imp 10.0 | fi 7k | rat_hide 30, imp_tail 29, demoniac_dust 22, gold_ore 4, piece_of_obsidian 1 |

- **2026-11-27** — account counters: a_favored_champion +10, the_planet_thanks_you +133

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 21 | wolf 8.0 | wo 2k jc 86k gc 37k mi 91k wc 16k | gold_ore 274, wolf_hair 19, gold_bar 13, wolf_bone 9 |
  | Zarina | 46 | vampire 4.0; bandit_lizard* ×1, demon* ×1 | mi 43k wo 24k | gold_ore 149, dead_wood 117, vampire_blood 36, vampire_tooth 20, sap 16, lizard_eye 2, lizard_skin 2, demon_horn 1 |
  | Marina | 46 | skeleton 8.0, cyclops 5.0, ogre 4.0, vampire 2.0, wolf 1.0; bandit_lizard* ×1, demon* ×1 | wo 2k | skeleton_bone 85, skeleton_skull 68, cyclops_eye 36, ogre_eye 9, ogre_skin 9, lizard_skin 3, lizard_eye 3, piece_of_obsidian 3, demon_horn 2, vampire_tooth 1 |
  | Tarina | 46 | vampire 4.0, cyclops 3.0; bandit_lizard* ×1, demon* ×1 | mi 53k wo 0k | gold_ore 168, vampire_blood 29, cyclops_eye 26, vampire_tooth 9, lizard_eye 3, lizard_skin 1 |
  | Darina | 28 | vampire 10.0 | wo 1k | gold_ore 408, vampire_blood 21, vampire_tooth 12 |

- **2026-11-28** — account counters: a_favored_champion +13, making_a_nether_portal/obsidian_bar +14, tasks_coins_fan +1, the_planet_thanks_you +106

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 21 |  | mi 81k wc 27k jc 36k gc 50k | gold_ore 182, gold_bar 16, red_cloth 2, demon_horn 2, imp_tail 1 |
  | Zarina | 46 | wolf 2.0, vampire 2.0; bandit_lizard* ×1 | mi 16k al 0k | gold_ore 103, dead_wood 71, sap 36, wolf_bone 18, dead_wood_plank 18, wolf_hair 15, vampire_blood 10, vampire_tooth 4, lizard_eye 2, lizard_skin 2 |
  | Marina | 46 | skeleton 8.0, vampire 6.0, cyclops 3.0, wolf 3.0; bandit_lizard* ×1 | mi 0k fi 0k | skeleton_bone 61, skeleton_skull 38, vampire_blood 36, wolf_hair 29, wolf_bone 17, vampire_tooth 16, sap 8, lizard_skin 3, lizard_eye 2 |
  | Tarina | 46 | vampire 14.0, cyclops 3.0; bandit_lizard* ×1 | mi 30k al 9k | gold_ore 70, vampire_blood 63, vampire_tooth 28, lizard_eye 4, lizard_skin 2 |
  | Darina | 29 | wolf 4.0, skeleton 2.0, cow 2.0 | mi 12k al 4k fi 11k | gold_ore 192, wolf_hair 37, wolf_bone 30, skeleton_skull 7, skeleton_bone 6 |

- **2026-11-29 (the day)** — account counters: a_favored_champion +14, making_a_nether_portal/obsidian_bar +96, tasks_coins_fan +3, the_planet_thanks_you +114

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Karina | 21 |  | wo 2k gc 83k al 3k wc 22k | gold_ore 340 |
  | Zarina | 46 | bandit_lizard* ×1 | mi 3k wo 11k | dead_wood 93, sap 25, lizard_skin 3, lizard_eye 1 |
  | Marina | 46 | skeleton 7.0, wolf 3.0; bandit_lizard* ×1 | wo 2k al 1k fi 23k | skeleton_bone 61, skeleton_skull 42, wolf_hair 8, wolf_bone 4, lizard_skin 3, lizard_eye 1 |
  | Tarina | 46 | vampire 7.0, skeleton 4.0, death_knight 4.0; bandit_lizard* ×1 | mi 24k wo 0k al 10k | gold_ore 242, red_cloth 42, skeleton_bone 40, vampire_blood 24, skeleton_skull 16, vampire_tooth 16, lizard_eye 2, lizard_skin 2 |
  | Darina | 29 | flying_snake 2.0, rat 2.0 | wo 1k al 4k fi 19k | gold_ore 106, rat_hide 5 |


## hunter2/Jaheira — jewelrycrafting 36→40, 144,867 XP on 2026-11-30 (combat 50)
- 10:00→12:00 36→38 +65820 (wis 445/275): L30/18 ingr. ×59 + offering (1 recipes: prospecting_amulet) | L35/20 ingr. ×40 + offering (5 recipes: masterful_necklace, ancestral_talisman, corrupted_stone_amulet, diamond_amulet, malefic_ring) — XP divides, the bag silent; recycles (account) 48
- 20:00→22:00 38→39 +49734 (wis 510/730): not seen; recycles (account) 34
- 22:00→00:00 39→40 +29313 (wis 730/55): not seen; recycles (account) 0
- **2026-11-27** — account counters: a_favored_champion +11, tasks_coins_fan +5

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 46 | cyclops 4.0, vampire 3.0, goblin_guard 2.0, lich 2.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 6k wo 11k fi 16k | cyclops_eye 36, vampire_blood 31, vampire_tooth 21, piece_of_obsidian 6, demon_horn 4, sap 2 |
  | Imoen | 43 | bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 45k mi 5k wc 0k | sap 27, piece_of_obsidian 9, demon_horn 6, gold_platebody 3, lizard_eye 1 |
  | Jaheira | 50 | lich 4.0, cow 3.0; demon* ×1 | wo 101k fi 4k mi 2k wc 8k | dead_wood 280, sap 31, demon_horn 6, piece_of_obsidian 6, topaz 1, ruby 1 |
  | Viconia | 46 | bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 246k mi 7k wc 0k | piece_of_obsidian 6, demon_horn 3, lizard_skin 1 |
  | Aerie | 46 | lich 4.0, wolf 2.0, goblin_guard 2.0; bandit_lizard* ×1, demon* ×1 | wo 62k fi 4k wc 0k | dead_wood 131, sap 21, wolf_hair 12, goblin_guard_foot 6, wolf_bone 5, sapphire_amulet 5, demon_horn 3, piece_of_obsidian 2, lizard_skin 1, lizard_eye 1 |

- **2026-11-28** — account counters: a_favored_champion +13, tasks_coins_fan +8, the_planet_thanks_you +49

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 47 | chicken 8.0, vampire 1.0; bandit_lizard* ×1, strange_rocks* ×1 | al 34k mi 16k | lizard_skin 9, lizard_eye 4 |
  | Imoen | 43 | vampire 4.0, yellow_slime 2.0, rat 1.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 31k al 13k | gold_ore 179, vampire_blood 24, rat_hide 15, lizard_eye 13, lizard_skin 12, vampire_tooth 10, jasper_crystal 9, prime_fabric 5, diamond 4 |
  | Jaheira | 50 | chicken 6.0, cow 1.0; bandit_lizard* ×1 | wc 6k mi 48k al 149k | lizard_skin 16, lizard_eye 10, ruby 3, topaz 2, emerald 2 |
  | Viconia | 47 | dryad 1.0; bandit_lizard* ×1, strange_rocks* ×1 | mi 139k wo 5k al 1k | gold_ore 505, lizard_skin 14, lizard_eye 8 |
  | Aerie | 46 | hellhound 2.0, vampire 2.0, yellow_slime 2.0; bandit_lizard* ×1 | mi 16k | vampire_blood 20, vampire_tooth 14, lizard_eye 12, lizard_skin 12, obsidian_battleaxe 1, prospecting_amulet 1, enchanter_pants 1, royal_skeleton_ring 1, ruby 1, emerald 1, topaz 1 |

- **2026-11-29** — account counters: a_favored_champion +8, tasks_coins_fan +22, the_planet_thanks_you +67

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 47 | cursed_tree 3.0; cultist_emperor* ×1 | al 52k mi 30k wo 4k | malefic_cloth 4, orc_bone 4, diamond 1 |
  | Imoen | 44 | cursed_tree 6.0, pig 4.0, wolf 2.0, rat 1.0; cultist_emperor* ×1 |  | wolf_bone 14, wolf_hair 12, pig_skin 8, malefic_cloth 2 |
  | Jaheira | 50 | cow 2.0; cultist_emperor* ×1 | mi 96k al 408k wc 116k co 68k wo 1k fi 0k gc 4k jc 9k | gold_ore 282, malefic_cloth 10, cursed_plank 3, prime_fabric 2, ruby 1 |
  | Viconia | 49 | hellhound 8.0, goblin_wolfrider 6.0, dryad 3.0, red_slime 2.0; cultist_emperor* ×1 | wo 2k fi 8k al 3k | malefic_cloth 3 |
  | Aerie | 47 | yellow_slime 2.0 | mi 42k fi 22k | gold_ore 125 |

- **2026-11-30 (the day)** — account counters: a_favored_champion +10, tasks_coins_fan +9, the_planet_thanks_you +82

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Pablo | 48 | cursed_tree 2.0, cultist_alchemist 2.0 | fi 39k mi 85k jc 0k |  |
  | Imoen | 44 | pig 2.0, cultist_acolyte 1.0 | jc 0k | pig_skin 26, cursed_book 9, corrupted_stone 7 |
  | Jaheira | 50 | bat 2.0, rosenblood 1.0 | mi 50k wo 5k co 16k fi 1k jc 145k gc 84k | gold_ore 278, obsidian_bar 2 |
  | Viconia | 49 | cursed_tree 4.0, spider 2.0, bat 2.0, rosenblood 1.0 | wo 5k fi 11k mi 78k jc 0k | diamond 1 |
  | Aerie | 47 | bat 2.0, rosenblood 1.0 | wo 13k fi 36k mi 36k jc 0k | gold_ore 177, red_cloth 9 |


## Alrick00/Astrid — weaponcrafting 35→40, 143,362 XP on 2026-11-30 (combat 46)
- 02:00→04:00 35→40 +142186 (wis 25/25): not seen; recycles (account) 109
- 08:00→10:00 40→40 +1176 (wis 25/25): L40/20 ingr. ×1 (8 recipes: mithril_gloves, mithril_axe, mithril_pickaxe, mithril_fishing_rod, bloodblade, mithril_sword, …) — XP divides, the bag silent; recycles (account) 0
- **2026-11-27** — account counters: a_favored_champion +15, tasks_coins_fan +9

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cursed_tree 3.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | wo 96k mi 4k wc 0k | dead_wood 412, sap 44, lizard_eye 8, lizard_skin 7, piece_of_obsidian 7, demon_horn 2 |
  | Helena | 40 | cursed_tree 6.0, goblin_guard 4.0, spider 2.0, ogre 2.0, cyclops 2.0, imp 1.0; bandit_lizard* ×1, demon* ×1 | wo 2k wc 0k | ogre_eye 36, ogre_skin 35, goblin_guard_foot 35, cyclops_eye 17, spider_leg 13, lizard_eye 13, lizard_skin 10, piece_of_obsidian 5, demon_horn 5, gold_knife 1 |
  | Josh | 44 | goblin_guard 1.0; bandit_lizard* ×1, demon* ×1 | wo 118k gc 12k wc 0k | goblin_guard_foot 15, lizard_skin 10, lizard_eye 8, piece_of_obsidian 5, demon_horn 5 |
  | Thelebos | 40 | chicken 16.0; bandit_lizard* ×1 | wo 8k wc 0k | lizard_skin 14, lizard_eye 12, hardwood_plank 11, piece_of_obsidian 7, demon_horn 1, sap 1 |
  | Astrid | 45 | highwayman 2.0, flying_snake 1.0; bandit_lizard* ×1, demon* ×1, strange_rocks* ×1 | mi 127k wo 2k wc 7k | snake_hide 79, lizard_skin 16, lizard_eye 4, demon_horn 4, piece_of_obsidian 3 |

- **2026-11-28** — account counters: a_favored_champion +15, tasks_coins_fan +6, the_planet_thanks_you +4

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cow 7.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 46k mi 16k al 0k | dead_wood 212, sap 25, lizard_skin 9, lizard_eye 7 |
  | Helena | 40 | bandit_lizard* ×1 | mi 104k al 0k | lizard_eye 7, lizard_skin 7, gold_fishing_rod 1 |
  | Josh | 45 | imp 2.0, goblin_guard 1.0; bandit_lizard* ×1 | mi 172k al 0k | gold_ore 158, lizard_eye 6, lizard_skin 4, imp_tail 1, demoniac_dust 1 |
  | Thelebos | 41 | chicken 1.0; bandit_lizard* ×1 | mi 139k | gold_ore 447, lizard_eye 10, lizard_skin 7 |
  | Astrid | 45 | flying_snake 1.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 72k al 0k | sap 73, spider_leg 21, lizard_eye 12, lizard_skin 8 |

- **2026-11-29** — account counters: a_favored_champion +15, tasks_coins_fan +1, the_planet_thanks_you +85

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 46 | cow 11.0, death_knight 7.0; bandit_lizard* ×1 | wo 9k al 0k | red_cloth 135, lizard_skin 41, lizard_eye 37 |
  | Helena | 41 | vampire 6.0 | mi 96k wo 3k al 0k | gold_ore 187, gold_bar 19, vampire_blood 17, vampire_tooth 14, lizard_eye 6, lizard_skin 2, conjurer_skirt 1, gold_knife 1 |
  | Josh | 45 | bandit_lizard* ×1 | mi 11k gc 104k al 0k | sap 91, lizard_skin 4, lizard_eye 1 |
  | Thelebos | 41 | bandit_lizard* ×1 | mi 66k wo 39k | gold_ore 296, dead_wood 84, sap 13, lizard_eye 5, lizard_skin 4 |
  | Astrid | 45 |  | wo 70k al 0k | gold_ore 477, dead_wood 83, hardwood_plank 40, sap 15, lizard_skin 7, lizard_eye 4 |

- **2026-11-30 (the day)** — account counters: a_favored_champion +15, making_a_nether_portal/obsidian_bar +52, tasks_coins_fan +11, the_planet_thanks_you +116

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 47 | goblin_guard 4.0, hellhound 4.0, death_knight 3.0, orc 3.0, cow 2.0, cursed_tree 2.0 | wo 4k mi 2k jc 0k co 0k | orc_bone 21, goblin_guard_foot 16 |
  | Helena | 41 | vampire 2.0 | mi 29k jc 0k | gold_bar 19, gold_knife 2, gold_fishing_rod 1 |
  | Josh | 45 | goblin_wolfrider 3.0, vampire 2.0, cultist_acolyte 2.0 | gc 12k mi 3k jc 0k co 0k | sap 13, cursed_book 9, corrupted_stone 8 |
  | Thelebos | 41 | owlbear 3.0, vampire 2.0, rat 2.0 | mi 51k wo 4k jc 10k co 0k | gold_ore 243, owlbear_claw 21, owlbear_hair 20, rat_hide 12 |
  | Astrid | 46 | cultist_acolyte 5.0, vampire 2.0 | wc 143k wo 1k jc 0k co 1k | gold_ore 172, corrupted_stone 44, cursed_book 14, strangold_bar 12, full_moon_vampire_cape 1 |


## Alrick00/Thelebos — jewelrycrafting 36→40, 115,692 XP on 2026-12-01 (combat 41)
- 02:00→04:00 36→40 +115692 (wis 25/25): not seen; recycles (account) 92
- **2026-11-28** — account counters: a_favored_champion +15, tasks_coins_fan +6, the_planet_thanks_you +4

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 45 | cow 7.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 46k mi 16k al 0k | dead_wood 212, sap 25, lizard_skin 9, lizard_eye 7 |
  | Helena | 40 | bandit_lizard* ×1 | mi 104k al 0k | lizard_eye 7, lizard_skin 7, gold_fishing_rod 1 |
  | Josh | 45 | imp 2.0, goblin_guard 1.0; bandit_lizard* ×1 | mi 172k al 0k | gold_ore 158, lizard_eye 6, lizard_skin 4, imp_tail 1, demoniac_dust 1 |
  | Thelebos | 41 | chicken 1.0; bandit_lizard* ×1 | mi 139k | gold_ore 447, lizard_eye 10, lizard_skin 7 |
  | Astrid | 45 | flying_snake 1.0; bandit_lizard* ×1, strange_rocks* ×1 | wo 72k al 0k | sap 73, spider_leg 21, lizard_eye 12, lizard_skin 8 |

- **2026-11-29** — account counters: a_favored_champion +15, tasks_coins_fan +1, the_planet_thanks_you +85

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 46 | cow 11.0, death_knight 7.0; bandit_lizard* ×1 | wo 9k al 0k | red_cloth 135, lizard_skin 41, lizard_eye 37 |
  | Helena | 41 | vampire 6.0 | mi 96k wo 3k al 0k | gold_ore 187, gold_bar 19, vampire_blood 17, vampire_tooth 14, lizard_eye 6, lizard_skin 2, conjurer_skirt 1, gold_knife 1 |
  | Josh | 45 | bandit_lizard* ×1 | mi 11k gc 104k al 0k | sap 91, lizard_skin 4, lizard_eye 1 |
  | Thelebos | 41 | bandit_lizard* ×1 | mi 66k wo 39k | gold_ore 296, dead_wood 84, sap 13, lizard_eye 5, lizard_skin 4 |
  | Astrid | 45 |  | wo 70k al 0k | gold_ore 477, dead_wood 83, hardwood_plank 40, sap 15, lizard_skin 7, lizard_eye 4 |

- **2026-11-30** — account counters: a_favored_champion +15, making_a_nether_portal/obsidian_bar +52, tasks_coins_fan +11, the_planet_thanks_you +116

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 47 | goblin_guard 4.0, hellhound 4.0, death_knight 3.0, orc 3.0, cow 2.0, cursed_tree 2.0 | wo 4k mi 2k jc 0k co 0k | orc_bone 21, goblin_guard_foot 16 |
  | Helena | 41 | vampire 2.0 | mi 29k jc 0k | gold_bar 19, gold_knife 2, gold_fishing_rod 1 |
  | Josh | 45 | goblin_wolfrider 3.0, vampire 2.0, cultist_acolyte 2.0 | gc 12k mi 3k jc 0k co 0k | sap 13, cursed_book 9, corrupted_stone 8 |
  | Thelebos | 41 | owlbear 3.0, vampire 2.0, rat 2.0 | mi 51k wo 4k jc 10k co 0k | gold_ore 243, owlbear_claw 21, owlbear_hair 20, rat_hide 12 |
  | Astrid | 46 | cultist_acolyte 5.0, vampire 2.0 | wc 143k wo 1k jc 0k co 1k | gold_ore 172, corrupted_stone 44, cursed_book 14, strangold_bar 12, full_moon_vampire_cape 1 |

- **2026-12-01 (the day)** — account counters: making_a_nether_portal/obsidian_bar +18, tasks_coins_fan +13, the_planet_thanks_you +92

  | character | cb | hours by monster | XP | bag in (gear materials/products) |
  |---|---|---|---|---|
  | Alrick | 48 | hellhound 5.0, orc 3.0, bat 2.0; strange_rocks* ×1 | mi 4k | orc_bone 12 |
  | Helena | 41 | strange_rocks* ×1 | mi 2k | gold_knife 1 |
  | Josh | 47 | hellhound 5.0, mushmush 2.0, goblin_wolfrider 1.0; strange_rocks* ×1 | mi 6k gc 3k |  |
  | Thelebos | 41 | imp 3.0, spider 2.0, highwayman 2.0, rat 2.0, owlbear 1.0; strange_rocks* ×1 | jc 116k mi 4k | spider_leg 39, imp_tail 11, demoniac_dust 9, rat_hide 8, piece_of_obsidian 4 |
  | Astrid | 46 | cursed_tree 5.0, death_knight 4.0, cultist_acolyte 1.0; strange_rocks* ×1 | wc 4k | red_cloth 42, goblin_guard_foot 4, corrupted_stone 3, astralyte_crystal 2 |

