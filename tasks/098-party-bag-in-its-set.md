# 098 — A party's bag is counted in the set it fights in

**Small and dated: one count moved, the take kept off a full bag, their check. The raid's window of 12-08 was lost
to it (0 fights). The next window is 12-10, 21:00 UTC (the pull 20:45); Alex is away 12-10 → 12-14 and nobody
watches it. Run it on 12-09; the restart is due before 12-10 20:30 UTC. Nothing else is touched: no refactor, no
second repair riding along.**

Read first: `docs/arch/planner/party.md` (the raid's take: "the bags carry …"), `docs/arch/runner.md` (a fight
item's take; `runParty`), `docs/arch/checks-party.md`, `tasks/082-raid-potions-a-proc.report.md` (B: a take past a
stack rides in the bag).

## Why
What happened, 12-08 (`logs/raw/2026-12-08/20.log`, `logs/journal/2026-12-08.jsonl`):
- 20:50:48 the pull. The plan: "the bags carry 11 fights (Fourth: 101 worn + 202 in a bag of 207)". 207 is
  Fourth's `inventory_max_items` as he stood, in his mining set.
- His raid set holds the Obsidian Battleaxe: `inventory_space` −25 (`public/data/items.json`; the obsidian
  helmet, armor and legs carry the same, the mesh pieces −10). Worn, his bag is 182.
- 20:52:52 the take's withdrawal, capped by the free space (`queue.ts`, the `take` loop:
  `Math.min(short, banked, freeSpace(ch))`): 182 Health Splash Potion. The bag is exactly full; his Enchanted
  Potion (the way in) no longer fits.
- 20:52:55 `runParty` (`queue.ts`: `invCount(ch) >= ch.inventory_max_items`): "the party vs Pixie ends: Fourth's
  bag is full". Every member's item ended; each step "ended empty": Fourth and First blocked 6 h, the third strike
  blocked the raid for everyone until 00:00. First had already drunk one Enchanted Potion.
- The window ran 21:00 → 21:20:58 (the server's) with no fight of ours. 12-05 and 12-06 gave 9 and 8 fights, 21
  and 18 coins, 3 bags each.
- 12-06 wore the same axe: "176 in a bag of 205" — really 180, passed by 4 units. 12-05 wore the Death Knight
  Sword. So an 11-fight plan breaks and a 10-fight plan passes: the window of 12-10 is a coin toss.

The cause: `party.ts` sizes what rides in a bag with `c.inventory_max_items` of the character as it stands when the
step is decided (the raid: `foodOf`, the `while` that cuts the fights, the "in a bag of" line; the boss party: the
food's half), not in the set the plan gives it.

## Where this starts
The top of `origin/rework`: 097's commit (`23dcbac`) — name it. The working tree holds the planning chat's files
(this task, `docs/state.md`).

## The change
**A — the bag in the plan's set (`party.ts`).** One helper: a member's bag in a set = its `inventory_max_items`
− the `inventory_space` of the pieces it wears now + the `inventory_space` of the pieces the plan gives it (a slot
the plan leaves alone counts as worn). Every place a party's take is sized reads it instead of
`c.inventory_max_items`: the raid's `foodOf`, its `while` and its line, the boss party's food. The line says the
bag in the set ("… + 176 in a bag of 182"). A set without such a piece: every number and line as on the start's
commit.

**B — a take never fills the bag (`queue.ts`, the `take` loop).** The withdrawal keeps the room the planner keeps
(`party.ts`: one unit, and the drops' room where it keeps it) instead of taking the whole free space; and what a
member cannot fight without — its way in and back (a teleport), its key — is withdrawn before the potions that ride
past a stack. A bag short of the plan then costs the last potions of the surplus, never the entry or the party.
`runParty`'s full-bag end stays as it is (it is the drops' rule); after A and B a take alone cannot reach it.

**C — the reason is kept.** A party ended with a reason (`it.ended`) writes it into its members' `end` records
and their block's why ("ended empty: Fourth's bag is full"), as `skipReason` does for a skipped item. No rule
changes: the blocks and strikes are as today.

Not in this task: retrying a raid's step inside its window (a retry can drink a teleport a try — its own
question); the 6 h block of an empty raid step; anything in `bank.ts`, `market.ts`, `stage.json`.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- The raid is otherwise not changed: its party, sets, kit, way in and pull read the same on the start's commit and
  on this task's wherever no worn piece cuts a bag.
- Nothing heavy runs between 20:30 and 22:15 UTC on 12-10.

## The proof
1. `check-party`, new cases, red before the change (show it):
   - 12-08's pull rebuilt from the journal's and the raw log's numbers: Fourth standing in his mining set
     (`inventory_max_items` 207), the raid's set with the Obsidian Battleaxe, the kit's stock as banked — the take's
     bag part plus the food is at most 182 less the room kept; the line reads "in a bag of 182"; the fights are cut
     to what that bag carries;
   - the same World with a raid weapon that cuts nothing: every number as on the start's commit;
   - a member already wearing its raid set when the step is decided: the bag is not cut twice;
   - the executor: a take larger than the free space (the plan made on the start's commit) — the way in is in the
     bag, the room is kept, `runParty` does not end on "bag is full", the party walks in;
   - C: a party ended with a reason — the `end` record and the block's why carry it.
2. The live lines from a zero-call scratch service on the copy: the raid's plan for 12-10 as the service would make
   it now — the members, each set, each take, Fourth's "in a bag of" line; said beside the same on the start's
   commit.
3. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/party.md`, `docs/arch/runner.md`, `docs/arch/checks-party.md`,
   `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `098: a party's bag is counted in the set it fights in`.

## Report
`tasks/098-party-bag-in-its-set.report.md`, **at most 25 lines**: Summary (what was built; the checks red and
green; the live lines — the raid's plan of 12-10 before and after; the gate's line; **restart needed: yes — on
12-09, at the latest before 12-10 20:30 UTC, not inside the raid's window**) · Decisions for Alex (none is
expected) · How Alex verifies (after the restart nothing shows until the pull; 12-10 20:45 UTC the raid's step:
"… in a bag of 18x", then fights; afterwards the journal's `raid` record of the window with fights above 0 — the
chat reads it on 12-14) · Files.
