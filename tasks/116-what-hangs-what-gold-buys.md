# 116 — The open achievements again: what hangs, what gold buys (read-only)

**After 114 (the top of `origin/rework`; 115 may run beside it or before it). Alex, 12-16: catch_and_cook stood at
two counters of three for a week because the fisherman's two were left off the list on 12-13 and nobody came back
to it — is anything else left off, or listed and standing still, that is cheap by now? 106 priced the list on
12-13 with 160,000 gold banked and a bank to save for; today 398,000 stand, +75,000 a day, and nothing asks them.
This task prices every open achievement again, in hours and in gold, finds the ones that stand still, and says
which lines to write. Nothing under `src/` changes; no restart. Its heavy runs keep out of 20:30–22:15 UTC on
12-17, 12-19 and 12-20 (the raid's windows) and of 12-16 21:00–22:30 UTC (the Duskworm).**

Read first: `tasks/106-points.report.md` with `docs/strategy/106/points.md`, `hands.md`, `use.md` and their
scripts; `tasks/111-locked-as-the-board-fights.report.md` with `docs/strategy/111/opens.md`;
`tasks/114-god-of-the-sun.report.md` (A: the way to the lava underground); `docs/arch/planner/order.md` (the
worker's order: `isle`, `need`, `short`, `today`), `docs/arch/planner/needs.md`, `money.md` ("bought where gold is
faster", the day's gold), `stage.md`; `stage.json` (its `about`: why each code left a list); `docs/decisions.md`.

## Why (the chat's read of the World of 12-16 00:00 UTC and of `public/data/`)
- **37 achievements are open, 114 points** (54 done, 96 points, today's fruit among them). Stage 5 lists 12 of
  them (32 points; the fisherman's two since 12-16 10:44 UTC); 25 are off the list (82 points).
- **Listed and standing still**:
  - master_miner (2): 4,557 of 6,000 Adamantite Ore since 12-15 08:00 UTC or before — Fourth's hours go to the
    Mithril Ring's ore (rule `need`, 1,606 gathers short a level, jewelrycrafting 43 → 50 in ~28 days), which
    stands above an objective's gather. About 9 h of Fourth are left.
  - adamantite_mastery (1): 0 of 500 bars with 4,507 ore banked (10 a bar: 450 bars lie in the bank).
  - shining_secrets (3): 0 of 2 Alexandrite with 27 Alexandrite Stones banked (24 a gem: the first lies in the
    bank; the second is 21 stones, which come with the ore).
- **Off the list, and gold or the bank may pay for it now**:
  - making_a_nether_portal (2): 109 of 250 Obsidian Bars; 141 bars are 564 pieces, 154 banked; the Gemstone
    Merchant sells a piece for 350 — about 143,500 gold. 106 listed it by Fourth's imps instead (175 h) and left
    the gold to Alex; 074 saw the capped fighters hunt obsidian for it for 45% of 14 days.
  - potion_brewer (2): 100 Enhanced Health Potions (alchemy 45: Glowstem Leaf 4,792 banked, Enchanted Mushroom
    102, Magic Sap 75, an egg) and 100 Enhanced Health Splash Potions (alchemy 50: a Torch Cactus Flower, a
    Coconut — 72 banked — Magic Sap, a Lava Fish). 106: "none (the Lava Fish is another layer)"; 114 A: the lava
    underground is a free walk from the Abandoned House. Third is alchemy and fishing 50.
  - art_of_teleportation (2): 100 uses each of the Recall and the Forest Bank Potion (the Herbal Merchant's, 200
    gold, or brewed at alchemy 5 and 20), the Enchanted Potion (25 of 100; 102 mushrooms banked) and the
    Sandwhisper Potion (alchemy 50: a Torch Cactus Flower and a Swordfish — Third fishes them since 12-16, and the
    potion lands at the island's bank in place of a 1,000-gold fare). 106 D: the potion `use` path is not built.
  - master_lumberjack (2) and palm_paradise (2): 1,395 of 6,000 Palm Wood, 1,345 banked, 0 of 500 planks (10 wood
    a plank). Held until weaponcrafting 50 so that Second stays home (106); but weaponcrafting waits for the
    fighters' Dark Essence, and Second's free hours go to its lone fights (48, the cap in about two days).
  - carnivore (2): five meats of six eaten, 0 of 100 Cooked Desert Scorpion Meat (111 C: the scorpion opens with
    the belt). master_alchemist (2): 6,000 Torch Cactus Flowers. heartbound (3) and magic_power (3): one
    level-50 craft each (the Heart Amulet at jewelrycrafting 50; the Magic Shield at gearcrafting 50, reached
    12-15) out of island and boss drops, a Duskworm Skin among them.
- **Counters that come by themselves**: the_planet_thanks_you (4; 2,365 of 2,500 recycles), a_favored_champion (4;
  318 of 500), tasks_coins_fan (5; 618 of 1,000), pearl_fisher (1; 320 of 500 — none comes while Third fishes
  swordfish?).

## Where this starts
The top of `origin/rework` — name it. The working tree may hold the planning chat's files (this task,
`docs/state.md`): commit them first as `Rework notes`; if 115 runs beside this task, stage only your own paths.

## The work
A. **The table today** (`docs/strategy/116/points.md`; 106 A's script on today's World): every open achievement a
   row — its counters, listed or not and, if not, when and why it left (the `about`, `docs/decisions.md`), what
   is left, the cheapest way **in hours and in gold** (each leaf an NPC sells for gold or the exchange held in
   the last 7 days of `logs/market/`, at its price), points an hour, points a 10,000 gold, and whether the
   engine plays it today.
B. **What stands still**: for every listed open achievement, its counter by day over the journal's last 7 days
   and the hero-hours that went to it; where work for it was open and not taken, the rule that stood above it
   (the deciding hero's whys from the journal — Fourth, 12-14 → 12-16, first). For each, what moves it: a line of
   the stage, or a rule (sized, not built) — e.g. an objective within N hours of its end ahead of a training's
   need, a smelt the bank feeds whole (`wholeNow`).
C. **What gold buys**: A's rows a leaf of which gold buys, ranked by gold a point. For each, what the live planner
   does when the code is listed — on the copy, a scratch stage, a zero-call scratch service: does it buy (049's
   rule, inside the day's 30,000 and the merchant's visits: how many days), or hunt and gather instead (074's
   obsidian); what a line outside the day's gold would need (as 097's expansion and 113's backpack).
D. **The level-50 ones now**: potion_brewer and art_of_teleportation (where the Lava Fish and the Torch Cactus
   Flower are, who reaches them and how, what the engine's routes and the potion `use` path lack; the Sandwhisper
   Potion as the cook's way to the island: fares saved), the lumberjack's two with Second from combat 50 instead
   of weaponcrafting 50, carnivore, master_alchemist, heartbound, magic_power — hours, potions, gold, the day.
E. **The road** (106's forward model, 21 days from the copy): the stage as it stands against F's lines — the
   points by date, the crafts' dates, the gold spent, Third's and Second's hours.
F. **The stage's lines the chat would write**, in the order of their worth, each with its day and its price (as
   JSON), and what the engine lacks for the rest, sized.

## Rules
- **Read-only**: nothing under `src/`, `scripts/check-*`, `scripts/scenarios/` or `docs/arch/` changes; the scripts
  and tables live in `docs/strategy/116/`. No restart.
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json`, `docs/state.md`, `docs/decisions.md` are the planning chat's: not edited.
- A number the data cannot give is named as missing; an estimate says that it is one.

## The proof
1. A's table: its points sum to the World's (open and done); five rows checked by hand against the catalog.
2. B's days and whys quoted from the journal; C's lines from the scratch service, each "listed → the step, its
   why".
3. D's rows; E's two roads; F's JSON.
4. The gate: `npm run typecheck`, `npm run check -- check-docs`; nothing else changed.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (if any), then `116: the open achievements,
   priced again`.

## Report
`tasks/116-what-hangs-what-gold-buys.report.md`, **at most 45 lines**: Summary (the points within a week, a
fortnight and to the season's end by F's lines; **restart needed: no**) · A's table cut to the rows that changed
since 106 · B · C · D · The stage's lines the chat is to write (F) · Decisions for Alex (the gold: each purchase
with its points) · What the engine lacks, in order · Files. Its row in `docs/tasks.md`.
