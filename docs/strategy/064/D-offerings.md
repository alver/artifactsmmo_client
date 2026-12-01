# D. The offerings (task 064, fork C/D)

Sources: the raw lines of the offering interrupt — `logs/dev.log` (to 11-21 11:43) and `logs/raw/*/*.log` — "X offering:
completed <category> offering · +N xp", "accepted <category> offering — favor ×1.5 xp on <target>", "skipped today's
<category> offering — <reason>"; the altar's day (`skills`, `xp_reward_percent` 25, the four brackets) from the
`offerings` field of `logs/world/<d+1>.json` (it holds day d's) and of the storage copy for 12-01; the holders' levels
from `logs/world/<d>.json` (00:00 UTC); the board's crafters from `logs/board/derived/summary.json` (a day's XP) and the
raw reads (`D:\Temp\ammo-064\CD\craft-iv.json`: every read interval's craft XP, across level-ups by the reads' own
`max_xp`). The journal holds the offerings from 11-21 only; 11-16 → 11-20 come from `dev.log`'s lines (the altar's two
skills read off the categories our five tried); 11-08 → 11-15 have no offering lines.

## D.1 The rule (https://docs.artifactsmmo.com/concepts/seasonal_altar/, read 12-01)
- Every day: combat and two skills of the eight; each has four brackets, 10–20, 21–30, 31–40, 41–50, **alternatives,
  not extra completions**: one offering a category a character a day.
- "Completing an offering grants **25% of the XP required to advance from your current level** in that category … This
  uses your level at completion, rather than the offering bracket." So a gear craft's offering is a quarter of the
  holder's level whatever item is handed in: 5,300 at 31, 6,875 at 35, 9,125 at 40.
- A favor: from acceptance to 00:00 UTC, the bracket's target ×1.5 XP — for a crafted item, crafting exactly that item
  (×1.0 items). XP that is 0 by the level gap stays 0.

## D.2 A day a row (11-16 → 12-01; the gear crafts in bold; cb combat, WC/GC/JC the gear crafts)

