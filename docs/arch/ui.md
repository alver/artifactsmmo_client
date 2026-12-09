# The UI

## The page
- One page and read-only tabs: the fleet is steered through the planning chat and the planner plays every character;
  nothing in the tab makes a character act (task 028).
- `app.tsx` waits for the service's first snapshot and the catalog (`catalogReady`), then gates on the token
  (`src/ui/Token.tsx TokenGate`: the token goes to the service), then renders a top bar and one `.tab-page`.
- The tabs are hash routes (`store.ts route`, `app.tsx TABS`): `#/roadmap` (the default, for an empty or unknown hash
  too), `#/bank`, `#/items`, `#/monsters`, `#/achievements`, `#/map`, `#/sim`. `go(tab)` switches;
  `openCharacter(name)` selects a hero and scrolls to its card on the Roadmap.
- The top bar: the tabs (the Achievements tab carries the count of unclaimed rewards), the sync state ("synced
  hh:mm", the last error), ↻ Refresh (`reconcile`) and Sign out (`logout`).
- Beside the tabs, outside them, the always-on activity panel (`src/ui/ActivityLog.tsx ActivityPanel`): each
  character's live queue note (a click shows its card), then the `log` feed. "Hide ›" folds it to a thin edge strip,
  remembered in the browser's `localStorage` (`ammo:v1:ui:activityHidden`).
- The controls left in the tab: a hero's 🧭 switch, the knobs of the open achievements, the priorities (the fight
  floor, the market's purse), the Bank tab's marks, the ↻ of the achievements, the road and the pending rewards, Refresh
  and Sign out — each
  one call of `setPlannerConfig`, `refreshAchievements`, `refreshOutlook`, `loadAchievements`, `loadPendingRewards`,
  `reconcile` or `logout`.
- Nothing reads the 4 Hz clock but `Cooldown.tsx CooldownRing` and `EventsPanel.tsx EventTimer`.
- An item anywhere shows its card on hover (`src/ui/ItemPopup.tsx`): every line of it — where to get it, every recipe
  that uses it (more than eight in two columns on a wider card), every NPC trade — nothing cut short; the card is
  measured and kept inside the window.

## The Roadmap (`src/ui/RoadmapTab.tsx`, `HeroCard.tsx`, `PlanChart.tsx`)
- The home and the one page of the fleet, drawn only from synced signals (`planner`, `outlook`, `last24`,
  `achievements`, `characters`, `queues`, `bankItems`, `bankDetails`, `activeEvents`, `eventPlans`, `marketState`,
  `stageView`, `service`): nothing of the plan is computed in it.
- Top to bottom: Season, Stage, the heroes, the plan in levels, Blocked; then, folded, the achievements and the
  fleet's skills.
- **Season**: the points of the total with the season's badges marked (bronze, silver, gold, from
  `public/data/manifest.json`) and the next one; the days left to `config.deadline`; the points expected at the
  deadline by the last whole road, with its age (a road that stops short of the deadline says so); when the
  achievements were read, with ↻ (`refreshAchievements`, at most once a minute).
- Season, then: the fighters' and the gear crafts' (the crafter's) levels now → at the road's end; the bank's slots
  used, gold, the next expansion's price and why it is not bought (over the cap, under the gold floor, something left to
  tidy: the synced `bankBuy`, `docs/arch/planner/bank.md`); the market's day and its reserves by name, gold and why
  (`marketState.reserves`, `docs/arch/planner/money.md`; one of 0 gold by its why); our bids standing, the gold they lock,
  the day's fills, the bid lines in the tooltip (`marketState.bids`, `docs/arch/planner/bids.md`); our offers standing
  ("· offers: Iron Bar ×50 at 241"), the day's sales' gold, the offer lines in the tooltip (`marketState.offers`); each raid read
  (the synced `raids`, `docs/arch/sync.md`): its next opening, or while one is open its end and the pool left; the service's run id,
  commit and start; the live events with the planner's verdict (`eventPlans`, `docs/arch/sync.md`).
