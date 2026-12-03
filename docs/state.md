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

## Now (2026-12-03, 09:00 UTC)
- `origin/rework`: 080 is live (`26752ca`, run `0fbc`, up since 08:50; run `vhz5` since 13:21 after
  Alex's PC restart, 43 min down). Written: 081 (the service's console, opened at logon; no engine change).
- **The outlook and the digest run again**: `node_modules` of the working tree was emptied on 12-02 about 22:30
  UTC (079's scratch cleanup followed a worktree's junction); Alex restored it. The outlook: 530 s, **92 points
  expected in 21 days**; the digest writes hourly again (08:05). The rule is in `CLAUDE.md`.
- **080 as built**: at the cap a listed piece whose craft level does not stand asks only its gate (an event's drop
  at its spawn excepted); among gates the craft more pieces wait on first; a spawn's stock is the size of its
  demand and out of every other fight's pool.
- **080's finding, and `stage.json` at 09:00**: a listed piece is asked only for a listed objective's fight. With
  the potions cult_destroyer is done on the first day at the cap, and with its_malefic off (the chat, 07:30)
  nothing asked the kit after it — no gear craft trained for 14 days in the road. **its_malefic is back on stage
  5's list**; with it the same road has gearcrafting 40, both platelegs and a Mithril Shield on 12-08, the Cultist
  Hat 12-09, jewelrycrafting 40 on 12-10, the Mithril Boots 12-16, the Bloodblade 12-17, weaponcrafting 39; the
  emperor 253 kills, 11.4 Malefic Cloth; Second 43 h on the stocks; 88 points on 12-17.
- **The cloak is in no road**: its Enchanted Fabric is the raid's coin and the forward model plays no raid. The
  lab's door (079): cloak + the pair of rings 95.8% with the brewed potions, cloak + Bloodblade + platelegs 76–78%,
  all three 100%. `buy` is in stage 5 (two Mithril Rings, 20,000 each at most, once a cloak is held); none is on
  the exchange since 12-02 08:17.
- **The fleet at 08:51**: First 48 (32 h to 50), Fifth 47 (50 h); Second 35 (woodcutting 44), Third 31 (fishing 34,
  cooking 45, alchemy 46), Fourth 32. Crafts 32 / 36 / 37. Points 56. Gold 43.7k (+11.6k since 00:00), 33 slots
  free. Nothing blocked, no error.
- **The raid's kit for tonight** (the bank at 13:21): Enchanted Potions 12 (a window takes up to 6; 336 mushrooms
  and 43 salmon banked), Greater Health 60, Health Splash 609, Health Boost 232, both aura runes (the second bought
  09:30, 25,000; gold 22.4k at 15:00). The kept plan with them: p 100%, 11,155 damage a fight.
- **The raid** (069, 075): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty; about 950 XP a
  member a fight; a coin a 5,000 damage (25 a window; a fabric costs one); the queen's 3 points at 75 won fights.
- The kit's order (078 D): the platelegs → the emperor's cloth and the raid's fabric → the cloak → the lab → the
  rings. The points left at the cap: `tasks/074-stage-5-rehearsal.points.md`.

## Next
- **Thu 12-03 21:00 UTC (the pull 20:45), the first window**: the experiment — the potions a raid fight, the
  simulator's p against play, the coins a window.
- **No planner task until the cap is played** (First about Sat 12-05 02:00 UTC, Fifth later that day) and the
  window's numbers are in: five tasks in a day left the model's 14 days at 86–89.
- **The first task after that, unless play says otherwise**: at the cap the stage's `pieces` are asked for
  themselves, whatever the objectives (080's decision 1) — then its_malefic can leave the list again; with it the
  raid's coins in the forward model (a road cannot make the cloak without them).
- Then, by what play shows: a boss farmed at the cap for the third's XP and a listed drop, `party.third` as a list
  (074 D.3); buy orders on the exchange for the event drops and the rings (the engine only takes sell orders).
- After the first window: Enhanced Health and Air Res in the raid's kit (073.2); a slot left empty (075.3); the
  vendor's other runes. Then package 5 (the island, the layers, `use`) and the level-45 pieces.
- Stage 5's old pieces that may leave the list (077 C): gold_sword, gold_shield, conjurer_skirt,
  greater_dreadful_staff, flying_boots, stormforged_armor, topaz_amulet, dreadful_shield — no slot is freed by it.
- Left by the reports: 070 a pulled member's why; 063's half-bag threshold; 080.4 the executor counts the bank
  alone for a stocked potion. The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now. Told on 12-02 and 12-03, his to strike: at the cap the fighters hunt the crafts'
  drops, go to the events, work tasks and take the gate's gathers; the kit of 40 comes before "everything at 50"
  and takes about two weeks by the road; coin recipes are trained; the second aura rune (25,000).
- 080's four decisions are the chat's: 1 — its_malefic back now, the rule later; 2, 3 and 4 stand as built.
