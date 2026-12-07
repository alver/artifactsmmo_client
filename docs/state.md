# State — what a fresh planning chat reads first

The planning chat's file, ≤ 150 lines and 10,000 characters: what no longer holds is deleted here, not kept.

## The goal
- The client plays the season by itself (Alex, 11-18); the season holds 210 points; member-only rewards don't matter.
- The working target is the most points by the season's end; the working deadline is 2027-02-24 (11-18).
- Levels first (Alex, asked 11-22, decided 11-27 — decision 89): the characters are levelled the way the board's
  fleets did; achievements are taken on the way where the level allows — "better lose a week, then fly there in two
  hours".
- The target (Alex, 11-28): the whole group at 50 in every category — combat and the eight skills — then the
  achievements.
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5, at the cap: the
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts 40 → 50 beside it, the
  level-50 resources after (Alex, 12-04).
- One planner decides what the fleet does next and moves on by itself; nothing is played by hand (11-18, 11-25).

## How we work
- Planning happens in the desktop chat, work in Claude Code. One topic a chat; a topic stays in its chat while it
  lasts (Alex, 11-27).
- The chat writes task files into `tasks/`; Claude Code runs one task, writes `tasks/NNN-name.report.md` and its row
  in `docs/tasks.md`; the report is discussed in the chat; then the next task is written.
- Claude Code makes every commit (leftovers too), one task at a time, and never writes the next task.
- Alex is asked only what is his: what the game is played for, what is spent, what is deleted for good. Technical
  choices and estimates are settled in the chat; a report's "Decisions for Alex" that are not his get their default.
- Questions to Alex are in one place: "Waiting for an answer" below.
- Alex cannot re-check the chat's calculations: what the board's accounts did is the check (11-27).
- Alex restarts the service himself (`npm start`); the chat tells him each time one is due — after a task that changes
  the engine (`src/`) is accepted.
- The working rules for Claude Code are in `CLAUDE.md` ("Working rules"): only this directory changes, scratch in
  `D:\Temp`; the live service is not started, stopped or restarted, nothing built into `dist/` or written under
  `logs/`; no request to the game unless the task allows it; the chat's files are read, not edited; commits staged
  by path, pushed to `origin/rework`, never `main`; no new dependency; English. A task's "Rules" names only its own
  rules and what it lifts.
- A task file's "Read first" names files of `docs/arch/` and reports; its gate ends "the reference follows:
  <the files of `docs/arch/`>; `check-docs` green". A report: Summary (with whether a restart is needed) · Decisions
  for Alex · How Alex verifies · Files.
- Alex's computer is strong: a task may run many processes in parallel.
- The chat reads the service's state from a copy: `.ammo/storage.db` and `.ammo/storage.db-wal` copied, opened with
  sqlite (never in place); table `nodejs_webstorage`, UTF-16 keys `ammo:v1:state`, `ammo:v1:planner`,
  `ammo:v1:simdev`. `ammo:v1:token` is never printed or copied.
- Nothing is handed to Alex to do by hand except what only he can do in the game's UI.

## Where things are
- `docs/season-plan.md` (the chat's): the stages, the fleet's shape, the daily log; its § 8 is the engine's road, what
  the engine still lacks, by package.
- `stage.json`: the stages as data, re-read by the service when it changes (no restart). `stages`, `potions`,
  `noCookAhead`: the planning chat's; `sell`, `cut`: the gold chat's (tasks 040, 041). The service only reads it.
- `docs/decisions.md` (the decisions in force, by subject) and `docs/parked.md` (what is known and waits, by area):
  the chat's. `docs/tasks.md`: a row a task, Claude Code's. `tasks/`: the task files and their reports.
- The fleet, read by the chat: `logs/digest/<day>.md` and `logs/digest/days.md` (a day of the journal in one small
  file, written hourly; `docs/digest.md`); `logs/status.json` (the run, its commit, up since, the stage, the bank, the
  market); `logs/board/derived/summary.json` (the board in one file; its page `logs/board/view/index.html`); the
  storage's copy (above); a night's detail in `logs/journal/<day>.jsonl` and `logs/raw/<day>/<hour>.log`; the
  catalog in `public/data/` (`items.json`, `npc_items.json`, `monsters.json`: recipes, buyers, drops).
- The code: `CLAUDE.md` (the rules and the map) and its reference `docs/arch/README.md`.
- `docs/archive/rework-2026-11-30.md`: the old notes, not kept — a decision's text and reasons by its number.

## Now (2026-12-07, 09:10 UTC)
- `origin/rework`: **091 is live** (`75e5e51`, `znhj`, up 12:38 UTC 12-07, Alex's restart). The
  raid's windows: 12-08, 12-10, 21:00 UTC (the pull 20:45).
- **The fleet, 09:00**: 70 points (the outlook: 99 by 12-27); First and Fifth 50; Second 38 (weaponcrafting 38,
  woodcutting 48); Third 33 (gearcrafting 38, 50 runs to the gate; cooking 50, alchemy 50, fishing 44); Fourth 37
  (jewelrycrafting 41, mining 49). Gold 87k; 12 slots free of 170 (5 at 00:00), the next 224,000.
- **The raid, 12-06**: 8 fights, 8 won, 90,136 damage, the pool empty in 23 min (12-05: 9 in 28 min); 18 coins
  (25 banked before), 3 bags; Greater Health 36, Air Res 8, splash 318; three potions in, no toll. The queen: 19
  of 75 (about 12-20 at 8 a window). The coins: the Beastmaster's Enchanted Fabric (1; the Cultist Cloak and Boots
  take 2 each) and Enchanted Rune (150).
- **The bids**: 330 Lizard Skins (157), 36 Demon Horns (553), 66k gold; both needs closed. `expansionCap`
  120,000; an expansion only under 10 free slots.
- **A craft's XP** = the docs' figure × (1 + wisdom ÷ 1000) (091); the craft set reads 305–445 wisdom.
- **The board's crafts 40 → 50** (`logs/board/counters/counters.md`, the members' counters, 23 of 57 accounts):
  weaponcrafting on mithril_pickaxe, mithril_axe, mithril_gloves; jewelrycrafting on mithril_ring; gearcrafting on
  mithril_platelegs (6 of 7) — mithril bars and common drops, no coins. uaprsf: 17–19 s an action, the median 25.
