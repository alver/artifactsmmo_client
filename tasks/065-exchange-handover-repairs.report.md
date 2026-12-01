# 065 — Bought where gold is faster, a worker's piece to the fighter, small repairs: report

## Summary
Started on `0a2d060`; 064's `588bfb1` (docs/strategy/064, its row) landed beside it, mine is on top. The live World: a copy
of `.ammo/storage.db` + `-wal` at 12:52 UTC (Third wears a Stormforged Armor, 2 banked; Second and Fifth wear Gold Boots),
the income 2,207 gold an hour (24 h of `end`/`int-end` gold): `scripts/fixtures/world-2026-12-01-1252.json`. **Restart needed: yes.**
- **A.** Rule 2: a purchase's gold at `World.merchants.income` (none or 0: `goldPerHour`), `MARKET_PAYS` 1; the why "Snake
  Hide ×79 at 5 (reference 5 …): 395 gold is 0.2 h with the trip against 1.2 h to make", refused "— more than to make".
  Rules 1, 3, 4, a bought piece's G and fares as before. The shopping list (`market-list.mts`, the live World, the 12:02
  market line; references: the 16 trade medians the raw log holds, else 72 h of asks — Snake Hide's 5 is the asks'):

  | | code | units | gold | buy h, trip in | own h | verdict | for |
  |---|---|---|---|---|---|---|---|
  | before | snake_hide | 79 | 395 | 1.33 (300 g/h) | 1.20 | rule 2 | gearcrafting 33 → 34 (Snakeskin Legs Armor ×21) |
  | before | gold_bar | 8 | 88 | 0.31 | 0.04 | rule 2 | First's Gold Boots |
  | after | snake_hide | 79 | 395 | 0.19 | 1.20 | **wanted** (rule 4) | the same |
  | after, 250k banked | snake_hide | 79 | 395 | 0.19 | 1.20 | buy | the same |

  Passing now: none, 0 of the day's 50,000 (130,456 banked less the 20,000 floor and the due 112,000 expansion). Gold bar: B.
- **B.** `gear.ts handOver` → `World.hand` (runtime only, read once a decision on the World without it): a listed piece a
  fighter's road set holds and it lacks goes to it from the bank's unbooked copies, then the workers' worn ones (fewest
  levels left to the asking wall, then the name). Worn: held for the fighter (`newPieces`), out of the worker's pool,
  `Step.off` → the reset's `off` → `jobgear.ts withOff` banks it. Banked: out of the workers' and the other fighter's pools.
  Live: Second's Gold Boots → First; the two banked Stormforged → First and Fifth; Third keeps its own; nothing is made.
- **C.** Status: `chars.*.gold`, `step.rule`, `stage.pieces[].hand`, `stage.asks` (tools, bags; none on today's road).
  Journal: `step.rule`; a `hold` record each outage minute. Digest: rule and holds from the records (older days as before),
  "⚑ no XP" for fighters only, ", of it offerings N", a spin "spinning", Asked longest with the tools and bags.
- **D.** Items: the "by hand" footer gone, a 🗑 column (`toggleMark`); `stage.ts`'s head on `gathering`; a lifted `noslot`
  block leaves the list at the next status; `DELETE_SEC` 3 s measured (18 deletes, 7–201 units: next action 3.08–3.2 s on).
- **E.** `DEFAULTS`: `on` all five, `market` 50,000/20,000, `expansionCap` 112,000. `on` re-pointed nothing; the old purse
  and cap are patches in `check-market`, `check-planner`'s bank cases and `bank-expand`.
- **Red → green.** On `0a2d060` `check-exchange` fails 3 of 5, `check-handover` 4 of 6 (the rest guards); both green;
  `check-digest` holds a day with the new records and one without. **Gate:** typecheck clean; `npm run check` 170 of 170 ok (375 s); UI
  build into `D:\Temp\ammo-065\build`; `check-docs` green.

## Decisions for Alex
1. **The purse waits for the expansion.** The cap is the next price (112,000): rule 4 (and the rune) keeps it aside while
   18 slots are free, so nothing is bought below ~132,000 banked. Lower the cap or buy the expansion: Snake Hide is bought.
2. **B is a little more than the need's count and the pool's rule**, with no step, interrupt or transfer item: the reset's
   `off` (an executor rule: Third's fishing reset keeps a prospecting armor otherwise) and the banked copies held for the
   fighters (else the worker takes the piece back at its next step). The hold covers every listed piece a fighter's road set
   holds: today also Gold Platelegs ×2 and Obsidian Battleaxe ×2 leave the workers' sets.
3. A handed piece is worn when the fighter's fight takes it: at 44 First's XP-pick set takes neither, at 46 its next set
   takes the Gold Boots. The road (outlook) has no handover: the card keeps "asked for First: 8 Gold bar" beside it. FYI:
   at 11:53 marks since taken off deleted Snakeskin 39, Ash Plank 35, Snake Hide 22 and Cloth 7.

## How Alex verifies (after the restart)
- Second's snake hunt wears Flying Boots and its reset banks the Gold Boots; above ~132k banked a worker's `buy:snake_hide`
  "… 395 gold is 0.2 h with the trip against 1.2 h to make", below it the market strip's "wanted: Snake Hide at 5".
- Stage card: "Gold Boots — worn by Second, Fifth · … · **worn: Second — goes to First at Second's next reset**";
  "Stormforged Armor — … · **banked: First's; banked: Fifth's**" (one a banked copy no running step has booked).
- Items tab: 🗑 is the column after "In bank". `logs/status.json`: `chars.*.gold`, `chars.*.step.rule`, `stage.pieces[].hand`,
  `stage.asks`. The digest: no "⚑ no XP" on a worker's hunt, "spinning", "of it offerings", tools and bags in Asked longest.

## Files
`src/plan/planner/` market, config, gear, reach, decide, compile, types, needs, stage, bank; `src/plan/jobgear.ts`, `queue.ts`;
`src/state/` planner, queue, stage; `src/ui/` RoadmapTab, TableTabs · `scripts/check-exchange.mts`, `check-handover.mts`
(new), check-digest, -market, -boss, -planner, `scenarios/bank-expand.mts`, `digest.mts`, `market-list.mts`, two fixtures ·
docs: `arch/planner/` money, needs, order, stage, core, bank; `arch/gear.md`, `ui.md`, `checks.md`; `journal.md`,
`digest.md`, `tasks.md`. Scratch `D:\Temp\ammo-065\`: `red-*.txt`, `check*.txt`, `list-*.txt`, `refs.json`, `svc\`, PNGs.
