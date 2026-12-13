# 106b — The party's road: the workers' combat to 50 through a farmed boss, against the crafts' road

**Read-only: no engine change, no restart. Beside 106 (after it, or in a second session: it shares nothing with
106 but the copy's recipe). Alex, 12-13: can the points be taken later, and what did the other fleets level in the
last week? The board's answer is below; this task counts what it would take here. Nothing heavy runs between
20:30 and 22:15 UTC.**

Read first: `docs/season-plan.md` ("Stage 5 — at the cap", step 3), `tasks/074-stage-5-rehearsal.report.md` (B's
bosses, D.3), `docs/arch/planner/party.md`, `docs/arch/fight.md`, `tasks/105-ore-eyes-ahead.report.md` (the
rehearsal's table), `tasks/106-points.md`.

## Why
The board's reads of 12-13 10:00 UTC (`logs/board/2026-12-13/1000Z/acc-*-achievements-1.json.gz`, the dates of
`completed_at`; the levels of `logs/board/derived/summary.json`), 12-06 → 12-13, the twenty first accounts:
- **The fleets that took 30 points and more in the week brought all five to combat 50 in it, with the crafts
  barely moving**: br_lemes 45–47 → 50 ×5, crafts 41/40/40 → 42/42/41, 92 → 122 points; aropan 46–48 → 50 ×5,
  41/46/41 → 45/48/43, 72 → 106; Elaus_ 46–48 → 50 ×5, 40/41/38 → 42/45/42, 63 → 93; ront_tv 43–44 → 45–50,
  40/40/40 → 41/42/40, 77 → 107.
- **The fleets that took a craft to 50 in the week took few points**: hunter2 (weaponcrafting 45 → 50) 114 → 121;
  Alrick00 (41, 41 → 50, 50) 93 → 107; brinko 71 → 84; Trobyss 71 → 85; TheCarriedOne (jewelrycrafting 42 → 50)
  105 → 115. Ours: crafts 38/38/40 → 46/48/41, the workers' combat 38/37/33 → 40/39/36, 70 → 80.
- **With all five at 50 the points come fast**: Wudagem 76 (11-29) → 130 (12-06) → 198 (12-13); uaprsf 103 → 160 →
  206. 130 points are open here and about ten weeks are left (Alex: the season ends about the end of February).
- What the week's 30-point fleets completed: blood_of_the_cursed, elementary_book, secure_the_island, its_malefic,
  clean_the_lab, a_favored_champion, crafted_with_honor, catch_and_cook, carnivore, master_ ones — none asks a
  craft at 50. Of the 19 other accounts 15 hold blood_of_the_cursed (6 took it in the week), 10 elementary_book
  (6), 11 life_lover, 11 secure_the_island (7), 6 the_worm_turns; heartbound, magic_power and welcome_to_hell
  3 each. The board's fighters stood 168 h at Rosenblood in the week (the third monster by hours).
- Here: First and Fifth at 50, Second 40, Fourth 39, Third 36. The island's spawn of 12-13 10:41 UTC admitted
  the two 50s alone (≈8 and ≈6 kills of the 50). `party.third` is one name (Fourth, the only miner). A boss
  farmed at the cap is not built (074 D.3; the season plan's step 3: Wudagem carried three below 50 at Rosenblood
  at 20–23k XP an hour each). 105's road spends the 50s' fortnight on the trainings' kills (321 h of 672) and the
  task (233 h); the ring's road alone takes 256 h of theirs.
- The roles' rule this would turn: the workers are not levelled in combat (Alex, 11-24).

## Where this starts
The top of `origin/rework` — name it. The working tree holds the planning chat's files: commit them first as
`Rework notes` (or leave them to 106's if it runs beside).

## The work
All of it in `docs/strategy/106b/`, the tools beside the tables. The World: a copy of `.ammo/storage.db` and its
`-wal`, the stage as it stands.

A. **The fights** (`fights.md`). Rosenblood, the lich, and any other boss a party passes at the floor: the party
   of the two 50s with each of Second, Third and Fourth, in what the bank and the heroes hold and in the best kit
   the crafts make today — the win rate, the seconds a win, the food and potions a win, the XP a win of each
   member (the third's at its level and at 45), the drops an hour (elemental pages, life crystal shards); the way
   in and what a trip costs. What the game's documents say of a party's size: if four or five may fight, the same
   with them.
B. **The workers' road to 50** (`road.md`): for Second, Fourth and Third the fights and the hours to 45 and to 50
   — one at a time, and together if A allows; the 50s' hours beside them; the days at 6, 12 and 18 h a day. What
   falls on the way and when: blood_of_the_cursed, the 30 pages, around_the_world's kills, the shards. And each
   worker's own lane meanwhile: who mines (Fourth's ore: 105's 29,869), who cooks (Third's kitchen), what
   Second's absence costs (nothing asks its Maple Wood).
C. **What three, four and five 50s open** (`five.md`): with a worker at 45 and at 50 in the best kit the bank
   and the crafts give it, the fights of 106's A it is admitted to alone — the Sea Marauder first (the kills a
   spawn with three, four and five, so the spawns to 50), the emperor, the alchemist, the trainings' kills (the
   ring's 256 h shared by how many), the island's monsters.
D. **Two fortnights, 12-13 → 12-27** (`fortnight.md`): (1) 105's road as it stands; (2) the 50s' hours to A's
   boss with a third in turn first, the trainings' kills and the task behind it. For each: the points by day, the
   five combat levels and the three crafts on 12-27, the gold and the tasks coins. Say for every number whether the
   forward model gave it or a hand count over A's fights did (the model has no farmed boss).
E. **The engine's part, sized, not built**: a boss farmed at the cap for a listed drop and the third's XP; the
   third taken in turn (a list); what a worker at 50 is to the planner (a fighter at the cap's rules, its lane
   kept); the files and the size of each.

## Rules
- **No request to the game from the task** beyond its public documentation and what the logs already hold. The
  copy is made in `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further) and
  deleted at the end.
- Nothing under `src/` changes; no check changes. The planning chat's files are not edited.
- A number neither the model nor the fight's simulation gives is written as not counted.

## The proof
1. The tables and their tools in `docs/strategy/106b/`, each saying the copy's time and how a column was made.
2. `npm run check -- check-docs` green; `docs/tasks.md` has the row (restart: no).
3. Commit, staged by path, pushed to `origin/rework`: `106b: the party's road counted`.

## Report
`tasks/106b-party-road.report.md`, **at most 35 lines**: Summary (A's table; B's days by worker; C's table; D's
two columns; E's sizes; **restart needed: no**) · Decisions for Alex (the workers levelled in combat — his rule of
11-24; the ring's road behind the party's or beside it; what the kitchen and the ore give up) · Files.
