# 075 — The raid's plan holds: a solve that does not flip

**Dated: the first window's pull is Thu 12-03, 20:45 UTC.**

Read first: `tasks/073-raid-kit.report.md` (the kit, the raid's lines, decision 1), `tasks/072-raid-way-in.report.md`
(proof 2), `docs/arch/planner/party.md` (the sets, the kit, the party's runes, the raid), `scripts/check-raid*.mts`,
073's scratch if still there (`D:\Temp\ammo-073\`: `raid-open.txt`, `logs-k1`…`k5`).

## Why
- 073, the 13:57 copy with 13 Enchanted Potions and 60 Greater Health laid in: the raid's plan in what is held is
  49.5% with one aura rune and 46.5% with two. The kit plan on nearly the same bank is 84% and 97%, and it wears
  nothing that bank lacks. 072's 12:25 copy gave 77% and 98%; with Fourth's two rings banked, 0% and 75.3%.
- The search — each member's solo-solved set, then a pass over runes and potions — ends on different sets after a
  small change of the bank, and the party's p falls off a cliff between them.
- Live at 15:12 UTC (072 running): "the raid (Pixie: First, Fifth, Fourth) waits: 1 Healing Aura Rune, 1 Burn Rune:
  55,000 gold". As it stands the party stays home on Thursday with a 97% plan in its bank, and 070's rule asks for
  runes the plan does not need (the chat listed the vendor's other gold runes at 0 in `stage.json` meanwhile).

## Where this starts
The top of `origin/rework`: 073's commit or later — name it. The working tree may hold the planning chat's files
(`stage.json`: `party.runes` now `{ "healing_aura_rune": 2, "burn_rune": 0, "lifesteal_rune": 0, "protection_rune":
0 }`; `docs/state.md`, `docs/decisions.md`, this file). 074 (read-only) may be running in a session of its own.
The live World at 15:12 UTC on 12-02: gold 28,170; Greater Health ×8, Health Splash ×609, Health Boost ×232; one
aura rune; no Enchanted Potion yet (Third's trip is next after its cooking); First 46, Fifth 46, Fourth 31. Every
proof on the live World names its copy (the newest `log` line's time, the gold, Greater Health, aura runes).

## A. The candidates
- The raid's plan in what is held is the best — by `raidBetter`, every candidate rolled on one stream at `WIN_N` — of:
  1. the held search, as now;
  2. the kit plan (`raidKit`) worn from what is held, slot by slot: its piece where the fleet holds it (worn, in a
     bag, banked, less the others' reservations), else the held search's piece for that slot; its rune where held;
     its potion where held, else off;
  3. the remembered plan (B), where it can still be worn.
- Then the candidates are crossed: a member's whole set from another candidate, then slot by slot among the
  candidates' pieces, runes and potions — one change at a time, kept when better, in passes until none is (four at
  most).
- The `"runes"` mode (070's rule) asks a rune only where no candidate passes at the floor.
- The why names where the plan came from: "(the held search)", "(the kit's sets)", "(kept since 14:05Z)",
  "(crossed)".

## B. The plan is remembered
- An admitted raid plan — each member's slots, rune and potions, its p, its damage a won fight, the time — is kept
  in the planner's storage, one a raid. It is a candidate at every solve.
- It stays the plan while it can be worn, unless another candidate is better by a margin (`RAID_KEEP`: 3% of the
  damage a second) or it has fallen under the floor: between two decisions of a window the party does not change
  its sets.
- A plan that can no longer be worn (a piece gone, a rune sold, a level) is dropped and said so once.

## C. The same for a boss, if it is the same path
- A boss's party plan takes the same candidates (its kit plan worn from what is held, the remembered plan). If that
  is another code path or changes a recorded boss plan beyond its why, say so and leave it: the raid is this task.

## Rules
- `stage.json` is the planning chat's: not edited; the proofs use a scratch copy.
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further).
- The solve stays one a World (the memo). Report its seconds before and after; if A's crossing costs more than a
  decision can pay, bound it and say how.
- If the flips come from the ranking's noise and not from the starts (show which), fix that first: more rolls for
  the ranking or the same stream for every candidate.

## The proof
1. **The table of small changes**, on the live copy: rows — the bank as it stands; Fourth's two Royal Skeleton
   Rings banked; the stage's four boosts laid in; Greater Health ×8 and ×60; 13 Enchanted Potions laid in. Columns —
   one aura rune and two. Each cell: 073's p, then this task's p, the damage a won fight, where the plan came from.
   Wanted: no cell under its best candidate; with two runes and 60 Greater Health every row at 95% or more and on
   the same sets wherever the pieces those sets wear are held.
2. Checks, red before the change (show it): a fixture where the held search is under the floor and the kit's sets
   are held — the raid passes on them and asks no rune; the remembered plan kept across a second decision on a
   slightly changed bank; a remembered plan whose piece is gone — dropped, said once; a candidate better by less
   than the margin does not replace it; `"runes"` asks nothing where a candidate passes.
3. The live plan lines from a zero-call scratch service on the live World (the copy named) with the scratch stage:
   the fighters' whys today (what the raid waits for, if anything); with the second aura rune laid in; with a
   window assumed open, 13 Enchanted Potions and 60 Greater Health: p, the damage, each member's set, rune and
   take, where the plan came from.
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/party.md`,
   `docs/arch/checks-party.md`, `docs/arch/sync.md` or wherever the planner's storage is listed, `docs/journal.md`
   if a record changes; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they differ
   from `HEAD`), then `075: the raid's plan holds` (this task with it).

## Report
`tasks/075-raid-plan-holds.report.md`, **at most 50 lines**: Summary (where the flips came from; A to C as built, or
where it stopped; the table; the solve's seconds; the checks red and green; the gate's line; **restart needed:
yes**) · Decisions for Alex · How Alex verifies (after the restart: the fighters' why no longer "waits" for a rune
the plan does not wear; Thursday 20:45: "the raid's pull", the plan's line and where it came from) · Files.
