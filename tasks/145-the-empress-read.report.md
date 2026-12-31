# 145 — The Empress, read only: report

## Summary
- **Start** `5ea5c2b` (144's landing `df1584f` plus the chat's notes). Read only: no request to the game, no `src/` change, nothing
  written under `logs/` or `.ammo/`, `stage.json` read. **Restart needed: no.**
- **A.** Eleven accounts closed secrets_in_the_sand inside the watch, each with **one trio of level-50 heroes**. The run that closed
  the pages took 7–17 h, at 17–26 wins an hour: about 300–470 wins, 1 page in 42–57 rolls (every member rolls), 1.2–1.6 coins a win.
  **All eleven wore a Greater Healing Rune** (100 Sandwhisper Coins at the Sandwhisper Trader). Ten wore an Adamantite Shield and
  ten Altar Totems; eight wore Hell Reapers. We hold none of the first two; we can make the Hell Reaper from the bank.
- **B.** The farm's own path passes. In every variant `farmSearch` keeps 3–4 trios at 91–100%.
  - **On the line's four potions with a third aura rune**, `partyChoice` gives First + Second + Fourth at 97.5%: 193 s a win,
    21.5 Health Splash + 1 each Fire Res, Air Res and Health Boost a win, 18 wins a stay. Its best kept party, First + Fifth +
    Second, is 98.3% at 182 s on 16.9 Health Splash.
  - **With two aura runes**, the farm plays Fifth + Second + Fourth's held plan: 82.8%, 30.6 Health Splash a win.
  - **Why 144's probe got none for First:** First's first try (First + Second + Fourth) wears a Fire Res. The Red Dragon spawn's
    stock holds every Fire Res out of the farm's bank (260 kept, 232 banked). B.4 has the full account.
- **C.** Plan 2 adds five pieces the bank can make or buy now. On it the farm's choice is 99.0% at 152 s on 15.7 Health Splash a
  win.
  - The coins bind: 412 wins for all three achievements (400 for the pages).
  - The trio plays 17 h. The kit is 6,460 Health Splash, of which 3,230 algae (4,250 banked) and ~88 h of Third's nettle,
    sunflower and brewing.
  - The keys eat 0.63 coins a win.
- **D. Worth it.** 13 points, after the island the best open row per chain hour:
  - **plan 2:** ~2.3 points per 100 chain hours (4.2 counting the banked algae as paid);
  - **the Red Dragon:** ~0.9;
  - **the Sun:** ~0.6.

  The lines are in D. The pieces go first, then the Empress's lines with a third aura rune. No Greater Health, no Champagne, no
  Greater Healing Rune before the bag.

