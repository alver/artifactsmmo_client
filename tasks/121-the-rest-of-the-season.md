# 121 — The rest of the season: the open achievements, the phases, the steps (read-only)

**Read-only: no change under `src/`, no request to the game, `stage.json` and the chat's files not edited. It may run
beside task 120 (an engine task); its commits are its own files only.**

Read first: `docs/state.md`, `docs/season-plan.md`, `docs/decisions.md`, `docs/parked.md`, `stage.json`;
`tasks/106-points.report.md`, `tasks/111-locked-as-the-board-fights.report.md`, `tasks/114-god-of-the-sun.report.md`,
`tasks/116-what-hangs-what-gold-buys.report.md` with `docs/strategy/116/` (`points.md`, `still.md`, `fifty.md`,
`road.md`), `tasks/S10-04-season9-final-read.report.md` with `docs/season10/s9/README.md`; `docs/season10/board/points.md`
and `pace.md`; `logs/status.json` (the account's achievements as the service reads them), `logs/digest/days.md`.

## Why
- **125 of 210 since 12-19** (its_malefic the last). The outlook of 12-21 sees 135 by 01-11: tasks_coins_fan and
  pearl_fisher ~12-28, a_favored_champion ~01-01. The season ends ~2027-02-24: about 65 days.
- **Stage 5 is nearly done**: First, Second, Fifth combat 50; every skill at its holder's 50 but weaponcrafting (Second
  48, 50 in ~5 days); Fourth combat 46, Third 43 (`lone` 8 h a day). From 12-14 to 12-19 the fleet took +39 (86 → 125),
  the third pace on the board; then the points on the road ran out.
- **The board, 12-21** (`logs/board/derived/summary.json`): uaprsf and Wudagem 210, Fox___ 192, br_lemes 174, aropan
  and Turbofish 148, hunter2 146, Alrick00 139, TheCarriedOne 131, _zero_ 127; ours 11th (alverus by the numbers —
  check it).
- **Alex (12-21):** stage 5 is practically done; look at every open achievement and plan how the fleet goes on — what is
  taken, how, in which phases and steps. master_alchemist's stage line (116 F, due since master_fisherman closed) is
  decided inside this plan, not apart.

## Alex's direction (12-21, afternoon — the planning chat of the next steps)
- **Three things to aim the plan at**: the Sun's raid, the last tier's weapons (level 45–50), the achievements. The
  plan is ordered around them; nothing below is settled, each line is to be measured or refuted.
- **The order (Alex, 12-21 13:40 UTC)**: the weapons and the Empress first, the Sun after them. The gate's start is
  the chat's call: 112 C priced it in the gear held (250 h of Third, both achievements still open after 21 days), so
  E gives the efreet's and the grimlet's potions a win with each piece that is at hand or near (the Darkforged
  Shield, White Knight Pants and Greater Emerald Amulet from the bank; a level-50 weapon; the Skull and the Crown) and
  the day the gate is listed. **Gold is not saved**: it is spent for points — D lists what it can buy now.
- **Written by the chat on 12-21** (`stage.json`): master_alchemist and potion_brewer listed, `bids.lava_fish` (500,
  50), the market 50,000 a day and 30,000 a purchase, a day's gold 60,000. G says whether the fish was bought.
- **Silver is 158** (`docs/season10/board/points.md`): +33 from 125. B gives the day silver is passed and the cheapest
  33 points, then what the Sun's road adds above it.
- **The board, counted by the chat from `docs/season10/s9/achievements.csv.gz` (12-17)** — of the 15 accounts at 100+,
  how many hold each of our 25 open ones: magic_lumberjack 12, pearl_fisher 11, magic_harvester 10, elementary_book 9,
  a_favored_champion 9, welcome_to_hell 7, queen 6, carnivore 6, closing_the_gate 6, tasks_coins_fan 5,
  master_alchemist 5, art_of_teleportation 5, around_the_world 4, sands_of_power 4, potion_brewer 4,
  corruption_eradicator 4, sandwhispers_hidden_treasure 3, magic_power 3, heartbound 3, a_peaceful_island 3,
  secrets_in_the_sand 3, coin_collector 3, king_of_the_sun 2, draconic_harvest 2, ultimate_rune 2. The accounts at
  109–147 took the gate and the Hell Reaper on 12-16/17 (br_lemes, hunter2, Elaus_; Alrick00 at 1,965 of 2,000) and
  stand at 5 of 6 in around_the_world: the gate is what the board at our points does next, the Sun is the last 9.
- **The exchange, 12-21 12:38 UTC** (`logs/market/`, the full reads): Lava Fish asked at 500 (157 on sale) —
  potion_brewer's 50 without a key; Health Splash Potions at 45 (348); Minor Health at 127 (89); Recall 35, Forest
  Bank 159; bids stand for the Hell Reaper (15,000), the Demoniac Shield (10,000), Efreet Cloth (3,000) and Pages
  from Hell (18,000). No `sonnengott_key`, no level-50 weapon and no island or dragon drop was on sale in these reads.
  About 380,000 gold stands idle.

