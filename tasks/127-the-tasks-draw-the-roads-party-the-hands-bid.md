# 127 — The tasks' draw, the road's party, the hands' bid: three small repairs before the holidays

**Small and safe: the service runs unattended from 12-24 for days. What turns out bigger than it reads here is left out and
said. An engine change: a restart (Alex's), not inside 20:30–22:15 UTC on 12-24 (the raid's window).**

Read first: `docs/arch/planner/tasks.md` (Cancel, the draw), `docs/arch/planner/bids.md`, `docs/arch/outlook.md`,
`docs/arch/planner/farm.md`, `docs/digest.md` (nothing asked); `tasks/125-the-farm-and-the-potions-raw.report.md` (F.1).

## Why
- **The fighters' tasks are tasks_coins_fan's** (5 points, 1,000 tasks): 618 on 12-20, 627, 638, **660 on 12-23 00:00 UTC**
  — 22 on 12-22, so ~15 days for the 340 left. The digest calls the same hours "moved nothing asked" (First 9.9 h, Fifth
  9.3 h on 12-22, both flagged).
- **First holds long tasks it should give back.** 12-22 00:31: "cancels task 0 of 219 Baby Red Dragon for a coin (245.4 h
  left, **a fresh draw 43.7 h** + a coin 0.5 h)"; the same day Fifth's "a fresh draw 1.0 h". `tasks.ts drawHours` is the plain mean
  over the pool, and a monster First is admitted to at hundreds of hours of potions pulls it to 43.7, though such a draw is
  cancelled again for a coin. So First worked (hours run, 12-22 → 12-23): Orc ×298 4.4, Bat ×232 3.6, Orc ×229 2.8
  — and since 12-23 09:34 Cultist Alchemist ×368 at 95 s a win, ~9.7 h; its short ones ran 0.35–0.65 h (Red
  Slime, Wolf, Chicken, Vampire).
- **The live outlook dies.** Of the 8 runs from 12-22 00:00 to 12-23 10:33 four were killed at 90 minutes, four took 62–88. 125's
  profile: `partyChoice` 81% — the road's `partyRune` → `partyWants` solving every capped fighter's party at each step 52%,
  `farmPotions` 29%. The same calls sit in the live decision (`party.ts reservesOf` → `partyWants`): 126 measured 28–44 s
  for a cold one, the event loop blocked all the while.
- **The Marauder Hand's bid flickers.** 12-23 09:34–09:59 UTC: seven bids (4 at 150) laid and six taken back, one every
  12–60 s where one hero decided twice in a row (Second 09:44:43 bid, :57 taken back "the need has closed — 0 held", 45:10
  bid; Third the same from 09:56), until the flap brake; 10:43 taken back again. It alternates: without the bid the need is
  there, with it the need is gone. A lead, not a conclusion: the bid itself (its order, its 600 gold locked) is in the
  loop. 12-22 had two such pairs.

## Where this starts
The top of `origin/rework` — name it (the live run `fm0t`, up 12-23 11:04 UTC, `e55ccda` with the chat's repair below).
The working tree holds the planning chat's files (this task, `docs/state.md`) and **the chat's repair in `scripts/serve.mjs hung()`**:
a service that died by itself during the look cleared `hang`, and the write to null ended the supervisor. Read it, commit
it apart as `126: the supervisor outlives a hung service that dies by itself`.

## The change
- **A. A fresh draw's hours count that a bad draw is given back** (`tasks.ts drawHours`): the V with V = mean over the pool of
  min(its hours, a coin's hours + V), a task not admitted to counted as given back — as the rule already gives them back.
  `cancelOf`'s rule stays: hours left > V + a coin. (The chat's rough figure for First: V ~1 h, given back above ~1.5 h.)
  - One reading for the live service and the forward model. The coins: `COIN_FLOOR` and the coins the needs ask hold for
    a fighter's cancel as for a worker's (125 D), so the draws never eat the Enchanted Rune's; a line says so when that
    keeps a long task. A capped fighter needs no count a day unless you find a loop.
  - Say, on the copy: each fighter's V before and after, which of the 38 monsters it gives back, the tasks a day expected, and
    the date of tasks_coins_fan at that rate.
- **B. The road's party once.** While the stage's runes are held and no plan wants an unlisted one, `partyWants` solves nothing it
  need not; `farmPotions` and the farm share one choice a World. The answer stays the same: where a World's answer is
  reused, name what it depends on. Aim: 21 days under 60 minutes alone, judged from a short road.
- **C. The bid stands.** Find why the need closes while the bid stands (the World of a bid just laid against the same World without
  it, the five decisions' needs side by side) and repair it there: a standing bid of a need still open is neither taken back
  nor laid again. A need that truly closes takes it back once, as now. Look whether `star_dust` and the other codes of `bids`
  share it.
- **D. The digest**: a task's hours are `asked` while tasks_coins_fan (an achievement whose objective is tasks done) is
  open. The past days' rows are not rebuilt.

## Rules
- **No request to the game.** The live World from a copy of `.ammo/storage.db` and its `-wal` in `D:\Temp\ammo-127` (never
  opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end. `stage.json` and the stored
  config are not edited.
- The live service is not stopped, restarted or debugged; nothing of a test uses port 5173.
- **No whole-road run**: B is measured on 2–3 days, before and after, with nothing else running; the live outlook gives the
  rest. The checks stay below normal priority.
- Not here (task 128, after the holidays): 124's D (a capped fighter's three artifact slots), the Empress's search (E6), a paid leaf
  whose pieces wait for a closed source (125 F.2).

## The proof
1. A: a check, red before, green after — a pool with one 245-h monster leaves V near the short tasks'; a 9-h task is
   given back, a 1-h one kept; no cancel under the coins kept; two decisions in a row do not cancel twice. The five
   decisions on the copy.
2. B: the short road's lines equal to the start's commit's (outside what A moves: compare with A off), its minutes before and
   after; one cold live decision's seconds before and after.
3. C: a scenario on the fake, red before — a bid laid, the same hero deciding again, the bid stands; the need closed for good,
   the bid taken back once.
4. `s9-decisions.mts --compare`: B, C and D move no row; A's rows named with their reason.
5. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: the files of "Read first" that change;
   `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes`, the supervisor's, `127: the tasks' draw, the road's
   party, the hands' bid`.

## Report
`tasks/127-the-tasks-draw-the-roads-party-the-hands-bid.report.md`, **at most 30 lines**: Summary (A with its numbers, B's minutes,
C's cause and repair, D; **restart needed: yes — Ctrl+C, then Enter in the console; not inside 20:30–22:15 UTC on 12-24**) ·
Decisions for Alex (none is expected) · How Alex verifies · Files. Its row in `docs/tasks.md`.
