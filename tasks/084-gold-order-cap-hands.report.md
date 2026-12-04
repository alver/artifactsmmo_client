# 084 — Gold: the floor 5,000 and named reserves, the purse served by worth; the raid kit's kills at the cap: report

## Summary
**Start**: `origin/rework` at 3b09079 (083); `Rework notes` 9f02cda. **The copy** (`D:\Temp\ammo-084\live.db` + `-wal`, deleted after): newest `log` line 12-04 13:36:20 UTC, 35,017 gold, 16 coins, 47 eggs, Greater Health 298; First 50, Fifth 49 (stage 4 in force), Second 36, Third 32, Fourth 34; the journal's meter at 13:36: 1,835 gold an hour, First banked 11 coins in the 24 h before (capped at 09:21).
- **A** (`market.ts marketOffers`): rules 1–3 judge each line, then rule 4 serves the admitted lines by hours saved a gold (`worth`; no chain of ours first), each taking the gold of those before it; one that no longer fits is wanted and names them ("…; the purse serves first Lizard Skin ×25 at 175 (6.29 h a 1,000 gold)"). The buy step and `kitBuy` take the best a gold first.
- **B — refused on the live World, but not because of the cap; built.** Jasper ×3 at 5,000 for 06:53's training (its chain ~130 h), on HEAD: 15,000 gold 8.2 h against 6.9 h (13 coins at a task's half hour) — refused only because the income is 1,835 and the bank holds 16 coins, the same line with no capped fighter on. At 06:53's bank and income (coins at the floor, 15,000 = 9.7 h) HEAD buys it with First on. Now (`market.ts capCoins`): with a capped fighter on, the coins a chain lacks cost nothing where its measured take a day (`World.merchants.coins`: the coins its steps banked over 24 h, `state/income.ts`) brings them within the hours the parent's other leaves take — live: "… against 0.0 h to make (the 13 coins short are First's task (11 a day), within the 123 h its other leaves take) — more than to make"; no capped fighter on, or the crystal alone ("… not within the 0.0 h its other leaves take"), it passes as any.
- **C**: `src/plan/events.ts GOLD_FLOOR` 5,000 (`COIN_FLOOR` 5 as it was). `party.ts reservesOf`: an expansion due under its cap, the party's wanted runes, a stage's `buy` whose `when` is banked or worn (copies short × `max`), each with its name, gold and why; kept by the exchange's purse, the healing rune, the merchants' order (`reservedGold`), the salmon's stock all but the runes. `marketState.reserves`, a raw line when they change, the Roadmap's market line "· reserved: Mithril Ring ×2 40,000 (the stage's purchase, a Cultist Cloak held)"; a refusal names the reserve, else "… would go under the floor (5,000) with the fares". Live: nothing reserved (stage 4 has no `buy`, both aura runes held, the expansion's 224,000 over its cap), 30,017 spendable.
- **D** (`decide.ts`): `raidKitParents` and `eventStockParents` are a capped fighter's parents too, their kills alone its candidates; rule `kit` takes those kill leaves (unscored: by key), a raid's whose window opens within `RAID_SOON_H` 36 h before every other kit leaf; a worker leaves such a kill to a capped fighter that is on and free (no party step running, no spawn's trip or party in its queue: `World.away`, `state/planner.ts awayOf`). Gathers and brews stay the workers'.
- Beside it: since 083 the raid pieces' leaves (the Snakeskin Armor's Jasper) were refused as "a potion, food or their ingredient"; only the kit's potions are now (`decide.ts consK`).

**The week** (11-28 → 12-04, `logs/journal/`: each purchase's `spend`, the hours its step's why said it saved):

| item | how | units | gold | h saved | h a 1,000 |
|---|---|---|---|---|---|
| Jasper Crystal | exchange | 5 | 25,000 | 3.9 | 0.16 |
| Lizard Skin · Lizard Eye | exchange | 43 · 3 | 7,525 · 525 | 107.6 · 27.2 | 14.3 · 51.8 |
| Skeleton Armor · Cyclops Eye | exchange | 13 · 75 | 5,061 · 4,200 | 0.0 · 1.2 | 0 · 0.29 |
| Gold Bar · Red Cloth | exchange | 392 · 155 | 4,261 · 2,566 | 6.0 · 11.2 | 1.4 · 4.4 |
| 10 others (ogre skin, bones, obsidian, …) | exchange | | 6,390 | 14.4 | 2.3 |
| Greater Dreadful Amulet | exchange, no source of ours | 4 | 13,955 | — | — |
| salmon, sunflower (stocks) | exchange | 155 | 335 | — | — |
| backpack, obsidian ×3, aura rune ×2 | merchants | | 283,300 | — | — |

The exchange's lines with hours: 55,528 gold for 171.5 h (3.1 h a 1,000); the jasper 45% of the gold for 2% of the hours. Wanted, failed only the purse (11 lines, floor 20,000): Lizard Skin ×25 4,375 for 26.2 h (5.99 a 1,000), gold bars 0–6.1, red cloth 3.8, spider leg 1.1, cyclops 0.32, wolf bone 0.25, Jasper ×7 35,000 for 6.4 h (0.18), skeleton armour 0.

**Proof 2** (zero-call service on the copy, :5291, the book of 13:36, the journal's meters): First "fighter, at the cap: the kit's kill: supply: Egg: 1308 actions short for the raid's kit: Greater Health Potion ×311 …" (its first, 5 s before, a gate's Skeleton Bone); Second the kit's Maple Sap (its lane), no chicken; Third the Air Res and Greater Health brews; Fourth its Gold Bars; Fifth its XP pick. The kit: Greater Health 298 of 609 — 109 eggs, 1,308 chickens of First, 1.9 h; Air Res 0 of 33 — 160 Maple Sap gathers of Second, 1.1 h; brews 0.4 h of Third; splash 817 of 810. The stock stands about 16:30 UTC today (my estimate); the window opens 12-05 21:00. Market (no reference read): Gold Bar ×7, Skeleton Armor ×18, Skeleton Bone ×12 and Jasper ×1 (the armour's; 5,000 gold 2.7 h against 0.0 h, the bank's coins) rule 2; Wolf Bone ×46 no reference read yet; "Air Res Potion ×33, Maple Sap ×16, Greater Health Potion ×311 wanted: no sell order stands"; reserved: nothing. `/verify` (:5292, Fifth at 50, a Cultist Cloak laid in): the reserve in `/events`, the raw log and the page's market line as above.

**E** (14 days from the copy, forward model; `stage.json` as it stands · the four master_ off stage 5):

| | listed | off |
|---|---|---|
| points 12-04 / 05 / 07 / 10 / 13 / 17 | 59 / 71 / 71 / 82 / 86 / **93** | 59 / 74 / 74 / 78 / 79 / **82** |
| hours on a level-50 resource | Fourth adamantite 49, Second palm 48, Third torch cactus 41 + swordfish 39 | none |
| completed of it | master_miner 12-09, _lumberjack 12-10, _alchemist 12-15, _fisherman 12-17; catch_and_cook 12-15, loktar_ogar 12-14 | — |
| gathering at 50 | mining, woodcutting 12-07; alchemy 12-05; fishing 12-10 | the same, alchemy 12-10 |
| lane tools made | Mithril Gloves, Mithril Fishing Rod (Second, 12-13) | none |
| the hours go to | fallback gathers: Fourth 164, Second 139 | fallback gathers: Fourth 276, Second 259, Third 128 |
| the kit | diamond_in_the_sky 12-09, clean_the_lab 12-13 | 12-05, 12-14 |

**Checks** (red on 3b09079, a copy with its own `node_modules`; green now): `check-purse` 6 of 6 (A, B, C.1–4), `check-cap-hands` 1 and 5 (Second hunts the chickens; at 20 h the capped fighters take the gate's Rat Hide); B on the copy (06:53's: bought with First on). The fixtures that pinned 20,000 follow `GOLD_FLOOR` or drop 15,000 (`check-events`, `-verdict`, `-merchant`, `-cheese`, `-raid`, `-raid-way`, `-raid-kit`, `-party-third`, `-salmon-stock`, `-planner`; scenarios `bank-expand`, `transition-refused`); `check-planner`'s expansion and floor cases follow `GOLD_FLOOR` too; `check-emperor` 1 and `check-raid-pieces` 2 now ask that no fighter brews or makes (the capped ones hold the parents for kills). **Gate**: `npm run typecheck` clean; `npm run check` 192 checks, 192 ok (635 s); a UI build into `D:\Temp\ammo-084\dist-ui`; `check-docs` green; `/verify` as above. **Restart needed: yes.**

## Decisions for Alex
1. **E**: listed, the master_ take about 177 worker-hours in 14 days and give 8 points, two more achievements (3 points) and the mithril tools; off, those hours go to the fallback gather, the lanes reach 50 on the same days and the road ends 11 points lower (82 against 93). I would keep them listed.
2. **A floor on worth**: at 0.5 h a 1,000 gold the week would have kept (by item) 35,800 of the exchange's 55,500 gold (the jasper's 25,000, the skeleton armour, the cyclops eyes) for 5.2 of its 171 hours. Not built.
3. **B's take is measured**: First banked 11 coins in the 24 h before 13:36, 4 h of them at the cap; a whole day there brings more, so the rule may buy a coin material the first day a fighter caps.
4. The scratch directories of 082 and 083 still hold storage copies (`D:\Temp\ammo-082\live.db`, `ammo-083\*.db`) with the token's key in them; delete them?