| day | the altar's two skills | First | Second | Third | Fourth | Fifth | skipped / missed (reason) |
|---|---|---|---|---|---|---|---|
| 2026-11-16 | cooking + woodcutting (from the lines) | co +2,300 | cb +1,800 | cb +1,800, wo +1,450 | cb +2,050, wo +1,800 | cb +1,800, wo +1,450 | Second co: no way: 15× Cooked Bass; Second wo: no way: 31× Dead Wood; Third co: no way: 15× Cooked Bass; Fourth co: no way: 15× Cooked Bass; Fifth co: no way: 15× Cooked Bass |
| 2026-11-17 | alchemy + **gearcrafting** (from the lines) | cb +1,800, al +1,625 | cb +1,800, al +1,275 | cb +1,800, GC +1,275, al +1,450 | cb +2,050, al +1,450 | cb +2,050, al +1,275 | — |
| 2026-11-18 | mining + cooking (from the lines) | mi +2,550, co +2,300 | mi +2,300, co +2,800 | mi +2,300, co +2,550 | mi +2,800, co +2,300 | mi +3,050, co +2,300 | Second cb: 5× Demon Horn; Second mi: 31× Gold Ore; Second co: 15× Cooked Rat Meat; Fifth cb: 6× Ogre Eye; Fifth mi: 31× Gold Ore; Fifth co: 15× Cooked Rat Meat; First cb: 6× Ogre Eye; First mi: 31× Gold Ore; First co: 15× Cooked Rat Meat; Fourth cb: 5× Demon Horn; Fourth mi: 31× Gold Ore; Fourth co: 15× Cooked Rat Meat; Third cb: 6× Ogre Eye |
| 2026-11-19 | **jewelrycrafting** + **weaponcrafting** (from the lines) | cb +2,300 | cb +2,550 | cb +2,300 | cb +2,550 | cb +2,300 | Fourth JC: 1× Ring of Chance; Second WC: 1× Steel Axe |
| 2026-11-20 | fishing + woodcutting (from the lines) | cb +2,550, fi +1,275, wo +2,300 | cb +3,050, fi +1,800, wo +2,550 | cb +2,300, fi +1,625, wo +1,625 | cb +2,550, fi +1,450, wo +2,300 | cb +2,550, fi +2,050, wo +1,625 | — |
| 2026-11-21 | **weaponcrafting** + cooking | cb +2,800, co +5,300 | cb +3,350, co +3,350 | cb +2,550, co +3,350 | cb +2,800, co +3,350 | cb +2,800, co +3,650 | Second WC: 1× Iron Axe |
| 2026-11-22 | **gearcrafting** + fishing | fi +1,275 | fi +2,050 | cb +2,800, fi +1,800 | fi +1,625 | fi +2,300 | Third GC: 1× Conjurer Skirt; First cb: no way: 6× Rat Hide; Fourth cb: no way: 8× Rat Hide; Second cb: no way: 6× Rat Hide; Fifth cb: no way: 8× Rat Hide |
| 2026-11-23 | **jewelrycrafting** + alchemy | cb +2,800 | cb +3,650 | al +6,425 | cb +2,800, JC +2,300 | — | Second al: 16× Forest Bank Potion; Fourth al: 16× Forest Bank Potion; First al: 16× Forest Bank Potion; Fifth al: 16× Forest Bank Potion; Fifth cb: no way: 5× Lizard Eye; Third cb: no way: 5× Lizard Eye |
| 2026-11-24 | woodcutting + mining | wo +2,800, mi +6,050 | wo +6,425, mi +2,550 | wo +1,625, mi +3,050 | wo +3,350, mi +6,875 | wo +1,625, mi +6,875 | Third cb: no way: 8× Imp Tail; Fourth cb: no way: 8× Imp Tail; Second cb: no way: 8× Imp Tail; Fifth cb: no way: 8× Imp Tail; First cb: no way: 7× Imp Tail |
| 2026-11-25 | **gearcrafting** + cooking | cb +3,350, co +5,300 | cb +3,650, co +3,650 | cb +3,350, co +5,675 | cb +3,050, co +3,650 | cb +3,350, co +3,950 | Third GC: 1× Gold Shield |
| 2026-11-26 | **jewelrycrafting** + fishing | cb +4,550, fi +3,650 | fi +2,550 | fi +2,550 | fi +1,625 | cb +4,925, fi +3,950 | Fourth cb: no way: 5× Demoniac Dust; Second cb: no way: 3× Demoniac Dust; Third cb: no way: 6× Demoniac Dust; Fourth JC: no way: 1× Skull Amulet |
| 2026-11-27 | **weaponcrafting** + woodcutting | wo +2,800 | cb +4,250, WC +3,350, wo +6,875 | wo +1,800 | wo +3,650 | wo +1,800 | First cb: no way: 6× Red Cloth; Fourth cb: no way: 6× Red Cloth; Third cb: no way: 4× Red Cloth; Fifth cb: no way: 1× Red Cloth |
| 2026-11-28 | mining + alchemy | cb +6,050, mi +6,050, al +1,625 | cb +4,250, mi +3,050, al +1,450 | mi +3,650, al +7,775, cb +4,250 | mi +7,775, cb +3,950, al +1,450 | mi +7,325, cb +6,875, al +1,450 | Second al: 10× Minor Health Potion; First al: 10× Minor Health Potion; Fourth al: 10× Minor Health Potion; Fifth al: 10× Minor Health Potion; Fifth cb: no way: 6× Owlbear Hair; Third cb: no way: 6× Owlbear Hair; Fourth cb: no way: 6× Owlbear Hair |
| 2026-11-29 | alchemy + woodcutting | cb +7,775, al +1,800, wo +2,800 | cb +4,925, al +1,450, wo +6,875 | cb +4,250, wo +1,800, al +8,225 | cb +3,950, al +1,625, wo +4,250 | cb +7,325, al +1,450, wo +1,800 | — |
| 2026-11-30 | **jewelrycrafting** + cooking | cb +9,650, co +5,675 | cb +6,050, co +3,650 | cb +4,550, co +9,125 | cb +4,550, JC +4,925, co +3,650 | cb +9,125, co +3,950 | — |
| 2026-12-01 | fishing + **weaponcrafting** | cb +10,700, fi +3,650 | cb +6,050, fi +3,050, WC +5,300 | cb +4,925, fi +3,350 | cb +4,550, fi +1,625 | cb +10,175, fi +3,950 | Fourth fi: 35× Trout |

