# 119 — A bad answer is no outcome; the party's forecast against play (Rosenblood, the Goblin Priestess)

**After S10-04 (the top of `origin/rework`; the service runs S10-03, `f62c89d`, run `5gfc`). Two parts: A is a small
repair of the client and the executor (an engine change, a restart); B reads the party's fights against the simulator
and repairs the reading that parts, if one does. A ships whatever B finds. Its heavy runs and the restart keep out of
20:30–22:15 UTC on 12-19 (the raid's window).**

Read first: `docs/arch/sync.md` ("The API client"), `docs/arch/runner.md` (a code-0 error held), `docs/arch/fight.md`
("A loss in play", "The simulator"), `docs/arch/planner/party.md` (who the boss strikes, `simulateParty`, the verdict),
`docs/digest.md` (the outages' line), `docs/journal.md` (`loss`, `miss`, `block`, `hold`, `party`);
`tasks/111-locked-as-the-board-fights.report.md`, `tasks/112-party-at-an-event-spawn-belt-gate-priced.report.md`,
`tasks/108-farm-holds.report.md`.

## Why
- **A. The night of 12-18, 03:38–03:40 UTC** (`logs/raw/2026-12-18/03.log`): the game failed for about a minute — 20
  `network error — retry` lines (03:38:48–03:39:53), then answers of a gateway that are no JSON (`plan: achievements
  read failed — Unexpected token 'B', "Bad Gateway" is not valid JSON`, 03:40:11).
  - `client.ts apiOnce` reads such a body as `{}` (`resp.json().catch(() => ({}))`): no `error`, so `-> ok`, and `{}`
    goes back to `act()` as the action's answer.
  - In 25 s (03:39:56–03:40:21) about 225 empty answers were played as real ones, each sent again at once (no cooldown
    in the echo): Fifth `move: moved` ×102, Fourth and Third `gathering: nothing gathered` ×34 and ×26, First `rest:
    rested +0 hp` ×31, Second `move: moved` ×28 — and Fifth `fight: fight` ×4, with no result.
  - Those 4 were written as `loss` records at 1,730 of 1,805 HP within 0.7 s (`pl:src:bat_heart@Fifth#1`, fights
    28–31); the brake ended the item and blocked `kill:bat@Fifth` for 24 h, "forecast 100%, won 27 of 31" (to 12-19
    03:39:57 UTC). A brake on four losses that never were.
  - The digest of 12-18 says "game outages: none · pauses 0 · server errors 0": the minute is not seen.
- **B. Rosenblood, the farm of First, Fifth and Fourth** (the `party` records, `boss: rosenblood`):
  - 12-16, no potion, p 0.758: won 29 of 37; with Fifth's Health Splash Potions, p 0.863: won 8 of 9 — play as told.
  - 12-18 01:37–01:46 UTC, no potion, p 0.935: won 1 of 4 (a chance of about 0.1% at 0.935); braked,
    `kill:rosenblood@First|Fifth|Fourth` to 12-19 01:46 UTC.
  - Between them the sets changed (the `step` records' `wear` of 12-16 11:01 and 18:50 UTC, 12-18 01:33 UTC; the
    `block` records' `set`): on 12-18 Fifth wears a Bloodblade and the mithril set with a Healing Rune, First the
    Amulet of the Grand Master, Fourth the Jester Hat, Flying Boots, Emerald Rings and the aura rune.
  - Every turn is in the raw log (`group fight First vs rosenblood: …`, then one `Turn N:` line an event):
    `logs/raw/2026-12-16/*.log`, `logs/raw/2026-12-18/01.log`. Leads, not conclusions: on 12-16 the boss struck Fourth
    most (the hat on Fifth), on 12-18 Fifth most (the hat on Fourth) — `party.md`: the highest threat 90% of the time,
    the lowest HP 10%; a crit's Frenzy adds 60% to the boss's next own attack, crit or not (366 → a 585 crit; 244 →
    390); both Healing Auras fire; the barrier of 500 comes back at its 5th, 10th, 15th own turn (20, 39, 54); the
    losses ended with the boss at 330, 2,092 and 3,366 HP.
  - The Goblin Priestess's farm of 12-15 lost 6 of 13 at a forecast of 79% (`docs/state.md`, not repaired): the same
    question.

## Where this starts
The top of `origin/rework` — name it (S10-04's commit, or S10-03's if S10-04 committed nothing to it). The working
tree holds the planning chat's files (this task, `docs/state.md`): commit them first as `Rework notes`.

## The change
- **A.1 The client.** An answer that is not the game's JSON — a status of 500 or more whatever its body, a body that
  does not parse — is no outcome: `api()` and `getAllPages()` retry it as they retry a transport failure (the same
  wait, 2 s to 30 s, six times), then throw the code-0 `ApiError` the runner holds. Its raw line names the status and
  the body's first 40 characters. The game's own JSON errors (4xx and its codes) are read as today.
- **A.2 The echo.** `act()` folds nothing and returns nothing that lacks what every action echoes: a `cooldown` and the
  `character` (a fight: `characters` and its `fight` result). Such an answer is the code-0 error of A.1.
- **A.3 A loss is a loss the game names.** `exec.ts fightRound` writes a `loss` and counts it for the brake only on a
  fight echo whose result says so; a fight with no result is no fight — nothing written, nothing counted, nothing
  braked. The same for a party's fight (`queue.ts runParty`).
- **A.4 The digest sees it.** The outages' line counts the client's retried answers of the day from the raw log (the
  transport's and the bad answers', by status), their first and last minute, beside the `hold` records: 12-18 reads
  "… 20 network retries, N bad answers (502), 03:38–03:40" or as the code words it.
- **A.5 Say, change nothing:** which actions a retry after a lost answer can do twice (the 499 path sends the action
  again when the first had landed) and whether any spends gold or destroys items twice.
- **B.1 The reading.** Put to `combat.ts simulateParty` the Rosenblood fights of 12-16 (both p) and 12-18, and the Goblin
  Priestess's of 12-15, turn by turn from the raw log, with the sets worn and the HP each entered with. Name the first
  reading that parts from the game (whom the boss strikes, Frenzy, the auras, the barrier, the rune, a member's
  threat, damage, initiative — whatever it is). Repair it in `effects.ts` / `combat.ts`, with its line in
  `docs/arch/fight.md` or `party.md` replaced. If every reading agrees and the gap is the dice, say so with the numbers.
- **B.2 The fight-log check sees a party's fight.** If `sim/validate.ts` reads no party fight, it reads them now from
  the `party` record's fight log, so the next drift is a line, not a brake.
- **B.3 What the farm does now** on the copy's World with the repaired reading: Rosenblood's and the priestess's
  verdicts for the 12-16 and 12-18 sets, the set and potions the solve picks, whether the farm is admitted at the floor
  (0.75), and what the restart does with the two blocks of 12-18 (`planner.ts dropFloorBrakes`).

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- With the game answering as it should, every decision, record and step reads as on the start's commit (A); outside the
  reading B.1 repairs, every verdict too.

## The proof
1. Checks or scenarios, red before the change (show it), green after — on the fake:
   - a fight answered 502 with "Bad Gateway" four times, then the game: no `loss`, no `miss`, no block; the fight is
     fought once the game answers; the raw lines name the 502;
   - a move, a gathering, a rest answered 502 or `{}`: nothing folded, no unit counted, no action sent again before the
     wait; a long run of them ends in the runner's hold, as the transport's does;
   - the game's own JSON errors (a 499, a 497, a 461): as today;
   - `getAllPages()` on a 502 page: retried, then the read fails as today.
2. The digest of 12-18 rebuilt in a temp directory (`npm run digest -- --day 2026-12-18` writing outside `logs/`):
   the outages' line with the minute.
3. B.1's table: for each farm and set, the fights, play's wins, the forecast before and after the repair; the reading
   repaired with the turn that shows it.
4. B.3's answer, from a zero-call scratch service on the copy or the planner's run on the copy: the farm's lines
   beside the start's commit.
5. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/sync.md`, `docs/arch/runner.md`, `docs/arch/fight.md`,
   `docs/arch/planner/party.md`, `docs/digest.md`, `docs/journal.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`;
   `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, then `119: a bad answer is no outcome; the
   party's forecast` (B's repair its own commit if it touches the simulator).

## Report
`tasks/119-bad-answers-party-forecast.report.md`, **at most 30 lines**: Summary (A's checks red and green; the digest's
line for 12-18; A.5; B.1's table and the reading repaired, or "the dice"; B.3; the gate's line; **restart needed: yes —
not inside 20:30–22:15 UTC on 12-19**) · Decisions for Alex (none is expected) · How Alex verifies (after the restart:
the next game failure shows as retries in the raw log and the digest's outages line, no `loss` without a fight; the
farm's line "the farm: Rosenblood … wins N%" against its `party` records over the next day) · Files. Its row in
`docs/tasks.md`.