## What to deliver
- **A. The open list** (`docs/strategy/121/open.md`): every open achievement — points; what it asks; our progress;
  what stands in its way (a level, a piece, a way in or a key, an event's calendar, a raid, the engine lacking a path,
  gold or gems above Alex's limits); its price in hero-hours and gold by the cheaper way, and who does it; how the
  accounts at 170+ took it (when in their season, at what levels and with what — from the dated achievements and the
  board's reads). Each in one group: (1) comes on the current road; (2) needs a stage line only; (3) needs an engine
  piece; (4) needs a decision of Alex's; (5) not worth it or out of reach — with the reason.
- **B. The phases** (`road.md`), from now to 02-24: stage 6, 7, … — each with its goal, the achievements it takes, its
  `stage.json` lines as data in the stage's own fields, the engine tasks it needs (one line each: what, size
  small/medium/large, the points it unlocks), its hours, and its points by date. Where `npm run outlook` can play a
  phase's lines on a copy, its points are the forecast; else the estimate, said as one. The forecast at 01-01, 01-15,
  02-01, 02-24 against the board's pace, with what makes it uncertain.
- **C. The engine's list in order** (points a day of work): 116's list (the potion `use` path, the key as a way in, R3)
  merged with what B asks and with the older defects in `docs/state.md` that cost points.
- **D. Decisions for Alex**, only his: gold above the day's limits, gems, the raids (the gate's two, the Sun's), risk —
  each with its price and its points.
- **E. The weapons' road** (`weapons.md`): every level-45 and level-50 weapon, and the pieces 111 C.3 and 114 C.2 put
  first (the Fire Shield, Enchanter Pants, the Darkforged and Sand Snakeskin ones, the adamantite ones, the amulets) —
  its leaves on today's bank, the fights behind them (won today with the belt?), its hours. Three kinds apart: made
  from fights we win today with no boss drop (the Moonlight Staff: Dusk Beetle Shells and an Alexandrite); behind the
  Duskworm's skulls or skins (the Adamantite Sword, the Dust Sword, the Desert Whip); behind the gate (the Hell ones:
  the Book from Hell is the gate's reward or 24 pages, plus Efreet Cloth). For each candidate, what it changes — p,
  seconds and potions a win — at: the Empress's trio, the Baby Red Dragon alone (a key's price), the Sun's trio (also
  damage a fight), the efreet, the island's four, Flameche (with the Altar Totem of a_favored_champion and the
  Enchanted Rune). The order of making by points opened an hour, and whose hands each takes. A piece that is
  tradeable is also priced as a bid on the exchange.
- **F. The Sun's raid as a calendar** (`sun.md`): the windows left to 02-24; the fights a window as the pool empties
  now (the raids' reads since 12-14); the latest first window that still ends 100 wins and 150 coins in time, for
  114's rows and for E's best kit; the keys — the stock before the first window, the Baby Red Dragon against the Red
  Dragon's event, a key's price in each kit of E; the potions a window made or bought (the Health Splash at the
  exchange's ask). What one key opens beside the raid: the fennecs (magic_power), Flameche (Fire Dust), the Lava
  Fish. The two starts compared — now on the Fire Shield, or after E's kit: points by date and fleet-hours.
- **G. Two cheap ones to check first**: potion_brewer with the Lava Fish bought (50 at the ask, the day's market purse:
  does the planner buy a material whose own source is behind a gate, or is a `buy`/`bids` line or an engine piece
  needed?); elementary_book — 9 of the 15 took it (uaprsf by 11-25) where 106 priced 1,500 Rosenblood wins: how (a
  party's drops a member? prospecting? the members' `counters.csv.gz`), and its date for us with the farm as it runs
  (4 pages on 12-16, 7 on 12-17).
- **H. The potions' chain** is the price of nearly every line here and its brewing is Third's alone (alchemy 50; also
  the kitchen, gearcrafting and `lone` 8 h): Third's hours by phase against its day; then the cheaper of a second
  alchemist (who, to which level, in how many hours), the exchange's asks, or fewer potions by E's pieces.

## Rules
- No request to the game. A World, if needed, from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp\ammo-121` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the
  end. Heavy runs on copies only; nothing written under `logs/` or `.ammo/`.
- Keep it plain: lists and tables the planning chat acts on. No new engine design — what the engine lacks is named in
  a line, sized, and left to the numbered tasks. A number not measured or played is marked an estimate.
- Commits, staged by path, pushed to `origin/rework` after a rebase on it: `docs/strategy/121/`, the report, its row
  in `docs/tasks.md`.

## Report
`tasks/121-the-rest-of-the-season.report.md`, **at most 50 lines**: Summary (the open points by group; the phases a
line each; the forecast by date; restart needed: no) · Decisions for Alex · What the chat writes next (the stage
lines and the engine tasks, in order) · Files. Its row in `docs/tasks.md`.
