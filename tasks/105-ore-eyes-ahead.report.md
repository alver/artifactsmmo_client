# 105 — The ore: who mines it, a spawn asks a training's drop to the stage's number, a training's kills ahead: report

## Summary
**Start**: 9b20b64 (104); the planning chat's files committed first as `Rework notes` (df060f7). **The copy** (`D:\Temp\ammo-105\live.db` + `-wal`, deleted): 08:35 UTC, 157,253 gold, 359 coins; 3 bars, 251 ore, 118 Lizard Eyes, 22 Dark Essence banked; fixture `world-2026-12-13-0835.json`. **A** (`docs/strategy/105/ore.mts` → `ore.md`, the journal to 09:15):

| | the road | what its hours bring today | ore an hour at 40 | gear · jewel · weapon at 50 (the forward model, C and D in) |
|---|---|---|---|---|
| the ore | 29,869 (gear 48→50 ×70: 4,480 · jewel 41→50 ×272: 17,410 · weapon 46→50 ×129: 8,260; 3 bars, 251 ore off) | Fourth 166 an hour (measured): **7.5 days**; + Fifth's 4c since 08:02 (0 h to 09:15): 7.5; both every hour 3.8 | — | 12-14 14:37 · 12-22 09:00 · 12-19 05:32 |
| First 39 | 16,229 XP, Gold Rocks, the Gold Pickaxe: **8.4 h** | its task: 1,586 gold, 4.31 coins an hour | 165 | 12-14 12:33 · 12-22 02:58 · 12-22 12:15 |
| Second 26 | 334,340 XP, Coal then Gold Rocks, no tool to 30: **162 h** (7.2 days of its filler) | Maple Wood 3,876 a day that no parent asks and the stage sells not (26,556 banked) | 165 | 12-14 06:12 · — · 12-20 02:37 |
| Third 27 | 317,788 XP: **155 h** (10.4 days of its 14.9 h of fallback) | Salmon 2,361 a day; the kitchen cooks 2,744 a day | 165 | 12-14 03:43 · — · 12-18 19:45 |

- **Verdicts** (each at mining 40 from the start, its hours to 40 free: the upper bound). First: 8.4 h, then 165 ore an hour: no craft a day sooner (gear 2 h, the ring 6 h; weapon 3 days later). Second: 7.2 days, 165 an hour: none sooner (the ring not by 12-27). Third: 10.4 days, 165 an hour: none a day sooner (gear 11 h, weapon 10 h; the ring not by 12-27). The ore holds no craft: Fourth's own fallback mines 171 h of surplus ore (50,491 mined against 29,869 asked); the kills and the eyes hold them.
- **A.4**: the_planet_thanks_you stands on a few recycles: the road's last ones are the platelegs' and axes' runs to 50; my reconstructions of 04:23 (Second set back to 45, its 12 axes' materials banked) and 07:27 on the copy both end at 2,496 of 2,500 — the steps between were Second's axe batches (45 → 46, 04:48–06:28) and the 50s' turn to the Dark Essence (06:32, 07:18); the reconstruction does not single one out. With the ring listed (08:30) its runs recycle: back at 08:29 (12-16), 12-17 in this task's road. secure_the_island 12-19 → 12-21: the same step — Second at 46 sends the 50s to the Dark Essence (weaponcrafting 46 → 47: 552 actions) and their hours leave the island's spawns: set back to 45 the copy gives 12-19 19:32, as copied 12-20 20:39.
- **B: not built.** No craft reaches 50 a day sooner for anyone's mining (above); the rule as written would not fire either (the level in hand's ore is ≈32 h of Fourth's short against 155–162 h to 40). No scenario `filler-levels`.
- **C** (`events.ts trainRoads`): a lane the stage's `train` names asks its drop to the stage's number, the listed lanes on one drop added up, the bank's units once in the gateOrder's order. Bandit Camp up on the copy — the start: "… — nobody needs it: no open objective kills or gathers its content, no open parent is short of its drops"; now: "… — demand: 430 Lizard Eye for jewelrycrafting 41 → 50 (Mithril Ring ×272), gearcrafting 48 → 50 covered by the bank (4300 kills) → 4300 kills; members: Fifth (≈312 kills …), First (≈309 …), Second, Third, Fourth". Off the list: the start's line; a listed lane under a gate: the gate's road (`check-event-train` 9–11, 9 red on df060f7).
- **D, the count**: on the start's commit the 50s spend **531 h of 672** in 14 days on rule `task` (First 278, Fifth 253), every one with jewelrycrafting at 41 under its number: the platelegs spend the banked eyes, the ring loses its pick, nothing asks its kills or its eyes (the ring never reaches 42). With C alone: 11 h. **Rule `train-ahead`** (4d, below 4c, above `task`; `train.ts nextParents`): the kills of the levels after the one in hand, to the number, on the bank the other parents leave: "fighter, at the cap: a training's kill ahead: supply: Demoniac Dust: 688 actions short for gearcrafting 49 → 50 (Mithril Platelegs ×36) (+0 pts, chain ~18 h) …" (`check-cap` 16, red on df060f7). **The shared drop**: as the copy stands no train step runs (3 bars); with 400 bars the axe's step took 21 of the 22 Dark Essence the ring's level in hand holds — repaired: a listed lane's step counts the bank less what the listed trainings before it on the gateOrder take in their level in hand (`train.ts heldBefore`; `check-cap` 17, red first). `check-cap` 15: First's "its task" became the kill ahead.
- **The rehearsal** (the forward model, 14 days from the copy, the stage as it stands; "C alone" a scratch run with D off):