## D.3 The gear crafts' offerings

**How often** (11-16 → 12-01, 16 days with both skills known, 32 skill-days): weaponcrafting 4 (11-19, 11-21, 11-27,
12-01), gearcrafting 3 (11-17, 11-22, 11-25), jewelrycrafting 4 (11-19, 11-23, 11-26, 11-30); the others 3–5 each. A gear
craft comes about one day in four, so its offering averages about **6% of a level a day** (5,300 ÷ 4 ≈ 1,300 XP a day for
Second at 31). Alone it would carry 31 → 40 in about 36 offerings, some 145 days.

| day | craft | holder (level at 00:00, XP of the level) | due: 25% | paid | handed in (bracket 10–20, its favor) | the holder's own bracket asked | 31–40 · 41–50 asked |
|---|---|---|---|---|---|---|---|
| 11-17 | GC | Third (16, 5,100) | 1,275 | **1,275** | iron_boots | not on file | not on file |
| 11-19 | WC | Second (≤ 20) | ≈ 2,050 | 0 — "can't get 1× Steel Axe or any lower bracket's item" | — | not on file | not on file |
| 11-19 | JC | Fourth (≤ 20) | ≈ 2,050 | 0 — "can't get 1× Ring of Chance …" | — | not on file | not on file |
| 11-21 | WC | Second (20, 8,200) | 2,050 | 0 — "can't get 1× Iron Axe …" | — | 10–20: 1 iron_axe | 1 strangold_sword · 1 bow_from_hell |
| 11-22 | GC | Third (22, 10,200) | 2,550 | 0 — "can't get 1× Conjurer Skirt …" | — | 21–30: 1 conjurer_skirt | 1 mithril_shield · 1 medic_skirt |
| 11-23 | JC | Fourth (21, 9,200) | 2,300 | **2,300** | 1 air_ring | 21–30: 1 ruby_amulet | 1 sacred_ring · 1 skullforged_ring |
| 11-25 | GC | Third (25, 13,400) | 3,350 | 0 — "can't get 1× Gold Shield …" | — | 21–30: 1 gold_shield | 1 diamond_armor · 1 adamantite_shield |
| 11-26 | JC | Fourth (23, 11,200) | 2,800 | 0 — accepted skull_amulet, then "no way to get 1× Skull Amulet" | — | 21–30: 1 sapphire_ring | 1 eternity_ring · 1 dust_amulet |
| 11-27 | WC | Second (25, 13,400) | 3,350 | **3,350** | 1 battlestaff | 21–30: 1 dreadful_staff (25) | 1 mithril_axe · 1 dust_sword |
| 11-30 | JC | Fourth (30, 19,700) | 4,925 | **4,925** | 2 fire_and_earth_amulet | 21–30: 1 topaz_amulet | 1 mithril_ring · 1 adamantite_ring |
| 12-01 | WC | Second (31, 21,200) | 5,300 | **5,300** | 2 iron_sword | 31–40: 1 bloodblade | 1 bloodblade · 1 hell_reaper |

- **5 of 11 paid** (17,150 XP), 6 missed (about 14,850 XP, every one before 11-27; 3 of 3 paid since).
- Every one paid was the 10–20 bracket's item (level 10–20). Since 11-30 that favor falls more than 10 levels below the
  holder (Fourth 30 / fire_and_earth_amulet 10, Second 31 / iron_sword 10): no XP from it.
