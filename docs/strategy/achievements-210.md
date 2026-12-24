# The road to 210: what closes each open achievement, as the board did it

Planning chat, 2026-12-24 (season day 55; second cut, 11:00 UTC), asked by Alex: every achievement, fast, the way the leaders
did it; the past tasks' tails set aside. Sources: the board watch 11-22 → 12-24 08:00 UTC (`logs/board/derived/data.js`, the
raw achievements of 12-24 08:00), the members' counters since 12-07 (`logs/board/counters/`), our journal 12-01 → 12-24, the
market read, the World of 12-24 00:00. "est." is an estimate; the rest is read.

## 1. The board
- **210 is reachable**: Wudagem and uaprsf on 12-14 (d45), Fox___ on 12-24 (d55). From 130 to 210: 9, 11 and 17 days.
- **Three fighters at 50 carry it**: Fox___ closed the gate, the Empress, the island and the codex with the other two at 28–45.
- **The order after ~130** (the nine accounts that killed the Empress): carnivore → the gate and the Hell Reaper → the Empress →
  the island's kills → her farm (codex, coins, bag) → the dragons and the Sun last.
- **They eat and they trade tasks**: Turbofish 194,598 `use` to 3,270 rests, ront_tv 141,572 to 8,660; items tasks by
  `task_trade` (br_lemes 1,493 trades for 975 tasks, ront_tv 1,537 / 899, Myoto 1,096 / 733); uaprsf, aropan and Turbofish
  cancel half their draws (uaprsf 7,627 taken, 4,020 cancelled).

## 2. What holds us — five things, none of them the game
1. **A calendar we have not entered.** The Sun: Mon, Wed, Fri 21:00 UTC. A window gives the modest accounts 7–18 wins
   (Turbofish 18, 17; hunter2 7–9; aropan 26, 15, 3, 4) and at most 25 coins. 100 wins and 150 coins: **6 windows at best,
   8–10 likely**. From 12-28: 01-08 at best, 01-11 … 01-18 likely. Every window missed is 2–3 days.
2. **Events used at a fifth.** 12-24 05:51 the efreet portal: Fifth alone (`alone.efreet_sultan` is `[]`, one Adamantite Sword),
   35 kills in 57 min — fight 1,125 s, **rest 2,231 s**, with 3,538 Cooked Chicken and 849 Cooked Hellhound Meat banked. At 35 a
   portal the gate's 465 efreets are 13 portals (0.56 a day: 23 days); five heroes eating are ~300 a portal: two portals.
   12-24 07:08 the Red Dragon's spawn: "nobody needs it". Spawns a day since 12-01 (journal): corrupted owlbear 0.85, ogre
   0.81, Sunsting 0.81, efreet portal 0.56, Magic Apparition 0.56, Red Dragon 0.51, corrupted portal 0.47, Duskworm 0.43.
3. **Tasks by kills only.** tasks_coins_fan 672 of 1,000 at 12–19 a day: ~20 days. `tasks.md`: "Items tasks are taken by
   nobody." The bank fills them: maple wood 31,103 (100–400 a task), adamantite bars 488, palm planks 478, strange ore 2,681,
   torch cactus flowers 3,252; the items master (4, 13) is three tiles from a bank (7, 13). ~1–3 min a task: **a day or two**.
