# 044 — What the fleet wears: a bag, the pearl, wisdom on the XP pick

Read first: `docs/season-plan.md` (section 8, package 7), `CLAUDE.md` (gear by need, "The stage", the fight solver's
sets, the merchants), `public/data/items.json`, `public/data/npc_items.json`.

## Where this starts
The top of `origin/rework`: 043's commit; if 043 is not there, say so and stop. The working tree may hold the
planning chats' files (`docs/rework.md`, `docs/season-plan.md`, `stage.json`, this file, another chat's task files).
Anything else uncommitted: say so and stop.

## What is (the chat's check of the board's 232 characters, all reads to 11-28 12:00)
- **A bag: ours wear none.** satchel (+15 places; gearcrafting 5: 5 cowhide, 2 feathers, 1 jasper crystal for 8 task
  coins) on 78 characters of 20 accounts; backpack (+35; 50,000 gold at the nomadic merchant, an event) on 28 of 9.
  A bag at 30–39 holds a median 176 places, at 40–50 193; ours 148–160. **Alex (11-28): a satchel for all; the
  backpacks for the crafters first, the fighters do without for now.**
- **The perfect pearl: planned nowhere.** An artifact, +100 prospecting, 20 small pearls at the archaeologist (6, 13;
  no condition). The bank held 24 small pearls on 11-28. 47 of the 93 characters at 40–50 wear one. Ours all wear
  novice_guide, lost_world_map and altar_doll in every step — and the doll (a gather's and a craft's cooldown) does
  nothing in a fight.
- **Wisdom on the XP pick.** The fastest quarter at 28–32 wears wolf_ears (+50 wisdom), old_boots (+70) and
  wisdom_amulet (+60) with a level-30 weapon; the fleet owns all three kinds (its workers wear them). Our fight
  solver picks a fight's set by seconds a win.

## A. A bag
1. The bag slot is part of every set: a character wears the largest bag the bank or it holds, in every step.
2. A satchel is a need for each of the five that has no bag — a gear need as any, cheapest chain first, its coins
   beside the tools' coins.
3. A backpack is asked for each **worker** (the three craft holders), bought at the nomadic merchant when it stands,
   inside the gold rules as they are (041's floor, if it is in); never for a fighter in this task. Say what the
   merchant's visits since 11-21 were (the journal's `event` records) and when the next is due.

## B. The pearl, and the artifacts by the step
1. A perfect pearl is bought at the archaeologist when the bank holds 20 small pearls — as a merchant's item paid in
   an item is bought today (the tasks trader's crystals) — one at a time, as the pearls come.
2. **The artifact slots are chosen by the step**: a fight wears the wisdom artifacts and then prospecting (the pearl
   before the doll); a gather or a craft keeps the doll. A fighter gets the first pearl, then the workers' kill steps.
3. Small pearls are not sold or cut by 041's rules while a pearl is still wanted for any of the five.

## C. The XP pick's set counts XP
1. For the XP pick the solver chooses the set by **XP a second**, the game's wisdom rule applied (read it in the
   public docs and say it), among the sets that pass the floor — so a wisdom piece is worn where its XP outweighs
   the seconds it costs. A need's kill and a party keep seconds a win.
2. In the report, for First and Fifth on the live state: the pick and its set before and after, XP an hour before
   and after.

## Proof
1. Checks, red first: a character with no bag gets a satchel as a need and wears it in every step; a backpack is
   asked for a worker and never for a fighter; with 20 small pearls banked the pearl is bought and a fighter's fight
   wears it in the doll's place while its gather step keeps the doll; the XP pick takes the wisdom set where it gives
   more XP a second and not where it drops under the floor.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five; who is
   asked what.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory. No road.
4. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` if the notes differ from
   `HEAD`, then `044: a bag, the pearl, wisdom on the XP pick` (yours, this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants. Do not edit `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- If the whole is more than one task: A and B first, and say that C is left.
- Everything you write is in English.

## Report
`tasks/044-wears.report.md`, **at most 35 lines**: Summary (Proof 2 first; C.2's numbers; what is committed; the
gate's line) · Decisions for Alex · How Alex verifies · Files.