- Blocked: First at the emperor (65% against 75%; its cloth is held, the floor stays); Second's Cursed Plank (47
  of 50, no Cursed Wood, 6 h a try).
- **The bank's idle codes** (five days unmoved): forest_whip, emerald_amulet, dreadful_amulet, small_antidote.
- **Past 40 (087 D)**: gearcrafting 40 → 50 on the Mithril Platelegs at 8.4–13.6 h a level; jewelrycrafting: the
  Gold Ring to 41, then only the Malefic Ring (1,700–2,200 h a level); weaponcrafting 41 → 50 on the Mithril Sword
  at 435–553 h a level (the model's XP, see above). **To check at the first level-40 crafts**: the sword's hours.
- **The cloak's bill** (12-07): all held (7 Malefic Cloth, 2 fabric) but 4 Hellhound Collars — the hellhound, 1 in
  6: nobody of ours admitted, none ever on sale — and gearcrafting 40. The cloak carried is the lab's door. The
  order: the platelegs → the collars → the cloak → the lab → the rings.

## Next
- **091 is done** (`dead_wood_plank` ≤ 60 in stage 5's `bids`; `worthFloor` 0.3 since 12:50 UTC, Alex). To see
  after the restart: Second's train step with no fight and a run over 1,150 XP; a 50's step for the eyes.
- **092 is done** (committed): the watch keeps the members' counters, the cards, the raids (`board:counters`).
  Day 1 stays 10-31 (the server says 10-24). **092b is done** (committed, pushed): a read also keeps
  the online list, the characters' ladder, the server's status, the offerings.
- **093 is written** (`tasks/093-lab-door.md`; a restart after it): the hellhound's stock and hunter, a kill one
  gate ahead, a bid with no price, a listed piece never silently out; read-only the alchemist's table and the far
  road on Dark Essence. `stage.json`: `buy` two Mithril Platelegs ≤ 5,000 (reserved, not bought: 093 finds
  why); the collar's `bids` line (≤ 1,500, `count` 4) goes in after 093.
- **The windows 12-08, 12-10.** To read: the fights a window, the coins. **After 12-10 the raid is read with
  Alex**: every fight, the coins (the fabric, the rune at 150).
- **Then**: at the cap the stage's `pieces` are asked for themselves (080's decision 1; its_malefic then leaves the
  list), with the raid's coins in the forward model.
- Then: the weaponcrafting road past 40; a boss farmed at the cap for the third's XP and a listed drop;
  `party.third` as a list (074 D.3); the kit's surplus and the trained pieces sold on the exchange.
- After the windows: `RAID_WAYS` and the members' bags (082.1); a slot left empty (075.3); the vendor's runes.
  Then package 5 (the island, the layers, `use`), the 45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: Third's full bag at a spawn (12-06 18:42, removed); 070 a pulled member's why; 063's
  half-bag threshold; 080.4; a block of 6 h after an unlucky drop (Second, the Cursed Wood, 12-06 00:15).
  The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked. 12-07: two Mithril Platelegs; a bid for 4 Hellhound Collars at most 1,500; yes to 091
  and to a buy order for Dead Wood Planks, at most 60. Of 12-06:
  the 75 gems are not spent on a spawn; the skins go before the bank's expansion; bids at most 200 a Lizard Skin
  and 700 a Demon Horn, inside the day's purse; the bank's marks above are his to set. Of 12-04 and 12-05: the
  gold floor is 5,000 with named reserves; no hard ban on coin materials; the rings stay after the cloak; three
  fighters are enough; the level-50 resources wait; the crafts go to 40 one at a time.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
