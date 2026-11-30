# The UI

**One page and read-only tabs (task 028; the table-first console of 2026-11-04 before it)** — the fleet is steered
through the planning chat and the planner plays every character: nothing in the tab makes a character act. `app.tsx`
waits for the service's first snapshot + catalog (`catalogReady`), gates on auth (`TokenGate` — the token goes to the
service) then renders a top bar of **tabs = hash routes** (`route` computed in store.ts: `#/roadmap` default — an empty
or unknown hash, an old `#/fleet` or `#/char` too — · `#/bank` · `#/items` · `#/monsters` · `#/achievements` · `#/map` ·
`#/sim`; `go(tab)`, `openCharacter(name)` = select + the hero's card on the page), one `.tab-page` below; the top-right
holds Refresh / Sign out. Beside the tabs, outside them, the always-on **activity panel** (`ActivityPanel` in
`ui/ActivityLog.tsx`): each character's live queue note (a click shows its card), then the `log` feed; "Hide ›"
collapses it to a thin edge strip (state in localStorage `ammo:v1:ui:activityHidden`). The controls left in the tab: the
🧭 switch a hero, the knobs of the open achievements and the priorities, the fight floor, the two ↻ (achievements,
outlook), Refresh, Sign out.

- **Roadmap** (`ui/RoadmapTab.tsx` + `HeroCard.tsx` + `PlanChart.tsx`, task 028 — the home and the one page of the
  fleet): drawn only from synced signals (`planner`, `outlook`, `last24`, `achievements`, `characters`, `queues`,
  `bankItems`, `bankDetails`, `activeEvents`, `eventPlans`, `service`), nothing computes in it. Top to bottom:
  **Season** (points of the total with the season's badges marked — bronze, silver, gold, read from
  `public/data/manifest.json`; the next tier; days left to `config.deadline`; expected at the deadline from the last
  whole road "by the model" with its age; when the achievements were read and ↻ = `refreshAchievements`, at most once a
  minute; the fighters' and the gear crafts' (the crafter's) levels now → at the road's end; the bank: slots used, gold,
  the next expansion's price; the service: run id, commit, up since; the live events with the planner's verdict,
  `eventPlans`); **Stage** (task 036: the stage the engine follows — "The stage"); **the five heroes** (`HeroCard`, one
  card each, `.heroes` grid, five columns from about 1,500 px; a card: avatar with the cooldown ring, name, role (028:
  "worker → fighter at weaponcrafting 30" for Second, while it had a `fighterFrom`) —, the 🧭 switch, combat level and
  its XP bar, the levels of its role's lanes, HP, where, task, bag; what it wears — icons with the item card, utility
  counts; **Now** — the queue head's text, the answer pill / `interrupt: <class>` / `off` / `deciding`, the live note,
  units and hours of planned, a paused head's error; **Why** — `Step.reason`: the role's order (`decide.ts ORDER`) with
  the rule that took the step marked, goal, for whom, why this one, the limits, "instead of" (folded) the three
  candidates ranked next; the last step's reason while the next decision is due; **Next** — the outlook's next three
  steps, the why in the title; **The last 24 h** — `last24`: a stacked bar of the seconds by activity with a legend,
  combat XP an hour (a fighter) or its crafts' XP (a worker), levels gained, fights won and lost, the last eight steps
  folded); **The plan in levels** (`PlanChart.tsx`: an inline SVG — the road's days on x, levels on y, a line per
  fighter's combat and per gear craft's crafter, today's values at the left and the road's end at the right, guides at
  30/35/40/45, a square where a piece or tool is made and a diamond where a fighter's XP pick changes monster, each with
  a title, a column title a day — then the same as a table, days 1/3/7/14/21; **Who supplies whom**: the outlook's
  `needs`, a row a need — what, for whom, what it gives, the craft level it waits for, the materials short and who
  brings them, who works on it now, the day the road makes it; the needs nobody works on first); **Blocked** (only when
  something is); folded: **Achievements** (the road's completions with dates, a line where a tier is crossed; the open
  achievements grouped — in work now, on the road, by what `waitingOf` says — with the three knobs: ⭐ `config.first`, ⛔
  `config.exclude` with a confirm, weight ×0.5/×1/×2/×4, one `setPlannerConfig` each with the whole new list;
  **Priorities**: the floor — "fights admitted at a win rate of at least [50–99%]", `config.risk.minWin` — then what the
  patch holds, each with ✕) and **the fleet's skills** (a characters × skills grid). A failing outlook or an empty
  24-hour signal says what it waits for; nothing reads the 4 Hz clock but `CooldownRing` / `EventTimer`.

- **Achievements** (`AchievementsTab`): pending rewards (read-only since task 028: the planner's `claim` interrupt
  claims them after every completion it reads) on top, then achievement progress — fetched once when first shown (a
  read), then only on ↻; the tab label carries the unclaimed-rewards badge.

- **Bank** (`ui/TableTabs.tsx`) is deliberately NOT a table: a compact tile grid (several stacks per row — icon, name,
  qty, sell value, recipe uses; hover = item card) grouped Consumables / Currency / Equipment / Resources, with search +
  a sort select.

- **Items / Monsters** (`ui/TableTabs.tsx`) use **`ui/DataTable.tsx`** — the one table component (CSS-grid tracks per
  column, sortable headers, search box, toolbar slot, per-row `detail` line, optional `pageSize` + "show more").
  **Items** is the whole catalog in one table — recipe with bank stock per ingredient, can-make, best crafter (by
  level), NPC buy offers and best sell offer with reachability — filtered by source (craftable / NPCs sell / NPCs buy /
  in bank), type, craft skill; hover any item for its full `ItemPopup` card. Monsters shows a current-gear `simulate()`
  verdict per character (memoized per characters echo); 🏦 "Best" runs the bank-owned BIS solve for that one monster on
  demand (never all rows — it's the slow path). `WhereCell` (inline) = static tile (click → `focusTile` + Map tab), else
  ⚡ live-event countdown, else "event"; 🔒 from `tileGate`.

- **Map** tab: `MapView` full size + an `EventsPanel` column while events are live. `CatalogPanel` (open on clicking a
  workshop / NPC / **bank** / tasks / altar tile — branches on `panelTarget.type`) is a non-modal, read-only drawer over
  the map (task 028): who stands there, the recipes, the trades, the bank's stock, the tasks of who is there; Escape
  closes it. A `focusTile()` issued while no map is mounted is applied when one mounts (module-level
  `consumedTileFocus`); a mounting map centers on the selected character.

**Access-gated tiles** (`maps.json access.type === "conditional"`, e.g. the Tasks Trader behind the Tasks Farmer
achievement): `src/state/access.ts` resolves the gate + whether it's met (from the on-demand `achievements` signal;
`null` = unknown, the server stays the judge — never hard-block on it). The inspector and drawer show a 🔒 requirement
line (the drawer lazily fetches achievements to color it), and `actions.move` rethrows the server's bare "conditions not
met" with the requirement spelled out.

**The last 24 hours (task 028, `src/state/last24.ts`)**: the synced `last24` signal — per hero the seconds by activity
(the `end` records' meter: fight, rest, eating, gather, craft, bank, walk, gear, wait, other = trade + task + other;
they add up to its metered seconds), XP by skill and an hour of metered seconds, the `level` records, fights won (the
meter's) and lost (every `loss` record), the last eight steps that ended (the `end` record with its `step` record's
`text` and answer). Hydrated at boot from yesterday's and today's journal files (`main.ts` → `hydrateLast24`, right
after the file sinks, before any record of the run; `Disk.read`, `journal.ts journalDay`), then fed as records are
written (`journal.ts onRecord`, the harness's records too); an end's whole meter counts at its end; the window moves
with each record. `scripts/check-onepage.mts` (A.4).
