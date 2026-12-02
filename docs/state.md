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

## Now (2026-12-02, 10:20 UTC)
- `origin/rework`: `0bc19e0` (070). The service still ran `a522dd3` (066, run `ieda`) at 10:08: **a restart is due
  for 070 and Alex is told (10:20).** Written and not run: 071 (the raid as the party's step; amended on 070's
  report). Alex's word of 12-02: 070, 071, 072 in this order; the raid waits for the potion, not the toll; the
  potion's salmon may be bought.
- **`stage.json` since 10:20 (the chat): stage 4 has `party.third` Fourth and lists `lich_please` and
  `take_her_down`; stage 5 has the third too.** weaponcrafting stays 40 though Second hunts the cyclops for the
  staff's eyes (about 35 h a level): every skill goes to the cap and this is the longest lane.
- **070 as built**: a worker as the party's third; a rune is bought only where the party cannot pass without it —
  **none today**: in what it holds the trio passes the lich at 100% and the priestess at 84–96% (the raid needs
  one: 73% with none). An entry's keys are counted across the members; a listed boss stays the party's after its
  first kill while it is every member's pick. On the 09:00 road: First 50 on 12-04 20:31, Fifth 12-05 05:08.
- **The potions are overcounted**: a restore or splash potion one a proc, where the board's raid stacks say one a
  fight — a priestess entry takes 73 Greater Health for 3 kills, its keys buy 3–4 wins (068: 8–12), the road's
  party stops after 1.5 h. 071's D settles it from our first live party fights and counts it right.
- The fleet at 10:08: First 46, Fifth 45 at the Goblin Wolfrider (the cap about 12-04); Second 34, Third 31, Fourth
  31. Crafts 32 / 36 / 37; fishing 31, mining 42, woodcutting 40, alchemy 45, cooking 42. Points 52.
- The bank: 170 slots (the expansion of 12-01, 112,000), 39 free, gold 36.7k; the next (224,000) is over the cap.
  Fights bring 36k gold a day. Held: 35 hideout keys, 308 tomb keys, Health Splash ×672, Greater Health ×209,
  Health Boost ×232; no aura rune.
- **069, the raid** (its report): the Enchanted Fairy, Tue Thu Sat Sun 21:00 UTC until its pool is empty (8.5 h on
  11-29, 1 h 50 min on 12-01). About 950 XP a member a fight, 13.5 fights an hour; 25 coins a window, the queen's 3
  points in about five. The way in: 5,000 gold a member an entry and again after a lost fight, or an Enchanted
  Potion (alchemy 40: a mushroom that grows only inside, a salmon). The God of the Sun: 0% for ours.
- **What the party and the raid are for (the chat, 12-02): not the fighters' levels** — they cap in days alone. The
  first kills (+2, +2), the queen (+3), the coins (the Cultist Cloak: Rosenblood's door, the cultist alchemist,
  level-40 armour) and the workers' combat, which no lane levels.
- The crafts rise in the background (066); Alex marks the bank by hand (`config.letGo`): `docs/decisions.md`.
- Levels, points, gold and the bank change by the hour: `logs/digest/<today>.md`, `logs/status.json`.

## Next
- After the restart for 070: Fourth's step is dropped ("joins the party vs lich"), the three go to the Tomb — the
  lich's first kill (+2), then the priestess's (+2); lich chunks while the average is 40 or under (First's 47, about
  17:00 UTC), then priestess entries of 3 kills at 84%. That farm costs keys until 071's D (24 for 18 wins on the
  road); the wolfriders bring them back: it is left to run.
- The first `party` records answer 039's unread rules (the drops a member, where a fallen member wakes) and the
  potions' count (the raw log's stacks).
- Alex runs 071 and restarts. Then 072, written on 071's report: the Enchanted Potion — Third's one tolled trip for
  the mushrooms, the salmon bought, the brew, a `use` as the way in. `party.raids` is listed when the potions are
  banked: the aim is Sat 12-05 or Sun 12-06. The raid's aura rune is bought ahead by 071's rule (25,000).
- **Stage 5 is owed** (stage 3 ended on 12-01): what the fighters do at the cap — the bosses and the raid with a
  worker carried, the walk — and the workers' combat. Written with 071's report.
- To watch: weaponcrafting 32 (the Portal's and the Camp's visits; 33 lizard skins and 3 horns banked; the eyes on
  the exchange); a training's hunt against its purchase (Second's skeletons on 12-02); the Greater Health stock.
- Waiting by Alex's word: package 5 (the island, the layers, `use`) from about 45; teleport potions (045's A; the
  Enchanted Potion is 072's).
- Left by the reports, no task written:
  - 070: runes "bought where they pay" (two aura runes: the priestess at 96–100% and fewer potions); a pulled
    member's why is the deciding fighter's;
  - the XP pick's fed price — the chunk price 15–40% under, the step's trip left out (051 A.3, 052 D, 055 C);
  - a banked axe above a fighter's level left out of the capped three-weapon solve (053's decision 4);
  - 063's half-bag threshold; the plan's text behind later words — § 3, § 6 and § 5 (059).
- The rest: `docs/parked.md`.

## Waiting for an answer
- Nothing is asked of Alex now.
- No answer on file, the default stands: 054.1 the craft road out of a piece's G (`makeHours`); 054.3 the model's
  First at 50 18 h later; 054.4 C not built; 054.5 `logs/port-5199/` left by run `hie1`; 055.4 a task on the pick's
  fed price, not written. 062: the wolf ears stay (worn; the word of 11-28).
