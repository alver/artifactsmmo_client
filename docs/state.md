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

## Now (2026-12-02, 17:00 UTC)
- `origin/rework`: 076 is built (the salmon's stock of 50, bought by the nearest free worker's interrupt at the
  tick after a read shows an order); the service ran 075 (`21c2871`, run `7ap7`) at 17:15: **a restart is due and
  Alex is told (17:25).** Written and not run: **077 (at the cap; its D first)**.
- **076's decision 1**: the purse refused the salmon (the second rune's 25,000 kept aside, the bank frees 5,000).
  `stage.json` lists healing_aura_rune at 1 since 17:25 (one held; 94.5%); 077's D buys the stock beside it.
- **074 (stage 5 rehearsed)**: the fighters at 50, no lists: +27 points in 14 days (59 → 86). The 50s did a
  worker's work — 45% obsidian bars for making_a_nether_portal, 39% the tasks filler; no boss, no raid pull;
  weaponcrafting 32 and gearcrafting 36 flat.
- **The points left at the cap** (151 open; `tasks/074-stage-5-rehearsal.points.md`): 43 in what the fleet holds
  (13 counters); 18 a gathering level (on the road by 12-09); 29 gear, a solo win — **10 in the level-40
  kit** (cult_destroyer, its_malefic, clean_the_lab, loktar_ogar), 8 in level-45 pieces; 36 a boss or its door
  (Rosenblood's 7: the trio passes at 77–82% behind the lab and a held Cultist Cloak; the duskworm and the empress
  0%); 11 a craft of 45–50; 14 `use`.
- **The board at the cap** (074 C): seven accounts have a 50; since their cap uaprsf +42, Wudagem +44, hunter2 +24,
  Fox___ +17. The 50s wear a level-40 kit and the cap's amulet and run tasks for the crafter (uaprsf/frtCraft:
  crafts 41/45/40 → 50/50/50 in eight days). A craft from 31–33 to 40 takes one to seven days there; Second makes
  13–19k weaponcrafting XP a day.
- **`stage.json` (17:00): stage 5 has its lists** — `pieces` the level-40 kit and stage 4's list; 25
  `achievements` (54 points, the lanes' far gates among them). Left off: making_a_nether_portal, palm_paradise,
  tasks_coins_fan, the counters, life_lover and elementary_book (078), loktar_ogar, level 45 and up, `use`.
- **The kit's chain** (the catalog): the swords, platebody, platelegs and helm take mithril bars, drops the fighters
  win today and tasks coins (24–40 a piece); the shield and boots a hellhound's; the cloak malefic cloth (the
  emperor's event) and enchanted fabric (raid coins); the rings dark essence (the lab's alchemist).
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29,
  1 h 50 min on 12-01); about 950 XP a member a fight; a coin a 5,000 damage (25 a window; a fabric costs one); the
  queen's 3 points at 75 won fights. The kept plan (`raidPlans`): 94.5% with one aura rune, 97.5% with two. The way
  in: the Enchanted Potion (a mushroom, a salmon); 7 mushrooms banked, **no salmon on the exchange since about
  13:00**. A raid fight counts a potion a fight on the board's reading only (a boss's drinks one a proc); the
  kit's Greater Health (8 held, to 60) is brewed from the eggs of Second's 312 chickens.
- The fleet at 16:39: First 46 (58 h to 50 by its why), Fifth 46 (69 h); Second 34, Third 31, Fourth 31. Crafts
  32 / 36 / 37; fishing 33, mining 42, woodcutting 41, alchemy 45, cooking 43. Points 56. The bank: 36 slots free,
  gold 24.5k (the floor 20k; fights bring 31–36k a day); one aura rune of two.

## Next
- **Alex**: a restart for 076 now; then 077 and a restart — not inside a raid's window; 077 live before Sat 12-05
  02:00 UTC (First's cap; Fifth's about 13:00, stage 5 from then). **After 077's restart the chat lists the aura
  rune at 2 again.**
- **Thu 12-03 21:00 UTC (the pull 20:45), the first window**: the experiment — the potions a raid fight, the
  simulator's p against play. Before it: 14 Enchanted Potions, Greater Health at 60, the second rune.
  **No salmon bought by Thursday noon UTC: Alex is asked** — four Enchanted Potions stand on the exchange at 1,500
  (4,500 an entry), the toll (15,000), or none.
- **On 077's report**: the road against 074's (the day each craft is 40, each piece worn, the elites admitted);
  the raid at 50 (074 saw it dropped for 60 Earth Boost Potions, none held); what the tidy lets go at 50; whether
  the market would buy a listed piece.
- **078, after it**: a boss farmed at the cap for a listed drop and the third's XP (rule 8 asks an XP pick no 50
  has): life_lover (the lich, about 1,200 wins), elementary_book and the carry at Rosenblood (808 XP a fight for
  the third); `party.third` as a list — Fourth, then Second once woodcutting is 50 (074 D.3).
- After the first window: Enhanced Health and Air Res in the kit (073.2); a slot left empty (075.3); the vendor's
  other runes. Then package 5 (the island, the layers, `use`: 14 points) and the level-45 pieces (8 points).
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. Told on 12-02, his to strike: at the cap the fighters hunt the crafts' drops and
  work tasks (the rules of 11-25 and 11-27 end at the cap); the kit of 40 comes before "everything at 50"; mithril
  rings are made, not bought; the second aura rune (25,000). Offered: a window by the toll (`raidGold`).
- 075's three decisions are the chat's: both stay as built; a slot left empty waits for the first window.