## A — the board (logs/board raw reads, 11-24 → 12-31 12:00 UTC)
Command: `node docs/strategy/145/board.mjs` (the live folder's `logs/board/<day>/<HHMM>Z/acc-<a>-{characters,achievements-1}.json.gz`,
`counters/{days,intervals}.csv`; the Empress's tile −2,19 interior).
- **Who fought:** a hero counts when it stands on her tile at a read.
- **The sets:** the one worn most at those reads.
- **Pace:** from the counters, which cover members only. The intervals between the first page's read and the close, a party's win
  counted once (its member with the most kills).
- **Days:** the first read with a page, then the read of the close.

| account (days read) | pages closed | totems | first page → close · the closing run | the party (all L50) | the tank (most HP): its set | the others | runes · utilities | wins an hour · pages a win · coins a win | beside it |
|---|---|---|---|---|---|---|---|---|---|
| uaprsf (12-03 → 12-04) | 12-04 12:23 | 12-08, after | 1.4 d · 12-04 02:00–12:23, 3 → 24 pages | frtFish, frtCombat, frtCraft | frtFish 2,345: Hell Reaper, Adamantite Shield, Jester Hat, Darkforged Plate, Mesh Legs, Darkforged Boots, Celest Rings, Dust Amulet; Corrupted Skull, Malefic Crystal, guide | Desert Whip + Desert Wrap + Mesh Armor; Hell Reaper + Darkforged Plate | aura ×2, Greater Healing (frtCraft) · GH ×84 + FR ×98; water, earth boost | — (no counters then) | Rosenblood (all three), adamantite, palms |
| Wudagem (12-09 → 12-11) | 12-11 17:27 | 12-08 | 2.6 d · 12-10 20:00 → 12-11 17:27, 12 → 24 | Yuri, Wudagem, Zeni | Yuri 2,190: Adamantite Sword, Mithril Shield, Desert Wrap, Sand Snakeskin Armor, Mithril Platelegs, Adamantite Boots, Heart Amulet; Life Crystal, Totem, guide | Desert Whip + Topaz Book + Malefic Crystal; Adamantite Sword + Hell Legs | enchanted, Greater Healing (Wudagem), aura · FR ×73 + HB ×73; HS ×34 each | — | ogres, highwaymen, fishing |
| Fox___ (12-10 → 12-14) | 12-14 05:40 | 12-13 | 4.2 d · 12-13 14:00 → 12-14 05:40, 2 → 24 | Fox_1, Fox_2, Fox_3 | Fox_1 2,440: Adamantite Sword + Shield, Corrupted Crown, Adamantite Platebody, Mithril Platelegs, Adamantite Boots, Heart Amulet; Life Crystal, Totem, guide | Desert Whip + Adamantite Shield + Desert Wrap + Topaz Book; Adamantite Sword + Shield + Emerald Book | enchanted, Greater Healing (Fox_2), aura · FR ×95 + AR ×95; none | 25.9 · 0.053 (1 in 57 rolls) · 1.54 | fishing, glowstem, cooking |
| Turbofish (12-24 → 12-25) | 12-25 15:14 | 12-18 | 1.6 d · 4 → 19 by 12-24 12:00, paused to 12-25 08:00 | Dorothy, Turbofish, Orchid | Dorothy 2,265: Adamantite Sword + Shield, Corrupted Crown, Royal Skeleton Armor, Mithril Platelegs, Adamantite Boots, Heart Amulet; Life Crystal, Totem, Star | Hell Staff + Darkforged Plate + Malefic Crystal; Hell Reaper + Darkforged Plate + Hell Legs | Greater Healing (Dorothy), aura ×2 · FR ×57 + AR ×57; GH ×77; HS ×92 + GH ×30 | 23.8 · 0.053 (1 in 57) · 1.20 | chickens, baby dragons |
| Alrick00 (12-22 → 12-25) | 12-25 01:45 | 12-13 | 2.2 d · 7 → 15 by 12-23 12:00; 15 → 24 on 12-24 16:00 → 12-25 01:45 | Alrick, Josh, Astrid | Alrick 2,315: Hell Reaper, Adamantite Shield, Corrupted Crown, Mithril Platebody + Platelegs, Adamantite Boots, Heart Amulet; Totem, Life Crystal, Malefic Crystal | Hell Reaper + Adamantite Shield (prospecting 490); Adamantite Sword + Shield + Hell Legs + Corrupted Skull | Greater Healing (Alrick), aura ×2 · AR ×99 + FR ×99; none | — | the island's sandwarden, scorpion, snake |
| Trobyss (12-26) | 12-26 17:26 | 12-15 | 0.7 d · 0 → 24 in 17.5 h | Belatryss, Trobyss, Higgs | Belatryss 2,285: Adamantite Sword + Shield, Corrupted Crown, Sand Snakeskin Armor, Mithril Platelegs, Lizard Boots, Heart Amulet; Totem, Star, Life Crystal | Adamantite Swords, Sand Snakeskin armour, Hell Legs, Corrupted Skull | protection, Greater Healing ×2 · Diabolic Elixir ×50; none | 22.3 · 0.067 (1 in 45) · 1.30 | little |
| hunter2 (12-22 → 12-27) | 12-27 06:39 | 12-20 | 4.4 d · 2 → 8 by 12-23 04:00; 8 → 24 on 12-27 00:00–06:39 | four in turn: Imoen, Viconia, Jaheira, Pablo | Imoen 2,015: Hell Reaper, Adamantite Shield, Desert Wrap, Malefic Armor, Mithril Platelegs, Adamantite Boots, Greater Ruby Amulet; Star, Totem, Life Crystal | Desert Whips + Topaz Books; Hell Reaper | enchanted ×2, aura, Greater Healing (Pablo) · HS ×51–100; HB + AR | 17.0 · 0.072 (1 in 42) · 1.64 | fishing, mithril, glowstem |
| Elaus_ (12-27) | 12-27 09:40 | 12-11 | 0.4 d · 0 → 24 in 9.7 h | Elaus, Broey, Spicy | Elaus 2,465 (prospecting 500): Adamantite Sword + Shield, Corrupted Crown, Adamantite Platebody + Platelegs + Boots, Heart Amulet; Totem, Life Crystal, Star | Adamantite Swords + Shields, Sand Snakeskin Armor, Emerald Books | Greater Healing ×2, aura · HB ×97; HS ×92, ×94 | — | fishing, cooking |
| brinko (12-28) | 12-28 14:07 | 12-21 | 0.4 d · 9 → 24 in 10 h | Ding, Botvinnik, Capablanca | Ding 2,060: Hell Reaper, Adamantite Shield, Desert Wrap, Malefic Armor, Mithril Platelegs, Adamantite Boots, Grand Master Amulet; Life Crystal, Totem, Star | Adamantite Sword + Air Shield + Corrupted Skull; Desert Whip + Desert Wrap + Mesh + Topaz Book | Greater Healing (Ding), aura ×2 · AR ×9 + FR ×9; HS ×15, ×18 | — | adamantite, hellhounds |
| br_lemes (12-26 → 12-29) | 12-29 18:16 | 12-10 | 3.7 d, in four stretches | br3, br2, br1 | br3 2,155: Hell Reaper, Adamantite Shield, Desert Wrap, Mithril Platebody + Platelegs, Sand Snakeskin Boots, Heart Amulet; Totem | Hell Reaper + Lich Crown + Corrupted Skull; Dust Sword + Mesh Legs | healing, aura ×2 (a Greater Healing at some reads) · GH, HS + HB | — (counters partial) | the lich's party, sandwardens |
| aropan (12-25 → 12-29) | 12-29 20:51 | 12-10 | 4.5 d · 8 by 12-26, paused; 8 → 23 on 12-28/29 | five in turn: Zynfin, Bixbrew, Vexwood, Orumine, Arkforge | Zynfin 1,850: Hell Reaper, Adamantite Shield, Desert Wrap, Darkforged Plate, Mithril Platelegs, Lizard Boots, Grand Master Amulet; Corrupted Skull, Totem, Malefic Crystal | Hell Reapers, Jester Hats, Darkforged / Malefic armour, Malefic Crystals | aura ×3, protection ×2 (a Greater Healing at some reads) · GH, HS + boosts | 5.3 (five in turn; one member counted) | chickens, Rosenblood |

**The pieces they wore that we do not hold** (accounts that wore each; what it takes us; the 12-31 bank):

| piece | accounts | how we get it, and what is short |
|---|---|---|
| Greater Healing Rune | 11 | Bought at the Sandwhisper Trader for 100 coins; we hold 22. |
| Adamantite Shield | 10 | Third crafts it (gearcrafting 50). The bars, bat wings, collars and jasper are banked. Short: 3 Adventurer Skulls (the Duskworm, 1 in 10) and 3 Dusk Beetle Shells (1 in 12). |
| Hell Reaper | 8 | Second crafts it (weaponcrafting 45); **every material is banked** (11 of 11 mithril bars, the one Book from Hell). |
| Desert Wrap | 7 | The Sandwarden drops it (1 in 300), or the Nomadic Merchant sells it for gold. |
| Corrupted Skull | 7 | The Cultist Wizard sells it for 75 Corrupted Gems; 132 banked. |
| Malefic Crystal | 7 | The Archaeologist sells it for 24 Malefic Shards; 28 banked. |
| Desert Whip | 7 | Weaponcrafting 50. Short: 2 Duskworm Skins and 2 Solar Desert Scorpion Tails. |
| Topaz / Emerald / Sapphire Book | 6 / 5 / 4 | The Archaeologist sells each for 30 Elemental Pages; 33 banked, one book. |
| Malefic Armor | 6 | Gearcrafting 35. |
| Hell Legs Armor | 6 | Gearcrafting 45. Short: 10 Maple Planks; the rest is banked. |
| Darkforged Plate | 5 | Third crafts it (gearcrafting 45); **every material is banked**. |
| Adamantite Platebody | 5 | Gearcrafting 50. Short: Prime Fabric and Golden Dust. |
| Mesh Legs, Darkforged Boots, Greater Topaz Amulet, Sand Snakeskin Armor, Air Shield | 5 each | Gearcrafting 45–40, jewelrycrafting 40. |

**Their pace:**
- Always one trio. The closing run went at 17–26 wins an hour while on the tile, 300–470 wins in a day of it: Trobyss 473 on
  12-26, Fox___ 490 over 12-13/14, Turbofish 300 on 12-24, hunter2 310 on 12-27.
- Prospecting (210–500) shows little lift on the pages: 1 in 42–57 rolls against the drop's 1 in 50.
- Ten of eleven closed after their totems (1–16 days later); uaprsf closed 4 days before.

## B — ours, by the farm's own path (World `logs/world/2026-12-31.json`, 00:00 UTC; `5ea5c2b`)
Command: `node --import tsx docs/strategy/145/farm.mts <variant>[,…] --runes 2|3 --json <f>`, then `node docs/strategy/145/table.mjs <f>`
(`BEST=1` for the best of each variant).
- **The World:** the snapshot, plus the five totems banked at 00:12. To the stage in force the probe adds:
  - `achievements`: secrets_in_the_sand and sandwhispers_hidden_treasure;
  - `party.farm`: the line;
  - `party.runes.healing_aura_rune`: 2 or 3 (the third copy banked).
- **What it leaves out:** no raid's window is kept (142's E.4), nobody is running, there is no spawn. Every potion of the line is
  laid in at 10,000 (`asis`: the bank as it stood).
