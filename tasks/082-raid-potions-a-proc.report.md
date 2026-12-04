# 082 — A raid fight drinks a potion a proc: report

## Summary
- From `5f40c55` (081). **A to D built. Restart needed: yes.** No game request. The copy (`D:\Temp\ammo-082\live.db`): newest
  `log` 08:45:07 UTC 12-04, 20,568 gold, Greater Health 14, eggs 0 (glowstem 532, algae 987, splash 577, Enchanted 9).
- **A.** `usedOf`'s raid rule is gone: a restore or splash is a unit a proc everywhere. potSec, the kit, the take,
  `raidBetter` and the why follow. **Thursday's replay** (`fixtures/raid-2026-12-03.json`): First 23.5 Greater Health a fight
  (play 21, 24), Fourth 12.9 splash (13, 17), Fifth 0.8 (0, 2), boost 1.0 (1, 1). First pass, Fourth was 19.8 (+32%): the turn
  log shows the Pixie's mirror fires every 3 of *its own* turns (2, 14, 26…), so `effects.ts` reads it that way. Not changed
  (within a quarter): play's aura acts after the attack. The kept plan is re-rated every solve; the new price applies at once.
- **B.** `RAID_STOCK` 33; the kit's need stays open while the stock is short of the whole. A take is not a stack: the slot holds
  100, the rest rides in the bag (beside food, ways in and back, a unit of room), "the bags carry 9 fights (First: 111 worn +
  161 in a bag of 186)". Before, the reset's equip of 400 got 484 and paused. On the tile a slot under 50 is topped up from
  the bag (`queue.ts topUp`); if the game refuses, it rides as it is. Thursday's blocks (to 21:06Z today) no longer shut the
  kit: a block ending before the window holds nothing of it. The kit's World drops running steps' reservations (it flipped 188 ↔ 757).
- **C.** `queue.ts kitShort`: under the floor with the take's stacks passing whole, the entry ends for all, no block ("the
  kit: 4 Greater Health Potion left, a fight drinks 24"), and the planner decides again. A stock that pays no fight is a wait
  beside the runes' and fares' ("waits: the kit: 12 … held, a fight drinks 13"); each member to its own steps. Brake unchanged.
- **D.** `market.ts kitBuy` (rule 1 lifted for the kit alone): the kit's potions and their chain's leaves, on the salmon's tick.
  Today's `marketState.stock`: "Greater Health Potion ×174, Egg ×80, Health Splash Potion ×637, Nettle Leaf ×60 wanted: no sell order stands".
- **Kits** (33 fights laid in; coins and lay-in hours for 17/33 fights; lay-in is the fleet's bill from today's bank):

| kit | p | damage | units a fight | potSec/fight | coins | lay-in h |
|---|---|---|---|---|---|---|
| kept on Thursday | 100% | 10,971 | First 23.7 GH + 1 boost; Fifth 0.9 splash; Fourth 13.0 splash | 13,805 s | 37/72 | 3.7/9.1 |
| best at the proc price | 97.5% | 10,356 | First 24.0 splash + 1 boost; Fifth 5.7 GH + 1 boost; Fourth 12.7 splash | 10,965 s | 34/67 | 1.2/7.8 |
| + Enhanced Health, Air Res | 100% | 9,380 | First 23.3 splash; Fifth 13.3 Enhanced + 1 Air Res | 12,735 s | 32/62 | 397/795 |
| tank (First), fewest procs | 87.3% | 10,197 | as the best, Fifth 5.2 GH | 10,804 s | 30/59 | 1.1/7.7 |

- **Needs** (zero-call service, `logs-n`): Fourth hunts 1,044 chickens for 87 eggs (1.5 h; Greater Health ×174 of 188); Second and Third
  gather sunflowers and nettles (splash ×637 of 1,214); Third brews: 7.8 fleet-hours over three workers — restarted at 11:00 UTC, the stock
  stands about 15:00 today (my estimate). Window open on it (`logs-w`): 98%, 10,589 damage, 9 fights an entry, First carrying 261 splash, 11 boost, 2 Enchanted.
- **Red on `5f40c55`** (own-`node_modules` worktree, `red*.txt`): `check-raid-proc` 9 of 10, `raid-rides`, `raid-refused` (484
  pause), `check-effects` (850 vs 900), `check-raid` 2, `check-raid-kit` 1–3; `raid-brake`, `-way`, `-hold` hold there too.
  **Gate:** typecheck clean; **189 checks: 189 ok — 488.1 s**; `check-docs` green; no page change.

## Decisions for Alex
1. **The bag caps an entry at ~9 fights**: 33 take ~4 entries, 12 Enchanted Potions plus losses vs `RAID_WAYS`' 13. Raise it?
2. **A short stock makes the raid wait** (the task's rule); no plan without that potion is searched. Should one be?
3. **`potSec` is 2–4× the fleet's bill** (Greater Health 442 s vs 123; splash 207 vs 98). Keep 072's price?
4. **Leave `potions` as they are.** Enhanced Health and Air Res take ~795 h; the fewest-procs tank set falls to 87%.

## How Alex verifies
- After the restart the workers' whys say "the raid's kit: …" and Greater Health and splash climb. At the pull, Sat 20:45 UTC:
  units a proc in the why, `equip … quantity` on (−4, 10) between fights in the raw log, "… the kit: …" with no `block`.

## Files
`src/sim/{combat,effects,stats}.ts`, `src/plan/jobgear.ts`, `src/plan/planner/{party,market,train,config,decide}.ts`, `src/state/{queue,planner}.ts`;
`scripts/check-raid-proc.mts`, `scenarios/raid-{rides,refused,brake}.mts`, `fixtures/raid-2026-12-03.json` (new), `check-effects`, `check-raid{,-kit,-way,-hold}`;
`docs/arch/` fight, runner, checks{,-party}, scenarios, planner/{party,needs,money}; `docs/audit/domain-rules.md`; `docs/tasks.md`.
