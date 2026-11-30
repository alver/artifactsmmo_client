# 056 — the ledger of the old CLAUDE.md

Every paragraph, top-level bullet and code block of `CLAUDE.md` at `2ad2795` (120 rows, 202570 characters of text;
the file's 203,329 characters count its headings and blank lines too) and where it went: a file, "history: report NNN"
(dated, measured or deleted — the report holds it), "stale: what the code says", or "told in row N".

| kind | rows | characters |
|---|---|---|
| a file | 115 | 194189 |
| history | 4 | 7691 |
| stale | 0 | 0 |
| told in another row | 1 | 690 |

By the row's first destination. Of the rows that went to a file, 56 (152615 characters) left part of their
text as history (named after "; history:") and 29 (94500 characters) carry a "stale:" clause — the reference says
what the code does there.

| # | section | first words | chars | → |
|---|---|---|---|---|
| 1 | (top) | This file provides guidance to Claude Code … | 102 | CLAUDE.md (its opening) |
| 2 | What this is | A local client for [ArtifactsMMO](https://play.artifactsmmo.com/) (TypeScript + … | 485 | CLAUDE.md "What this is", docs/arch/service.md (why the engine left the tab); history: the move's date, GitHub Pages dropped |
| 3 | Commands | bash npm start # vite build, then … | 1477 | CLAUDE.md "Commands"; docs/arch/data.md (a new season's commands); stale: `npm run check` takes about 6 min, not 3 s; the atlas about 6 min |
| 4 | Commands | There is no test framework. The correctness … | 2263 | docs/arch/checks.md, docs/arch/scenarios.md (the smoke test told in the verify skill); stale: the fake answers `recycling`, `task/new`, `complete`, `cancel` and group fights |
| 5 | Commands | Dev forensics: the service appends a trace … | 1748 | docs/arch/service.md (the record kinds told in docs/journal.md); history: the potion-brew livelock story, dev.log's archive date |
| 6 | The local service: browser ↔ server split | The engine modules (state/, api/, plan/, sim/, … | 265 | docs/arch/service.md |
| 7 | The local service: browser ↔ server split | The tab never runs the engine. Runner … | 225 | docs/arch/service.md |
| 8 | The local service: browser ↔ server split | UI → server: every engine function the … | 590 | docs/arch/service.md |
| 9 | The local service: browser ↔ server split | Server → UI: SYNCED in src/state/synced.ts lists … | 563 | docs/arch/service.md |
| 10 | The local service: browser ↔ server split | Storage: Node's built-in localStorage (--experimental-webstorage --localstorage-file=.ammo/storage.db, SQLite, … | 528 | docs/arch/service.md |
| 11 | The local service: browser ↔ server split | Process: scripts/serve.mjs supervises — restarts on exit … | 703 | docs/arch/service.md |
| 12 | The core invariant: one sync, then no polling | This is the whole design and the … | 138 | docs/arch/sync.md |
| 13 | The core invariant: one sync, then no polling | At service start (server/main.ts → boot() in … | 419 | docs/arch/sync.md; stale: the pending items are the Achievements tab's badge and list, no topbar badge or claim drawer |
| 14 | The core invariant: one sync, then no polling | Time-limited map events (/events/active → activeEvents signal … | 1077 | docs/arch/sync.md; history: report 013 (33 against 54 spawns); stale: no boss picker overlays events (`availableMonsters` has no caller) |
| 15 | The core invariant: one sync, then no polling | The second standing poll: the market read … | 7585 | docs/arch/planner/money.md; history: reports 032, 032b, 032c (Alex's quotes, the Worlds of 11-26 and 11-27) — and docs/arch/sync.md; history: report 017 (960 orders on 10 pages) |
| 16 | The core invariant: one sync, then no polling | Event standing orders (src/plan/events.ts pure + src/state/eventorders.ts … | 3114 | docs/arch/sync.md; history: reports 015, 018, 044 (the deleted orders, the old sell rule, "no backpacks"); stale: `eventPlans` shows on the Season card, not Fleet's "Needs you" |
| 17 | The core invariant: one sync, then no polling | After that, nothing polls the account. Every … | 327 | docs/arch/sync.md |
| 18 | The core invariant: one sync, then no polling | Budgets to respect: per-account read endpoints are … | 225 | docs/arch/sync.md |
| 19 | The core invariant: one sync, then no polling | src/api/client.ts is the only place that does … | 556 | docs/arch/sync.md |
| 20 | State | src/state/store.ts holds all dynamic state as @preact/signals … | 394 | docs/arch/sync.md; stale: the runners' signals live in their own modules, not all in `store.ts` |
| 21 | The automation runner (the queue) | Exactly one per-character async runner executes everything: … | 278 | docs/arch/runner.md |
| 22 | The automation runner (the queue) | A queue is an ordered list of … | 3425 | docs/arch/runner.md; history: report 050 (the 497s of 11-28/29); stale: `prepare` is gone, `ge-buy` was missing, the Group fight fold writes nothing |
| 23 | The automation runner (the queue) | Movement: layers and transitions (task 006, 2026-11-18). … | 2220 | docs/arch/runner.md; history: report 006 (the transitions counted, the date) |
| 24 | The automation runner (the queue) | Seasonal offerings (season 9, Seasonal Altar tile): … | 4946 | docs/arch/runner.md; history: reports 023, 045 (the lizard eyes of 11-23, 8 of 15 on 11-28); stale: `OfferingsSection` and `AltarPanel` are gone |
| 25 | The automation runner (the queue) | The train item: a crafting level (the … | 4343 | docs/arch/runner.md; history: reports 027f, 029 (Fourth's stock of 11-25, recipe counts); stale: zero XP more than 10 levels above, not "10+" |
| 26 | The automation runner (the queue) | These simple items are the only execution … | 349 | docs/arch/runner.md |
| 27 | The automation runner (the queue) | Stop semantics: haltQueue (the planner's take-over and … | 511 | docs/arch/runner.md |
| 28 | The automation runner (the queue) | The runner pattern (copy it if a … | 1163 | docs/arch/runner.md |
| 29 | Who writes a queue | The planner is the only writer of … | 141 | docs/arch/runner.md; history: report 028 (the fold's `prepare`) |
| 30 | Who writes a queue | src/state/planner.ts: a step's items appended to an … | 355 | docs/arch/runner.md; stale: `eventorders.ts` drops its trips' items too |
| 31 | Who writes a queue | A character whose planner is off gets … | 474 | docs/arch/runner.md |
| 32 | Who writes a queue | The tab edits no queue and plays … | 422 | docs/arch/runner.md; stale: `setToken` and `importLocal` are exposed too |
| 33 | Who writes a queue | Stored state of the deleted features is … | 478 | docs/arch/runner.md |
| 34 | Who writes a queue | Deleted with it (decision 15 of docs/rework.md): … | 520 | docs/arch/runner.md (one line a feature, "Gone, not to come back") |
| 35 | The gear model: bank reset, bank-only sets | Gear is never crafted or acquired for … | 195 | docs/arch/gear.md |
| 36 | The gear model: bank reset, bank-only sets | A gear-managed job starts with a full … | 521 | docs/arch/gear.md |
| 37 | The gear model: bank reset, bank-only sets | Fight sets include utility potions: the BIS … | 489 | docs/arch/gear.md |
| 38 | The gear model: bank reset, bank-only sets | Potions get brewed when the bank runs … | 2731 | docs/arch/gear.md; history: reports 010, 012 (the sets of 11-07/08, rest at 5 HP/s before) |
| 39 | The gear model: bank reset, bank-only sets | One verdict (task 023, settled point 2): … | 1791 | docs/arch/gear.md; stale: its seconds are `fightWinSeconds`, not `fightSeconds`; `prepare` is gone |
| 40 | The gear model: bank reset, bank-only sets | Mid-job bank trips (inventory full) deposit loot … | 1350 | docs/arch/gear.md; history: reports 003, 027f (3,379 trips, the beef, the coin, the ore) |
| 41 | The gear model: bank reset, bank-only sets | Per-iteration self-heal: fight/gather rounds re-derive the desired … | 208 | docs/arch/gear.md; stale: gather and craft sets are computed fresh, not memoized |
| 42 | The gear model: bank reset, bank-only sets | Between-fight food is self-provisioned (fight / task-loop … | 1636 | docs/arch/gear.md; history: report 012 (the fish that lose, the hive's mushrooms); stale: the offering item provisions too |
| 43 | The gear model: bank reset, bank-only sets | Pinned artifacts (PINNED_ARTIFACTS in jobgear.ts: novice_guide, lost_world_map … | 583 | docs/arch/gear.md |
| 44 | The gear model: bank reset, bank-only sets | The artifacts by the step, the bag … | 2871 | docs/arch/gear.md; history: report 044 (the pin overlay, the fixtures of that tree) |
| 45 | The gear model: bank reset, bank-only sets | The Sim playground's 🏦 "Best in bank" … | 285 | docs/arch/gear.md |
| 46 | The gear model: bank reset, bank-only sets | src/plan/acquire.ts is now only the npcForSell catalog … | 128 | docs/arch/gear.md |
| 47 | UI layout | One page and read-only tabs (task 028; … | 1196 | docs/arch/ui.md; history: report 028 (the console before it) |
| 48 | UI layout | Roadmap (ui/RoadmapTab.tsx + HeroCard.tsx + PlanChart.tsx, task … | 3425 | docs/arch/ui.md; history: report 028 (Second's "worker → fighter"); stale: the hero grid auto-fits columns of 220 px at least |
| 49 | UI layout | Achievements (AchievementsTab): pending rewards (read-only since task … | 302 | docs/arch/ui.md |
| 50 | UI layout | Bank (ui/TableTabs.tsx) is deliberately NOT a table: … | 252 | docs/arch/ui.md |
| 51 | UI layout | Items / Monsters (ui/TableTabs.tsx) use ui/DataTable.tsx — … | 869 | docs/arch/ui.md |
| 52 | UI layout | Map tab: MapView full size + an … | 523 | docs/arch/ui.md |
| 53 | UI layout | Access-gated tiles (maps.json access.type === "conditional", e.g. … | 506 | docs/arch/ui.md |
| 54 | UI layout | The last 24 hours (task 028, src/state/last24.ts): … | 870 | docs/arch/ui.md |
| 55 | The outlook | The live World played forward, off the … | 5758 | docs/arch/outlook.md; history: reports 019, 020, 021, 025, 029, 030 (the reference roads, run times, memory, past horizons) |
| 56 | The outlook | The step's reason (task 028, types.ts Reason, … | 1072 | docs/arch/outlook.md; stale: the order's rules are `decide.ts ORDER`'s (told in docs/arch/planner/order.md), `check-onepage` compares `whys-050.json` |
| 57 | The leaders' base | docs/strategy/024/ holds one public read (no token) … | 1218 | docs/arch/data.md; history: report 024 (53 of 150 requests on 11-23); stale: `model.mts` calls a `safeWin` that `reach.ts` no longer has |
| 58 | The leaders' base | The daily read (task 025): the service … | 1187 | docs/arch/data.md |
| 59 | The atlas | The Roadmap tab (#/roadmap: milestones to Lv … | 376 | history: reports 018, 019 (the old Roadmap tab, deleted); its last clause in docs/arch/data.md |
| 60 | The atlas | The atlas (public/data/atlas.json, committed, type + accessors … | 2038 | docs/arch/data.md; history: reports 021, 023, 025, 052 (the regenerations, their leaves and times) |
| 61 | The planner | Design: docs/design/planner.md. Core src/plan/planner/ (pure): decide(name, world) … | 1049 | docs/arch/planner/core.md; history: reports 011, 019, 020 (`outlook()` deleted) |
| 62 | The planner | Who is on: config.on, DEFAULTS.on = { … | 562 | docs/arch/planner/core.md; history: reports 008, 019 (Fifth alone on; where `optedOut` came from) |
| 63 | The planner | One writer. The planner is the only … | 1596 | docs/arch/planner/core.md; stale: no `setOwnedOfferings` hook, `queuePrepare`, `queueOfferings` or panel button — the offerings come through `catchUpOfferings` |
| 64 | The planner | The loop: resumePlanner() after resumeQueue() (re-attach by … | 2748 | docs/arch/planner/core.md; history: reports 027f, 047 (the 154 trout, the tidy's minutes of 11-28) |
| 65 | The planner | Dev log (the raw log, logs/raw/<day>/<HH>.log; the … | 714 | docs/arch/planner/core.md |
| 66 | The planner | The core's second round (task 009): roles … | 11724 | docs/arch/planner/needs.md; history: reports 044, 046, 053, 054 (the live Worlds of 11-28 and 11-30, solve counts, the shield's G before and after); stale: `leastSets` keeps every admitted set and the wall takes the least G + H1 — no `leastSet` — and docs/arch/fight.md (the solve cache), docs/arch/outlook.md (the forward model); history: report 025 (row D's floor) |
| 67 | The planner | What a potion costs (task 010): the … | 885 | docs/arch/planner/prices.md; the brew batch told in row 38, the price of a win in row 81 |
| 68 | The planner | Calibration (task 011): what a pig fight … | 829 | docs/arch/planner/prices.md; history: report 011 (what a pig fight drinks) |
| 69 | The planner | Prices (task 012): fight XP is the … | 3490 | docs/arch/planner/prices.md; history: reports 012, 037, 045 (the medians, the craft seconds measured, the seconds before and after); stale: `KILL_LOG` is 1 (0.88 is `KILL_LOG_013`, consumables 0); with consumables on the core prices a potion by `consPrice` |
| 70 | The planner | Consumables (task 014, src/plan/planner/consumables.ts): one writer for … | 10026 | docs/arch/planner/food.md; history: reports 014, 027g, 031, 031b, 048 (the road days, the play of 11-26/27, the burns and lists by date); stale: a potion costs its chain held or not (`consumables.ts:170`) |
| 71 | The planner | The fighters fight fed (task 038; docs/season-plan.md … | 6095 | docs/arch/planner/food.md; history: reports 038, 045, 048, 049, 050, 052 (the 11-28 and 11-29 examples, the means, the fixtures); a worker's order told in row 88; stale: the cook behind a resting fighter compares its food share in HP with what its kills eat |
| 72 | The planner | The bank (task 015, src/plan/planner/bank.ts): a slot … | 5943 | docs/arch/planner/bank.md; history: reports 015, 041, 052 (TIDY_BELOW before, Fourth's codes, the 112,000 expansion); the sell rule told in row 16; stale: `stock.ts floor` keeps `COIN_FLOOR` coins too; the margin counts every non-worker that is on; a refused bag is remembered until a restart |
| 73 | The planner | Events (task 013, src/plan/planner/events.ts): event work has … | 5324 | docs/arch/planner/events.md; history: reports 013, 023, 048 (the bandit camp trip of 11-22, the demon's hour of 11-29) |
| 74 | The planner | Bought where gold is faster (task 049; … | 2832 | docs/arch/planner/money.md; history: reports 049, 050 (the income and visits read on 11-29, the dated card examples) |
| 75 | The planner | Keys, tolls and what is spent (task … | 4547 | docs/arch/planner/money.md, docs/arch/planner/events.md; history: reports 017, 021, 023, 046 (the coin floor before, the stranding, King Slime on 11-27); stale: an event member's food is capped at half the bag, not a third |
| 76 | The planner | Checks: the planner- and event- scenarios (npm … | 6506 | history: reports 014–031b (the replay's lines, deadline points, run times, the tables each task added); its checks, rows and switches in docs/arch/checks.md and docs/arch/scenarios.md |
| 77 | The planner | Tasks and coins (task 027d, tasks.ts; Alex: … | 2796 | docs/arch/planner/tasks.md; history: report 033 (`startVisit` once asked the role) |
| 78 | The fight round | The verdict is a win rate, and … | 125 | docs/arch/fight.md |
| 79 | The fight round | p (src/sim/monte.ts winRate): the share of wins … | 734 | docs/arch/fight.md |
| 80 | The fight round | Admitted (reach.ts admits, admitted — the old … | 509 | docs/arch/fight.md; history: report 025 (the old names) |
| 81 | The fight round | The price chooses (bis.ts lossSeconds, winSeconds; reach.ts … | 1182 | docs/arch/fight.md; history: report 025 (the losses of 11-19 to 11-22) |
| 82 | The fight round | In the executor a loss is an … | 1743 | docs/arch/fight.md; history: reports 025, 052 (the old strikes, the tallies of 11-30) |
| 83 | The fight round | Who strikes first: the player's initiative is … | 354 | docs/arch/fight.md |
| 84 | The fight round | A potion costs its chain (consumables.ts consPrice, … | 1509 | docs/arch/fight.md; the food and the kitchen told in rows 70, 71; history: report 025 (a held food priced at its chain) |
| 85 | The fight round | The healing rune: part of a step's … | 832 | docs/arch/planner/money.md; history: report 025 (Alex's 50,000 is RUNE_GOLD) |
| 86 | The fight round | Checks: check-stats (024's 40 fight sets: no … | 376 | docs/arch/checks.md, docs/arch/scenarios.md; history: report 024 (the 40 sets counted) |
| 87 | The roles | Two fighters, three workers again since task … | 2980 | docs/arch/planner/order.md; history: reports 039b, 043 (Second a fighter and back) |
| 88 | The roles | decide (decide.ts rank; no new scoring term … | 11309 | docs/arch/planner/order.md; history: reports 029, 030, 055 (Third's 328 h, the roads by `GEAR_FIRST`, the rings of 11-30); stale: forging holds no tidy (`tidyStep` comes before any order) |
| 89 | The roles | No XP, no fight (task 035; docs/season-plan.md … | 1443 | docs/arch/planner/order.md; history: report 035 (the King Slime three times on 11-27) |
| 90 | The roles | Needs: gear by need's (a) combat road … | 382 | docs/arch/planner/needs.md |
| 91 | The roles | The golden egg (turning_treasures_to_gold): a sell target's … | 837 | docs/arch/planner/needs.md; history: report 027 (the 3,000 kills worked out) |
| 92 | The roles | The crafts' training (task 029, src/plan/planner/train.ts; Alex: … | 2583 | docs/arch/planner/training.md; stale: a training's leaf is never a fighter's road kill (`Candidate.road` leaves `train:` out); its holder may be a fighter that holds the craft |
| 93 | The roles | Alchemy, a lane (task 043; Alex, 11-28: … | 2010 | docs/arch/planner/training.md; history: reports 042–045 (the quote, the fixtures, Third by name) |
| 94 | The roles | UI: each hero card shows the role … | 535 | docs/arch/planner/order.md |
| 95 | The roles | The road (task 027b): from logs/world/2026-11-24.json to … | 482 | history: report 027b (the road from 11-24 with and without the roles) |
| 96 | The roles | Checks: task 038: check-fed (the kitchen's ask, … | 3303 | docs/arch/checks.md; history: reports 027–050 (which whys fixture each task recorded, the steps of 11-27); stale: invariant 6 is "filler only when no real candidate fits" |
| 97 | The stage | The targets are data (Alex, 11-27, with … | 679 | docs/arch/planner/stage.md |
| 98 | The stage | crafts (A.1): a gear craft is trained … | 507 | docs/arch/planner/stage.md |
| 99 | The stage | pieces (A.2): gear.ts candidatesOf takes only a … | 899 | docs/arch/planner/stage.md; history: report 037 (The Reaper's kills of 11-27) |
| 100 | The stage | achievements (A.3): targets.ts makes an objective only … | 363 | docs/arch/planner/stage.md |
| 101 | The stage | gathering (A.4): nothing is built — a … | 596 | docs/arch/planner/stage.md; history: report 036 (the 3-day road); stale: `gathering` narrows the cooking holder's hunt and one hunter a drop, not only the card |
| 102 | The stage | Where it is read: server/main.ts reads the … | 1896 | docs/arch/planner/stage.md |
| 103 | The stage | B (033b's leftovers, with or without a … | 690 | told in rows 92 and 15 |
| 104 | The stage | Checks: check-stage (the World of 16:35 on … | 420 | docs/arch/checks.md; history: report 037 (4.6% saved, the 29 h) |
| 105 | A party | A boss fought by two or three … | 330 | docs/arch/planner/party.md |
| 106 | A party | The rules as read (docs.artifactsmmo.com concepts/stats_and_fights; the … | 1268 | docs/arch/planner/party.md; history: report 039 (the King Slime fights of 11-11, their log lines) |
| 107 | A party | The fight (sim/combat.ts simulateParty, PartyMember = fighter … | 568 | docs/arch/planner/party.md |
| 108 | A party | The sets (plan/planner/party.ts partyPlan(world, names, boss, levels?)): … | 943 | docs/arch/planner/party.md |
| 109 | A party | The table (scripts/party.mts [--world <snapshot>] [--snap <events.json>] … | 952 | docs/arch/planner/party.md; history: report 039 (the table's results of 11-28, the 267 lich keys) |
| 110 | A party | The party's needs (task 039b, B; gear.ts … | 1703 | docs/arch/planner/party.md; history: report 039b (the World of 14:04 on 11-28); stale: the stage's list applies only where the stage lists pieces; a utility is never asked |
| 111 | A party | The party's step (task 039c): party.ts partyChoice(world, … | 3709 | docs/arch/planner/party.md |
| 112 | A party | What the lich asks (report 039c): the … | 327 | history: report 039c (what the lich asks) |
| 113 | A party | The kit (task 042, A): the party's … | 1856 | docs/arch/planner/party.md; history: report 042 (the bank's 358 splash potions) |
| 114 | A party | The table (task 042, D): scripts/party-kit.mts --snap … | 1301 | docs/arch/planner/party.md; history: report 042 (_zero_'s XP an hour) |
| 115 | A party | The party's potions are kept (task 045, … | 1154 | docs/arch/planner/party.md; history: report 045 (Fifth's pick at 36 on 11-28) |
| 116 | A party | Checks: check-party-kit (task 042: the aura turns … | 1043 | docs/arch/checks.md, docs/arch/scenarios.md |
| 117 | The fight solve | src/plan/bis.ts bestInSlot searches the candidates bisPools gives … | 2812 | docs/arch/fight.md; history: reports 021, 027e (the solve's cost, the sample's snapshots, the Sandwarden) |
| 118 | The fight simulator's effects | src/sim/combat.ts (simulate) models every solo-relevant combat effect … | 1855 | docs/arch/fight.md; history: report 051 (the Goblin Guard's forecast against play) |
| 119 | Static catalog | public/data/.json is a committed snapshot of the … | 522 | docs/arch/data.md |
| 120 | Running | Local only — no deploy, no CI. … | 494 | docs/arch/service.md, docs/arch/data.md; history: which files were de-Vited |
