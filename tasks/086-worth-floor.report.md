# 086 — A floor on a purchase's worth: report

## Summary
**Start**: `origin/rework` at 75e63ac (084, the running service's). Before this task's commit: `Rework notes` (`docs/state.md`, `docs/decisions.md`) and `085: the roads` (its report's list). `tasks/085-worth-floor.md` was no longer in the tree: nothing to delete. A parallel session's 085b files (`scripts/board/*`, `package.json`, `tasks/085b-roads-page.md`) are left out of every commit.
- **The rule** (`market.ts marketOffers`, rule 4): once rules 1–3 admit a line with a chain of ours, it is bought only where it saves at least `WORTH_FLOOR` 0.5 h a 1,000 gold (`config.ts`; a stage's `worthFloor` overrides it, 0 switches it off). Under that it is wanted and takes no gold from the purse: "Jasper Crystal ×3 at 5,000 wanted (2.3 h it would save): saves 0.15 h a 1,000 gold, under the floor on worth (0.5)". A batch the purse cuts is judged again. Not judged: a line with no chain of ours (worth ∞: a bought piece, a stage's `buy`, a material nobody of ours sources, the salmon's stock); the raid's kit while its window is open or within `RAID_SOON_H` 36 h (`kitSoon`, now shared with `decide.ts` rule `kit`; `kitBuy`'s lines carry their raid in `via`); a leaf that is the last one a listed piece's bill lacks (`lastOf`: a stage's `pieces` or a raid piece of the kit — with the leaf's units in the bank, the bill has no leaf but the piece's own craft, nothing out, no craft level short; `decide.ts` passes it as `MarketNeed.last`). Bought under the floor, the why says so: "…; 0.15 h a 1,000 gold, under the floor on worth (0.5): the last the Snakeskin Armor's bill lacks". A spawn's stock is a potion's need (rule 1), never bought. **For `stage.json`**, only if the number is to differ: `"worthFloor": 0.5` in a stage.
- **The week replayed** (11-28 → 12-04): each exchange purchase now read against its own step's why. Step keys repeat across service runs, and 084's table had read some purchases against another run's step: 171.5 h there, 191.0 h here.

| item (purchases) | gold | h saved | h a 1,000 | with the floor |
|---|---|---|---|---|
| Jasper Crystal ×5 (2) | 25,000 | 3.9 | 0.16 | kept: 25,000, 3.9 h |
| Skeleton Armor ×13 (3) | 5,061 | 0.0 | 0 | kept: 5,061, 0.0 h |
| Cyclops Eye ×75 (5) | 4,200 | 1.6 | 0.38 | 4 kept: 3,360, 1.0 h; ×15 at 0.71 bought |
| Wolf Bone ×39 (4) | 1,128 | 0.1 | 0.09 | kept: 1,128, 0.1 h |
| Hardwood Plank, Iron Ore, 8 of 47 Gold Bar buys | 626 | 0.0 | 0 | kept (whys round to 0.0 h) |
| the rest (Lizard Skin 7,525 for 110.0 h, Gold Bar 4,041 for 20.3, Red Cloth, Lizard Eye, …) | 19,513 | 185.4 | 9.50 | bought |

  In all: **35,175 of 55,528 gold kept, 5.0 of 191.0 h given up**; 20,353 bought for 186.0 h. Every kept line was a craft's training: weaponcrafting 33→36 for Greater Dreadful Staffs (the jasper, the eyes, the plank), gearcrafting 34→38 for Royal Skeleton Armors (the skeleton armour, the gold bars, the ore, wolf bones), jewelrycrafting 37→38 for Gold Rings (wolf bones). None was the kit's or a listed piece's. The Skeleton Armor's 0.0 h: its why counted the 8 armours' own chain (their bones and crafts at the fleet's pace) against the gold at the income, "3,224 gold is 1.4 h with the trip against 1.4 h to make". Rule 2 passes at equal hours (`MARKET_PAYS` 1), so 5,061 gold bought no time.
- **The live lines** (the copy `D:\Temp\ammo-086\live.db` + `-wal`, newest log line 12-04 16:29:49 UTC, 41,085 gold, 34,393 of the day's 50,000 spent; deleted after). The zero-call scratch service on it (:5296, the book of 16:29, 8 min, 652 steps decided, every action refused by the mock) wrote one market line: "Air Res Potion ×31, Greater Health Potion ×257 wanted: no sell order stands". Every leaf on sale was a step of its own in flight, so it read no reference. `rank()` on the World it wrote (16:30:35), with references from the asks of `logs/market`: bought, Gold Bar ×59 at 10 (3.63 h a 1,000 gold); refused by rule 2, Skeleton Bone ×12 at 88 and Skeleton Armor ×18 at 404 ("… — more than to make"); **wanted, "Wolf Bone ×46 at 26 wanted (0.3 h it would save): saves 0.24 h a 1,000 gold, under the floor on worth (0.5)"**.
- **Checks**: `check-purse` red on 75e63ac, 4 of 13 (D.1 the jasper, D.3 the cyclops, D.5 the kit 60 h off, D.6 the last leaf); green now, 13 of 13 (D.1–D.7). B's "crystal alone" now runs with `worthFloor` 0: under the floor that is D.6's case. **Gate**: `npm run typecheck` clean; `npm run check` 192 checks, 192 ok (463 s); `check-docs` green. **Restart needed: yes.**

## Decisions for Alex
1. The training's purchases are the ones the floor stops: the week's 35,175 gold kept were all training lines. Cyclops eyes sit near the floor (0.31–0.38); at 0.3 most of them would be bought again.
2. `lastOf` reads the whole bank for the piece, not what the better parents leave it (`shortcut:` in `market.ts`).
3. `D:\Temp\ammo-084` still holds 084's storage copies (`live.db`, `svc-*.db`, `p.db`) with the token's key in them. Delete them? 086's copy is deleted.

## How Alex verifies
After the restart: on the Roadmap, the market line's wanted list ("· wanted: Wolf Bone at 26 (saves 0.3 h)"), whose tooltip reads "… saves 0.24 h a 1,000 gold, under the floor on worth (0.5)"; in `npm run journal`, a `market` `wanted` record with that why. While First is on, no Jasper Crystal is bought for a training.

## Files
`src/plan/planner/{market,decide,config,stage,types}.ts`; `scripts/check-purse.mts`; `docs/arch/planner/{money,stage}.md`, `docs/arch/checks.md`, `docs/tasks.md`; this report. Scratch `D:\Temp\ammo-086` (`week.mjs`, `mlines.mts`, `seed.mts`, `orders.mjs`, `run.sh`, the mocks, `svc/`).
