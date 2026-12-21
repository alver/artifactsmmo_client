# 121 E — the weapons' road: the level-45/50 pieces, what each changes, the order of making

The fights: `fights.mts` on today's World (12-21 13:28 UTC), the planner's own solve — alone `reach.ts fightRec` (First;
Fifth and Second give the same rows: three 50s), a boss `party.ts partyPlan` "held" — with the board's belt (111's 14
restore, boost and res potions, 100 of each banked and named by `alone`) and the kit's pieces banked (one copy; the
empress's kits three). A cell: **p · the potions' chain a win in hours** (`xp.ts potionSec`: each ingredient's field
seconds, the egg 480 s of a Greater Health's 884; what the bank holds 100 runs of — the 4,791 glowstem — is free), and at
a boss the sim's damage a fight (`PartyPlan.dmg`; 114 read the sim's damage at 0.55 of the board's). Every row is
`fights.json`; the tables are `tables.mjs`. The search is not monotone (114 C): a kit that adds pieces can solve worse
(the `hell` kit, `f45`); read a row as what the planner would pick, not the best set there is.

## E.1 The candidates, their leaves and the fights behind them

A shell is ~8 beetle kills (1 in 12, 1–2 a drop), a golden dust 10 sandwardens, an efreet cloth 10 efreets, a skull or
a skin ~3.3 Duskworm trio wins (1 in 10 a member's roll). "today": held gear with the belt.

| piece (craft) | kind | leaves not banked | the fights behind them (today) | hours (est.) | who makes it | on the exchange (7 days) |
|---|---|---|---|---|---|---|
| **Fire Shield** (gearcrafting 40) | from the bank | none (strangold, ruby, red slimeballs, orc skins, 1 of 9 Rosenblood Elixirs) | — | minutes | Third | one ask, 44,850 (12-15) |
| **Life Crystal** (artifact) | from the bank | none: 24 Life Crystal Shards ↔ the Archaeologist | — | a walk | anyone | never |
| **Enchanted Rune** | the raid's coins | 29 of 150 Enchanted Coins (121 held; 8–16 a Fairy window) | the Fairy, 2–3 windows | ~12-27 | anyone (the Beastmaster) | never |
| **Altar Totem** ×5 | an achievement | a_favored_champion's reward | the offerings | ~12-29 | — | never |
| Darkforged Shield (gearcrafting 45) | from the bank | 3 enchanted fabric (3 raid coins); uses 5 of the 7 marauder hands and the one diamond | — | hours | Third | bids for hands at 41; no ask |
| White Knight Pants (gearcrafting 40) | from the bank | 2 astralyte crystals (24 tasks coins) | — | hours | Third | — |
| Greater Emerald Amulet (jewelrycrafting 40) | from the bank | 8 maple planks (Second), an emerald amulet (jewelrycrafting 25, banked leaves), 2 astralyte (24 coins) | — | hours | Fourth | — |
| Corrupted Skull · Crown | the gems | 75 · 220 Corrupted Gems (54 held; corruption_eradicator's come) | the corrupted events | with corruption_eradicator | anyone (the Cultist Wizard) | never |
| Enchanter Pants (gearcrafting 35) | from the bank | 8 magical planks (48 magic wood, Second's woodcutting 35) | — | ~1 h | Second, Third | — |
| **Adamantite Sword** (weaponcrafting 50) | Duskworm (skulls held) | 3 dusk beetle shells; the 3 adventurer skulls are banked (all there are) | ~24 dusk beetles: 100% · 1.06 h | ~25 h of potions | Second (weaponcrafting 50 ~12-25) | no ask; bids for shells at 41, skulls 34 |
| **Heart Amulet** (jewelrycrafting 50) | Duskworm (skins held) | 3 golden dust; 3 of the 4 duskworm skins | 30 sandwardens: 97% · 1.97 h | ~59 h (40 h after the Fire Shield and the three) | Fourth | never |
| **Adamantite Boots** (gearcrafting 50) | from the island | 4 shells, 3 golden dust (1 diamond, 2 prime fabric banked) | ~32 beetles, 30 sandwardens | ~45–90 h | Third | never |
| Moonlight Staff (weaponcrafting 50) | from the island | 5 shells (2 alexandrite, hands, bones, orbs banked) | ~40 beetles | ~10–40 h | Second | never |
| Dust Sword (weaponcrafting 50) | Duskworm | 4 golden dust, **3 more adventurer skulls** (~10 Duskworm wins) | 40 sandwardens + the Duskworm | out of reach (the skulls) | Second | never |
| Desert Whip (weaponcrafting 50) | Duskworm + gate | 3 efreet cloth (the gate), 3 carapaces (30 scorpions), 2 solar tails (20 at Sunsting), 3 sand snake poisons (36 snakes); 3 of the 4 skins | after the gate | ~100 h | Second | never |
| the adamantite set (`ad50`: + platebody, platelegs, mask, shield, two rings) | Duskworm | +6 skulls, +12 skins, carapaces, 9 sand snakeskin (144 snakes), solar tails | ~40 Duskworm wins | out of reach | — | never |
| Hell Reaper (weaponcrafting 45) | the gate | 4 efreet cloth, the Book from Hell (the gate's reward) | the gate | hours after it | Second | bids 15,000 (no ask) |
| Bow / Blade from Hell, Hell armour | the gate + Flameche | a Fire Crystal each (10 Fire Dust: 200 Flameche kills), a Book from Hell each (24 pages: 5 held, asks 5,000–19,999) | Flameche | out of reach | — | pages: asks to 19,999, bids 18,000 |

## E.2 What each changes — alone (First), p · potions' chain a win (h)

`fire`: the Fire Shield; `flame`: the Altar Totem, the Life Crystal, the Enchanted Rune; `sun_fire_flame`: the four;
`ad3`: Adamantite Sword + Heart Amulet + Adamantite Boots; `ad3_flame`: the seven (**E's kit**); `ad50`: the adamantite
set and the heart amulet; `ad50_flame`: it with the four.

| monster (level) | held | fire | flame | sun_fire_flame | moon | adsword | dust | whip | reaper | bow | ad3 | ad3_flame | ad50 | ad50_flame |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| baby_red_dragon (50) | 98% 1.59 | 100% 1.18 | 100% 1.03 | 100% 0.44 | 100% 1.06 | 100% 1.32 | 98% 1.59 | 100% 1.47 | 100% 1.33 | 100% 1.47 | 100% 1.16 | **90% 0** | 89% 0.12 | 100% 0 |
| efreet_sultan (42) | 89% 0.81 | 89% 0.81 | 89% 0.37 | 89% 0.37 | 89% 0.81 | 83% 0.1 | 89% 0.81 | 98% 0.12 | 95% 0.76 | 99% 0.12 | 91% 0 | **100% 0** | 100% 0 | 100% 0 |
| grimlet (45) | 100% 0.12 | 100% 0.12 | 100% 0 | 100% 0 | 100% 0.12 | 100% 0 | 100% 0.12 | 76% 0 | 94% 0 | 99% 0 | 100% 0 | **100% 0** | 100% 0 | 100% 0 |
| dusk_beetle (47) | 100% 1.06 | 100% 1.03 | 91% 0.48 | 88% 0.22 | 100% 0.88 | 91% 0.39 | 100% 0.88 | 100% 0.44 | 99% 0.49 | 99% 0.44 | 86% 0.22 | **100% 0** | 100% 0 | 100% 0 |
| sandwarden (50) | 97% 1.97 | 97% 1.97 | 100% 1.34 | 100% 1.34 | 97% 1.67 | 98% 1.77 | 100% 1.79 | 98% 1.48 | 99% 1.47 | 92% 1.82 | 100% 1.47 | **99% 0.86** | 97% 0.86 | 99% 0.33 |
| desert_scorpion (50) | 100% 1.79 | 100% 1.79 | 100% 1.18 | 100% 1.18 | 100% 1.52 | 100% 1.64 | 100% 1.37 | 100% 1.64 | 100% 1.21 | 100% 1.79 | 100% 1.52 | **100% 0.91** | 100% 0.91 | 98% 0.33 |
| sand_snake (44) | 100% 0.73 | 100% 0.73 | 93% 0.22 | 93% 0.22 | 98% 0.39 | 99% 0.39 | 100% 0.39 | 99% 0.33 | 98% 0.12 | 100% 0.71 | 95% 0.37 | **98% 0.1** | 99% 0 | 100% 0 |
| sea_marauder (45) | 99% 0.98 | 99% 0.98 | 97% 0.39 | 100% 0.61 | 93% 0.74 | 87% 0.74 | 100% 0.86 | 99% 0.98 | 97% 0.61 | 99% 0.98 | 100% 0.74 | **79% 0** | 83% 0 | 100% 0 |
| fennec (52) | 100% 2.24 | 100% 2.24 | 100% 1.52 | 100% 1.52 | 96% 2.24 | 77% 2.09 | 99% 1.67 | 99% 2.13 | 100% 1.64 | 100% 2.24 | 96% 1.77 | **100% 1.32** | 100% 1.33 | 96% 0.74 |
| solar_desert_scorpion (50) | 100% 2.55 | 100% 1.82 | 100% 1.64 | 100% 1.06 | 100% 2.24 | 100% 2.07 | 100% 2.12 | 100% 2.49 | 100% 1.79 | 98% 2.38 | 100% 1.92 | **100% 0.86** | 100% 1.01 | 80% 0.12 |
| red_dragon (51) | 100% 3.59 | 93% 2.55 | 97% 2.13 | 99% 1.64 | 100% 2.43 | 99% 2.74 | 100% 3.59 | 100% 2.92 | 100% 3.47 | 88% 3.1 | 100% 2.61 | **98% 1.08** | 97% 1.68 | 97% 0.61 |
| flameche (52) | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | **89% 0.7** | 0% | 89% 0.42 |

What the potions are: held, the island and the dragons drink 7–16 **Enhanced Health** a win — 151 magic sap and 97
enchanted mushrooms make ~194 of them in all (`road.md` H) — so past that stock the solve falls to Greater Health (egg,
algae, glowstem). In E's kit the sandwarden drinks 7 Greater Health, the efreet, grimlet, beetle and baby dragon none.

## E.2b The gate's two with the pieces at hand or near (Alex, 12-21: the gate's start is the chat's)

The Darkforged Shield (gearcrafting 45: cursed planks, 5 of the 7 marauder hands, the one diamond, bat wings, 3 enchanted
fabric = 3 raid coins), White Knight Pants (gearcrafting 40: mithril, hellhound hair, wolfrider hair, goblin teeth, 2
astralyte = 24 tasks coins) and the Greater Emerald Amulet (jewelrycrafting 40: 8 maple planks of the 27,767 maple wood,
an emerald amulet, 6 echoless bat wings, 2 emeralds, 2 astralyte = 24 coins) are made from the bank in hours (75 coins
held); the Corrupted Skull (75 gems) and Crown (220) from the 54 corrupted gems and corruption_eradicator's.

| First alone | held | Darkforged Shield | White Knight Pants | Greater Emerald Amulet | the three | Skull | Crown | Skull + Crown | the three + both | Adamantite Sword | **sword + the three** | sword + Skull | Moonlight Staff + the three | E's kit (`ad3`) | Flameche's three |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| efreet (p · h · s a win) | 89% · 0.81 | 89% · 0.81 | 94% · 0.71 | 88% · 0.71 | 92% · 0.71 | 94% · 0.65 | 92% · 0.59 | 97% · 0.53 | 97% · 0.53 | 83% · 0.10 | **95% · 0 · 45 s** | 79% · 0 · 73 s | 92% · 0.71 | 91% · 0 · 51 s | 89% · 0.37 |
| grimlet | 100% · 0.12 | 100% · 0.12 | 100% · 0.12 | 100% · 0.12 | 100% · 0.12 | 99% · 0.12 | 100% · 0 · 93 s | 100% · 0 · 89 s | 100% · 0 · 89 s | 100% · 0 · 77 s | **100% · 0 · 75 s** | 100% · 0 · 75 s | 100% · 0.12 | 100% · 0 · 75 s | 100% · 0 · 87 s |

**The day the gate is listed: when the Adamantite Sword and the three stand** — the sword is weaponcrafting 50 (Second,
~12-25) and ~24 dusk beetles (E3's belt), the three a day of the bank. Est. ~12-30 (`road.md` phase 7). In held gear the
gate is 112 C's (≈ 405 h of potions, still open after 21 days); the Skull and Crown alone leave 0.53 h a win.

## E.3 What each changes — the bosses (First + Fifth + Second), p · chain h · sim damage

| boss | held | fire | flame | sun_fire_flame | adsword | ad3 | ad3_flame | ad50 | ad50_flame | three kits |
|---|---|---|---|---|---|---|---|---|---|---|
| rosenblood (elementary_book) | 93% 0.31 | 80% 0 | 99% 0 | **100% 0** | 87% 0 | 85% 0 | **100% 0** | 99% 0 | 99% 0 | — |
| duskworm (skulls, skins) | 100% 2.29 | 99% 2.27 | 98% 2.01 | 96% 1.69 | 96% 2.28 | 92% 1.96 | 94% 1.30 | 78% 1.56 | 91% 1.19 | — |
| sandwhisper_empress | 0% | 0% | 0% | 0% | 0% | — | 0% | 0% | 0% | `emp_cheap` **84% 5.4** (one sword, two Moonlight Staffs, three boots, one Heart Amulet, three totems, the crystal, the rune, the shield); three ad3 + the four 80% 4.53 14k; three adamantite sets 89% 2.44 14k; 111's medic/skullforged 79% 3.91; hunter2's kit (two whips, a sword, three water shields, totems, a crystal) 0% (the search) |
| sonnengott (the Sun's trio) | 1% 8.4 8k | **93% 5.07 8k** | 100% 4.12 9k | **100% 3.04 11k** | 1% 8.56 7k | 17% 9.01 6k | **94% 1.66 9k** | 90% 5.3 6k | 93% 5.03 11k | three ad3 + the four 100% 3.09 8k |

With Fourth as the third the rows are within a few points (`fights.json`): the Sun 91% · 5.03 (`fire`), 100% · 3.04
(`sun_fire_flame`), 97% · 1.66 (`ad3_flame`); Rosenblood 89% · 0.31 held, 96–100% · 0 with the four.

## E.4 The order of making — the weapons and the Empress first, the Sun after (Alex, 12-21)

| # | piece(s) | its hours | whose hands | what it opens | points behind it |
|---|---|---|---|---|---|
| 1 | Fire Shield, Life Crystal; Darkforged Shield, White Knight Pants, Greater Emerald Amulet | the bank, < 1 day; 48 tasks coins, 3 raid coins | Third (gearcrafting), Fourth (jewelry), Second (maple planks); anyone at the Archaeologist (E5) | the efreet 92–94% | — |
| 2 | **Adamantite Sword** | ~24 dusk beetles: ~25 h of potions held (E3's belt), 0.22 h a win with the four | the 50s; Second crafts (weaponcrafting 50 ~12-25) | with 1: **the efreet 95% · 0, the grimlet 100% · 0: the gate** | closing_the_gate 4, welcome_to_hell 3 (Hell Reaper: the gate's book + 4 cloth) |
| 3 | Enchanted Rune, Altar Totems | the Fairy's 2–3 windows; a_favored_champion (~12-29) | anyone (the Beastmaster, E5) | Rosenblood 100% with no potion (elementary_book); the baby dragon 0.44 h | elementary_book cheaper |
| 4 | **Heart Amulet**, **Adamantite Boots** | 30 + 30 sandwardens (~1.34 h a win with 3: ~80 h of potions), ~32 beetles (0–7 h) | the 50s; Fourth, Third craft | **heartbound +3**; E's kit: the baby dragon, beetle, efreet at 0; Flameche 89%; the Sun 94% · 1.66 h | 3 |
| 5 | two Moonlight Staffs, two more Adamantite Boots (3 totems held) | ~145 beetles (0 h in E's kit), 60 sandwardens (~50 h), 2 diamonds (Gemstone Merchant 50,000 each, or 48 diamond stones), 4 prime fabric (56 coins) | the 50s; Second, Third | **the Empress 84% (sim): around_the_world 5 + sands_of_power 3** | 8 |
| 6 | (the Sun's way) | E4: the keys, ~30 h of the 50s at the dragon in E's kit | — | the Sun 9, magic_power 3 (fennecs), the Lava Fish by a key | 12 |

**Steps 1–4 are ~70–110 h of potions' chain (the planner's price) and ~4 h of the 50s' fights**: ~56 beetles and 60
sandwardens, alone on the belt — the first thing it needs is the belt for a listed kill at a standing monster (**E3**,
`road.md` C). It turns the gate from ~405 h of potions into ~0, a Sun key from 1.2–1.6 h of potions into 0, and opens
Flameche. The Hell weapons come after the gate (the Book from Hell is its reward; welcome_to_hell's Reaper is the one
worth making); the Bow and Blade from Hell need a Fire Crystal (200 Flameche kills each) and change nothing the kit does
not.

How the board did it (12-21 12:00 read): Fox___'s 50s wear the Hell Reaper, Desert Whip and Adamantite Sword with the
Fire Shield, Sandwhisper Codex, Altar Totem and Enchanted Rune; hunter2's five Desert Whips and Adamantite Swords with
water shields, Altar Totems and Life Crystals over level-30 armour (12-16: the gate and the empress that day); br_lemes's
five fish in prospecting gear between fights.
