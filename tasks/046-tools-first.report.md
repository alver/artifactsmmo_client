# 046 — Tools first: the tool that saves most, made before the rest; coins off the floor: report
## Summary
Started on `4c9f3b6` (045); the tree held only the planning chats' files. **A, B and C are built.**
**Proof 2** (zero-call service on this tree with `stage.json`, the live state of 21:07 UTC on 11-28, all five on, 21 POSTs refused; the World is `scripts/fixtures/world-2026-11-28-2107.json`):
- Decisions now: **First** XP pick, Owlbear ×35 (84 Cooked Trout). **Second** `tool`: crafts the Gold Pickaxe for Fourth. **Third** `tool`: buys 2 Astralyte Crystals (24 coins) for its Steel Fishing Rod. **Fourth** a tidy (5 Water Rings). **Fifth** XP pick, Owlbear ×23.
- First three steps (forward model): **First** Imp, Imp, Cultist Acolyte. **Second** Gold Pickaxe, Gold Axe, Steel Fishing Rod. **Third** the crystals, 2 Gold Platelegs (`fed`), obsidian at the Imp (`fed`). **Fourth** 6 Jasper Crystals, 3 Obsidian Bars, the Greater Dreadful Amulet (all `fed`). **Fifth** Owlbear ×3.
- **Made, all by Second:** Gold Pickaxe (for Fourth) 21:07, Gold Axe (for itself) 21:08, Steel Fishing Rod (for Third) 21:10.
**B.3**, hours of `tool` steps before a worker's first `fed` step: Second 0.07 h, Third 0.03 h, Fourth 0 (its first step is `fed`).
**C** (`COIN_FLOOR` 5): of the bank's 89 coins, 84 may be spent. The open demand is 64: the rod's 2 crystals (24) and the satchels' 5 jasper (40). Both are covered, with 25 left in the bank (the old floor left 39: the rod and one jasper). No worker has a `src:tasks_coin` candidate now. The forward model has 6 in its first 24 h, from 04:48 on 11-29, all for stage pieces (Greater Dreadful Staff 5 coins, Gold Shield 21), none for a tool or a bag.
**D** (live state; "held" = the best tool in the holder's pool; H0 = the lane's remaining road and gathering objectives):

| lane | holder | held | chosen: G · H0 − H1 (of H0) | the bank lacks | after it |
|---|---|---|---|---|---|
| mining | Fourth 37 | iron pickaxe −20% | **Gold Pickaxe** −40%: 0.02 h · 158.8 h (556 h) | nothing | Mithril Pickaxe (mining 40, weaponcrafting 40): 8 mithril bars, a broken sword |
| woodcutting | Second 35 | steel axe −30% | **Gold Axe** −40%: 0.02 h · 92.3 h (554 h) | nothing | Mithril Axe (40, 40): 8 mithril bars, 3 wolfrider ponytails |
| fishing | Third 23 | spruce rod −20% | **Steel Fishing Rod** −30%: 0.04 h · 96.8 h (678 h) | 2 Astralyte Crystals (24 coins) | Gold Fishing Rod at fishing 30: the bank covers it |
| alchemy | Third 37 | steel gloves −30% | none: no gathering work left on the lane (its levels come from brewing) | Golden Gloves: 2 obsidian bars | Mithril Gloves (alchemy 40) |

**Built:** (A) `gear.ts` work (c): of the tools that pay, the largest `(H0 − H1) − G`, ties to the larger cut, then the code. (B) `decide.ts`: a worker's rule `tool` after `cook` and before `fed` ("worker, a tool: …"). It takes the piece's craft and every leaf of its chain (`Candidate.tool`, by any parent the leaf serves). A craft the bank covers goes first, today's scoring otherwise. `need-cons` keeps the consumables only. Fighters are unchanged. (C) `COIN_FLOOR` 5.
**Checks:** `check-tools` has 22 cases; on 045, 8 fail (1b's first, 1c's label, 7's need and craft, 9's three, 10 at 29 coins). Eight mechanism checks that test other rules on fixture Worlds (the gold tools' bills are banked there) now start with the open tools made (`scripts/tools-made.mts`); `check-alchemy`'s walk steps past a `tool` step. `check-tasks` and `coins-own-material` put the coins at the new floor. `check-onepage` A.3 accepts the gold tools' level 30 (on 11-25 at weaponcrafting 15 they save the most). Re-recorded: `whys-046`, `alchemy-none-046`, `boss-none-046`, `bought-none-046`. In those records the workers take tools first, and on the 14:04 World with no stages the fighters hunt obsidian for the Obsidian Helmet: 045 with only `COIN_FLOOR` 5 decides the same.
**Committed and pushed to `origin/rework`:** `Rework notes` (`docs/season-plan.md`), then `046: tools first, the tool that saves most, coins off the floor`.
**Gate:** `npm run typecheck` clean; `npm run check` **141 checks: 141 ok, 0 known defects reproduced, 0 failed — 315.6 s**; the build into `D:\Temp\ammo-046\dist` ok.
## Decisions for Alex
1. **A shared material counts as a tool's.** Iron ore or dead wood planks a tool still lacks put the whole leaf in `tool`. The step's why then names the leaf's best parent (e.g. "Iron Ore … for jewelrycrafting 23 → 24"). Once the tool's share is banked, the leaf leaves the rule.
2. **Tools before the day's offerings.** An alchemy offering's brew is part of `fed`, so a tool step goes first. On the live state that is minutes.
3. **Alchemy has no tool need.** No alchemy gathering work is left, so the Golden Gloves save nothing by this rule. The alchemy crafting cut (−40%) is not counted.
4. **A restart is needed.**
## How Alex verifies
- `npm run check -- check-tools` (22 cases). Proof 2: `node --experimental-webstorage --localstorage-file=<db> --import tsx D:\Temp\ammo-046\proof2.mts D:\Temp\ammo-046\world-live.json 24`, run from the repo; D: `D:\Temp\ammo-046\lanes.mts` on the same World.
- After the restart: Second's next steps "worker, a tool: … Gold Pickaxe", then the Gold Axe; Third buys 2 Astralyte Crystals; Fourth's next mining step wears the gold pickaxe.
## Files
Engine: `src/plan/planner/{gear,decide,config,types}.ts`. Checks: `scripts/check-tools.mts`, `scripts/tools-made.mts` (new), `check-{alchemy,boss,bought,carries,fed,fighters,gear-first,market,onepage,stage,tasks,train,wears}`, `scenarios/coins-own-material`; fixtures `world-2026-11-28-2107`, `{whys,alchemy-none,boss-none,bought-none}-046` (new). Also `CLAUDE.md`, the task file, this report. Scratch: `D:\Temp\ammo-046`.
