# 064 — The crafts' roads, 31 to 40: report (read-only)

## Summary
Live World: a copy of `.ammo/storage.db` and `-wal` taken 12:44 UTC (synced 12:01): Second weaponcrafting 31, Third gearcrafting 33, Fourth jewelrycrafting 35, First 44, Fifth 43. Nothing under `src/`, `scripts/`, `docs/arch/` or `stage.json` changed. **No restart.** Runs and hours below are at wisdom 0, as the engine prices them. The game multiplies craft XP by 1 + wisdom/1000, for ours too (Third's Stormforged Armor paid 958 a run against 677 at wisdom 415). The craft set our job already wears (334–415) cuts every run count by about a quarter.
- **Weaponcrafting has no road without an event or coins, and the engine trains none of them.** 31→35: Skull Wand 93 worker-h + 832 coins; Elderwood Staff 102 h + 304 lizard skins; Perfect Bow 104 h + 152 demon horns. Below 40 the picker has no candidate without a spawn up. With a spawn up and the number raised it picks the Gold Sword, but the event's demand stays 0 and nobody goes.
- **Gearcrafting** to 35: Snakeskin Legs Armor (20 h, the engine's pick). 35→40: Royal Skeleton Pants (308 h, no coin, no event, but the engine never trains it) or Gold Platelegs (265 h + 432 lizard eyes, the engine's pick). **Jewelrycrafting** 35→40: Gold Ring (165 h, half of it Fourth's own gold-ore mining; the engine's pick).
- **The board's way, in three lines.** (1) Weapons are paid in demon horns and lizard skins; coin recipes are the minority. (2) Gear and jewelry are paid in gold bars and the skeleton pieces: no coin, no event. (3) Batches come from the bank: 17 of 18 batch fleets stood at the demon or the bandit lizard in the three days before. They mined 151–2,591 gold ore through the bags, and crafters wear 365–755 wisdom.

## A. The board's crafters
Source: the raw reads of 11-24 09:17 → 12-01 12:00 (87 reads). 91 character-crafts rose at 30–40 (1,319 intervals, 8.0M XP). The bag names the recipe for 2.19M of that XP; the big batches mostly fall between two reads (2.83M not seen). Full tables: `A-table.md`, `A-batches.md`, `A-drips.md`, `A-intervals.csv`.

| craft | recipes seen (XP, characters) | paid by |
|---|---|---|
| weapon | Perfect Bow 191k (5: aropan/Arkforge, Grewaa/JeanMichel, Turbofish/Dorothy …), Elderwood Staff 110k (10), Gold Sword 108k (9: br_lemes/br1 …), Obsidian Battleaxe 78k (6, alverus/Second) | horns and skins: Dorothy's 122k interval spent 14 horns and 56 gold bars. Coins: gold tools 124k (16), the Dreadful staffs 75k (12) |
| gear | Royal Skeleton Pants/Armor/Helmet 340k (18), plus their class 388k (15); Snakeskin Legs Armor 142k (7, alverus/Third); Gold Mask 122k (5, a horn); Gold Boots 95k (7) | gold bars, skeleton pieces |
| jewelry | Royal Skeleton Ring 199k (10), Gold Ring 183k (9), Greater Dreadful Amulet 108k (4), Lost Amulet 107k (10, alverus/Fourth) | gold bars; obsidian for the Lost Amulet |

- Batches (18 character-days of 80k+ starting at 30–40, 11-25 → 12-01): _zero_/Zero ×3, Turbofish/Dorothy ×2, krolov/Karina ×2, hunter2/Jaheira ×2, automode/daemon, Fox___/Fox_1, Elaus_/Broey, Sathallrin/Sathallrin3, shuxart/Kellhus, br_lemes/br1, Alrick00/Josh, /Astrid, /Thelebos. Sathallrin is the one fleet not seen at an event: 816 imp tails and 117 obsidian, an obsidian road. 14–32 horns entered a fleet's bags before a weapon batch, a lower bound since banks are not public.
- Drips: Karina 1–86k a day (gold rings, royal skeleton), JeanMichel 14–28k (Perfect Bow, axe, tools), Leonidas 4–21k (cure tools, Elderwood, Gold Sword).
- One character holds all three crafts in 30 of 44 accounts with a craft at 30+. In 21 of those 30 it stands within 3 levels of the fleet's top fighter (br1 43, Dorothy 46, Jaheira 50 …).
- Not analysable: Elemental/Ron 145k and TheCarriedOne/Carried_B1 269k (11-23) predate the raw reads.

## B. Our roads (`B-roads.md`: every paying recipe at 31/33/35/36/40, its bill by source, band totals, the exchange's 7 days)
| craft, band | the three cheapest by worker-h (worker-h · event units · coins), from an empty bank | the engine today |
|---|---|---|
| weapon 31→35 (95–133 runs) | Skull Wand 93 · — · 832; Elderwood Staff 102 · 304 skins; Perfect Bow 104 · 152 horns (Gold Sword 128 · 152 horns; Obsidian Battleaxe ~1,700, the Imp's obsidian) | no candidate |
| weapon 35→40 (180–188) | Elderwood 192 · 576 skins; Perfect Bow 197 · 288 horns; Gold Sword 241 · 288 horns (Greater Dreadful Staff 384 · 1,192 coins) | no candidate |
| gear 33→35 (57–67) | Snakeskin Legs 20; Piggy Pants 32 · 736 coins; Royal Skeleton Pants 73 | Snakeskin Legs, 6.2 h with the hides banked |
| gear 35→40 (180–202) | Royal Skeleton Pants 308; Flying Boots 311 · 1,168 coins; Royal Skeleton Armor 335 (Gold Platelegs 265 · 432 eyes; Gold Mask 233 · 288 horns) | Gold Platelegs at 36–39 |
| jewelry 35→40 (180–188) | Gold Ring 165; Prospecting Amulet 231 · 1,192 coins; Royal Skeleton Ring 264 | Gold Ring (its Σ 14.9 h takes the bank free at every level) |
- **Coins**: 832 coins are 21 days of the fleet's whole task output (10.7 tasks a day measured, 415 → 448 on 11-28 → 12-01, × 3.69 coins). At the engine's price of a coin (0.53 h) they are 440 h.
- **Gold**: the book lacks crystals, cures, horns and skins. Over 7 days the exchange traded lizard skins 107 units at 175, horns 15 at 1,201, jasper crystals 22 at 1,000, gold bars 175 at 12 (66 history reads, `B-roads.md`).
- **Where the hours go**: a third to two thirds of each road's hours are the workers' own lanes (gold ore, dead and ash wood), which also give mining and woodcutting XP. All three workers are admitted to every kill; Second is the quickest at all of them but the flying snake.
- **Gold Sword's other materials are banked for 46 runs** (imp tails 224, red cloth 139, dead wood planks 163, gold ore 4,226), so for weaponcrafting 31→35 the horns alone bind.

## C. The events (`C-events.md`, `C-runs.md`; the journal, 11-21 11:43 → 12-01 12:37, 147 spawns)
- **Portal** (demon, horns 1/10, obsidian 1/12): 9 spawns, every 21.2 h, 54 min up a day. Our planner sent members once (11-24). **Bandit Camp** (skins and eyes 1/10 each): 17 spawns, every 14.3 h, 102 min up a day; sent 7 times. **Full Moon** (capes): 4 spawns, 24 min a day.
- All five are admitted to the demon (34–51 s a win), the bandit lizard and the full moon vampire. The fighters get **0 XP** at all three; their pick pays First 3,029 and Fifth 3,374 XP an hour (measured since 11-30 12:00).
- **A spawn, by the engine**: Portal 274 kills with the workers alone, 438 with all five; Camp 366 / 605. Measured trips run 1.2–1.9× slower (Third 83 kills against 154 on 12-01). The board's fleets make 110–220 demon kills a spawn (jowrjowr 220, ShadyBliss 178, Elaus_ 173).
- **A workers' visit**: 27 horns + 8.6 obsidian bars at the Portal; 37 skins + 37 eyes at the Camp. That is 12k weaponcrafting XP (Gold Sword) or 8k (Elderwood) at 31. A day at the seen calendar: ~29k by the engine, ~17k at ×0.6 (an estimate from 3 trips). Both are before recycling's return and wisdom; with them, ~24k (F).
- **The board stands at these tiles only inside the spawns our journal saw** (9 crowd reads, 26–84 characters, 7–25 accounts). summary.json's 2–6 h a day is its two-hour attribution, not time at the monster. A spawn can be bought for 50 gems (120-min cooldown, a community event: docs.artifactsmmo.com/concepts/gems-shop, `events.json`). **Our gem balance: missing** (`GET /my/details` is not allowed here).

## D. The offerings (`D-offerings.md`, `D-board.md`)
- An offering pays 25% of the holder's current level, whatever the item (docs: seasonal_altar). A gear craft comes up about one day in four (11-16 → 12-01: weapon 4, gear 3, jewelry 4). That is ~6% of a level a day: 31→40 by offerings alone ≈ 145 days.
- Ours: 5 of 11 paid (17,150 XP); 6 missed before 11-27 (~14,850); 3 of 3 paid since. We always hand in the 10–20 item, whose favor now pays nothing (more than 10 levels below). 7 of the 8 items of the 21–30 bracket asked a cure or a jasper crystal.
- The board on weaponcrafting day 11-27: 8 of its 13 crafters at 35–41 took only the offering (Elemental/Ron, _zero_/Zero, brinko/Alekhine, TheCarriedOne/Carried_B1, Trobyss/Higgs, hunter2/Jaheira, Turbofish/Dorothy, Alrick00/Astrid). On 12-01 to 12:00: 5 of 13.

## E. What the engine does not do
- **No stock is taken at an event for a training.** `events.ts materialNeeds` builds on objective and gear parents, never `trainParents`. Probe `stage35.mts` (stage 3 weaponcrafting 35 in memory, a Portal assumed up): pick Gold Sword, demand 0, "nobody needs it". Lost: C's 12k + 8k a visit.
- **A trained piece with a rare ingredient is never a training.** `autoRecyclable` keeps the coin recipes out, and by a misreading the Royal Skeleton set and the Greater Dreadful Amulet too: `unitActions` sums the inner skeleton piece or Dreadful Amulet to 166+ actions. These are the board's main gear and jewelry roads (A).
- **Nothing is sold.** Royal Skeleton Ring: 27 sold in 7 days at 1,600 against materials of 373 a run. Elderwood: 25 at 1,597. Royal Skeleton Pants: 12 at 1,800. At the market's pace that is ~40k gold a week each; a recycle gives back 4 of 20 materials (`B-roads.md`).
- **`TRAIN_HUNT` is off.** The fighters kill the training's monsters faster (Fifth at the imp 63 s against Second's 82; at the cyclops 36 against 58), but every one gives them 0 XP: an hour costs 3,000–3,400 combat XP.

## F. The proposal
| craft | stage 3 · 4 numbers | the road | days (estimate: ×0.6 trips, wisdom 334–415, the seen calendar) |
|---|---|---|---|
| weapon | 31 → **35** · **40** | a Gold Sword batch at each Portal, an Elderwood batch at each Camp (Second hunts 4 cyclops eyes a run). 31→35: 114 horns or 228 skins; 35→40: 216 horns or 432 skins, ~160 worker-h | ~3.5 + ~6.5 with both events and the workers alone (~24k a day); about twice that with the Portal alone; fighters ×1.6 the drops |
| gear | 36 · 41 (as now) | Snakeskin Legs to 35; Gold Platelegs (Camp eyes) or Royal Skeleton Pants to 36, then the Royal Skeleton Pants and Armor | 33→36 ~3; 36→41 ~10 |
| jewelry | 35 · 39 (as now) | Gold Ring (the engine's pick) | 35→39 ~6 |
- The three crafts to stage 4's numbers ask about 550–600 worker-hours at the craft set's wisdom, roughly ten days of the three workers' whole time (estimate). A third to a half of that is their own lanes.
- **Change 1** (+~24k weaponcrafting XP a day from 0, plus Gold Platelegs' eyes): a training parent's event-only material is event demand (`materialNeeds` takes the holders' `trainParents`). Small. Risks: `eventMembers` sends the fighters too, at 0 XP; the workers leave their lanes for up to an hour a spawn.
- **Change 2** (gearcrafting 35→41 with no event and no coin, ~10–16k a day as worker-hours allow, an estimate): `autoRecyclable` judges a crafted intermediate by its own materials, which opens the Royal Skeleton set and the Greater Dreadful Amulet. Small. Risk: a recycle may drop the inner piece; gems, crystals and cures stay rare.
- **Change 3** (no XP of its own: the gold buys skins at 175 and horns at 1,201): sell orders for the trained pieces (040's, not built). Large. Risk: the book takes 6–27 of a code a week.

## Decisions for Alex
- Weaponcrafting 35 in stage 3 and 40 in stage 4: only with change 1. Without it the number trains nothing.
- A fighter's hour at an event at 0 XP: 3,000–3,400 combat XP each, for 1.6–1.7× the workers' drops, ~2.6 event-hours a day.
- Gold: buy lizard skins (175), horns (1,201) or gold bars (12) for the trainings? Coins: no coin recipe is proposed (Skull Wand is 21 days of tasks).
- Gems: a Portal for 50 gems, if the account holds any (the balance is on the site). Selling: change 3.

## How Alex verifies
- The engine's picks and every row: `node --import tsx --experimental-webstorage --localstorage-file=D:\Temp\x.db D:\Temp\ammo-064\B\probe.mts` from the repo prints "weaponcrafting Second engine pick: undefined", Snakeskin Legs Armor 0.7 h, Gold Ring 2.6 h. `B\stage35.mts` prints "portal up, stage 3 wc 35: pick gold_sword … demand portal_demon: actions 0".
- Wisdom: `logs/journal/2026-12-01.jsonl` 12:21, Third `gear:stormforged_armor` end, `xp.gearcrafting` 1,916 for 2 units (677 × 1.415 each). A: `A-intervals.csv`, br_lemes/br1 34→35 42,990 = 34 Gold Swords at wisdom 445.
- C: `grep -h '"k":"event"' logs/journal/*.jsonl | grep -o 'portal_demon@[^"]*' | sort -u | wc -l` gives 9. D: `logs/raw/2026-12-01/` "completed weaponcrafting offering · +5300 xp".

## Files
`tasks/064-crafts-roads.report.md` · `docs/strategy/064/`: `A-table.md`, `A-batches.md`, `A-drips.md`, `A-intervals.csv`, `B-roads.md`, `C-events.md`, `C-runs.md`, `D-offerings.md`, `D-board.md` · `docs/tasks.md` (the row). Scratch, not kept: `D:\Temp\ammo-064\` (`live.db` copy, `world-live.json`, `B\` probe, history reads and requests log, `A\`, `CD\` scripts).
