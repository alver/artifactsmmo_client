# 044 — What the fleet wears: a bag, the pearl (wisdom on the XP pick left): report
## Summary
Started on `7ffb82d` (043); the working tree held only this task file. **A and B are built. C is left**: the XP pick by XP a second changes the fight solver's objective, its candidate caps and its solve cache, and moves every recorded XP pick. It is a task of its own. So there are no C.2 numbers.
**Proof 2** (zero-call service on this tree with `stage.json`; World of 19:38 UTC on 11-28; all five on; bank 152,444 gold, 24 small pearls, 83 tasks coins, 57 cowhide, no jasper; nobody wears a bag):
- **Asked:** a satchel for each of the five (about 0.04 h each to make). The pearl: **Fifth buys it** (fighters first, then by name), 20 of the 24 small pearls. The nomadic merchant, if it were up: sells the listed trophies and **buys 2 backpacks**; the third would break the 20,000 floor.
- **First three steps:** First: XP pick at the Owlbear, the Imp, the Cultist Acolyte. Fifth: the Imp twice, then the Acolyte (that step wears a satchel). Second: buys 4 jasper crystals for the satchels, then 2 Dreadful Staffs and 2 Greater Dreadful Staffs. Third: cooks 1,080 trout, crafts 2 satchels, then an alchemy batch. Fourth: the cut, three times.
- **Kill steps** wear novice_guide, altar_doll, lost_world_map today. With the pearl in the bank, both fighters' kill steps wear novice_guide, **perfect_pearl**, lost_world_map: the pearl takes the doll's slot.
**The merchant since 11-21** (journal `event` records): 7 visits (11-21 22:51, 11-23 04:37, 11-24 00:23, 11-24 22:37, 11-25 05:05, 11-28 08:52, 11-28 12:59 UTC). Three sold a golden egg, one bought the 5 maps, three had nothing to do. Mean gap 26 h (the planner models 43.5 h). A spawn is a chance per minute, so it can come any time; by the log's mean, about 11-29 15:00 UTC.
**Built:**
- **A:** a satchel is a gear need for each character with no bag, beyond the bags in the bank. It has no points, so in the workers' rule `fed` it comes after the scored candidates ("worker, a bag"). Its coins share the one `src:tasks_coin` leaf with the tools'. Every set wears the largest bag held; a kill step names its bag in `wear`. A backpack (50,000) is wished for each worker that is on, never for a fighter, within the 20,000 floor (041 added no gold floor). A fighter's pool leaves a banked backpack to the workers.
- **B:** the pearl is bought at the archaeologist when the bank holds 20 small pearls and a pearl is wanted: the merchant interrupt does withdraw, buy, deposit, one at a time. A fight's artifacts: the pinned ones, then wisdom, then prospecting, so the pearl comes before the doll. Gathers and crafts keep the doll. A worker's pool leaves the pearl to a fighter that lacks one. Small pearls are not sold while a pearl is wanted (nothing cuts them).
- **Bug fixed on the way:** the old pin overlay wrote novice_guide into two artifact slots and dropped the doll from the planner's gather sets (in play the doll stayed: the differ drops the duplicate). The doll's 10% now counts in gather prices. The tool test now compares a tool with the held tool, not with the whole set.
- **Fixtures:** the mechanism checks give every character a satchel. `whys-044.json` and `alchemy-none-044.json` are recorded on this tree; they differ from 038's and 042's only by the bags and the doll's cut.
**Committed and pushed to `origin/rework`:** `044: a bag, the pearl, wisdom on the XP pick` (no `Rework notes`: the notes equal `HEAD`).
**Gate:** `npm run typecheck` clean; `npm run check` **139 checks: 139 ok, 0 known defects reproduced, 0 failed — 253.5 s**; the build into `D:\Temp\ammo-044\dist` ok.
## Decisions for Alex
1. **Where a bag ranks.** No points stand behind it, so I put it beside the fighters' food (before batches and needs), by key. The other choice is with the tools (tier 1b), after weapons and training.
2. **Backpacks.** Two at the next visit leave about 52,000 gold; the third waits for gold. Burn runes (30,000 at 40) would compete.
3. **First pearl to Fifth** (by name). Level could decide instead (First is 37).
4. The forward model buys no pearl and no backpack, and does not model bag space or prospecting, so the outlook shows no gain from them.
5. A party's other members keep their own bag and artifacts (shortcut).
6. **A restart is needed.**
## How Alex verifies
- `npm run check -- check-wears` (10 cases; all 10 fail on `7ffb82d`) and `npm run check -- pearl-bought`. Proof 2: `node --import tsx D:\Temp\ammo-044\proof2.mts D:\Temp\ammo-044\world-live.json 8`.
- After the restart: within 5 minutes a `plan Fifth: buys a perfect pearl` line, then 4 small pearls left. Satchel steps from Second and Third ("worker, a bag"); satchels worn at each character's next reset; the pearl on a fighter's next kill step.
## Files
Engine: `src/plan/planner/wears.ts` (new), `src/plan/{jobgear,events}.ts`, `src/plan/planner/{decide,gear}.ts`, `src/state/{planner,queue,exec,eventorders}.ts`. Checks: `scripts/check-wears.mts`, `scripts/scenarios/pearl-bought.mts`, `scripts/fixtures/{whys,alchemy-none}-044.json` (new); bags in 12 checks, `whys.mts`, `planner-stall-hunt`; invariant 14 in `check-planner`. Also `CLAUDE.md`, the task file, this report.
