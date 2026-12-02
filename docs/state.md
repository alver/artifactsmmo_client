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
- The road (`docs/season-plan.md`): stages 1–4 take the fighters 31 → 35 → 40 → 45 → 50; stage 5 every skill to the
  cap; then the walk through the achievements at the cap.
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

## Now (2026-12-02, 08:45 UTC)
- `origin/rework`: `92d0623` (069's report). The service runs `a522dd3` (066) since 12-01 14:52 UTC, run `ieda`:
  **no restart is due.** **Written and not run: 070 (a worker as the party's third, its runes bought; rewritten
  12-02), then 071 (the raid as the party's step). Alex's go, 12-02 08:56 UTC: 070, 071, 072 in this order; the
  raid waits for the potion, not the toll; the potion's salmon may be bought.**
- **The fleet at 08:44: First 46, Fifth 45, stage 4 in force since the night.** Both stand at the Goblin Wolfrider in
  the wall's set (the Dreadful Shield and the Jester Hat on both; gearcrafting 36): 4.3–5.0k XP an hour of fights,
  about 100k a day with the offerings — **the cap about 12-04** (`logs/digest/days.md`). Second 34, Third 31, Fourth
  31. Crafts 32 / 36 / 37; fishing 31, mining 42, woodcutting 40, alchemy 45, cooking 42. Points 52.
- **The bank: the expansion was bought on 12-01 (112,000): 170 slots, 32 free, gold 38.0k**; the next (224,000) is
  over the cap. Fights bring 36k gold a day, the merchants' sales beside. Held: 35 priestess hideout keys (the
  wolfriders drop them), 308 tomb keys, Health Splash ×672, Greater Health ×209, Health Boost ×232; no aura rune.
- **069, the raid** (its report): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool (1.2M) is empty —
  8.5 h on 11-29, 1 h 50 min on 12-01. A fight's XP is the boss's formula on the party's damage: about 950 a member,
  13.5 fights an hour. First, Fifth and Fourth win 94% / 96% with one / two aura runes. A window: 25 coins (the
  cap), 3,000 gold; the queen's 3 points in about five. The way in: 5,000 gold a member an entry and again after a
  lost fight (about 30,000 a window), or an Enchanted Potion (alchemy 40: a mushroom that grows only inside, a
  salmon). The God of the Sun: 0% for ours, nobody attends.
- **068, the party**: the same trio takes the lich and the priestess at 97% with two aura runes (50,000); the
  priestess pays 12–14k XP an hour while the average is 40 or under, ×0.7 to 45; 3 hideout keys an entry of 8–12
  wins. Rosenblood waits on a Cultist Cloak held (gearcrafting 40, 2 enchanted fabric: the raid's coins).
- **What the party and the raid are for now (the chat, 12-02): not the fighters' levels** — they cap in two days
  alone. The first kills (+2 the lich, +2 the priestess), the queen (+3), the coins (the cloak: Rosenblood, the
  cultist alchemist, the level-40 armour) and the workers' combat, which no lane levels.
- The crafts are off the fighters' road (12-01, 064; `docs/decisions.md`): they rise in the background (066).
- Alex marks by hand since 12-01 (`config.letGo`); what a mark is safe on: `docs/decisions.md` (the bank).
- `stage.json`: weaponcrafting 35 in stage 3 and 40 in stage 4 since 12-01 14:30; no ancient_jean in stages 3 and 4.
- Levels, points, gold and the bank change by the hour: read them in `logs/digest/<today>.md` and `logs/status.json`.

## Next
- Alex runs 070 and restarts; `stage.json`'s stage 4 gets `party.third` Fourth, `lich_please` and `take_her_down`.
  Then 071 and a restart. Then 072, written on 071's report: the Enchanted Potion — Third's one tolled trip for the
  mushrooms, the salmon bought, the brew, a `use` as the way in. `party.raids` is listed when the potions are
  banked: the aim is Sat 12-05 or Sun 12-06.
- **Stage 5 is owed** (stage 3 ended on 12-01): what the fighters do at the cap — the bosses and the raid with a
  worker carried, the walk — and the workers' combat. Written with 070's and 071's reports.
- To watch: weaponcrafting 32 (11k XP a day: it waits on the Portal's and the Camp's visits; 33 lizard skins and 3
  horns banked); Second's 4.1 of 8.1 h on 12-02 at the skeletons for the other crafts' bones (the exchange sold
  them at 10) — a training's hunt against its purchase; the gold while the runes are wanted.
- 067's finds: no wisdom piece pays at the picks (`docs/parked.md`, gear); a training is priced 27–29% too dear.
- The plan's § 6 gets 061's line; its § 8 packages 1 and 9 carry 068's and 069's lines.
- Waiting by Alex's word: package 5 (the island, the layers, `use`) from about 45; teleport potions (045's A; the
  Enchanted Potion is 072's).
- Left by the reports, no task written:
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - 063's half-bag threshold; the plan's text behind later words — § 3, § 6 and § 5 (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now.
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
