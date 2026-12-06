# 088 — At the cap the workers go to a training's spawn beside the fighters

**After 087. Small: one rule of `eventMembers`, its line, its checks. Dated by chance only — the next Bandit Camp
or Portal (Demon); the raid's windows (12-06, 12-08, 12-10, 21:00 UTC) are not touched.**

Read first: `docs/arch/planner/events.md` ("The demand", "Who can ever be a member", "The members of a live
spawn", "One stock for a member's take"), `docs/arch/planner/order.md` (the hunter's rule), `docs/arch/checks-cap.md`,
`tasks/078-the-caps-hours.report.md`, `tasks/064-crafts-roads.report.md` (C: a spawn's kills, measured),
`logs/journal/2026-12-02.jsonl` → `2026-12-06.jsonl` (the `event`, `int-end` and weaponcrafting `end` records),
`logs/raw/2026-12-06/09.log` and `10.log`.

## Why
- **weaponcrafting stands at 36 since 12-04 16:30 UTC** (the journal): 14.7k XP on 12-02, 32.1k on 12-03, 50.6k on
  12-04 — the Elderwood Staff (Lizard Skin, the Bandit Camp) and the Gold Sword (Demon Horn, the Portal) — then
  10.5k on 12-05 and 3.4k to 09:00 on 12-06: the Greater Dreadful Staff, a Jasper Crystal a run as the coins
  come (10 runs in 20 hours).
- **The events** (the journal's `event` records): Bandit Camps on 12-02 07:24, 12-03 17:11, 12-04 00:33 and 08:48;
  Portals (Demon) on 12-02 16:28 and 12-03 16:07. Then no camp for 49 hours and no Portal since. No Lizard Skin
  or Demon Horn stands on sale (`logs/market/`): other accounts' buy orders take them (task 089).
- **The camp of 12-06 09:24 UTC** (`logs/raw/2026-12-06/09.log`): the demand "388 Lizard Skin for weaponcrafting
  36 → 40 for the Mithril Sword (Elderwood Staff ×124) (3880 kills) … → 3880 kills; members: Fifth (≈158 kills in
  57 min …), First (≈115 kills …); not: Second — a worker: a fighter at the cap is admitted (the hunter), Third —
  …, Fourth — …". 273 kills planned of 3,880 asked: about 27 skins, 7 staffs, 8k XP. At that pace the gate is 14
  camps away.
- Below the cap it was the reverse (12-02 → 12-04: the three workers, ≈280–350 kills planned a spawn, the
  fighters barred). The five have never stood at a training's spawn together.
- **The board** (`logs/board/derived/summary.json`, weaponcrafting 36 → 40): a day for ShadyBliss/Shady3 (277k XP),
  br_lemes/br1 (241k), Turbofish/Dorothy (148k), Alrick00/Astrid (143k), Elaus_/Broey (140k), ront_tv/Shuckle
  (136k) — a stock laid in at the spawns by the whole fleet (064 A: 17 of 18 batch fleets stood at the demon or
  the bandit lizard in the three days before), crafted in one sitting. Donatien/Mineur, Steavi/Struff and
  Myoto/Grumpy stand at 36 since 12-01 … 12-04 as we do.
- **Alex, 12-06**: yes to all five at a training's spawn. The 75 gems are not spent on a spawn.

## Where this starts
The top of `origin/rework`: 087's commit (`40febf8`, the running service's, up 12:36 UTC 12-05) or later — name
it. The working tree holds the planning chat's files (`docs/state.md`, `docs/decisions.md`, this file and
`tasks/089-bids.md`, which is not run here).

## Found first (in the report, with the lines)
The camp of 12-06 09:24 as played: First's and Fifth's kills, skins and eyes, the minutes from the spawn to the
first kill and what they went with, against the plan line's 158 and 115; and the three workers' steps of that
hour — what each did instead and what it paid (XP, units).