- **Stage** (`stageView`, `docs/arch/planner/stage.md`): the stage in force — the fighters against its end, its
  crafts and gathering skills (holder, level against the number; in bold the gate in hand on the stage's `gateOrder`:
  "jewelrycrafting 39 → 40: the gate in hand, 33 runs"), an event's fight that waits ("⚠ the Cultist Emperor waits for:
  …"), its pieces (worn, in the bank, asked and what each
  waits for, and in bold the handover: "worn: Fourth — goes to First at Fourth's next reset"), the tools and bags the
  road asks (for whom, what each waits for), its achievements; a `stage.json` that does not parse, or names unknown codes, says so.
- **The heroes**: one `HeroCard` each, in the `.heroes` grid (cards at least 220 px wide, as many columns as fit).
- A card's head: the avatar in its cooldown ring, the name, the role (with a `fighterFrom`: "worker → fighter at
  <skill> <level>"), the 🧭 switch, the combat level with its XP bar, the levels of its role's lanes, HP, where it
  stands (`liveTileAt`), its task, its bag; then what it wears, as icons with the item card and the utilities' counts.
- **Now**: the queue head's text; the step's answer pill, or `interrupt: <class>`, or `deciding` (`off` for a hero the
  planner does not own); the live note; the units and hours done of those planned, with a bar; a paused head's error.
- **Why** (`Step.reason`): the role's order (`decide.ts ORDER`, `docs/arch/planner/order.md`) with the rule that took
  the step marked (a tidy or a cut has its own line instead), the goal, for whom, why this one, the limits, and,
  folded, "instead of": the candidates ranked next. While the next decision is due, the last step's reason.
- **Next**: the outlook's next three steps, the why in each one's title (`docs/arch/outlook.md`).
- **The last 24 h** (`last24`, below): a stacked bar of the seconds by activity with a legend; a fighter's combat XP
  an hour, or a worker's crafts' XP; the levels gained; fights won and lost; the last eight steps, folded.
- **The plan in levels** (`PlanChart.tsx`): an inline SVG — the road's days on x, levels on y, a line for each
  fighter's combat and each gear craft's crafter, today's values at the left and the road's end at the right, guides
  at 30, 35, 40 and 45, a square where a piece or tool is made and a diamond where a fighter's XP pick changes monster,
  each with a title, and a title a day's column; then the same as a table at days 1, 3, 7, 14 and 21.
- **Who supplies whom**: the outlook's `needs`, a row a need — what and for whom, what it gives, the craft level it
  waits for, the materials short and who brings them, who works on it now, the day the road makes it.
