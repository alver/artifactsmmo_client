# 068 — The party at today's levels: which boss pays, with whom, and what it takes (read-only)

Read first: `docs/arch/planner/party.md` (the rules as read, the kit, the tables), `tasks/042-party-kit.report.md`
(the table of 11-28, what was left: B, C, E), `tasks/039c-party-step.report.md`, `tasks/067-xp-a-second.report.md`
(A), `docs/season-plan.md` (§ 4, "From about 36 the board does not level alone"; § 8, package 1),
`docs/decisions.md` ("The party and bosses").

## Why
The fighters' XP an hour is the stage's clock, and alone it has no more to give: 067 measured that no wisdom piece
pays (stopped at its A), First is admitted at two monsters that pay it XP, and the day's digest has First at 2.8k
and Fifth at 3.4k XP an hour. The board levels in parties from about 36 (the plan's § 4: the lich 8.8–9.2k an hour a
member, the goblin priestess 10.3–11.5k, Rosenblood 12.5–25.8k), and at 47–49 a tenth of its fight hours stand at
Rosenblood. 43 points stand behind the bosses and their drops.
Alex parked the party on 11-28 — 042's table was a trio at 29–36, short of pieces, with potions the bottleneck at
alchemy 37 — and takes the question again when the fighters reach 46–47. They are 44 and 43 now, Second 34, Third and
Fourth 30, alchemy 45. The planning chat needs today's table to put that question with numbers. Nothing is built.

## A. The table today
`scripts/party-kit.mts` and `scripts/party.mts` on the live World (taken as 053–055 took it), `stage.json` as it is:
- the parties: the pair (First, Fifth) and the trio with Second, with Third and with Fourth — at their levels now,
  and with the fighters at 45, 46, 48 and 50 (the third as it is and three and six levels on: it is carried);
- the bosses: the lich, the goblin priestess, Rosenblood, the duskworm;
- a cell: the rolled win rate against the floor, the turns, each member's XP an hour there (the party's average level
  rounded down, its own wisdom, over the party's cycle), the potions a win by kind, the share of wins a member falls
  in; beside it each member's own pick alone today, forecast and measured (the digest's XP an hour).

## B. What it takes
- The kit: the runes (gold, who sells them, what the bank holds after the floor and the expansion's 112,000).
- The pieces each member lacks for its set, with 065's hand-over counted and `gear.ts makeHours` on one bill.
- The potions: a win's potions against the bank's stock, and what one brewer makes an hour at alchemy 45 (which of
  them it brews now that 042 could not) — party-hours a brewer-hour, and the plants' hours behind it.
- The way in: each boss's tile, its key or toll, the keys held (the lich's tomb keys), the food a win.

## C. The windows
On the 6-day road from the live World, for each boss and party of A that passes the floor: from when to when it pays
XP (the average level's rule), the XP each member gains in that window against fighting alone, each fighter's 45, 46
and 50 with and without it, the third member's combat level at the window's end, and the points on the way
(lich_please, life_lover, take_her_down, Rosenblood's kill and its book).

## D. What it costs the fleet
- The third member's lanes while it stands in the party: for Second (woodcutting, weaponcrafting), Third (the
  kitchen, fishing, gearcrafting — the fighters' food and the wall's gearcrafting 35) and Fourth (mining,
  jewelrycrafting), the hours an XP-hour of the party takes from each, and what stops meanwhile.
- The brewer's hours (B) and the workers' hours for the pieces.

## E. The proposal
One road, or "not yet" with the level it waits for: which boss, from when, with whom; the kit to buy and its gold;
what `stage.json` must list and whose role changes; what of 042's B, C and E must be built first, with its size; and
what one live party fight would settle (the unread rules of `party.md`).

## Rules
- Read-only: nothing under `src/`, `scripts/`, `docs/arch/` or `stage.json` changes; scratch goes to
  `D:\Temp\ammo-068`. A new table script, if the two cannot answer A, is kept in scratch and named in the report.
- The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp` (never opened in place;
  `ammo:v1:token` never printed, logged or copied further), or a zero-call scratch service on it. No request to the
  game; its public documentation may be read.
- A number the engine cannot give is named as missing; an estimate says that it is one.

## Report
`tasks/068-party-today.report.md`, **at most 70 lines**, the tables in it: Summary (the best party a boss today,
its XP an hour against alone, what it takes, **no restart**) · A to D · E · Decisions for Alex · How Alex verifies ·
Files. Its row in `docs/tasks.md`. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning
chat's files where they differ from `HEAD`, and the untracked `tasks/062-bank-cleanup.md` and
`tasks/063-full-bank-trainings.md`), then `068: the party at today's levels` (this task, the report, the row).
