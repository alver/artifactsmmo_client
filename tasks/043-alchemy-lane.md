# 043 — Second is a worker again, and alchemy is a lane

Read first: `tasks/042-party-kit.report.md` (the table and the price; E was left), `tasks/039b-party-step.report.md`
(what the role change touched), `docs/season-plan.md` (sections 3 to 5), `CLAUDE.md` ("The roles", "The stage", the
kitchen), `stage.json` (`gathering.alchemy`).

## Where this starts
The top of `origin/rework`: 042's commit `09d425d`; if it is not there, say so and stop. The working tree may hold the
planning chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, `tasks/044-…`, another
chat's task files). Anything else uncommitted: say so and stop.

## What is
- 042's table: a trio takes the lich and the priestess from 36 and makes 11–15k XP an hour each, but the price for
  our fleet now is two aura runes (50,000 gold), a level-30 set for three (200–260 worker-hours) and potions (3–7
  brewer-hours a party hour at the lich, about 15 at the priestess). **Alex (11-28): the party waits; Second goes
  back to the workers; the bosses' achievements are taken later, without XP.**
- Worker-hours are the scarce thing for his target (every skill at 50), and **potions are what a party runs on**:
  alchemy is 37 (Third), nobody's lane since potions were turned off. **Alex: bring alchemy to 40** (greater health
  and health boost potions). `stage.json` names `"alchemy"` under `gathering`: 40 in stages 1 and 2, then 45, 50.
- How the board levels alchemy (the chat's count over the reads): in bulk at the workshop from a stock — bursts of
  10,000 to 70,000 XP an hour — against 5,000–6,500 gathering nettle or glowstem.

## A. Second is a worker again
1. Second's role is worker, with the lanes it had before 039b (woodcutting, weaponcrafting). The party's code stays;
   with two fighters no boss is in reach and nothing is asked for a party.
2. 039b's rule for a fighter that holds a craft stays in the code, unused.

## B. Alchemy is a lane with a holder
1. The stage's `gathering` may name `alchemy`. It then has a holder (the highest alchemy: Third) and, under the
   stage's number, is trained to it and not past it.
2. **Trained as the board does: brew in bulk from a stock.** The recipe that gives the holder the most XP an hour of
   its whole chain (its plants gathered by the holder, a drop by a worker's kill or bought under the market's rules)
   in batches from the bank; gathering alone only where it beats brewing.
3. **Among recipes within a tenth of the best, the one whose potion the fleet will use**: health_splash_potion and the
   element boosts now (a party's kit, 042), greater_health_potion and health_boost_potion from 40, the teleport
   potions (forest_bank_potion, recall_potion — task 045 will use them). They stay in the bank for a party;
   `POTIONS` stays off for a fight alone.
4. Its place in Third's order: after the fighters' food (038), before fishing for its own level.
5. The bank: a brewed kind takes one slot; say how many kinds the training leaves and their counts after 40.

## Proof
1. Checks, red first: with `alchemy` named and the holder under the number, the holder's step is a batch of the best
   recipe from the bank's plants, or the gathering for it; at the number it stops; a World with no stage is as
   before; Second as a worker takes the worker's order again and trains weaponcrafting as before 039b.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five.
3. One road of two days from that state: alchemy's level a day and what was brewed, the two fighters' combat XP and
   levels, the crafts, fishing, the points. And in one line: the hours 37 → 40 took and what they went on.
4. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
5. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `043: Second a worker again, alchemy a lane` (yours, `stage.json`, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- Everything you write is in English.

## Report
`tasks/043-alchemy-lane.report.md`, **at most 30 lines**: Summary (Proof 2 and 3 first; what is committed; the
gate's line) · Decisions for Alex · How Alex verifies · Files.
