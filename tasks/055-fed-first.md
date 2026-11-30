# 055 — The fighters are fed first: food before the gate and the coins while the stock is under the burn

Read first: `CLAUDE.md` (the worker's rules in their order: `cook`, `gate`, `tool`, `fed`; the kitchen's stock rule and
the fighters' burn; the walls of 053, the gate of 054), `tasks/054-shield-first.report.md` (B, the steps' table),
`tasks/052-brake-bags-bank.report.md` (D, decision 2).

## Where this starts
The top of `origin/rework`: 054's commit `9089396`; the live service runs it (run `eutl`, up since 12:39:02 UTC on
11-30). The working tree may hold the planning chat's files: `docs/season-plan.md`, `stage.json`, this file. Anything
else uncommitted: say so and stop.

## What is (11-30, 12:45 UTC)
- The fighters' fed steps today run 47–50 s a kill, 4,200–4,700 XP an hour (the journal, 10:05–12:32 UTC). Their
  steps now: First since 12:16 "65 now (1.5 h) with 67 Cooked Wolf Meat from the bank … 83 s a win" (0.73 XP/s), Fifth
  since 12:32 "70 now (1.5 h) with 55 Cooked Porkchop … 77 s a win" — one food a kill and the rest by resting.
- The stock: "the bank's cooked food 186k HP is under the fighters' burn of 3 h (314k)" (Third's why of 12:00).
- The workers at that time: Second (12:36) and Fourth (11:59) on a monsters task each — "worker, a tool: supply:
  coins: 38 short for Stormforged Armor for First (the wall at 45 …)" — and only Third on the fighters' raw (trout,
  since 12:09). Since 053 a wall's need rides the tools' rule, ahead of the fighters' food; 054's `gate` stands there
  too: its proof has Second at Flying Snake ×413 and a snakeskin purchase before "fed wolf ×528", Fourth at the coins
  and Flying Snake before "fed wolf ×206".
- Alex, 11-29: the levels first — the fighters' food is the workers' first job.
- `royal_skeleton_ring`: the card has read "asked: First — nothing: it can be made now" since 09:20 UTC; at 12:44 it
  is still not made (First's wall at 45 wears two).

## A. Food before the gate and the tools while the stock is under the burn
While the fighters' cooked food — the bank's cooked, what the bank's raw makes, and what the food steps in flight will
bring — is under their burn of 3 h, a worker's food step (the fighters' raw, rule `fed`) comes before `gate` and `tool`
(the walls' coins with them): the worker that brings the most HP a worker-second first, and no more workers than close
the gap. With the stock over the burn the order is as it is. The why says which ("the fighters' food first: the stock
186k HP is under their burn of 3 h (314k)").

## B. A piece that can be made now is made
A listed piece that is asked and whose card reads "it can be made now" is made at its crafter's next decision after
`cook` — a made piece waits for nothing. Say why the ring has waited since 09:20.

## C. A reading, nothing built
First's step of 12:16: what the bank held cooked by food at that moment, and what the step would have been with its
best food or with two foods (the kills, the seconds a win). One paragraph: it goes to the task on the pick's fed price
(052's D).

## Proof
1. Checks red first: under the burn a worker takes the food step before a gate's leaf and before a wall's coins, the
   second worker does not when the first closes the gap; over the burn the gate comes first; B's ring.
2. The live state (the service's `/events`, no game request), before and after: the five heroes' first three steps;
   the fighters' seconds a win on their next steps; the day gearcrafting 35 is reached (054 had 12-01 07:38 UTC).
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory; `CLAUDE.md` follows. Commits, staged
   by path, pushed to `origin/rework`: `Rework notes` (`docs/season-plan.md`, `stage.json`) if they differ from `HEAD`,
   then `055: the fighters are fed first`.

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game (its public documentation may be read); nothing you
  run writes under `logs/`.
- No new dependencies, no new constants (the 3 h of the burn is the kitchen's own). Do not edit `docs/rework.md`,
  `docs/season-plan.md` or `stage.json`.
- **A is what play waits for.** Keep it a change of the rules' order with its condition; if it grows, say so and stop.
- Everything you write is in English.

## Report
`tasks/055-fed-first.report.md`, **at most 50 lines**: Summary (A to C; the steps before and after; the day of
gearcrafting 35; what is committed; the gate's line; **whether a restart is needed**) · Decisions for Alex · How Alex
verifies · Files.
