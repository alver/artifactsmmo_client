# 136 — The Red Dragon on little: the full solve where the look loses, a take past a stack, the board's sets

**135 put the Red Dragon's spawn in the fleet's day and showed what the fleet brings from it: nobody today, and Fifth
alone with a totem — 26 kills a spawn, 2.6 scales, 38 spawns for a hundred where 33 are expected to the deadline, at 7
Greater Health a win. The board's heroes kill 60–75 an hour there. So draconic_harvest (4 points) is out of reach as the
fleet fights, for three reasons the report names: the planning look loses a fight the full solve wins (First p 1.000 is
not admitted), a trip ends when one stack of a restore potion ends (13 kills; the Fennec's 6 a key), and the set drinks
seven potions a win where the board's drink few. This task repairs the first two and says what closes the third. A cap:
four hours — A and B whole, then C as far as the cap goes (it is read-only and may end in a second run). An engine
change: a restart (Alex's), not inside 20:30–22:30 UTC, nor in the two hours before a Sun window (Mon, Wed, Fri 21:00
UTC).**

Read first: `tasks/135-…report.md` (the Red Dragon's table, "What was left"), `docs/arch/fight.md` (`admitted`, the
planning look), `docs/arch/planner/events.md` (a member's kills and its stacks, the trip behind a fare),
`docs/arch/gear.md` (the utility slots, a stay's refill), `docs/arch/planner/food.md` (a kill's belt, the bag's room),
`docs/strategy/111/board.md` (the board at the Red Dragon: rows 358–363), `docs/strategy/111/kit.md` (rows 81–82),
`scripts/board/README.md` (the watch's counters and derived reads).

## Why
- **The look.** 135's report: "With 10,000 of each banked, First and Fifth are still not admitted: `reach.ts admitted`
  asks the planning look first (`planRec`, three candidates a slot), and that look loses. The full solve on the whole
  bank does win (First p 1.000, Fifth 0.998)". `events.md` already has the same loss behind a fare ("on 12-12 it lost
  Fifth's 96.5% set at the Sea Marauder"), repaired there by asking the full solve alone.
- **The stack.** The same report: "The Greater Health stack ends each trip: about 7 a win, 100 to a stack, so 11–13
  kills"; two trips fit a spawn. The Fennec (magic_power, 3 points; 2 ears at 1 in 16) is the same shape and each of its
  trips costs a Sonnengott Key: the stock of 12-27 00:00 UTC asks 87 Greater Health for a step of 6 kills.
- **The potions.** A hundred scales are ~1,000 kills: at 7 a win 7,000 Greater Health, 3,500 Algae — the bank held 2,128
  on 12-27 and the Empress's farm asks 1,170. The row needs a set that drinks little, not a longer trip alone.
- **The board** (`docs/strategy/111/board.md`, levels 50): uaprsf/frtCombat 182 kills, no death, 75 an hour — Moonlight
  Staff, Fire Shield, Desert Wrap, Medic Armor, Enchanter Pants, Adamantite Boots, Mithril Ring ×2, Dust Amulet,
  Sandwhisper Codex, Corrupted Skull, Altar Totem, Greater Healing Rune, belt Fire Res; Fox___/Fox_2 151 kills, 60 an
  hour — Adamantite Sword, Fire Shield, Mithril Helm, Obsidian Armor, Enchanter Pants, Mithril Boots, Mithril Ring ×2,
  Greater Emerald Amulet, Emerald Book, Corrupted Skull, Life Crystal, Enchanted Rune, belt Fire Res and Greater Health;
  uaprsf/frtCraft 148 kills, 60 an hour — Adamantite Sword, Fire Shield, Corrupted Crown, White Knight Armor, Enchanter
  Pants, Adamantite Boots, Mithril Ring ×2, Amulet of the Grand Master, Altar Totem, Emerald Book, Corrupted Skull,
  Greater Lifesteal Rune, the same belt; uaprsf/frtFish 144 kills, 72 an hour — Hell Reaper, the first's armour.
- **What the fleet holds of it** (the status of 12-27 15:17 UTC): Adamantite Sword 1, Fire Shield 4, Moonlight Staff 2,
  Enchanted Rune 1, Life Crystal 1, Corrupted Crown 1, Greater Emerald Amulet 2, White Knight Pants 1; Enchanter Pants
  none (on `pieces` since 12-24, "not asked by the road"), Altar Totem none (five with a_favored_champion, ~12-30).
- **The keys starve the Fennec.** Every fighter's step of 12-27 cuts `src:fennec_ear` "by keys": the raid's ask (12: an
  entry and two ways back for each of five) is above the 10 held, Fifth farms them at 114 s a win and 78%, and each of the
  Sun's windows takes five. No step farms a key for the Fennec's trip.

## Where this starts
The top of `origin/rework` (`60678e7`, 135) — name it.

## The change
- **A. The full solve where the look loses.** For a fight a demand asks — an event's member, a kill's belt, a `spawns`
  row's monster — `admitted` does not stop at a planning look that loses: the full solve answers, as behind a fare. Say
  what it costs a decision (seconds), and keep the look where it wins. On the live World First is then admitted to the
  Red Dragon with the potions held; say who else.
- **B. A take past a stack.** A fight step's take of a restore potion may be more than a slot's 100: one stack worn, the
  rest in the bag beside the food (the drops' room kept), put on from the bag when the worn stack drains — no bank trip.
  The kills of a trip are then what the take, the bag and the time give: a kill's belt, a spawn member's hour, a trip
  behind a key or a fare. The asks (a kill's belt, a spawn's stock) follow the larger take, bounded as today by the
  stock above a raid's window. A raid's or a party's kit is not touched. Expected: the Fennec's trip is 20 kills or more
  on one key; a spawn member's hour is bound by the hour.
- **C. The Red Dragon's set (read-only), the board first** (Alex, 12-27: what the other players did is read before a
  plan is made). `logs/board/counters/intervals.csv` holds the Red Dragon's fifteen intervals of 12-08 → 12-25:
  uaprsf 57–75 kills a hero a spawn on about one `use` a kill and no `rest` (12-08/1800Z: frtMiner 57 kills, 62 uses, 1
  rest; its belt in 111's rows is Fire Res alone); Fox___ 46–66 (12-24/0600Z), 760 kills in all over nine spawns and
  seventeen days; Turbofish 36–44 a hero with five (12-25/1200Z: 195 kills, 23–42 `equip` a hero; 3,364 and 1,540
  Greater Health brewed in the two days); hunter2 and aropan 21–57. For each of these styles say, from the derived
  reads around those intervals (`logs/board/derived/`): the set, the belt and its quantities before and after, the
  food, the uses, rests and equips a kill. Then, on the live World, today and with five Altar Totems banked, for each
  of the five: the best set of what is held — p, seconds a win, potions a win by code, kills in a spawn's hour after B.
  Then the same with each piece the board wears there and the fleet lacks added alone, and the best few together:
  Enchanter Pants, Obsidian Armor, White Knight Armor, a second Adamantite Sword, a Lifesteal Rune (20,000 gold) or a
  Healing Rune (10,000) of the rune vendor, a Greater Healing or Greater Lifesteal Rune (100 Sandwhisper Coins at the
  trader: the Empress's farm pays them), Corrupted Skull (75 Corrupted Gems), Emerald Book (30 Elemental Pages),
  Sandwhisper Codex, Medic Armor, Dust Amulet, Desert Wrap, Red Dragon Shield (4 of the row's own scales), the Hell
  Reaper. Each one's bill from what is held, and what is locked. The answer the chat needs: which style the fleet can
  run on 12-30 and which after the Empress's farm; the lines for `pieces`, `alone` and `buy` that bring a spawn to 100
  kills or more on two potions a win or fewer, in the order of kills a spawn gained per hour (or gold) of getting; and
  why Enchanter Pants is "not asked by the road" with the Red Dragon on `spawns`.
- **D. Say, and repair if it is a line or two:** whether the Fennec's trip asks its own key once the raid's are held,
  and whether a `bids` line may name a way's item (`sonnengott_key`).
- No request to the game beyond what the service already makes; no poll added.

## Rules
- **No request to the game.** The live World: the day's snapshot under `logs/world/`, or a copy of `.ammo/storage.db`
  and its `-wal` in `D:\Temp\ammo-136` (never opened in place; `ammo:v1:token` never printed, logged or copied
  further); deleted at the end.
- `stage.json` is read, not edited (the chat's). No whole-road run. `decide()` stays pure on the World; the planner and
  the executor judge a fight on the same set at the same floor.

## Proof
1. The fight's check, red on the start: a fight the look loses and the full solve wins at the floor — admitted where a
   demand asks it (an event's member, a `spawns` row's), with its line; a fight both lose stays out.
2. The belt's checks and a scenario on the fake, red on the start: a take of 300 of a restore potion — one stack worn,
   200 in the bag, put on as the stack drains, the trip's kills past a stack's, nothing fetched from the bank inside the
   trip, what is left banked at the reset; the bag's room for the drops kept; a raid's kit unchanged.
3. On the 12-27 fixture with a totem: the Red Dragon's members and their kills a spawn, before and after.
4. `s9-decisions --compare`: say every row that moves and why. The gate.

## The report
`tasks/136-the-red-dragon-on-little.report.md`, its row in `docs/tasks.md`: A — who is admitted now, what a decision
costs; B — the trip's kills at the Red Dragon and the Fennec, before and after; C — the table and the lines for the
chat, with the kills and scales a spawn each brings and the spawns the hundred then takes; D; what was left; whether a
restart is needed.
