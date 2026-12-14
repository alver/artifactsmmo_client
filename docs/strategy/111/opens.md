# 111 D — what opens, in order; E — the gems

Written by `docs/strategy/111/opens.mts` from the live World of 2026-12-14T16:53:15.873Z (`world.json`), C's solves with the belt (`fights.json`, `kit.mts`: Air Boost Potion, Air Res Potion, Earth Boost Potion, Earth Res Potion, Enhanced Health Potion, Fire Boost Potion, Fire Res Potion, Greater Health Potion, Health Boost Potion, Health Potion, Minor Health Potion, Small Health Potion, Water Boost Potion, Water Res Potion), the journal's spawns since 2026-11-21 (23.2 days) and the forward roads, 21 days from the copy: with F's lines road-f2.jsonl (done, 86 → 118 points) beside road-base.jsonl (86 → 115). The method in the script's header; **fighter-h**: the fighters' hours (an event's: the spawns' hours of each fighter in it); **done**: an event's by the journal's rate of spawns, the rest by the road where it plays them.

## D.1 The achievements behind A's monsters, by points an hour

| # | achievement (points) | counters today | the work with the belt | fighter-h | potions (their chain, h: the field and the brew) | done: spawns · road | pts/h (fighter-h + chain h) | 106 A: pts/h (h counted) | with the Skull and Crown: fighter-h + chain h · done |
|---|---|---|---|---|---|---|---|---|---|
| 1 | the_worm_turns (3) | kill duskworm 0/1 | combat_kill duskworm 1: Duskworm: held · First+Fifth+Fourth 91.3% · 827 fighter-s a win (an event's boss: its hours as if always up) | 0.2 | 1 Water Res Potion, 24 Small Health Potion, 42 Health Splash Potion, 0 Enhanced Health Potion, 1 Health Boost Potion (3.1) | — · — | 0.90 | 0.232 (12.9 h) | 0.2 + 2.4 · — |
| 2 | around_the_world (5) | kill king_slime 1/1; kill lich 1/1; kill goblin_priestess 1/1; kill rosenblood 1/1; kill duskworm 0/1; kill sandwhisper_empress 0/1 | combat_kill duskworm 1: Duskworm: held · First+Fifth+Fourth 91.3% · 827 fighter-s a win (an event's boss: its hours as if always up)<br>combat_kill sandwhisper_empress 1: Sandwhisper Empress: fifty · First+Fifth+Second@50 98.5% · 6311 fighter-s a win | 2.0 | 1 Water Res Potion, 24 Small Health Potion, 46 Health Splash Potion, 17 Enhanced Health Potion, 2 Health Boost Potion, 9 Greater Health Potion, 1 Earth Boost Potion (7.2) | — · — | 0.54 | — (∞ h) | 1.5 + 5.8 · — |
| 3 | sands_of_power (3) | kill sandwhisper_empress 0/1 | combat_kill sandwhisper_empress 1: Sandwhisper Empress: fifty · First+Fifth+Second@50 98.5% · 6311 fighter-s a win | 1.8 | 17 Enhanced Health Potion, 9 Greater Health Potion, 3 Health Splash Potion, 1 Health Boost Potion, 1 Earth Boost Potion (4.1) | — · — | 0.51 | — (∞ h) | 1.3 + 3.4 · — |
| 4 | eat_the_forbidden_fruit (3) | use corrupted_fruit 0/100 | use corrupted_fruit 100: 51 Corrupted Gem banked; the rest: 49 Corrupted Gem (Corrupted Ogre 1/75, 15.7 h); eaten by 110's food path | 15.7 | none (0.0) | — · 12-16 | 0.19 | — (— h) | 3.0 + 0.0 · — |
| 5 | magic_power (3) | crafting magic_shield 0/1 | craft magic_shield: gearcrafting 50; 3 Desert Scorpion Carapace (Desert Scorpion 1/10, 58.3 h), 2 Fennec Ear (Fennec 1/16, 48.3 h), 2 Alexandrite Stone (Adamantite Rocks, 2.5 h), 4 Grimlet Bone (Grimlet 1/12, 4.7 h) (its kills at the planner's price: fighters and potions) | 113.8 | none (0.0) | — · — | 0.03 | — (— h) | 96.6 + 0.0 · — |
| 6 | welcome_to_hell (3) | crafting hell_reaper 0/1 | craft hell_reaper: weaponcrafting 45; 36 Mithril Ore (Mithril Rocks, 0.2 h), 4 Efreet Cloth (Efreet Sultan 1/10, 35.2 h), 24 Page from Hell (Grimlet 1/40, 140.5 h), 5 Grimlet Bone (Grimlet 1/12, 5.9 h) (its kills at the planner's price: fighters and potions) | 181.8 | none (0.0) | — · — | 0.02 | — (— h) | 47.8 + 0.0 · — |
| 7 | corruption_eradicator (4) | drop corrupted_gem 51/800 | combat_drop corrupted_gem 749: Grimlet 100%: First 38/h + Fifth 35/h × 1.00 h a spawn = 73 a spawn; 8 spawns in 23.2 days (0.34 a day) → 26 spawns (2.5 kills a unit) | 52.0 | 1873 Health Boost Potion (224.4) | 02-28 · — | 0.01 | 0.010 (399 h) | 50.0 + 0.0 · 02-25 |
| 8 | king_of_the_sun (5) | kill sonnengott 0/100 | combat_kill sonnengott 100: Sonnengott: fifty · First+Fifth+Second 99.8% · 656 fighter-s a win | 18.2 | 100 Fire Res Potion, 1165 Enhanced Health Potion, 4290 Health Splash Potion, 47 Greater Health Potion (447.2) | — · — | 0.01 | — (∞ h) | ∞ + 0.0 · — |
| 9 | heartbound (3) | crafting heart_amulet 0/1 | craft heart_amulet: jewelrycrafting 50; 3 Grimlet Bone (Grimlet 1/12, 3.5 h), 3 Duskworm Skin (Duskworm 1/10, 286.6 h), 3 Golden Dust (Sandwarden 1/10, 68.9 h) (its kills at the planner's price: fighters and potions) | 359.1 | none (0.0) | — · — | 0.01 | — (— h) | 284.6 + 0.0 · — |
| 10 | closing_the_gate (4) | kill demon 500/500; kill imp 500/500; kill efreet_sultan 0/500; kill grimlet 0/500 | combat_kill efreet_sultan 500: Efreet Sultan 95%: First 40/h + Fifth 46/h × 1.00 h a spawn = 86 a spawn; 13 spawns in 23.2 days (0.56 a day) → 6 spawns<br>combat_kill grimlet 500: Grimlet 100%: First 38/h + Fifth 35/h × 1.00 h a spawn = 73 a spawn; 8 spawns in 23.2 days (0.34 a day) → 7 spawns | 26.0 | 1026 Health Boost Potion, 6842 Minor Health Potion (487.0) | 01-04 · — | 0.01 | — (113 h) | 26.0 + 275.6 · 01-04 |
| 11 | carnivore (2) | use cooked_chicken 100/100; use cooked_beef 100/100; use cooked_wolf_meat 100/100; use cooked_rat_meat 100/100; use cooked_hellhound_meat 100/100; use cooked_desert_scorpion_meat 0/100 | use cooked_desert_scorpion_meat 100: the rest: 100 Desert Scorpion Meat (Solar Desert Scorpion 1/1, 272.4 h); eaten by 110's food path | 272.5 | none (0.0) | — · — | 0.01 | — (— h) | 240.7 + 0.0 · — |
| 12 | a_peaceful_island (4) | kill sandwarden 0/250; kill desert_scorpion 0/250; kill sand_snake 0/250; kill dusk_beetle 0/250 | combat_kill sandwarden 250: Sandwarden: held · First alone 100% · 80 fighter-s a win; the crafted kit (fifty: Desert Whip, Adamantite Shield, Adamantite Mask, Skullforged Armor, Skullforged Pants, Adamantite Boots, Dust Amulet): 2519.4 h of pieces, then 585 s and 0.75 h of potions a win → 2747.8 h<br>combat_kill desert_scorpion 250: Desert Scorpion: held · First alone 100% · 76 fighter-s a win; the crafted kit (today: Hell Reaper, Demoniac Shield, Darkforged Helmet, Wrathpants): 330.7 h of pieces, then 56 s and 1.21 h of potions a win → 637.9 h<br>combat_kill sand_snake 250: Sand Snake: held · First alone 100% · 62 fighter-s a win; the crafted kit (today: Hell Reaper, Darkforged Shield, Darkforged Plate, Sand Snakeskin Boots): 322.5 h of pieces, then 42 s and 0.12 h of potions a win → 355.4 h<br>combat_kill dusk_beetle 250: Dusk Beetle: held · First alone 100% · 83 fighter-s a win | 20.8 | 9750 Enhanced Health Potion, 250 Air Boost Potion, 250 Health Boost Potion (1534.2) | — · — | 0.00 | — (∞ h) | 76.8 + 1193.8 · — |
| 13 | secrets_in_the_sand (5) | drop codex_page 0/24 | combat_drop codex_page 24: Sandwhisper Empress: fifty · First+Fifth+Second@50 98.5% · 6311 fighter-s a win · 50.0 kills a unit | 2103.8 | 20065 Enhanced Health Potion, 11050 Greater Health Potion, 4179 Health Splash Potion, 1218 Health Boost Potion, 1218 Earth Boost Potion (4908.4) | — · — | 0.00 | — (∞ h) | 1506.8 + 4061.4 · — |
| 14 | coin_collector (4) | drop sandwhisper_coin 0/500 | combat_drop sandwhisper_coin 500: Sandwhisper Empress: fifty · First+Fifth+Second@50 98.5% · 6311 fighter-s a win · 3.3 kills a unit | 2921.9 | 27868 Enhanced Health Potion, 15347 Greater Health Potion, 5804 Health Splash Potion, 1692 Health Boost Potion, 1692 Earth Boost Potion (6817.2) | — · — | 0.00 | — (∞ h) | 2092.7 + 5640.8 · — |
| 15 | draconic_harvest (4) | drop dragon_bone 0/250; drop baby_red_dragon_scale 0/100; drop red_dragon_scale 0/100 | combat_drop dragon_bone 250: Baby Red Dragon: held · First alone 100% · 96 fighter-s a win · 20.0 kills a unit; the crafted kit (today: Hell Staff, Demoniac Shield, Greater Sapphire Amulet): 302.2 h of pieces, then 66 s and 0.88 h of potions a win → 4784.1 h (**cheaper**)<br>combat_drop baby_red_dragon_scale 100: Baby Red Dragon: held · First alone 100% · 96 fighter-s a win · 10.0 kills a unit; the crafted kit (today: Hell Staff, Demoniac Shield, Greater Sapphire Amulet): 302.2 h of pieces, then 66 s and 0.88 h of potions a win → 1198.6 h (**cheaper**)<br>combat_drop red_dragon_scale 100: Red Dragon 100%: First 33/h + Fifth 24/h × 1.00 h a spawn = 57 a spawn; 17 spawns in 23.2 days (0.73 a day) → 18 spawns (10.0 kills a unit); the crafted kit (today: Hell Staff, Demoniac Shield, Greater Sapphire Amulet): 302.2 h of pieces, then 77 s and 2.08 h of potions a win → 2404.7 h (**cheaper**) | 195.2 | 85000 Enhanced Health Potion, 6000 Health Boost Potion, 8000 Greater Health Potion (14591.9) | 01-08 · — | 0.00 | — (∞ h) | 186.5 + 13302.4 · 01-06 |

## D.2 The efreet first

- **The fight**: the efreet held · First alone 95%, 90 fighter-s and 0.85 h of potions a win (1 Health Boost Potion, 13 Minor Health Potion); the grimlet held · First alone 100%, 96 fighter-s and 0.12 h of potions a win (1 Health Boost Potion). Fighters alone at the efreet: First 40 kills an hour, Fifth 46 kills an hour; at the grimlet: First 38, Fifth 35 (the fight and the rest; the walk to the portal left out). No crafted kit at the efreet is makeable (C.3: the Bow from Hell's Fire Dust, the fifty's Medic Armor).
- **Its spawns**: portal_efreet_sultan 13 in 23.2 days (0.56 a day, 1.00 h each); corrupted_portal 8 (0.34 a day, 1.00 h). The board (A): the efreet's known rows' best 103 kills a spawn-hour (Fox___/Fox_2), median 29.
- **welcome_to_hell 3 — the Hell Reaper**: 36 Mithril Ore: Mithril Rocks (mining 40; Fourth) (0.2 h); 4 Efreet Cloth: Efreet Sultan 1/10 (held: First alone 95%, event) (35.2 h); 24 Page from Hell: Grimlet 1/40 (held: First alone 100%, event) or Efreet Sultan 1/50 (held: First alone 95%, event) (140.5 h); 5 Grimlet Bone: Grimlet 1/12 (held: First alone 100%, event) (5.9 h); from the bank 7 Mithril Bar, 4 Mithril Ore, 3 Broken Sword. The Book from Hell is the Archaeologist's for 24 Pages from Hell (the efreet 1 in 50, the grimlet 1 in 40) — and closing_the_gate's reward.
- **closing_the_gate 4 — its four counters**: kill demon 500/500; kill imp 500/500; kill efreet_sultan 0/500; kill grimlet 0/500; combat_kill efreet_sultan 500: Efreet Sultan 95%: First 40/h + Fifth 46/h × 1.00 h a spawn = 86 a spawn; 13 spawns in 23.2 days (0.56 a day) → 6 spawns; combat_kill grimlet 500: Grimlet 100%: First 38/h + Fifth 35/h × 1.00 h a spawn = 73 a spawn; 8 spawns in 23.2 days (0.34 a day) → 7 spawns.
- **What the cloth opens after it**: Mesh Legs Armor (gearcrafting 45, 3 cloth), Mesh Armor (gearcrafting 45, 3 cloth), Demoniac Dagger (weaponcrafting 45, 3 cloth), Hell Staff (weaponcrafting 45, 2 cloth), Bow from Hell (weaponcrafting 45, 3 cloth), Hell Ring (jewelrycrafting 45, 2 cloth), Hell Reaper (weaponcrafting 45, 4 cloth), Hell Armor (gearcrafting 45, 3 cloth), Vital Boots (gearcrafting 50, 3 cloth), Adamantite Gloves (weaponcrafting 50, 4 cloth), Adamantite Pickaxe (weaponcrafting 50, 4 cloth), Desert Whip (weaponcrafting 50, 3 cloth). The Bow from Hell's other leaves: 10 Fire Dust: Flameche 1/20 (locked (best 0%)); 24 Page from Hell: Grimlet 1/40 (held: First alone 100%, event).

## D.3 The forward roads (110's model, 21 days from the copy)

With F's lines (`road.mts` LIST: {"achievements":["closing_the_gate","welcome_to_hell","eat_the_forbidden_fruit"],"alone":{"sea_marauder":["greater_health_potion"],"efreet_sultan":["enhanced_health_potion","health_boost_potion","minor_health_potion"],"grimlet":["enhanced_health_potion","health_boost_potion"]}}) beside the stage as it stands. The model has no market and no live events: a spawn is a calendar (`events.ts sharesOf`: a member's share is the seconds its take pays at a spawn over the mean gap between spawns). A road that also listed a_peaceful_island, draconic_harvest, corruption_eradicator, magic_power, heartbound and carnivore with `alone` for all of A's monsters (and the minor and enhanced health potions in `potions`) ended at 115 points, as the base: none of their kills in 21 days, 513 grimlets and 89 efreets.

| day | 12-14 | 12-15 | 12-16 | 12-17 | 12-18 | 12-19 | 12-20 | 12-21 | 12-22 | 12-23 | 12-24 | 12-25 | 12-26 | 12-27 | 12-28 | 12-29 | 12-30 | 12-31 | 01-01 | 01-02 | 01-03 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| points, F's lines | 86 | 89 | 92 | 94 | 99 | 99 | 103 | 103 | 108 | 108 | 108 | 108 | 109 | 109 | 109 | 114 | 114 | 114 | 114 | 114 | 118 |
| points, base | 86 | 89 | 89 | 89 | 93 | 93 | 97 | 100 | 105 | 105 | 106 | 106 | 106 | 111 | 111 | 111 | 111 | 111 | 111 | 111 | 115 |

| work | F's lines: hours · units | base: hours · units |
|---|---|---|
| brew health_boost_potion | 3.5 · 2700 | — |
| brew health_potion | 2.4 · 1978 | — |
| brew small_health_potion | 0.1 · 100 | — |
| kill corrupted_ogre | 0.0 · 810 | — |
| kill efreet_sultan | 0.0 · 91 | — |
| kill grimlet | 0.0 · 520 | — |

Completed in the road with F's lines: gourmet_chef 12-15, eat_the_forbidden_fruit 12-16, master_miner 12-17, adamantite_mastery 12-18, the_planet_thanks_you 12-18, its_malefic 12-20, strange_miner 12-22, shining_secrets 12-22, pearl_fisher 12-26, tasks_coins_fan 12-29, a_favored_champion 01-03; in the base road: gourmet_chef 12-15, the_planet_thanks_you 12-18, its_malefic 12-20, master_miner 12-21, adamantite_mastery 12-21, shining_secrets 12-22, strange_miner 12-22, pearl_fisher 12-24, tasks_coins_fan 12-27, a_favored_champion 01-03.

## E — the gems

- **Banked**: 51. corruption_eradicator counts drops (51/800), so spending them moves nothing there.
- **Income**: the grimlet 0.40 a kill (1 in 5, 1–3); a corrupted_portal spawn with First and Fifth ≈ 73 kills ≈ 29 gems, 0.34 spawns a day → ≈ 71 a week; the corrupted ogre 0.02 a kill (0.73 spawns a day), the owlbear 0.03 (0.78). closing_the_gate's 500 grimlets bring ≈ 200 gems.
- **The fruit on the market** (logs/market/): 49 reads hold the code; never on sale, a buy order at 300. The Cultist Wizard (2, 13) sells it for one gem.

### The Skull and the Crown in C's sets

First alone in the belt's held set (C.2), the Skull in place of its weakest artifact, the Crown in place of its helmet, then both swapped: p · fighter-s a win + the potions' chain a win.

| monster | the belt's set | + the Skull | + the Crown | + both |
|---|---|---|---|---|
| Efreet Sultan | 95% · 90 s + 0.85 h | 98.3% · 83 s + 0.77 h | 100% · 78 s + 0.65 h | 100% · 74 s + 0.60 h |
| Grimlet | 100% · 96 s + 0.12 h | 100% · 96 s + 0.12 h | 100% · 93 s + 0.12 h | 100% · 92 s + 0.12 h |
| Sand Snake | 100% · 62 s + 0.88 h | 100% · 62 s + 0.88 h | 100% · 58 s + 0.73 h | 100% · 58 s + 0.73 h |
| Dusk Beetle | 100% · 83 s + 1.06 h | 100% · 83 s + 1.06 h | 100% · 83 s + 0.91 h | 100% · 83 s + 0.91 h |
| Sandwarden | 100% · 80 s + 2.27 h | 100% · 80 s + 2.27 h | 100% · 76 s + 1.97 h | 100% · 77 s + 1.97 h |
| Desert Scorpion | 100% · 76 s + 1.92 h | 100% · 76 s + 1.92 h | 100% · 76 s + 1.92 h | 100% · 72 s + 1.77 h |
| Solar Desert Scorpion | 100% · 92 s + 2.70 h | 100% · 88 s + 2.70 h | 100% · 89 s + 2.70 h | 100% · 84 s + 2.55 h |
| Baby Red Dragon | 100% · 96 s + 1.79 h | 100% · 96 s + 1.79 h | 100% · 96 s + 1.79 h | 100% · 92 s + 1.64 h |
| Red Dragon | 100% · 108 s + 3.86 h | 99.5% · 104 s + 3.61 h | 99.5% · 104 s + 3.64 h | 99.5% · 100 s + 3.48 h |
| Fennec | 100% · 80 s + 2.24 h | 99.3% · 76 s + 2.11 h | 100% · 76 s + 2.09 h | 100% · 76 s + 2.09 h |

| use | gems | what it brings | closing_the_gate's 500 + 500 (First's swap; Fifth as solved) |
|---|---|---|---|
| — (the belt) | — | — | Efreet Sultan 6 spawns, 12-25, 427.0 h of potions; Grimlet 7 spawns, 01-04, 59.9 h of potions |
| 100 Corrupted Fruit | 100 (the achievement gives 50 back: 50 net) | eat_the_forbidden_fruit 3 points, 5,000 gold, 50 gems; a fruit heals 800 (a food) | — |
| a Corrupted Skull | 75 | +8% critical strike (an artifact) | Efreet Sultan 6 spawns, 12-25, 385.8 h of potions; Grimlet 7 spawns, 01-04, 59.9 h of potions |
| a Corrupted Crown | 220 | +350 HP, +26 damage, res 5 (a helmet) | Efreet Sultan 6 spawns, 12-25, 325.9 h of potions; Grimlet 7 spawns, 01-04, 59.9 h of potions |
| both | 295 | — | Efreet Sultan 6 spawns, 12-25, 299.3 h of potions; Grimlet 7 spawns, 01-04, 59.9 h of potions |

## F — the stage's lines the chat would write (not written here)

Stage 5's lists plus these; `pieces` only on Alex's word on the gems (E).

```json
{ "achievements": [ "closing_the_gate", "welcome_to_hell", "eat_the_forbidden_fruit" ], "alone": { "sea_marauder": [ "greater_health_potion" ], "efreet_sultan": [ "enhanced_health_potion", "health_boost_potion", "minor_health_potion" ], "grimlet": [ "enhanced_health_potion", "health_boost_potion" ] }, "potions": "as it stands (the minor and enhanced health potions are off it: a fight alone may drink them)", "pieces": [ "corrupted_skull", "corrupted_crown" ], "buy": "none" }
```