4. **The kit, not the potions.** In today's sets a kill costs 5–13 Greater Health (the sandwarden's trips: 100 for 10 wins)
   and ~83 s of rest (the dusk beetle: 418 s a win). The algae bounds the potions: 2,463 banked (1 in 10 a fishing gather;
   79 on sale) is ~4,900 Greater Health or Splash, and the Sun alone asks ~600 Splash + 150–360 Greater Health a window.
   So the standing kills (the island's ~800, the dragons' ~4,000) are done in sets that drink little, as the board's:
   - the baby dragon, 145 kills in 2 h with no potion in the belt (TheCarriedOne): Moonlight Staff, Fire Shield, mithril helm, body and legs,
     Adamantite Boots, mithril rings, the Grand Master's amulet, Altar Totem, Life Crystal, New Year's Star, healing rune —
     we hold every piece but the totem (a_favored_champion, ~12-30);
   - the scorpion, 116 kills in 2 h with no potion (_zero_): Hell Reaper, Dreadful Shield, Corrupted Crown, Heart Amulet,
     Life Crystal, Enchanted Rune;
   - the Empress (Turbofish, 244 wins in its first 9 h): one tank — Adamantite Sword, Adamantite Shield, Corrupted Crown,
     Adamantite Boots, Heart Amulet, Life Crystal, totem, fire and air res potions — and two strikers on Hell weapons with
     aura runes and Splash. Ours lacks the totems (12-30), the crown (220 gems: 224 held) and the shield (3 adventurer skulls,
     the Duskworm's; a Mithril Shield is 15/15 against its 18/18).
   - the Sun: water or fire weapons (res −20), fire res. Three Moonlight Staffs and the Hell Reapers are its damage.
5. **Lists.** 15 open achievements are on no list; the market's floor (0.5 h a 1,000 gold) refuses the alexandrite (39,998)
   that makes the second Moonlight Staff today; Third fights 8 h a day (`lone`) while it is the only brewer, cook and fisher.

Not the cause, though the first cut said so: the potions' price. `xp.ts fieldSec` does price an egg at 480 s against the 52–58
measured, but that makes the solver rest in place of drinking — which the algae would force anyway.

## 3. The 23 open, 80 points — the move for each

| code | pts | now | the move | bound by | date est. (best … likely) |
|---|---|---|---|---|---|
| master_alchemist | 2 | 3,724/6,000 | running (Third) | hours | 12-25 |
| elementary_book | 4 | 20/30 | running (the Rosenblood farm) | hours | 12-25 … 12-26 |
| pearl_fisher | 1 | 391/500 | Third on salmon after the flowers; listed | hours | 12-27 … 12-28 |
| tasks_coins_fan | 5 | 672/1,000 | **items tasks from the bank (task 129)** | the task | 2 days after it lands |
| a_favored_champion | 4 | 425/500 | at its ceiling: 15 offerings a day | calendar | 12-29 … 12-30 |
| queen_of_the_enchanted_forest | 3 | 56/75 | the Fairy's windows, 3–5 wins each | calendar | 12-29 … 01-03 |
| closing_the_gate | 4 | efreet 35, grimlet 275 of 500 | **all five at the portals, potions allowed, eating (stage line; 129 B)** | spawns | 2 efreet portals: 12-28 … 01-02 |
| welcome_to_hell | 3 | 0/1 | the gate's Book from Hell → a Hell Reaper; listed that day | the gate | the day after |
| corruption_eradicator | 4 | 304/800 | grimlets 0.4 a kill: a portal with five ≈ 90 (est.); an owlbear or ogre spawn ≈ 10 (12-24's three: 30) | spawns | 01-01 … 01-06 |
| magic_lumberjack | 2 | 1,490/3,000 | Second + Fourth (woodcutting 35, listed 12-24) | spawns | 01-03 … 01-06 |
| magic_harvester | 3 | 171/500 | 329 sap at ~17 a hero a spawn: two hands 17 days | spawns | 01-10, or gems |
| a_peaceful_island | 4 | 40, 0, 0, 154 of 250 | listed when the sets drink little (totems, crown, staffs, earth shield) | the kit | 12-31 … 01-04 |
| carnivore | 2 | 5 of 6 | the island's 250 scorpions drop ~125 meat | the kit | with it |
| around_the_world · sands_of_power | 5 · 3 | 5 of 6 · 0/1 | one Empress kill in Turbofish's shape | the kit, task 130 | 12-31 … 01-03 |
| secrets_in_the_sand · coin_collector · sandwhispers_hidden_treasure | 5 · 4 · 4 | 0 | her farm: ~550 trio wins ≈ 18–20 h at the board's 30 an hour | hours | 2 days after the first kill |
| draconic_harvest | 4 | 0 | ~3,000 baby dragons (the bones) in the staff sets; ~1,000 red dragons at ~4 spawns | the kit, spawns | 01-03 … 01-08, or gems |
| king_of_the_sun · ultimate_rune | 5 · 4 | 0 | **the key, the raid's search (task 128)**; first window 12-28 | calendar | 01-08 … 01-18 |
| magic_power | 3 | 0/1 | 2 fennec ears behind the Sun's key, 3 carapaces, an alexandrite | the key | with the Sun's first weeks |
| art_of_teleportation | 2 | 41/100, 0, 0, 0 | the `use` path (task 131); recall 103 on sale at 35, forest bank 152 at 159 | the task | any day |

**In sum (est.)**: ~146 by 12-30 · ~175 by 01-03 · ~195–201 by 01-08 · 210 with the Sun's last window, 01-08 at best,
01-11 … 01-18 likely. Gems (Alex's) pull the spawn-bound rows in: the Red Dragon, the efreet and corrupted portals, the Magic
Apparition — 50 a spawn on 12-14.

## 4. What is done, in order
1. **The stage's lines** (the chat; no restart): the efreet's potions; the alexandrite's purse (`worthFloor` 0.3, a purchase
   45,000); the crown, an earth shield, Enchanter Pants on `pieces`; pearl_fisher; Third's `lone` off.
2. **128 — the Sun**: the key as the way in and back, the keys' kills (bounded), the raid's search, sun_shield. Live before
   12-28 20:30 UTC.
3. **129 — items tasks from the bank; a stay eats**: +5 in days; the spawns' kills doubled; rest (17–25% of every hero's
   metered hours on 12-24) to the food the bank holds.
4. **130 — the Empress**: the boss's search (the raid's, 128 C), her farm behind the keys, the first kill ~12-31.
5. **131 — the `use` path** (the teleports), the fennecs behind the Sun's key.
6. The lists as the kit comes: a_peaceful_island, carnivore, draconic_harvest (with `alone` for each), the Sun's lines,
   welcome_to_hell and `hell_reaper` the day the gate closes, the Empress's three after her first kill.

## 5. Not known
- Our p at the Empress and the Sun: only the sim, low on parties (114 C: the search, not the fight).
- The potions the board drinks a fight (the belts are read between fights).
- The draw's pool of items tasks for a character (the docs state none): the first draws say.
- magic_harvester and the red scales without gems: the spawns decide.
