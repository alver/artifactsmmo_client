# The outlook

## The outlook

The live World played forward, off the service's thread — **21 days** (`HORIZON_DAYS` 21 again since task 021: with the
repaired fight solve the fleet fights on, and the live World of 11-22 is not played to the deadline within the child's
30 minutes — 3,588 s alone, 21 days in about 7 minutes —, though the World of 11-21 still is: 412 s and 477 MB alone;
task 020 had played to the deadline), `npm run outlook` to the deadline (or `--days N`). The child runs with a 1 GB heap
(`--max-old-space-size=1024`, `src/server/main.ts`): a whole run holds about 100 MB live, the rest of its peak was
garbage (2 GB without the cap, report 021). **One pure function** plays it, `road(world, running, until, emit)`
(`src/plan/planner/road.ts`): the steps in flight are part of the start (`leftOf`: units less the units done, hours pro
rata; `forward()`'s optional `seed`, so such a character's step ends first), the World made the forward model's (no bank
slots, bags banked), and it emits `waiting` (`waitingOf`), `needs` (task 028: `needs.ts needsOf` on the start World —
every open need of the fighters' road, gear work (a) and the road's consumables, and every tool: what, for whom, what it
gives — H0, H1, G and the points as the why says them —, the craft level it waits for — skill, crafter, its level
against the one asked —, the materials short on the bank shared from the best parent down in `supplyNeeds`' order, each
with its source — kill, gather, craft, buy, tasks — and who may do it, who works on it now; the ones nobody works on
first; a need that throws is `needs: []` with its `error`, never a lost road), `next` (three steps per character, each
with the text its queue item would carry), a `day` line per simulated UTC day (task 028: with `levels`, per character
its combat and eight skills' levels at the day's end in `LEVEL_KEYS`' order), `done` (the completions, the points at the
end and by day — each day with its levels —, seconds, steps; task 028: `start` — the levels at the start —, `made` —
every `gear:` step that ended: when, the piece or tool, how many, for whom, by whom —, `picks` — each fighter's XP pick
(`Step.reason.rule` `xp-pick`) and each change of its monster —, `crafters` — the gear crafts' crafters). **The child**
`src/server/outlook-run.ts` reads `{ world, running, until }` on stdin, loads the catalog and the atlas like the
service, writes one JSON line per road line and exits 0; it imports nothing of `src/state/`, opens no storage (a store
that keeps nothing stands in for `localStorage`), writes no file, makes no request, and exits when stdin closes early
(2) or its parent is gone. **The service's side** `src/state/outlook.ts`: the `outlook` signal (in `SYNCED`, persisted
under `ammo:v1:outlook`: the state, the last day line while running, `waiting`, `needs` and `next` of the newest run,
the last whole road with its levels, made pieces, picks and crafters — replaced only when a run ends) and the schedule —
two minutes after a boot's first achievements read, three hours after the last run ended, 30 s after a config change
(any key; it kills a running child), the Roadmap's ↻ (`refreshOutlook`, at most once a minute, kills too); one child at
a time, below normal priority, killed after 90 minutes (task 030; 30 before). It never spawns: `src/server/main.ts`
injects the runner (`setOutlookRunner`), the harness a fake or none (no runner: no outlook, no line). **It can fail
freely**: a child that cannot start, dies, hangs or prints garbage costs one raw line (`outlook: failed — …`), an
`outlook` journal record and `failed` on the page; nothing in play waits for it. Every ended run is an `outlook` record
(docs/journal.md) and `logs/status.json` carries `outlook`. `npm run outlook` is the same function on a day's snapshot,
in the terminal. **The reference (task 025)**: from `logs/world/2026-11-22.json` to the deadline the final tree of 025
gives **100** (42 / 51 / 56 / 62 / 78 / 89 / 94 / 97 on days 7–84), 37 completions, 6,688 steps, 14% of the
character-hours making consumables, 22,742 potions drunk, no food, five healing runes on day 1, the top combat level 40
on day 14 and 45 on day 28; from `logs/world/2026-11-23.json` **92** (39 and 45) — `docs/strategy/025/runs/Z.jsonl`,
`Z23.jsonl` (`docs/strategy/025/tools/drive.mts` + `tab.mjs`; the rows of report 025, one a change, beside them). **The
outlook's speed (task 025)**: its 21 days take 1,267 s from the World of 11-23 (beside a light job of the user's, not
alone; 023's tree: 361.6 s) — over the ten minutes task 025 set, left to Alex (report 025, decision 1) — a road that
fights asks twice the solves (110,036 against 54,833 in the first 21 days from 11-22), the needs 89% of the time;
lowering `WIN_N` made it slower (the road moves). Task 029: 3,326 s from the World of 11-25 (beside two roads and the
replay; 851 MB peak) — over the child's 30 minutes then (task 030: 90 minutes); the crafts' training asks 2.5 times the
solves (report 029, decision 2). **Task 023's reference (024's baseline)**: from `logs/world/2026-11-22.json` to the
deadline the final tree of 023 gives **82** (40 / 42 / 47 / 53 / 63 / 76 / 80 / 80 on days 7–84), 30 completions, 9,138
steps, 65% of the character-hours making consumables, 147,800 potions and foods drunk
(`docs/strategy/022/tools/drive.mts` + `tab.mjs`); 022's `P0s` (the stranding repaired alone) 100, 37, 8,916; the
repairs on the old atlas 94 — the new atlas's cheaper fights make consumables by need spend on works that do not
complete (report 023, section 4). **A run is exact (task 020)**: the same World gives the same road in any process,
whatever was solved before (the solve cache, below, serves only an equal key) — two runs in one process give the same
lines (`check-road`).

**The step's reason (task 028, `types.ts Reason`, `Step.reason`)**: built in `decide.ts rank()` where the why is built,
beside it — the why stays the one string of record, to the letter (`scripts/check-onepage.mts` compares every why on
three fixture Worlds with 027g's, `scripts/fixtures/whys-027g.json`, recorded by `scripts/whys.mts` on c03bff4): the
role, the rule of the role's order that took it (`ORDER`: a fighter's first · forging · a need's kill · a training's
kill (029) · the XP pick · the free pass; a worker's batch from the bank (029) · need · short · craft ahead · today ·
fallback; `tidy`), the goal ("combat 27 → 50", "Steel Axe ×1", "weaponcrafting 22 → 30"), for whom, why this one (the
points and hours, the rate, the win rate and seconds a win, what it saves), the limits (`fightTake`'s note in clauses —
the potions and food from the bank, a bag cap, why it rests —, a toll, a task visit) and the three candidates that
ranked next by today's scoring (fit first, then points per hour; the role's tiers are not replayed), each with its text
and score.

## The roles

- **The road (task 027b)**: from `logs/world/2026-11-24.json` to the deadline the roles give **93** (43 / 46 / 56 on
  days 7, 14, 28; the fighters at combat 34 / 37 / 43–45 / 46–50), the same tree with the roles off **93** (47 / 55 /
  66), `a394ae1` 96 (45 / 53 / 63); 027 without the forging gave 84 (report 027: the fighters walled at 39–41 with
  level-20 weapons). The roles-off road spends 3,052 hours in the gather fallback against `a394ae1`'s 229 — not looked
  into (report 027b).
