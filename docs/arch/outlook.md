# The outlook

## What it is
- The live World played forward off the service's thread, so the page shows the road ahead: what waits, the needs, each
  character's next steps, the points and levels by day (task 019).
- One pure function plays it, `road.ts road(world, running, until, emit, n, core)`: the service's child, `npm run outlook` and
  the checks call it.
- The core that decides is a parameter (S10-07): a `Core` (`types.ts`: a name and a World in, a `Ranking` out), season 9's
  `decide.ts rank` by default; `road` hands it to `forward`. `road.ts CORES` names the cores (`s9` alone today) and
  `coreOf(name)` finds one: the service's `stage.json` `engine`, the child's, `npm run outlook -- --core <name>` and
  `scripts/season/day0.mts --core <name>` take a name.
- A run is exact: the same World gives the same road in any process, whatever was solved before (the solve cache,
  `docs/arch/fight.md`; `check-road`).

## The road
- The steps in flight are part of the start (`road.ts leftOf`: the units less the units done, the hours pro rata), given
  to `forward.ts forward` as its `seed`, so such a character's step ends first, at its estimate.
- A character starts where it stands; behind a paid way it decides as at its bank, as in play (`reach.ts homed`), and a
  tolled step's character is put at the bank its round trip starts from — where play's next reset takes it; with a bank
  behind an achievement open on the step's side (the island's) it stays there, the way back's fare in its pocket.
- It spends by `config.goldDay`, a UTC day at a time: the day's sum starts from the World's (`spentDay`) and takes each
  step's fares at its end and a rune's price (`docs/arch/planner/gold.md`).
- The World is made the forward model's (below); a character that is off is not played: no decision, no step, its gear
  stays on it.
- It emits `waiting` and `needs` first, `next` once it is whole, a `day` line a simulated UTC day as the road passes
  it, and `done` last (`road.ts RoadLine`).
- `waiting`: `forward.ts waitingOf` of the start World — a gate on an achievement first ("waits for clean_the_lab (0 of
  100)"), then the fare; an event behind a fare whose paid way has members (`events.ts possibleMembers(…, true)`) its spawn
  ("waits for Attacking The Island (a spawn every ~43 h; 0 of 50)"), else the layer, and the rest; with no gate, "in reach" where somebody that is on does its work by the
  deadline, else "does not fit".
- `needs`: `needs.ts needsOf` on the start World — every open need of the fighters' road (gear work (a), the road's
  consumables), every listed piece a work asks for a wearer (the fighters at the cap have no road of levels) and every
  tool, the ones nobody works on first.
- A need's row: what, for whom, what it gives (H0, H1, G and the points as the why says them), the craft level it waits
  for (skill, crafter, its level against the one asked), who works on it now.
- Its materials short: on the bank shared from the best parent down in `supply.ts supplyNeeds`' order, each with its
  source (kill, gather, craft, buy, tasks) and who may do it.
- A need that throws gives `needs: []` with its `error`, never a lost road.
- `next`: three steps per character, each with the text its queue item would carry (`road.ts stepText`), once every
  character that is on has three (at the end otherwise).
- `day`: the points, and per character its combat and eight skills' levels at the day's end in `road.ts LEVEL_KEYS`'
  order.
- `done`: the completions, the points at the start, at the end and by day (each day with its levels), the seconds and
  the steps played.