## How Alex verifies
After the restart: the Roadmap's market line, "· reserved: …" once a reserve stands (none today); with the kit short, First's Why "fighter, at the cap: the kit's kill: supply: Egg: …" and the Why's order marking `kit`, Second on its own lane (no Egg); in `npm run journal`, no Jasper Crystal (or other coin material) bought for gold while First is on — its line says "the N coins short are First's task".

## Files
`src/plan/events.ts`, `src/plan/planner/{market,party,decide,train,consumables,config,types,road}.ts`, `src/state/{income,market,planner,eventorders}.ts`, `src/ui/RoadmapTab.tsx`; `scripts/check-purse.mts`, `scripts/check-cap-hands.mts` (new); `scripts/check-{events,verdict,merchant,cheese,raid,raid-way,raid-kit,raid-pieces,party-third,salmon-stock,emperor,planner}.mts`, `scripts/scenarios/{bank-expand,transition-refused}.mts`; `docs/arch/planner/{money,order,needs,bank}.md`, `docs/arch/{sync,ui,checks,checks-cap,checks-party}.md`, `docs/tasks.md`; this report. Scratch `D:\Temp\ammo-084` (`week.mjs`, `probeB.mts`, `kit.mts`, `mlines.mts`, `road.mts`, `etable.mjs`, `run.sh`, `page.mjs`).
