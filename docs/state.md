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

## Now (2026-12-02, 21:20 UTC)
- `origin/rework`: 078 is built; the service ran 077 (`3e16867`, run `3jyl`, up since 20:02) at 21:10: **a restart
  is due and Alex is told (21:20).** Written and not run: **079 (the emperor's potions)**.
- **078 as built**: a coin recipe is trained and its product recycled (the coins spent); at the cap the fighters
  are an event's members and a gating training asks its whole road at a spawn (391 Demon Horns for weaponcrafting
  32 → 40); rule 4b `gate-gather` — a capped fighter mines or cuts the gate's leaves before its task.
- **078's road (14 days from the cap): 89 points on 12-16** (077's code on the same World 87). Weaponcrafting 40
  on 12-16, gearcrafting 40 on 12-08, jewelrycrafting 40 on 12-13. The kit: two Mithril Platelegs on 12-08; the
  Bloodblade, two Mithril Swords and two Mithril Shields on 12-16. The 50s' hours: kit 123–128, the gate's gathers
  91–97, task 59–60; Fourth 288 of 321 h on its lanes. The road's points: the lanes' achievements, king_of_the_goblins,
  crafted_with_honor, diamond_in_the_sky, shining_secrets, cult_destroyer and loktar_ogar on the last day.
- **The kit's order** (078 D): the platelegs (gearcrafting 40) → the emperor's Malefic Cloth (one in 20 kills; 2 a
  cloak, 2 the Cultist Boots) and the raid's fabric → the Cultist Cloak → the lab → the Dark Essence → the rings.
  One piece admits the emperor and the echoless bat (the platelegs 83% and 90%, a sword 98%, two rings 100%); the
  alchemist takes the cloak and two more: cloak + Bloodblade + platelegs 76%, or cloak + ring 95.8% with potions.
- **A potion opens the emperor and the bat already**: with the Air and Water Res potions of the alchemy training
  the 50s pass at 90% and 79–87% with no piece — but the road's stacks bought about 10 and 14 kills in 14 days.
- The exchange (12-02): none of the event drops on sale (bids only), no sword; five Mithril Rings at 20,000.
- **The salmon is bought** (50 at 2 gold, 17:43); the aura rune listed at 2; the raid at 50 is pulled at 94%.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on 11-29,
  1 h 50 min on 12-01); about 950 XP a member a fight; a coin a 5,000 damage (25 a window; a fabric costs one); the
  queen's 3 points at 75 won fights. The way in: the Enchanted Potion (a mushroom, a salmon).
- The fleet at 21:10: First 47 (38 h to 50 by its why), Fifth 46 (68 h); Second 34, Third 31, Fourth 32. Points 56.
  The bank: 32 slots free, gold 28.6k (the floor 20k); one aura rune of two.
- The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.

## Next
- **Alex**: a restart for 078 now; then 079 and a restart — not inside a raid's window.
- **After 078's restart, look at the plan below the cap**: weaponcrafting's number in stage 4 is 40, so the training
  may now ask coins of the workers (tasks instead of lanes) and the whole road at a spawn; if a worker leaves its
  lane for coins, stage 4's number goes down to the level in hand.
- **Thu 12-03 21:00 UTC (the pull 20:45), the first window**: the experiment — the potions a raid fight, the
  simulator's p against play. Before it: 14 Enchanted Potions, Greater Health at 60; the second rune at 45,000.
- **079**: an event's fight has its stock (the res potions for the emperor's and the bat's spawn, brewed ahead); a
  worker is kept out of a spawn only while a capped fighter is free to come; the digest reads the cap's whys; the
  forward model's road at an event once a pass (078 made it 2.2 times slower); D — a stage's `buy` (the pair of
  rings once a cloak is held). **After it the chat writes `buy` in stage 5** (`mithril_ring`, 2, 20,000, the cloak).
- **080, after it**: a boss farmed at the cap for a listed drop and the third's XP (rule 8 asks an XP pick no 50
  has): the carry of the workers' combat, life_lover, Rosenblood behind the lab; `party.third` as a list (074 D.3).
- An idea, not asked: buy orders on the exchange for the event drops (the board bids 28–60 gold for them).
- After the first window: Enhanced Health and Air Res in the raid's kit (073.2); a slot left empty (075.3); the
  vendor's other runes. Then package 5 (the island, the layers, `use`) and the level-45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield — no slot is freed by it.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. **Answered 12-02 21:16: one pair of Mithril Rings may be bought** (about 40,000
  gold; with the cloak a ring opens the lab at 95.8%). 079's D builds `buy`; the chat then writes it in stage 5.
- Told on 12-02, his to strike: at the cap the fighters hunt the crafts' drops, go to the events, work tasks and
  take the gate's gathers; the kit of 40 comes before "everything at 50" and takes about two weeks by the road;
  coin recipes are trained; the second aura rune (25,000).
- 075's three decisions and 078's five are the chat's: 078.1 stands (the event's demand is the lane's, the road to
  the gate); 078.2, 078.4 and 078.5 are 079's; 078.3 is 079's A.