- The 21–30 bracket's item (level 25–30) is a recipe of the holders' band now (30–35), and its favor would pay ×1.5 on a
  training of it that day — but **7 of the 8 asked a tasks-coin item**: gold_knife (2 magical cures, 11-21), ruby_amulet (2 jasper,
  11-23), gold_shield (a cure + 4 demon horns, 11-25), sapphire_ring (2 cures, 11-26), dreadful_staff (a jasper + 4
  cyclops eyes, 11-27), topaz_amulet (2 jasper, 11-30), gold_pickaxe (2 cures + 2 demon horns, 12-01); only
  conjurer_skirt (11-22: 4 capes, 6 obsidian bars) asks none. The misses of 11-19/21 were the same wall one bracket
  lower: iron_axe asks a jasper crystal.

## D.4 The board on the days a gear craft was named (crafters at 35–41 in that craft)

11-22 and 11-23 cannot be read by the day (the raw reads start 11-24 09:17; 024's two reads straddle the days). 12-01 runs
to the 12:00 read. "Offering" = a read interval whose craft XP equals 25% of the level exactly.

| day, craft | crafters at 35–41 · with XP that day | an interval = the offering | **the offering alone that day** | batches of 80k+ that day | the rest |
|---|---|---|---|---|---|
| 11-25 GC | 18 · 17 | 8 | 2: Turbofish/Dorothy, hunter2/Jaheira (9,125 at 40) | Wudagem/Zeni 178,239 (41 → 45), _zero_/Zero 127,647 (36 → 40), automode/daemon 102,336 (36 → 39) | shuxart/Kellhus 69,638, Myoto/Grumpy 43,031, brinko/Botvinnik 30,025, … |
| 11-26 JC | 17 · 15 | 9 | 2: TheCarriedOne/Carried_B1 9,650, brinko/Capablanca 9,125 | uaprsf/frtCraft 106,664 (41 → 44) | Grewaa/JeanMichel 70,562 (12 intervals), hunter2/Jaheira 38,150, aropan/Arkforge 32,965, krolov/Karina 32,764, … |
| 11-27 WC | 13 · 12 | 8 | **8**: Elemental/Ron, _zero_/Zero, brinko/Alekhine 9,125; TheCarriedOne/Carried_B1 9,650; Trobyss/Higgs 8,225; hunter2/Jaheira 7,775; Turbofish/Dorothy, Alrick00/Astrid 6,875 | Fox___/Fox_1 172,395 (40 → 45), Wudagem/Boris 164,385 (41 → 45) | Big_Shark/IronMan 38,156, aropan/Arkforge 21,045 |
| 11-30 JC | 18 · 15 | 12 | 6: Fox___/Fox_1, TheCarriedOne/Carried_B1, Trobyss/Belatryss, aropan/Arkforge, brinko/Capablanca 9,650; Big_Shark/IronMan 6,875 | hunter2/Jaheira 144,867 (36 → 39) | shuxart/Kellhus 78,302 (37 → 40, one interval), _zero_/Zero 37,577, … |
| 12-01 WC (to 12:00) | 17 · 13 | 7 | 5: aropan/Arkforge 9,650; Big_Shark/IronMan, Turbofish/Dorothy, Trobyss/Higgs 9,125; Myoto/Grumpy 6,875 | — | krolov/Karina 39,221 (35 → 36), Grewaa/JeanMichel 19,171, joamus/Leonidas 17,801, _zero_/Zero 16,676, brinko/Alekhine 11,320, br_lemes/br1 10,248, Steavi/Struff 10,013 |

- On a weaponcrafting day most of the board's crafters at 35–41 take the offering and nothing else (8 of 12 on 11-27);
  the day's batches (Fox_1, Boris) are crafters already at 40–41 going to 45. Whether a batch used the day's favor
  (11-27's 31–40 favor: mithril_axe) cannot be told from the XP: Fox_1's intervals (14,642; 8,276; 114,741 …) divide by
  neither 1,148 nor 1,722.
- The full tables: `D-board.md`.
