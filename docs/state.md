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
  crafts to 40 and the level-40 kit, then the elites, the lab and Rosenblood; the crafts and the workers to 50 beside it.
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

## Now (2026-12-02, 20:05 UTC)
- `origin/rework`: 077 is built; the service ran 076 (`7d6d959`, run `kk40`, up since 17:32) at 19:55: **a restart
  is due and Alex is told (20:05).** Written and not run: **078 (the cap's hours)**.
- **The salmon is bought**: 50 at 2 gold at 17:43, eleven minutes after 076's restart (Fourth). `stage.json` lists
  the aura rune at 2 again (20:05; 077's D buys the stock beside the runes' gold).
- **077 as built**: a fighter at the cap has its own order (`ORDER.cap`: the kit's kills and coins, a listed
  objective's kills, the other trainings' kills, its monsters task) and is the hunter; a level's last run asks a
  whole run (074's gearcrafting stood 13 days on 7 of 8 Gold Bars); a ring the fleet's crafter makes is not bought.
- **077's road (14 days from the cap): 84 points on 12-16** (074's 86, HEAD's 74). The 50s give 93% of their hours
  to the task (392 turned in, 1,194 coins banked unused). Gearcrafting 40 on 12-07 (Fourth mines its gold 83 h at 0
  mining XP); jewelrycrafting 39; **weaponcrafting 33 for good** — every candidate at 32 takes an event's drop (the
  Demon Horn; the Lizard Skin of the Bandit Camp), a coin recipe is no candidate (its product is not recycled).
- **The kit in that road**: two Mithril Platelegs. Admitted: the orc 12-06 (First), the hellhound 12-07;
  the alchemist and the emperor never. Held by: weaponcrafting (both swords); the Echoless Bat Wing of Silent Night
  (helm, platebody, boots — the 50s are not admitted); the emperor's Malefic Cloth and the raid's fabric; the lab's
  Dark Essence (rings); the Lizard Skin (shield). The exchange sells none of these drops (bids only) and no sword.
- **The raid at 50** (077 C): pulled at once at 94%, 17.1 fights an hour; 074's "Earth Boost" was a tree before 075.
  The tidy lets nothing go at 50, with or without stage 4's old pieces listed.
- **The points left at the cap** (`tasks/074-stage-5-rehearsal.points.md`, 151 open): 43 in what the fleet holds
  (13 counters); 18 a gathering level; 29 gear, a solo win — 10 in the level-40 kit; 36 a boss or its door
  (Rosenblood's 7 behind the lab and a held Cultist Cloak); 11 a craft of 45–50; 14 `use`.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29,
  1 h 50 min on 12-01); about 950 XP a member a fight; a coin a 5,000 damage (25 a window; a fabric costs one); the
  queen's 3 points at 75 won fights. The way in: the Enchanted Potion (a mushroom, a salmon); 7 mushrooms banked.
- The fleet at 19:55: First 47 (46 h to 50 by its why), Fifth 46 (54 h); Second 34, Third 31, Fourth 32. Crafts
  33 / 36 / 37; fishing 33, mining 42, woodcutting 41, alchemy 45. Points 56. The bank: 30 slots free, gold 28.4k
  (the floor 20k); one aura rune of two.

## Next
- **Alex**: a restart for 077 now; then 078 and a restart — not inside a raid's window; live before Sat 12-05
  02:00 UTC (First's cap).
- **078**: a coin recipe is trained (the coins are the 50s' tasks'); at the cap the fighters are an event's members
  for the kit's and the trainings' drops, the demand the road to the gate; a capped fighter takes the gate's
  gathers before its task; read — the smallest set of pieces that admits the emperor, the alchemist and the
  echoless bat, and where the road's points come from.
- **Thu 12-03 21:00 UTC (the pull 20:45), the first window**: the experiment — the potions a raid fight, the
  simulator's p against play. Before it: 14 Enchanted Potions (7 mushrooms were banked), Greater Health at 60;
  the second rune when 45,000 is banked.
- **079, after 078**: a boss farmed at the cap for a listed drop and the third's XP (rule 8 asks an XP pick no 50
  has): the carry of the workers' combat, life_lover, Rosenblood behind the lab; `party.third` as a list (074 D.3).
- An idea, not asked: buy orders on the exchange for the event drops (the board bids 28–60 gold for them); the
  engine only takes sell orders.
- After the first window: Enhanced Health and Air Res in the kit (073.2); a slot left empty (075.3); the vendor's
  other runes. Then package 5 (the island, the layers, `use`: 14 points) and the level-45 pieces (8 points).
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield — no slot is freed by it.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. Told on 12-02, his to strike: at the cap the fighters hunt the crafts' drops, work
  tasks and take the gate's gathers; the kit of 40 comes before "everything at 50", and by 077's road it takes more
  than two weeks; coin recipes are trained; mithril rings are made, not bought; the second aura rune (25,000).
- 075's three decisions are the chat's: both stay as built; a slot left empty waits for the first window.
