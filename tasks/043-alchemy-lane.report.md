# 043 — Second is a worker again, and alchemy is a lane: report
## Summary
Started on `09d425d` (042); the working tree held only the planning chats' files. **A and B are built.**
**Proof 2** (zero-call service on this tree with `stage.json`; World of 18:37 UTC on 11-28; all five on; first three steps each):
- **First** the XP pick (Owlbear, then the Imp twice). **Fifth** the XP pick (Owlbear, then the Rat twice). **Fourth** the cut three times.
- **Second (a worker again):** tasks coins at the Ogre twice, then a task cancel (for Fourth's Steel Pickaxe). **Third (now holds alchemy):** tasks coins at the Mushmush, then cooks 1,080 trout and 1,080 chicken.

**Proof 3** (two days from that World), at each day's end:
- 11-28: alchemy 37, First 37, Fifth 35, 46 points. **11-29: alchemy 40**, brewed 212 Health Splash Potions and 72 Health Potions; First 40 (+98.7k XP), Fifth 38 (+100.4k); weaponcrafting and gearcrafting 31; fishing 24; 51 points. 11-30: First 42, Fifth 40, fishing 25, 52 points. (09d425d's road from the same World: First 41, Fifth 39, alchemy 37, 50 points.)
- **37 → 40 took 11.4 h of clock (done 06:00 UTC on 11-29) but only 1.0 h of Third's work:** nettle gathering 0.5 h, brewing 0.4 h. Before that, Third cooked and fetched coins, as its order says.
- **The bank at 40 (B.5):** 5 alchemy kinds — splash 570, small antidote 83, health 36, greater health 35, antidote 13. The training added one kind (Health Potion, one slot).

**Built.** A: Second is a worker again (weaponcrafting, woodcutting); 039b's fighter-with-a-craft rule stays, unused. B: if the stage names alchemy, the highest alchemy (Third) holds it, and it is trained like a gear craft, to the number and not past it:
- The step is a bank batch of the recipe whose whole chain gives the most XP an hour, else the gathering for it. Within a tenth of the best, a potion on the task's list (`USED`) wins. Potions are banked, never recycled.
- The step comes right after the fighters' food, before fishing; the fallback never gathers alchemy. With no stage, or one that names no alchemy, decisions are identical to 09d425d's.

**Committed and pushed to `origin/rework`:** `Rework notes`, then `043: Second a worker again, alchemy a lane`.
**Gate:** `npm run typecheck` clean; `npm run check` **137 checks: 137 ok, 0 known defects reproduced, 0 failed — 220.1 s**; the build into `D:\Temp\ammo-043\dist` ok.
## Decisions for Alex
1. **Fighters drink the bank's restore potions when alone** (031's rule). On the road the 72 brewed Health Potions fell to 3 and the 45 Greater Health Potions to 0; splash potions stay. Keeping them for a party needs a rule change, not built.
2. **`USED`** (the task's nine potions) is a new constant in `train.ts`; it could move into `stage.json`, like `sell` and `cut`.
3. **Rule `fed` puts tasks coins for Fourth's Steel Pickaxe ahead of alchemy** (Mushmush, 0 XP, 1.5 h). 09d425d does the same, so this predates 043; worth a look.
4. **A restart is needed** for Second's role and the alchemy lane.
## How Alex verifies
- `npm run check -- check-alchemy` (7 cases; on 09d425d cases 1, 2, 3, 5, 6 fail). The road, from the repo: `node --import tsx D:\Temp\ammo-043\road.mts D:\Temp\ammo-043\world-live.json 2` (about 5 min).
- After the restart: Second's card says worker; Third's lanes include alchemy; the Stage card shows alchemy's holder.
## Files
- Engine: `src/plan/planner/{config,roles,stage,train,decide,forward,gear}.ts`, `src/state/queue.ts`. Checks: `scripts/check-alchemy.mts` and `scripts/fixtures/alchemy-none-042.json` (new); role pins in `check-third`, `-party-step`, `-kitchen`, `-train`, `-planner`. Also `CLAUDE.md`, `stage.json` (the chat's), the task file, this report.
