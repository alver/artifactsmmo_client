# 133 — The Empress's farm

**The Sandwhisper Empress fell at the trio's first try on 12-26, and three achievements now hang on her drops: 13 points,
the largest block left. Every member of a party rolls her drops, so the pages are about 400 wins of a trio and the coins
about 550 — a day or two of fighting, as the leaders did it. On the kit that won, a win drinks 24 potions made of Lava
Fish, so she is on no list. This task finds the kit and the shape that can farm her and makes the farm pay. A cap: four
hours — A is read-only and said first; if B does not fit, A and what B needs are the report. An engine change: a restart
(Alex's), not inside 20:30–22:30 UTC.**

Read first: `docs/arch/planner/farm.md` (the farm as it stands: `farmPlan`, `farmKept`, `fareHold`, a chunk),
`docs/arch/planner/party.md` and `raid.md` (a party's plan, the split of 132), `docs/arch/planner/food.md` (a stay, a
belt), `docs/arch/planner/bank.md` (the island's bank), `docs/strategy/achievements-210.md` (2, item 4: the board's kits),
`tasks/132-more-than-one-party-at-a-raid.report.md` (A).

## Why
- **The three**: secrets_in_the_sand (5 points: 24 Codex Pages, her drop, 1 in 50), coin_collector (4: 500 Sandwhisper
  Coins dropped — hers 1 in 5, one or two: 0.3 a roll; say what the island's other monsters drop and what is counted) and
  sandwhispers_hidden_treasure (4: the Sandwhisper Bag, 230 coins at the trader).
- **A roll a member.** The party records of `logs/journal/2026-12-15…26.jsonl`: the Lich, 448 wins of three, 24 Life
  Crystal Shards at 1 in 50 (9 for a roll a win, 27 for a roll a member); the Goblin Priestess, 116 wins, 17 orbs at 1 in
  20 (6 and 17); Rosenblood, 630 wins, 33 Elemental Pages at 1 in 50 (13 and 38). So 24 pages are 1,200 rolls: **400 wins
  of a trio, 600 of a pair**; 500 coins from her alone 1,650 rolls: 550 wins of a trio.
- **The board** (`logs/board/derived/data.js`, the achievements' times, `combat_drop:codex_page` and
  `combat_drop:sandwhisper_coin` by read): Turbofish 4 → 19 pages and 43 → 385 coins between the reads of 12-24 00:00 and
  10:00 UTC, all three closed 12-25 15:14–15:50; uaprsf 4 → 24 pages on 12-04 04:00–14:00; Alrick00 7 → 15 on 12-22 20:00 –
  12-23 10:00 and the rest two nights later; Wudagem three days; aropan (8) and hunter2 (8) are on it now. A day of fighting
  for those with the kit. Turbofish's shape as read on 12-24 (`achievements-210.md`): one tank — Adamantite Sword,
  Adamantite Shield, Corrupted Crown, Adamantite Boots, Heart Amulet, Life Crystal, an Altar Totem, fire and air res
  potions — and strikers on Hell weapons with aura runes and Health Splash.
- **Our kill** (`logs/journal/2026-12-26.jsonl`, the `party` record of 07:05:43 UTC and the steps of 07:00): First leads
  (Adamantite Sword, Mithril Shield, Corrupted Crown, Cultist Cloak, White Knight Pants, Adamantite Boots, Healing Aura
  Rune), Fourth (Mithril Sword, Fire Shield, Healing Aura Rune), Fifth (Moonlight Staff, Mithril Shield, Heart Amulet).
  Forecast 88%, 90 turns, "215 s a win"; it took 92 turns and a 149 s cooldown. Drunk: First 1 Health Boost and 1 Air
  Boost, **Fourth 19 Enhanced Health Splash**, Fifth 5, a Water Boost each. "The round trip through 3 conditional
  transitions takes 2000 gold and 1 Sandwhisper Key" a member (5 coins a key at the trader).
  At that, 400 wins are 24 hours of three characters and 9,600 Enhanced Health Splash (a Lava Fish each two, a Sonnengott
  Key a trip for them); 110 are held and the Sun's two parties ask 342 a window.
- **Her**: level 55, 13,500 HP, attack fire 400 and air 400, resistances 5–10, initiative 700; below a quarter of her HP
  she gains 50% damage; every third turn she restores 10%.
- **The farm today** (`farm.md`): one party of three (a capped fighter and two thirds, then two capped fighters and a
  third; "no pair"), a chunk, its potions `farmKept`'s; the stage's thirds are Second and Fourth.
- **What ours lacks of the board's kit**: the Altar Totems (a_favored_champion, 435 of 500 on 12-26: five about 12-30),
  the Adamantite Shield (3 adventurer skulls, the Duskworm's), the Hell weapons (the gate's book), the Life Crystal (no
  shard on sale).
- **What a farm costs beside her**: the algae bounds every Health potion (2,368 banked 12-26, 1 in 10 a fishing gather).
  On 12-26 three listed achievements were taken off the list after four hours: 22 island kills drank 200 Greater Health.

## Where this starts
The top of `origin/rework` (`e0aa256`, 132) — name it.

## The change
- **A. Read-only, said first.** On a copy of the live World, her party solved as the party's plan and `raidSplitSearch`
  solve one today, for the trio and for every split of the five into parties of two or three:
  - on the bank as it stands, and again with what is on its way (5 Altar Totems; a second Corrupted Crown at 220 gems; a
    third Moonlight Staff: the alexandrite is banked; the Adamantite Shield);
  - once with every potion the stage lists and once with **no potion that drinks Lava Fish** (Health Splash, the res and
    boost potions, Greater Health): the win rate, the turns, the seconds a win with the cooldown, the potions a win by
    potion, the food;
  - what Turbofish's and uaprsf's five wore and where they stood at the reads of their farm's hours (above), and their
    kills an hour by character (`logs/board/counters/`), as the reference for a pair and for a trio.
  The answer is a table: the shape (one party or two), each party's members and sets, the rolls an hour for the fleet
  (members a win, every party), and the bill of 1,200 and of 1,650 rolls in hours, algae, Maple Sap, Lava Fish, keys, gold.
- **B. The farm pays.** With secrets_in_the_sand listed her drop is open and she is a farm (`farmPlan`). Say first which
  of these already hold on the copy (the steps the five would take, their whys), then change the rest:
  - the party stays behind her door between fights and between chunks: one round trip (2,000 gold and a key a member) a
    stay, not a chunk; it banks and takes its potions and food at the island's bank where that is nearer; its take is a
    stay's (129 B, 130 A);
  - the shape A recommends farms: where two parties beat one in rolls an hour, each party of the split with its lead
    (132's search, for a boss's farm; a pair where a pair passes);
  - a farm win drinks only what the stage allows it: a stage line (`party.farm`: per boss, the potions a farm win may
    drink; absent: `farmKept` as today) so that the Lava Fish and the algae stay the raids';
  - it yields as a farm does: to the raids' nights and pulls, to dated work (130 C), to the events, and it comes back.
- **C. The coins and the bag.** coin_collector counts the drops; sandwhispers_hidden_treasure is an `npc_buy`: listed, the
  bag is bought at the trader when 230 coins are held beyond the keys the farm's stays need and no listed piece asks them
  (say what ultimate_rune's buy does today and make the bag's the same).
- No listed raid's kit, key or night moves (say it if one does).

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-133` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- No whole-road run (no outlook, no `check -- planner`). A search runs in the runtime's tick as 132's does; `decide()`
  stays pure on the World.
- The planner and the executor judge the fight on the same set at the same floor.

## Proof
1. `check-empress-farm` (new), red on the start: on the copy, with secrets_in_the_sand listed and `party.farm` allowing no
   Lava Fish potion, the parties that farm, each member's step, the potions a win inside the line; a stay's take; one round
   trip a stay.
2. A scenario on the fake: a party farms a boss behind a keyed, paid door for two chunks — one fare, one key a member; it
   leaves for a raid's pull and comes back; the drop's count (a roll a member) closes the objective.
3. `check-raid-parties`, `check-farm`, `check-island-bank`: green, or say what moved. `s9-decisions --compare`. The gate.

## Say
- A's table, and the shape recommended for today's bank and for 12-30 (the totems).
- The dates: secrets_in_the_sand, coin_collector, the bag — beside what the same hours would close elsewhere (the tasks,
  the gate's portals, the keys), so that the chat can order them.
- The stage's lines for the chat: `achievements`, `party.farm`, any `alone` or piece.

## The report
`tasks/133-the-empress-farm.report.md`, its row in `docs/tasks.md`: A's table first; what B and C changed or still need;
whether a restart is needed; the stage's lines.