- **Blocked**, only when something is: each block's target, who, until when and why; a `noslot` block that has lifted
  (the bank's codes or the bag changed) is off the list at the next status (`planner.ts statusNow`).
- Folded, **🏆 Achievements**: the road — its completions with their dates and a line where a tier is crossed, with ↻
  (`refreshOutlook`, at most once a minute; a run that is on starts anew).
- Then the open achievements, grouped: in work now, on the road, then by what `waitingOf` says. Each has three knobs:
  ⭐ `config.first`, ⛔ `config.exclude` (with a confirm), the weight ×0.5/×1/×2/×4 — one `setPlannerConfig` each,
  with the whole new list.
- Then **Priorities**: the floor ("fights admitted at a win rate of at least", 50–99%, `config.risk.minWin`), the
  market's purse (`config.market`: the gold a day, the most a purchase), "a bank expansion may cost at most"
  (`config.expansionCap`, one `setPlannerConfig`), "a day's gold: the fleet spends at most" (`config.goldDay`, "no
  ceiling" at 0, "the raid and a bank expansion aside"; `docs/arch/planner/gold.md`), "a raid window's entries take at most" (`config.raidGold`), then what
  the patch holds, each with ✕. The season strip's market line starts with the day's gold of every channel
  (`marketState.gold`: "the day's gold: 19,400 of 20,000 — fares …, the exchange …; the raid …").
- Folded, **📊 The fleet's skills**: a characters × skills grid of levels with their XP bars.
- A failing outlook, an empty 24 hours or a road not played yet says what it waits for.

## The other tabs
- **Achievements** (`AchievementsPanel.tsx AchievementsTab`): the pending rewards, read-only (the planner's `claim`
  interrupt claims them after every completion it reads), then each achievement's progress with how and where to
  advance it — read when the tab is first shown, then only on ↻.
- **Bank** (`TableTabs.tsx BankTab`) is a tile grid, not a table: a tile a stack (icon, name, level, quantity, sell
  value, recipe uses; hover for the item card), grouped by item type (the equipment one group, the potions with the
  consumables), with a search and a sort (name, quantity, value, level); its head counts the slots, the gold and what
  the stock sells for.
- Each tile says what the planner does with its code, from the synced `bankView` (`bank.ts bankFates`,
  `docs/arch/planner/bank.md`; nothing of it computed in the tab): "goes: recycled by …", "goes: sold to … at its next
  visit", "goes: deleted" (a marked code with no way out), "kept: …" (the full clause in its title), "no way out"; and a
  🗑 toggle, Alex's mark (`config.letGo`, one `setPlannerConfig` with the whole new list; marking asks for a confirm,
  which for a code with no way out says every banked copy will be deleted for good).
- A "show" filter (all, goes — deleted ones too —, kept, marked, used by no recipe); above it the marks, each with ✕, a code the bank no
  longer holds too.
- **Items** and **Monsters** (`TableTabs.tsx`) use `src/ui/DataTable.tsx`, the one table component: CSS-grid tracks a
  column, sortable headers, a search box, a toolbar slot, a `detail` line a row, an optional `pageSize` with "show
  more".
- **Items** is the whole catalog in one table: the bank's and the fleet's stock, the recipe with the bank's stock of
  each ingredient, how many can be made, the best crafter by level, NPC buy offers and the best sell offer with its
  reachability; filtered by source (craftable, NPCs sell, NPCs buy, in the bank), type and craft skill. A 🗑 column
  is the Bank tab's mark, the same `toggleMark` (`config.letGo`), for any code, banked or not.
- **Monsters**: each character's `simulate()` verdict on its current gear (memoised per characters echo); 🏦 Best
  runs the set solve on the character's and the bank's pieces (`bestInSlot`) for that one monster, on demand.
- `WhereCell` (`TableTabs.tsx`): a static tile (a click focuses it on the Map tab), else ⚡ a live event's
  countdown, else "event"; 🔒 from `tileGate`.
- **Map**: `MapView` full size, with an `EventsPanel` column while events are live (a row centers the map on its
  tile).
- Clicking a workshop, NPC, bank, tasks master or altar tile opens `CatalogPanel` (`panelTarget`), a non-modal,
  read-only drawer over the map: who stands there, the recipes, the trades, the bank's stock, the tasks; Escape closes
  it.
- A `focusTile()` issued while no map is mounted is applied when one mounts (`consumedTileFocus` in `MapView.tsx`); a
  mounting map centers on the selected character.
- **Sim** (`SimPlayground.tsx`): sets planned by hand — a character as the stat base, any catalog item in any slot, a
  monster; the forecasts and a turn-by-turn table; presets in the browser's `localStorage`, the loadout in the hash.
  No API call.

## Access-gated tiles
- A tile with `access.type === "conditional"` in `maps.json` (the Tasks Trader behind the Tasks Farmer achievement)
  has a gate: `src/state/access.ts tileGate` gives its requirement and whether it is met, read from the on-demand
  `achievements` signal — `null` while they are not read: unknown, and the server stays the judge.
- The map's inspector (`MapInspector.tsx`) and the drawer show a 🔒 requirement line; the drawer reads the
  achievements once to colour it.
- `actions.ts move` rethrows the server's bare "conditions not met" with the requirement spelled out.

## The last 24 hours (`src/state/last24.ts`)
- The synced `last24`, per hero: the seconds by activity, from the `end` records' meter — fight, rest, eating, gather,
  craft, bank, walk, gear, wait, and other (trade, task, other) — adding up to its metered seconds; XP by skill and an
  hour of metered seconds; the `level` records; fights won (the meter's) and lost (every `loss` record); the last eight
  steps that ended (the `end` record with its `step` record's text and answer).
- Hydrated at boot from yesterday's and today's journal files (`main.ts` → `last24.ts hydrateLast24`, right after the
  file sinks, before any record of the run; `journal.ts journalDay`), then fed as records are written
  (`journal.ts onRecord`, the harness's records too).
- An end's whole meter counts at its end; the window moves with each record, with no timer.