- `done` also holds `start` (the levels at the start), `made` (every `gear:` craft step that ended: when, the piece or
  tool, how many, for whom, by whom), `picks` (each fighter's XP pick, `Step.reason.rule` `xp-pick`, and each change of
  its monster) and `crafters` (the gear crafts' crafters).

## The forward model
- `forward.ts forward` plays the core (`rank`'s `.step` unless another is given) and `forward.ts advance` to a time, by the estimates: it wears sets, banks drops
  and crafts (a run's XP in the craft set's wisdom, `docs/arch/planner/training.md`), and makes gear; each decision's stocks — the events' and a monster's always up, its hunter with it (`consumables.ts stocksOf`) — are the next World's `stocks`
  (`docs/arch/planner/events.md`).
- The road's World has the bags banked and no bank slots (no tidy step, no expansion), no market, no cut, no offerings
  and no merchants' purchases; the page's needs keep the live merchants.
- How it plays a fight, a party and an event is told in `docs/arch/fight.md`, `docs/arch/planner/party.md` and
  `docs/arch/planner/events.md`.

## The child
- `src/server/outlook-run.ts` reads `{ world, running, until, engine }` on stdin (`engine`: the core `stage.json` names,
  sent by `state/outlook.ts`; absent or no core, s9), loads the catalog and the atlas from
  `public/data/` as the service does, writes one JSON line per road line and exits 0 after `done`.
- It exits 2 when stdin closes before the document is whole, 1 on anything else (a catalog file it cannot read), and at
  once when its parent is gone.
- It imports nothing of `src/state/`, opens no storage (a store that keeps nothing stands in for `localStorage`), writes
  no file and makes no request (its `fetch` rejects).
- `src/server/main.ts` starts it with a 1 GB heap (`--max-old-space-size=1024`: a run's peak is mostly garbage, task
  021), below normal priority, and kills it when the service exits.

## The service's side
- `src/state/outlook.ts` holds the `outlook` signal, in `SYNCED`, persisted under its own key `ammo:v1:outlook`
  (hydrated before its persisting effect); a run that was on when the service stopped is gone with it.
- It holds the state (`idle`, `running`, `failed` with its error), the last day line while running, `waiting`, `needs`
  and `next` of the newest run, and the last whole road (`outlook.ts OutlookRoad`), replaced only when a run ends.
- The last whole road: its points at the start and expected at the end, completions, days with levels, made pieces,
  picks, crafters, seconds, steps and the service's commit.
- It never spawns: `src/server/main.ts` injects the runner (`outlook.ts setOutlookRunner`), the harness a fake or none;
  with no runner there is no outlook and no line about it.
- A run plays to the deadline or `outlook.ts HORIZON_DAYS` days from now, the sooner (0: to the deadline; its value is
  tabled in `docs/arch/planner/core.md`).
- A run starts only while a character is owned and the achievements are read.
- `BOOT_MS`: two minutes after a boot's first achievements read.
- `EVERY_MS`: three hours after the last run ended or failed; it skips while a run is on.
- `CONFIG_MS`: 30 s after a change of the planner's config (any key) or of `stage.json`, killing a running child.
- `outlook.ts refreshOutlook`: a run now, at most once a minute (`ASK_MS`), killing a running child — the Roadmap's ↻ until task 109,
  called by nothing now.
- One child at a time; a run not ended after `KILL_MS` 90 minutes is killed and counts as failed.
- It can fail freely: a child that cannot start, dies, hangs or prints a line that is not the road's costs one raw line
  (`outlook: failed — …`), an `outlook` journal record and `failed` on the page; the last road stays, and nothing in
  play waits for it.
- Every ended run is an `outlook` record (`docs/journal.md`); `logs/status.json` carries `outlook` (the last road's
  World time, expected points, seconds and the state).
- The Stage card reads the newest run's needs (`stage.ts setStageNeeds`).

## `npm run outlook`
- `scripts/outlook.mts [--world <file>] [--days N] [--json]`: a day's snapshot (the newest under `logs/world/` by
  default: its `world` and its planner's `current`) played to the deadline or N days by `road`.
- It plays this code's `DEFAULTS` under the snapshot's config patch: what the service plays on that World after a
  restart.
- It prints the season line (points now, expected at the end, the badges crossed), the run's seconds and peak memory,
  the next steps per character, the open achievements by what they wait for, and the road.
- `--json` prints the road's lines as they come; it starts no child, needs no service and writes no file.

## The gate (`npm run plan -- gate`)
- `scripts/season/plan.mts gate`: a stage file played before it is live, beside the file in force (S10-21; the design is
  `docs/season10/plan-file.md` B 6). It writes nothing but under `--out` (the temp dir's `plan-gate`).
- `--new <file>` and `--old <file>`, `none` for no file. With no `--old`: no file from day 0, the snapshot's own stages and
  budget from a snapshot. A file with no `v` may be either side.
- `--day0` (`--shape`, `defaults` when left out) plays each side as `day0.mts --stage` does, a day0.mts child a side
  (`--world` names the snapshot whose catalog side it keeps). Else `--world <snapshot>` plays as `npm run outlook` does,
  the World's `stages` and `budget` swapped for the file's, a `play` child a side with a watch on `forward` (the levels'
  changes). `--world` is the live folder's newest snapshot when left out; `--days`: 28 from day 0, 7 from a snapshot.
- The two sides play at once under the machine's heavy lock. `--old-run`/`--new-run <dir>`: a finished run stands for that
  side (a day-0 run's `--out`, or a side's `world.json`); with both, nothing is played.
- The terms: the new file is refused when, at the horizon's end, its points are fewer or a fighter's
  combat level is lower; or when a fighter's milestone (combat 5, 10, … 50) that the old file reaches inside the horizon
  comes more than a day later, or never. A worker's milestones are marked the same and refuse nothing.
- It prints every hero with its role: the day of each milestone either side reaches inside the horizon (old·new, day 1 the
  play's first), its level at the end, ✗ where a term is met; the points; then `accepted` or `refused: First's 20 never
  for 3.8; …`, every term met. Exit 0, 1; 2 for an error (a side that does not play, a run cut or stopped). `check-plan-gate`
  holds the terms.

## The applier (`npm run plan -- apply`)
- `scripts/season/plan.mts apply` (S10-23; the candidate and its writer in `scripts/season/apply.mts`): the book's
  `<dataset>/book/next-stage.json` (`scripts/board/README.md`) put into a `"v": 2` stage file through the gate. `--file` (the project's
  `stage.json`), `--stage` (the live board's newest season's, `season.mjs dataDir`), `--world` (the newest snapshot), `--out`
  (the temp dir's `plan-apply`: the candidate, the gate's print and runs), `--log`, `--write`. With no `--write` nothing but
  `--out` and a given `--log` is written. A file with no `"v": 2` is refused in one line, exit 2.
- The candidate, pure on the file's text, the book and the World (`until` read by `stage.ts reached`, worded by `view.ts
  untilText`):
  1. every line and stage whose `until` has come leaves the file, named with its `until` as the view words it — the latch: a
     `held` count that falls later brings nothing back;
  2. the book's stage in v2 words: `name` "to N", `from` "book <built>", `until` `{ "level": N }`, and its `crafts`, `gathering`,
     `pieces`, `achievements` and `train` as the book gives them;
  3. its place — a stage's milestone is a level `until`'s N (not a skill's); a stage whose `from` begins with "book" is the
     book's, any other the chat's. Nothing is put on "no row" (`milestone` null), "behind" (the stage in force's N above the
     book's) or "chat over book: <name>" (the stage in force, or the stage holding N, is the chat's). Else the book's stage
     holding N is replaced when one of the five fields differs (an empty map or `pieces` list reads as none), else left ("the
     same"); where no stage holds N it goes before the first stage of a higher N, or at the end;
  4. the rest as written: the file's text is edited in place, so the top's fields, every line and every stage kept keep their
     bytes and the keys' order; a new stage is a field a line in the file's indent; CRLF is written LF.
- Nothing ended and nothing put: one line, exit 0, no play. Only what ended: no play, written with `--write`.
- Else the gate, a child: `gate --old <file> --new <candidate> --world <snapshot> --days 7`. Accepted (exit 0) with
  `--write`: the file written whole (a temp file beside it, then a rename). Refused: nothing written, exit 1; the gate's error:
  exit 2.
- The log, a JSON line an apply: `{ t, file, snapshot, built, milestone, taken, put | replaced | left, verdict, written,
  sha256: [before, after] }` — to `--log`, else with `--write` to the file's project's `logs/plan/applied.jsonl`.
  `check-plan-apply` holds the rules.

## The step's reason
- `Step.reason` (`types.ts Reason`) is built in `decide.ts rank` beside the why; the why stays the one string of record,
  to the letter (`check-onepage`).
- Its parts: the role; the rule of the role's order that took the step (`decide.ts ORDER`, told in
  `docs/arch/planner/order.md`); the goal ("combat 27 → 50", "Steel Axe ×1", "weaponcrafting 22 → 30"); for whom.
- Why this one: the points and hours, the rate, the win rate and seconds a win, what it saves.
- The limits: `fightTake`'s note in clauses (the potions and food from the bank, a bag cap, why it rests), a toll, a
  task visit.
- `next`: the three candidates that ranked next by today's scoring, the step's own target left out — fit first, then
  points per hour; the role's order is not replayed — each with its text, its score and whether it fits.
- The hero card's Why shows it (`docs/arch/ui.md`); the road's `picks` read its rule.