- **The path:** `farmSearch` runs to its end. Each kept party is rated as `keptFarm` rates it (its sets, `WIN_N` rolls seeded by
  the fight; s a win is `partyCycle`). Then `partyChoice` runs for First and Fifth, with the kept sets in `World.farmSets`.
- **The copy:** this copy held another session's uncommitted S10-22 edits while the probe ran. The key variants run again on a clean
  export of `5ea5c2b` gave byte-identical output.

### 1. The line's potions (HS Health Splash, HB Health Boost, FR Fire Res, AR Air Res, GH Greater Health)
| line | aura runes | party | p | s a win | a win, by member |
|---|---|---|---|---|---|
| the four | 3 | **First + Second + Fourth (the farm's choice, 18 a stay)** | 97.5% | 193 | First 1.03 FR + 1.03 AR · Second 15.24 HS · Fourth 6.29 HS + 1.03 HB |
| the four | 3 | Fifth + Second + Fourth | 96.8% | 192 | Fifth 1.03 AR + 1.03 HB · Second 12.35 HS · Fourth 5.53 HS + 1.03 HB |
| the four | 3 | First + Fifth + Second (or Fourth for Second) | 98.3% | 182 | First 12.13 HS · Fifth 1.02 AR + 1.02 FR · Second 4.77 HS |
| the four | 2 | Fifth + Second + Fourth (kept; **the farm plays its held plan: 82.8%, 203 s, 18 a stay; 30.6 HS + 1.21 each AR, FR, HB**) | 91.0% | 180 | Fifth 1.10 AR + 1.10 FR · Second 15.16 HS + 1.10 HB · Fourth 10.53 HS |
| the four | 2 | First + Fifth + Second (or Fourth) | 99.5% | 172 | First 4.35 HS · Fifth 1.01 AR + 1.01 FR · Second 10.75 HS |
| + GH | 3 | **First + Second + Fourth (the farm's choice, 19 a stay)** | 98.3% | 185 | First 1.02 HB + 11.69 GH · Second 14.33 HS · Fourth 3.44 HS |
| + GH | 3 | Fifth + Second + Fourth | 98.8% | 183 | Fifth 1.01 AR + 1.01 HB · Second 5.88 HS · Fourth 11.88 HS + 0.31 GH |
| + GH | 3 | First + Fifth + Second (or Fourth) | 98.3% | 168 | First 6.02 HS · Fifth 1.02 AR + 1.02 HB · Second 10.79 HS |
| + GH | 2 | **First + Second + Fourth (the farm's choice, 13 a stay)** | 91.8% | 208 | First 1.09 AR + 17.47 GH · Second 5.55 HS + 1.09 HB · Fourth 22.50 HS + 1.09 HB |
| + GH | 2 | Fifth + Second + Fourth | 98.5% | 153 | Fifth 1.02 AR + 5.11 GH · Second 14.39 HS · Fourth 10.38 HS |
| + GH | 2 | First + Fifth + Second | 99.3% | 154 | First 5.00 HS · Fifth 1.01 HB + 1.01 FR · Second 11.01 HS |
| + GH | 2 | First + Fifth + Fourth | 98.0% | 166 | First 5.69 HS · Fifth 1.02 FR + 1.02 HB · Fourth 10.87 HS + 0.23 GH |
| + Champagne | 3 | **First + Second + Fourth (the farm's choice, 17 a stay)** | 97.3% | 194 | First 1.03 FR + 1.03 AR · Second 5.83 HS · Fourth 15.71 HS + 1.03 Champagne |
| + Champagne | 3 | Fifth + Second + Fourth | 99.8% | 170 | Fifth 1.00 AR + 1.00 FR · Second 11.17 HS + 1.00 HB · Fourth 3.24 HS + 1.00 HB |
| + Champagne | 3 | First + Fifth + Second (or Fourth) | 99.0% | 176 | First 11.72 HS · Fifth 1.01 AR + 1.01 FR · Second 3.29 HS |
| + Champagne | 2 | Fifth + Second + Fourth (kept; the farm plays its held plan: 89.3%, 169 s, 20 a stay) | 93.3% | 164 | Fifth 1.07 AR + 1.07 FR · Second 13.77 HS + 1.07 Champagne · Fourth 10.05 HS + 1.07 Champagne |
| + Champagne | 2 | First + Fifth + Second (or Fourth) | 99.3% | 171 | First 4.14 HS · Fifth 1.01 AR + 1.01 FR · Second 10.69 HS + 1.01 HB |

- The farm takes the first passing party in 107's order: a capped fighter and the two thirds (First + Second + Fourth, then Fifth +
  Second + Fourth), then two capped fighters and a third. So it rarely plays its cheapest kept party, which is First + Fifth + Second.
- Within a try it takes **the held plan before the kept sets**. With two aura runes that puts Fifth + Second + Fourth's held plan
  (82.8%) in play over its kept 91%.
- **Greater Health** goes onto the farm's choice at 11.7 a win (First), the Red Dragon's and the Sun's potion.
- **The Champagne** changes nothing on the farm's choice (97.3% against 97.5%; a bottle for a Health Boost).

### 2. Each missing piece of A, one copy banked (the line's four potions)
| piece added | aura runes | kept | the farm's choice: party, p, s a win, wins a stay | the best kept (fewest s a win with the potions at their chain): party, p, s a win, potions a win |
|---|---|---|---|---|
| Greater Healing Rune | 3 | 4 | First + Second + Fourth 95.0%, 200 s, 21 | Fifth + Second + Fourth 99.0%, 162 s, 11.5 HS + AR + FR |
| Greater Healing Rune ×2 | 3 | 4 | First + Second + Fourth 98.5%, 192 s, 22 (16.65 HS + AR + FR) | First + Fifth + Second 99.5%, 161 s, 9.3 HS + AR + HB |
| Adamantite Shield | 3 | 4 | First + Second + Fourth 98.5%, 174 s, 23 (16.6 HS + AR + FR) | Fifth + Second + Fourth 99.8%, 169 s, 9.6 HS + HB + FR |
| Hell Reaper | 3 | 4 | First + Second + Fourth 96.8%, 189 s, 20 (19.0 HS + AR + FR) | First + Fifth + Second 99.3%, 141 s, 11.0 HS + HB + AR |
| Desert Wrap | 3 | 4 | First + Second + Fourth 94.5%, 198 s, 14 | First + Fifth + Second 99.0%, 174 s, 15.8 HS + FR + AR |
| Corrupted Skull | 3 | 4 | First + Second + Fourth 98.5%, 190 s, 18 | First + Fifth + Fourth 99.0%, 166 s, 14.2 HS + FR + AR |
| Malefic Crystal | 3 | 4 | First + Second + Fourth 98.0%, 191 s, 18 | Fifth + Second + Fourth 98.5%, 172 s, 15.3 HS + AR + HB |
| Desert Whip | 3 | 4 | First + Second + Fourth 97.8%, 187 s, 16 | Fifth + Second + Fourth 98.5%, 176 s, 16.7 HS + AR + HB |
| Topaz Book | 3 | 4 | First + Second + Fourth 96.8%, 195 s, 17 | First + Fifth + Second 98.3%, 181 s, 16.5 HS + AR + FR |
| Malefic Armor | 3 | 4 | First + Second + Fourth 97.5%, 193 s, 18 | First + Fifth + Second 98.3%, 182 s, 16.9 HS + AR + FR |
| Hell Legs Armor | 3 | 4 | First + Second + Fourth 84.0%, 219 s, 16 | First + Fifth + Second 97.5%, 181 s, 16.4 HS + HB + AR |
| Adamantite Platebody | 3 | 4 | First + Second + Fourth 95.3%, 200 s, 17 | Fifth + Second + Fourth 98.5%, 160 s, 13.4 HS + 2 HB + FR |
| Darkforged Plate | 3 | 4 | First + Second + Fourth 98.8%, 188 s, 17 | Fifth + Second + Fourth 99.3%, 159 s, 13.1 HS + AR + FR |
| Mesh Legs Armor | 3 | 4 | First + Second + Fourth 97.0%, 190 s, 17 | Fifth + Second + Fourth 99.5%, 159 s, 14.2 HS + 2 HB + AR + FR |
| Darkforged Boots | 3 | 4 | First + Second + Fourth 95.8%, 197 s, 18 | Fifth + Second + Fourth 99.3%, 165 s, 14.1 HS + HB + AR + FR |
| Emerald Book | 3 | 4 | First + Second + Fourth 96.8%, 195 s, 17 | Fifth + Second + Fourth 98.0%, 176 s, 16.1 HS + AR + HB |
| Greater Topaz Amulet | 3 | 4 | First + Second + Fourth 90.8%, 202 s, 16 | First + Fifth + Second 98.3%, 182 s, 16.9 HS + AR + FR |
| Sand Snakeskin Armor | 3 | 4 | First + Second + Fourth 98.0%, 191 s, 18 | Fifth + Second + Fourth 99.0%, 157 s, 14.1 HS + 2 HB + AR |
| Air Shield | 3 | 4 | First + Second + Fourth 98.0%, 193 s, 18 | First + Fifth + Second 98.5%, 171 s, 15.3 HS + 2 HB + FR |
| Mesh Armor | 3 | 4 | First + Second + Fourth 96.0%, 198 s, 16 | Fifth + Second + Fourth 97.0%, 179 s, 15.2 HS + AR + FR |
| Sapphire Book | 3 | 4 | First + Second + Fourth 96.5%, 193 s, 18 | First + Fifth + Second 99.3%, 176 s, 15.9 HS + FR + AR |
| Lizard Boots | 3 | 4 | First + Second + Fourth 88.8%, 208 s, 16 | First + Fifth + Second 98.8%, 169 s, 14.4 HS + FR + AR |
| **the five from the bank** (Hell Reaper, Darkforged Plate, Corrupted Skull, Malefic Crystal, Topaz Book) | 3 | 4 | **First + Second + Fourth 99.0%, 152 s, 24 (15.68 HS + AR + FR + HB)** | Fifth + Second + Fourth 99.3%, 148 s, 12.1 HS + AR + HB (First + Fifth + Second 99.8%, 142 s, 11.25 HS + AR + FR) |
| A's 21 pieces, two copies each (the board's shape) | 3 | 4 | First + Second + Fourth 98.0%, 185 s, 29 (its held plan) | First + Fifth + Second 100.0%, 117 s, 2.5 HS + HB |

- **With two aura runes** (the same 23 pieces, the `--runes 2` runs), the best kept party is First + Fifth + Second at
  97.8–99.8% on 9.3–17.2 Health Splash. The farm's choice falls:
  - First + Second + Fourth at 75.5–93.3%;
  - or, where that try fails, Fifth + Second + Fourth's held plan at 79–88.5%;
  - except two Greater Healing Runes (98.5%) and the board's shape (98.0%).
  - The five from the bank: First + Second + Fourth 90.0%, 205 s, 14 a stay.
- **The search is one change at a time**, so adding a piece can move the farm's choice either way (the Hell Legs: 84.0%). Each row
  is one run.

### 3. 144's question, as it applies on the bank as it stood (`asis`, three aura runes)
`partyChoice` asked for First is none; asked for Fifth it is Fifth + Second + Fourth at 95.0% (its held plan), 5 wins a stay on the
109 Health Splash banked. With 10,000 Fire Res laid in, First's answer is First + Second + Fourth at 97.5% (the kept sets). With two
aura runes, both are none.

### 4. Why `partyChoice` returned none on 144's probe
`farmPlan` walks its tries in 107's order and returns the first that passes the floor, whoever asks.
- **The first try** is First + Second + Fourth. Its held plan is 0%. Its kept sets wear a Fire Res on First; the search solved them
  on the line laid in (`withLine`).
- **The farm's bank holds every Fire Res out.** It holds back a spawn's stock of each potion on the line (`farmBank` → `farmHeld`
  → `eventStocks`). The Red Dragon's small_becomes_great keeps 260 Fire Res, and the bank holds 232. So `keptFarm` finds a piece
  not held and gives nothing.
- **The second try passes.** Fifth + Second + Fourth passes on its own held plan (95.0%, no Fire Res), and `farmPlan` returns it.
- **First is not in that party**, so `choiceOf` skips the boss and First's answer is none. It is not a farm that cannot pass: the
  same World gives Fifth a party, and laying in Fire Res alone brings First's back.
- **144's held search on the farm's bank (0%) is not reproduced here.** First + Fifth + Second's held plan is 86.8% with the Fire Res
  and 87.8% with none banked. 144's scratch script is gone.

## C — the cost of B's best two plans (the farm's choice, three aura runes)
- **Plan 1:** the line's four potions and nothing else. First + Second + Fourth, 97.5%, 193 s, 18 wins a stay.
- **Plan 2:** plan 1 with the five pieces from the bank. First + Second + Fourth, 99.0%, 152 s, 24 wins a stay.

The rates and prices behind the table:
- **The pages:** 24 at 1 in 50 rolls, every member rolling, is 400 wins. The board's 1 in 42–57 gives 336–456.
- **The coins:** 1.2 a win, the board's lowest, near our prospecting of 300–430. 0.9 with no lift would stretch every coin line by a
  third.
- **The keys:** each stay costs a key a member, 3 × 5 coins.
- **The chain:** `xp.ts potionSec`, to the leaves:
  - Health Splash 206.5 s, of which the algae is 150 s;
  - Health Boost 431.5 s; Fire Res and Air Res 672 s each (maple sap from 7.5 maple wood);
  - Greater Health 441.5 s.
  - Brewing itself is 2.5 s a potion.

| | plan 1 | plan 2 |
|---|---|---|
| wins: the pages · coin_collector (494 coins) · the bag (208 more held) | 400 · 412 · 568 | 400 · 412 · 362 |
| coins a win in keys · net | 0.83 · 0.37 | 0.63 · 0.57 |
| all three achievements | 568 wins (the bag last) | 412 wins (coin_collector last) |
| the kit for the pages | 8,612 HS, 412 each of FR, AR, HB | 6,272 HS, 404 each of FR, AR, HB |
| the kit for all three | 12,229 HS, 585 each | 6,460 HS, 416 each |
| the pages' algae (4,250 banked) | 4,306 | 3,136 |
| Third's Health Splash work for the pages: nettle beyond the 932 banked (39 s), sunflower (30 s), brewing | 125 h | 88 h |
| the chain for the pages: full · with the banked algae | 697 h · 338 h | 559 h · 298 h |
| the chain for all three: full · with the banked algae | 990 h · 480 h | 576 h · 307 h |
| the trio: the pages · all three | 21.4 h · 30.5 h | 16.9 h · 17.4 h |
| the pages' HS in the Sun's windows of 14 (251 HS each) | 34 | 25 |

- **If the farm took its best kept party** (First + Fifth + Second): plan 1 drinks 16.9 HS a win (6,760 for the pages, 540 chain h);
  plan 2 drinks 11.25 HS (4,500, 407 h) at 142 s.
- **The potions bind, not the trio.**
  - The trio needs 17–21 h for the pages; at ~8 h of farming a day that is 2–3 days.
  - Plan 2's HS asks ~88 h of Third (nettles, sunflowers, brewing) on top of its day, or 3–4 days of a whole Third.
  - The res potions' maple sap (267 banked against 404–585) asks ~140 more sap of the woodcutters.
- **The Sun on the same days.**
  - A window of 14 keeps 251 HS and 141 GH. The raids' windows come first, because the farm's bank leaves out a raid's window
    (`raidKept`).
  - The farm needs no Greater Health on its line.
  - The farm's 3,136 algae leave ~1,100 of the 4,250 banked. The Sun's HS and GH take ~200 algae a window, so `bids.algae` or the
    fishers refill it within the week.
- **No Greater Healing Rune before the pages.** 200 coins held come only after ~310 (plan 2) to ~480 (plan 1) wins net of the keys,
  past the pages. They would then serve only the last ~100 wins. The bag's 4 points are the better use.

## D — the verdict: worth it
The Empress's 13 points cost plan 2's ~52 hero hours (17.4 trio hours) and ~576 chain hours (307 with the banked algae). Beside the
open rows:

| row | points | left | hero h | chain h (full · algae banked) | points / 10 hero h | points / 100 chain h |
|---|---|---|---|---|---|---|
| **the Empress, plan 2** | 13 | 412 wins | ~52 | ~576 · ~307 | **2.5** | **2.3 · 4.2** |
| the Empress, plan 1 | 13 | 568 wins | ~91 | ~990 · ~480 | 1.4 | 1.3 · 2.7 |
| the island (a_peaceful_island) | 4 | 436 kills: sandwarden 169 (1,209 s), snake ~125 (~420 s), scorpion 142 (39 s) | ~73 | ~21–45 (179 HB; the snake's AR) | 0.55 | ~9–19 |
| the Red Dragon (draconic_harvest) | 4 | 82 scales (142's E.1: ~30 GH a scale, eight spawns) | ~15 | ~460 · ~360 (2,500 GH + ~850 FR) | 2.7 | 0.9 · 1.1 |
| the Sun (king_of_the_sun + ultimate_rune) | 9 | 83 kills, 121 coins: ~11 windows at ~8 kills | not measured | ~1,500 (143: a window's kit asked, 448 EHS + 251 HS + 141 GH + 28 HB + 28 FR, ~143 h) | — | ~0.6 |

**The lines to enter, in this order:**
1. **The pieces first**, all from the bank. In stage 5:
   - `pieces` + `"hell_reaper"`, `"darkforged_plate"`, `"corrupted_skull"`;
   - `make`: `"hell_reaper": { "count": 1 }` (Second), `"darkforged_plate": { "count": 1 }` (Third).

   The Corrupted Skull has no recipe, so `make` refuses it. It is the Cultist Wizard's, for 75 of the 132 Corrupted Gems. The farm's
   choice wears it (Fourth), and the Hell Reaper and the plate (Second). Whether the stage buys it unasked was not probed (What was
   left). Without it the reaper and the plate give 98.5%, 177 s, 18.5 HS a win.
2. **Then the Empress**, in stage 5:
   - `achievements` + `"secrets_in_the_sand"`, `"sandwhispers_hidden_treasure"`. Not coin_collector (133's reason); it closes by
     itself with the farm's coins, at ~412 wins.
   - `party.farm`: `{ "sandwhisper_empress": ["health_splash_potion", "health_boost_potion", "fire_res_potion", "air_res_potion"] }`.
     No Greater Health, Enhanced Health Splash or Champagne.
   - `party.runes.healing_aura_rune`: 3 (25,000 gold). With two, the farm plays the 82.8% held plan on 30.6 HS a win.
   - No Greater Healing Runes. The coins go to the keys, then the bag.
3. **Fire Res:** First's set wears one a win. Until the bank holds more than the Red Dragon spawn's stock (260), the farm's first try
   cannot be worn. Fifth + Second + Fourth then plays its held plan, a few wins a stay.

**A decision for the chat (an engine change, not this task's):** the farm's order. 107's order puts a capped fighter and the two
thirds first. Plan 2's First + Fifth + Second drinks 11.25 HS a win at 142 s; the farm's choice drinks 15.68 at 152 s, a quarter
more Health Splash.

## What was left
- **The farm's order and the held plan first** (B.1, D): with two aura runes the farm plays an 82.8% held plan over 91% kept sets.
- **A stay is one chunk**, so the keys cost 0.6–0.8 coins a win (3 an entry, 18–24 wins a stay). The board stayed for hours an
  entry. This is 133's "not done".
- **The search is one change at a time.** A piece added moves the farm's choice between 15.7 and 21.5 HS a win. The rows are one run
  each.
- **The Corrupted Skull bought for gems unasked** (no `make` for a piece with no recipe) was not probed.
- **144's held search at 0%** is not reproduced (86.8–87.8% here).
- **The other rows' hours** are from 142, 143 and 144's figures and state.md's counts. The Sun's hero hours were not measured.
- **Prospecting:** the pages a win use 1 in 50 rolls. The board shows little lift; the coins at 1.2 a win are the board's lowest.

## Files
- `docs/strategy/145/board.mjs` (A), `farm.mts` (B; `WHY=1` prints B.4's lines), `table.mjs` (B's tables).
- `tasks/145-the-empress-read.report.md`, `docs/tasks.md`.

## Proof
- A: `node docs/strategy/145/board.mjs` on the live folder's `logs/board/` (read at 14:00 local, the last read 12-31 12:00 UTC).
- B: `node --import tsx docs/strategy/145/farm.mts …` on `logs/world/2026-12-31.json`, `5ea5c2b`. A clean export of `5ea5c2b` and the
  copy's tree gave byte-identical blocks for `line`, `asis` and the five pieces.
- The gate: `npm run check -- check-docs` green (161 rows, 161 reports; its only note is `docs/parked.md` over its budget, the chat's
  file). The work ran in the season copy, which another session's open S10-22 edits held. The commit was made and landed from the
  fleet copy (clean, on `rework`'s top), and the files were taken back out of the season copy.

Run: 13:57–14:50 (local, 12-31 13:57–14:50) · claude-opus-5-5 · gate 1 run (check-docs), 0.8 s · review: none (no src/ change)
