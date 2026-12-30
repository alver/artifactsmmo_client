# S10-18 — The plan file: report

- **Start and files.** From `origin/rework` 6384dfd. New: `docs/season10/plan-file.md` (399 lines) and
  `docs/season10/plan/`: `opening.json` (56 lines) and `to-35.json` (37), each beside its `*.today.json`. No `src/`
  change committed. The trials are in `D:\Temp\s10-18`: the patched copy `eng`, the runs, `gate.mjs`, `proof-a.mjs`,
  `parse2.mts`. No request. **Restart needed: no.**
- **Proofs.** (1) `proof-a.mjs`: the 40 keys `parseStages` reads, plus `engine`, are table A's 41 rows; every named
  reader exists; 0 faults; today's parser keeps every code of the four examples (`parse2.mts`). (2) B's table gives
  each run's command, sha256 and days. (3) The gate: the Run line.
- **The six points.**
  - (1) **Prefers: held, for five fields.** The wall at 18 comes from `achievements`: "to 20" names no combat gate.
    The stop at 30 comes from `pieces`: leaving a slot with nothing listed in reach to the engine (17 lines in
    scratch) passes it.
  - (2) **The floor: changed.** It holds by construction; the second solve at each decision is dropped for the gate.
  - (3) **Ends: held**: three kinds of `until`; they cure the last stage past the cap, not a wall. (4) **Two layers:
    held**: `stages` the book's, `lines` the hand's, told apart by `from`.
  - (5) **One budget: held.** A reserve, day, piece, worth, free slots and an order. Not tried: the model has neither
    a market nor bank slots.
  - (6) **The gate: changed.** It tests every hero's milestones and the points; the 1st's next milestone alone passed
    every S10-16b file.
- **Fates of the 41 rows.** 9 as they are, 5 a preference, 12 with an until, 13 into the budget, 2 gone.
- **Runs** (`defaults`, 28 days; the 1st's days to 10·20·25·30·35, points on day 28 in brackets).
  - Today's engine repeats S10-16b's runs byte for byte: base 1.6·3.7·5.5·8.5·13 (44); v3 and v7 stop at 18 (17); v6
    and o30 stop at 30; pbase is the base. With no `achievements` lists, v3n and v4n stop at 30 (41, 42).
  - Patched: pv3 and pv4 stop at 18; pv6 reaches 35 on day 14.0; pv7 reaches 30 on day 8.1; po30 stops at 31.
  - Patched with no lists: pv3n 1.5·3.4·6.3·9.2·13.6 (46); pv4n 35 on day 15.6 (44); pv6n 35 on day 13.4 (44); pv7s
    35 on day 13.6 (35); po30n 1.6·3.7·5.5·8.5·13.1, then 39 on day 28 (46).
- **Phases.** (1) v2's reading, five preferences. (2) The budget. (3) `plan.mts`: gate and applier. (4) Card, records.
- **Open for the chat.**
  - The gate's terms. From day 0 it refuses every file on some hero's milestone, even po30n: its 1st ends at 39
    against 36, but Second's 20 comes on day 20.0 against 13.6.
  - The opening: no file to 30, then season 9's kind of stages in v2 (po30n)? A hand line cannot take a piece off the
    book's list. `src/plan/s10/`: remove it after the sandbox opening?

Run: 15:43–17:24 (local, 12-30) · claude-opus-5-5 · gate 1 run, 874 s · review: none (no `src/` change)