| | df060f7 | 105 |
|---|---|---|
| gear · jewel · weapon at 50 | 12-16 09:11 · never · 12-16 09:48 | **12-14 14:37 · 12-22 09:00** · 12-19 05:32 (C alone: 12-16 00:54 · 12-22 13:10 · 12-18 19:53) |
| the 50s' hours by rule | task 531, train-kill 89, train-gather 13, gate-gather 2.5 | train-kill 321, task 233, train-ahead 45, train-gather 13.5 |
| Mithril Ore mined · the eyes the camps bring | Fourth 52,790, Fifth 2,097 · 19 | Fourth 50,491, Fifth 1,924 · 423 |
| Second · Third (h by rule) | fallback 311, need 7 · fallback 240, cook 79, need 5 | fallback 306, need 6 · fallback 243, cook 73, need 4 |
| points 12-13 → 12-26 | 80 ×8, 83 83 85 89 90 90 | 80 ×4, 84 84 84 87 87 87 89 94 94 94 (the_planet_thanks_you 12-17) |
| tasks coins 12-26 · the 50s' steps' gold | 1,688 · 541k | 944 · 419k (C alone: 918 · 423k) |

- **Live lines** (zero-call services on the copy, the stored config, the stage as it stands; no "no step", nothing uncaught): Second, Third and Fourth decide the same through their whole runs. First and Fifth: "its task: … Pig / Cyclops …" becomes the line of D above; the only new steps are their `train-ahead` kills (Demoniac Dust, Owlbear Hair, Wolfrider Hair, Owlbear Claw). A Bandit Camp up: C's line ("nobody needs it" on df060f7).
- **Gate**: `npm run typecheck` clean; `npm run check` 226 checks, 226 ok (539 s; `check-onepage` among them: no why moved); `check-docs` green. **Restart needed: yes — not inside a raid's window (20:30–22:15 UTC).**

## Decisions for Alex
1. **Nobody's hours go to mining**: Second's 162 h, Third's 155 h, First's 8.4 h bring no craft to 50 sooner. Second's ~22 h a day of fallback bring Maple Wood that nothing asks: a use for them is yours to name.
2. **C and D take the 50s' task hours** (14 days: 531 → 233 h; coins 1,688 → 944, their steps' gold 541k → 419k) for the ring at 50 on 12-22 (never on df060f7) and gearcrafting 43 h sooner; weaponcrafting comes 3 days later, as the gateOrder puts the ring's Dark Essence first. D's own share once C stands: one task hour.

## How Alex verifies
After the restart: at the next Bandit Camp the raw line "plan: event bandit_camp … demand: N Lizard Eye for jewelrycrafting 41 → 50 (Mithril Ring ×R), gearcrafting 48 → 50 covered by the bank …", First and Fifth its first members. Once the levels in hand's kills are banked, First's or Fifth's card: "fighter, at the cap: a training's kill ahead: …", rule `train-ahead` marked between "a listed training's gathers" and "its task". Second takes no axe batch on Dark Essence the ring's level is short of.

## Files
`src/plan/planner/{events,train,decide,supply,types}.ts`; `scripts/{check-event-train,check-cap}.mts`, `scripts/fixtures/world-2026-12-13-0835.json`; `docs/strategy/105/{ore.mts,ore.md}`; `docs/arch/planner/{order,events,training}.md`, `docs/arch/{checks,checks-cap}.md`, `docs/tasks.md`; this report. Scratch `D:\Temp\ammo-105` (`mkworld.mts`, `road.mts`, `rep105.mjs`, `probe-*.mts`, `svc.sh`, `seed.mts`, the mocks, `lines.mjs`, `road-*.jsonl`, `red-*.txt`, `logs-*`); the worktrees `D:\Temp\ammo-095\{base,svc}`.
