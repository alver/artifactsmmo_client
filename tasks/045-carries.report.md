# 045 — Teleport potions, the offerings' misses, a craft's walks, the party's potions kept: report
## Summary
Started on `23a495e` (044); the tree held only the planning chats' files. **B, C and D are built; A is left** (A.1 read, below): it is a task of its own — the runner's walks, a bag kept through every reset, the planner's walk prices, the holder's stock, the fake's `use`.
**Proof 2** (zero-call service on this tree with `stage.json`; the live state of 20:48 UTC on 11-28; all five on; 103 POSTs refused):
- At boot the planner tried **Third's, Fourth's and Fifth's combat offerings again**, "its item is in the bank" (140 Owlbear Hair). The four open alchemy offerings (10 Minor Health Potions each) are in the World as Third's need.
- Decisions now: **First** the XP pick, Owlbear (35 kills, 84 Cooked Trout). **Second** Piece of Obsidian at the Imp. **Third** a tidy, then **the offerings' brew: 40 Minor Health Potions (20 runs, 0.1 h)**, then Flying Boots. **Fourth** a tidy, then tasks coins. **Fifth** the XP pick, Owlbear (23 kills, 83 trout, no Greater Health Potion).
- First three steps (the forward model, 8 h): **First** Cultist Acolyte, Imp, Cultist Acolyte. **Second** coins at the Ogre, a weaponcrafting batch, obsidian at the Imp. **Third** coins (Mushmush, a cancel, Blue Slime). **Fourth** coins three times. **Fifth** Owlbear twice, then the Rat.

**B** (the live World; a chain's craft seconds, 044 → now): 78 hardwood planks 532 → 1,242 s (6 bagfuls of Second's 158 places; 037 measured 1,022 s). 42 steel bars 322 → 546 s (3 bagfuls). The emerald ring is unchanged (no leaf over a bagful; 2.11 h from the bank, 56.4 h from scratch). A cook step of 1,080 gudgeon: 1.5 → 1.7 h.
**C.3** (11-28's round did 8 of 15): with this tree, 15 of 15.
- Alchemy: Third's step running at the round ended at 01:09. Its next step is the 40 potions (the bank held 216 nettle, 125 algae); the four alchemy offerings take them at the next tick.
- Combat: the fighters banked owlbear hair at 01:46 (9), 02:17 (5) and 03:30 (5). The three combat offerings are tried at about 01:50, 02:50 and 03:35 (once an hour each, 6 at a time).

**D** (the World of 14:04 on 11-28): Fifth's XP pick at 36 took 3 Greater Health Potions on 044 and takes none now, at the same verdict (100%, 34 s a win). The lich trio still wears them.
**A.1**: recall_potion teleports to map 271, the spawn (0, 0); forest_bank_potion to 955, the forest bank (7, 13). Both are consumables with no condition, brewed 2 a run (alchemy 5: sunflower, gudgeon; alchemy 20: nettle, trout). A.4 not measured.
**Committed and pushed to `origin/rework`:** `Rework notes`, then `045: teleport potions, the offerings, a craft's walks` (its body says A is left).
**Gate:** `npm run typecheck` clean; `npm run check` **141 checks: 141 ok, 0 known defects reproduced, 0 failed — 260.2 s**; the build into `D:\Temp\ammo-045\dist` ok.
## Decisions for Alex
1. **`potions` in `stage.json`, for the chat to add:** `"potions": ["health_splash_potion", "air_boost_potion", "earth_boost_potion", "fire_boost_potion", "water_boost_potion", "greater_health_potion", "health_boost_potion", "forest_bank_potion", "recall_potion"]` beside `sell` and `cut`. Until it is there, these same nine are the default. Its fight potions (all but the two teleports) are the party's: no fight alone takes them.
2. **Two races, accepted for now:** (a) several characters are retried against one banked stack (9 hair, three asks of 6): the first takes it, the others try again an hour later. (b) In the ≤ 5 min between the brew and the retry, a fighter's step may take the Minor Health Potions (small potions stay drinkable, 031). Reserve them?
3. **A is left:** a task of its own.
4. **A restart is needed.**
## How Alex verifies
- `npm run check -- check-carries` (4 cases) and `npm run check -- offering-retry`; on 23a495e all fail.
- After the restart: "offering tried again: …" in the raw log the next time a skipped category's item is banked; Third's why "worker, the day's offerings: …" while an alchemy offering is open.
## Files
- Engine: `src/plan/planner/{cost,decide,supply,gear,train,bank,reach,party,consumables,stage,road,types}.ts`, `src/state/{planner,queue,exec,stage}.ts`.
- Checks: `scripts/check-carries.mts` and `scripts/scenarios/offering-retry.mts` (new); `scripts/harness/fake.mts`; `check-offering`. Re-recorded: `whys-045`, `alchemy-none-045`, `boss-none-045`, `bought-none-045` (B's hours, D's pools). Pinned `potions: []`: `check-fighters`, `-gear-first`, `-market`, `-seconds`, `-bought`.
- Also `CLAUDE.md`, the task file, this report. Scratch: `D:\Temp\ammo-045`.
