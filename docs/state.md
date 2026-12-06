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

## Now (2026-12-06, 12:00 UTC)
- `origin/rework`: **088 is done, the service still runs 087** (`40febf8`, `26z0`, up 12:36 UTC 12-05): a restart
  is due — not inside a raid's window (12-06, 12-08, 12-10, 21:00 UTC; the pull 20:45). **089 runs in Claude
  Code since 12:00 UTC** (one restart after it serves both). **090 is written, not run.**
- **The cap**: `expansionCap` 250,000 (the page, 09:44 → 11:58 UTC 12-06) made the 224,000 expansion's reserve
  due at 15 free slots: every purchase refused, the raid's step held. Alex put it at 120,000; 089 C mends both.
- **Rest** (the journal, 12-05): First rested 7.2 h and Fifth 7.9 h of the day — a rest after nearly every fight,
  the food in hand too big for the loss; the bank holds 2,953 raw fish and meat. Task 090.
- **088's 7-day road** (087 | 088): weaponcrafting 40 never | 12-11; 83 | 87 points; gearcrafting 40 12 h later;
  the second Mithril Platelegs 12-08 | 12-12; the workers 6–12 h a day at spawns in the first days. The camp
  of 12-06: 232 kills, 17 skins.
- **The fleet at 09:10**: First and Fifth 50; 68 points (about 16th; the board's 08:02 read: 64, 21st);
  Second 37 (weaponcrafting 36, woodcutting 47), Third 33 (gearcrafting 38 — the gate in hand, 63 runs; fishing 41,
  cooking 47, alchemy 50), Fourth 36 (jewelrycrafting 40 since 06:25, mining 47). Gold 122k; 14 slots free of 170,
  the next 224,000. The outlook: 95 by 12-27.
- **weaponcrafting, read 12-06**: 32 → 36 on 12-02 → 12-04 on the Elderwood Staff and the Gold Sword (four Bandit
  Camps, two Portals; 15–51k XP a day), then no camp for 49 h and no Portal since 12-03: the Greater Dreadful Staff,
  a Jasper Crystal a run as the coins come (10k a day). No Lizard Skin or Demon Horn on sale: the others' buy orders
  (157, 553) take them. To 40: 388 skins, 3,880 kills. The board: the same recipes, a stock in one sitting —
  36 → 40 in a day (Shady3 277k, br1 241k).
- **The raid, 12-05**: 9 fights, 9 won, 107,431 damage, the pool empty in 28 min; 21 coins, 3 bags; Greater Health
  80 drunk. The queen: 11 of 75 (about 12-19 at 9 a window). 25 Enchanted Coins banked: the Beastmaster's
  Enchanted Fabric (1; the Cultist Cloak and Boots take 2 each) and Enchanted Rune (150).
- **The bank, read 12-06**: nearly every code moves. Idle five days: forest_whip, emerald_amulet,
  dreadful_amulet, small_antidote; at a small risk to the 10–20 offerings: feather, cowhide, mushroom,
  green_cloth, iron_bar, spruce_plank, flying_wing.
- **Past 40 (087 D)**: gearcrafting 40 → 50 on the Mithril Platelegs at 8.4–13.6 h a level; jewelrycrafting: the
  Gold Ring to 41, then only the Malefic Ring (1,700–2,200 h a level); weaponcrafting 41 → 50 on the Mithril Sword
  at 435–553 h a level. **To check at the first level-40 crafts**: the model's 1,148 XP a level-40 run against the
  board's 1,600–2,000, and the sword's hours.
- The kit's order (078 D): the platelegs → the emperor's cloth, the raid's fabric → the cloak → the lab → the rings.

## Next
- **088's restart** → the next Bandit Camp's or Portal's line names workers beside First and Fifth. **089** (buy
  orders; the raid's kit by its windows; the reserves) → restart → the chat adds `bids` to stage 5 from the
  report's line (`{"lizard_skin": {"max": 200}, "demon_horn": {"max": 700}}`) → the first bid.
- **090** (a fight on the HP in hand; the kitchen cooks the bank's raw to the burn — B waits for Alex's yes).
- **The windows 12-06, 12-08, 12-10.** To read: the fights a window, the coins. **After 12-10 the raid is read with
  Alex**: every fight, the coins (the fabric, the rune at 150).
- **Then**: at the cap the stage's `pieces` are asked for themselves (080's decision 1; its_malefic then leaves the
  list), with the raid's coins in the forward model; the two numbers to check above.
- Then: the weaponcrafting road past 40; a boss farmed at the cap for the third's XP and a listed drop;
  `party.third` as a list (074 D.3); the kit's surplus and the trained pieces sold on the exchange.
- After the windows: `RAID_WAYS` and the members' bags (082.1); a slot left empty (075.3); the vendor's runes.
  Then package 5 (the island, the layers, `use`), the 45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4; a block of 6 h after an
  unlucky drop (Second, the Cursed Wood, 12-06 00:15). The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. His words of 12-06: the 75 gems are not spent on a spawn; the skins go before the
  bank's expansion (he raised its cap himself); bids at most 200 a Lizard Skin and 700 a Demon Horn, inside the
  day's purse; the bank's marks above are his to set. Of 12-04 and 12-05: the gold floor is 5,000 with named
  reserves; no hard ban on coin materials; the rings stay after the cloak; three fighters are enough; the level-50
  resources wait; the crafts go to 40 one at a time.
- 082's decisions are the chat's: 1 — `RAID_WAYS` stays 6 until the windows are read; 2 — no plan without a short
  potion is searched; 3 — `potSec` keeps 072's price.