## The rule
- At the cap the fighters are members first, as today (admitted, reaching, free to come).
- **Where the demand left after them is a stage training's or a listed piece's drop** (not an objective's kills
  alone, not a boss), the workers are members too, by today's own rules for a worker: the gate (an admitted win
  on the pool the members before it left), the route, `EVENT_MIN_SEC`, chosen one at a time, the most actions
  first, while the demand left exceeds what the members bring. The hunter's "no worker is a member" holds only
  where the fighters alone bring the demand.
- **A worker stays** — and the line says which and why — where it is in a party's or a raid's step; where it is a
  listed raid's member and the raid is open or opens before the spawn ends (the fighters' own guard); where the
  step it is on is dated work (the raid's kit inside its dated hours, a spawn's stock); after 22:00 UTC with its
  offering in its queue (as today).
- Its set, food and take are a member's as today (087 B: every food its loss covers; nothing cooked, fished or
  hunted for it).
- The calendars follow: a training's hours at its event (`trainRoads`, the forward model's shares, the outlook)
  count the same members.
- The line: "members: Fifth (≈158 kills …), First (≈115 …), Second (≈… ), Fourth (≈…); not: Third — on the raid's
  kit (dated)".
- Nothing else changes: below the cap (a fighter is no member of a training's spawn), an objective's or a boss's
  spawn (the emperor: the fighters), a node's spawn (the lane's holders), two spawns at once.

## Rules
- No request to the game. The live World from a copy of `.ammo/storage.db` and its `-wal` made in `D:\Temp`
  (never opened in place; `ammo:v1:token` never printed, logged or copied further); the copy is deleted when the
  task ends.
- `stage.json` is not edited. The raid is not changed: the party, its kit, its take and its pull read the same on
  087's commit and on this task's (shown side by side on the copy).
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day: `npm run check` whole and the forward roads
  start before or after — the live service shares the machine.

## The proof
1. The check that holds the hunter's rule (`docs/arch/checks-cap.md`), red before the change (show it), on the
   live copy's World with a Bandit Camp up:
   - the demand 3,880 kills: First and Fifth, then the workers free to come, the most actions first, each with
     its kills;
   - 20 kills asked: the fighters alone, no worker ("a worker: a fighter at the cap is admitted (the hunter)");
   - Third on the raid's kit's step: it stays, the line says why; Second and Fourth go;
   - a listed raid opening before the spawn ends: its members stay (as on 087), the other workers go;
   - a cult of darkness spawn: the members as on 087;
   - a World below the cap (a fixture of 12-03): every member as on 087.
2. The live plan lines from a zero-call scratch service on the copy (named: the newest `log` line's time, the
   levels, the skins and horns banked), a Bandit Camp and a Portal (Demon) assumed up, one at a time: the
   members, their kills and takes; then each worker's next step after the spawn ends.
3. The forward model, 7 days from the copy, on 087's commit and on this task's: the day weaponcrafting stands at
   37, 38, 39, 40; the day gearcrafting stands at 40 and the platelegs are worn; the points by day; the workers'
   hours at spawns a day and what their lanes lose (woodcutting, fishing, mining XP a day).
4. The gate: `npm run typecheck`, `npm run check` whole; the reference follows: `docs/arch/planner/events.md`,
   `docs/arch/planner/order.md`, `docs/arch/checks.md`, `docs/arch/checks-cap.md`; `check-docs` green.
5. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the planning chat's files where they
   differ from `HEAD`), then `088: at the cap the workers go to a training's spawn` (this task with it).

## Report
`tasks/088-workers-at-a-spawn.report.md`, **at most 30 lines**: Summary (the camp of 12-06 as played; the rule as
built; the live lines; the 7-day roads side by side; the checks red and green; the gate's line; **restart
needed: yes — not inside a raid's window**) · Decisions for Alex · How Alex verifies (after the restart: the next
Bandit Camp's or Portal's plan line naming workers beside First and Fifth) · Files.
