# The checks: the journal, the files, the boot

The scenarios of the journal's records (`docs/journal.md`), the files the service writes and the boot; how they run:
`docs/arch/scenarios.md`.

- `journal-step` — a gather step and a kill step: a `step` and an `end` record each, the meter's groups summing to the
  wall seconds; what was withdrawn, drunk, eaten and banked.
- `journal-block` — a step that ends empty and one that pauses: each `end` says how, a `block` each, a `pause` record.
- `journal-interrupt` — an interrupt inside a step: `int` and `int-end` with its own meter; the `end` holds only its
  own.
- `journal-restart` — a restart mid-step: the second `boot` names the re-attached step; its `end` is partial.
- `journal-tick` — a 40-minute step writes two `tick` records; killed at minute 35 and ended after the boot, its partial end
  and the first run's last tick sum to its fights within one action (`journal-read.mts withTicks`).
- `journal-spin` — a withdraw and a deposit repeated 30 times: one `spin`, one raw line, the loop not stopped; a gather
  between the pairs writes none.
- `journal-stage-list` — `stage.json` read again: the same file writes nothing, one code added writes one `stage` record
  with `field` and that code, a number set `from` → `to`.
- `journal-held` — gold-day's island: every decision of the day refuses the palms, one `held` (`goldDay`) a UTC day.
- `journal-files` — across an hour's and a day's turn: lines and records in their own hour's and day's files, the day's
  World snapshot once a day (a World built from it alone decides), the status rewritten whole every minute.
- `leaders-daily` — the leaders' read once a UTC day at 12:22, its requests without a token, one at a time and spaced,
  the bodies byte for byte, one `leaders` record; a restart does not read twice; a 429 or a 503 ends the day's read.
- `outlook-service` — the outlook's service side with a fake runner: the road lands on the signal, in the journal and
  the status; a config change kills the child and starts another 30 s later; a failing child leaves the last road; ↻ at
  most once a minute; a restart shows the stored road.
- `cleanup-boot` — what deleted features stored is dropped at boot, a raw line each; the planner's step re-attaches; a
  kept item of a character that is off runs to its end.
- `planner-defect-target` — the Ore Digger's weight throws (injected) in its scoring alone: the decision is taken without it,
  one `defect` record (target, stack) and raw line, none more within the hour.
- `planner-defect-fallback` — the deadline throws (injected): every decision throws whole; Pia gathers, Ben (a fighter) works
  its monsters task, each why "fallback after a defect: …", one `defect` a hero, no `nostep`.
- `planner-timer-throw` — the expansion cap throws (injected) in the bank's check at the boot and each heartbeat: one `server`
  "timer the bank's check" in the hour, nothing uncaught; the heartbeat's claim check after it claims a reward.
- `planner-wedge` — two heroes behind crafts that wait, the game answering: at 20 minutes one `wedge` record and the exit 4,
  once. `planner-wedge-waits` — a hero in `noslot` bank waits, no action for 30 minutes: no wedge, no exit.
- `boot-bank-read-fails` — a restart whose `/my/bank/items` read fails: the stored bank is kept, a raw line says so,
  and the planner's first step is the one it took on the bank read before.
