# 097 — A bank expansion stands outside the day's gold

**After 095, in the same tree: start it once 095 has committed. Tiny: one bound moved, its check, its lines. Alex
is away 12-10 → 12-14 and wants the bank at 190 slots by his return; under 096's ceiling the expansion can never
be bought. Dated: the raid's windows (12-08, 12-10, 21:00 UTC; the pull 20:45) keep their party, take and pull.**

**First**: 095's task file was given a part F with this same change after its run had begun. If 095's report says
F is built, build nothing: run this task's checks and live lines on 095's commit and report "already in".

Read first: `docs/arch/planner/gold.md` (whole), `docs/arch/planner/bank.md` ("The expansion"),
`docs/arch/planner/money.md` (the reserves by name), `tasks/096-a-days-gold.report.md` (A; Decision 2),
`tasks/095-train-list-island.report.md`.

## Why
- The bank is full: 170 codes of 170 slots since 12-08 09:06 UTC; with no slot free no step that brings a new code
  is a candidate. The next expansion costs 224,000 gold (190 slots); the one after, 448,000.
- Alex, 12-08 (Priorities): "a day's gold" 30,000, "a bank expansion may cost at most" 250,000, the market 25,000 a
  day. He wants the expansion bought while he is away; the fights bring some 45,000 gold a day, so the gold is
  there about 12-12.
- 096 put the expansion inside the day's gold (`bank.ts expansionOk`: "the day's gold holds its price"; "one priced
  above the whole ceiling is not due and reserves nothing"). At a ceiling of 30,000 a 224,000 expansion is never
  due: nothing is saved for it and it is never bought.

## Where this starts
The top of `origin/rework`: 095's commit — name it. The working tree holds the planning chat's files.

## The change
- `bank.ts expansionOk` and `expansionDue` read the gold with the ceiling lifted (`stock.ts unbound`), as the raid
  does. An expansion is bound by `config.expansionCap` and the floor alone; it is due and reserves by name as
  before 096 (`docs/arch/planner/money.md`: kept from every gold purchase but the bids and the raid's kit inside
  `RAID_SOON_H`).
- Its gold is counted and shown apart, as the raid's: the status's `gold.day` (`expansion`), the Roadmap's and the
  digest's line ("the day's gold: N of M — fares a, the exchange b; the raid d; an expansion e"); it takes nothing
  from what is left of the day and writes no `goldday` record.
- The Priorities row's words follow: "(fares, the exchange, merchants, runes; the raid and a bank expansion aside)".
- `goldDay` 0, or the price above `expansionCap`: every step and every line as on the start's commit.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited.
- The raid is not changed: its party, sets, kit, take, way in and pull read the same on the start's commit and on
  this task's.
- Nothing heavy runs between 20:30 and 22:15 UTC on a raid's day (12-08, 12-10).

## The proof
1. `check-goldday`, the expansion's cases, red before the change (show it): `goldDay` 30,000, `expansionCap`
   250,000, under 10 slots free, nothing left to tidy —
   - 229,000 gold banked: the `expand` item is queued, the other channels' sum of the day does not move, what is
     left of the day is as before it;
   - 100,000 banked: the expansion is due, its reserve named ("the next bank expansion 224,000 …"), an exchange
     purchase and a rune wait behind it, a bid and the raid's kit do not;
   - `expansionCap` 120,000: "not due — above its cap of 120,000", nothing reserved;
   - `goldDay` 0: as on the start's commit.
2. The live lines from a zero-call scratch service on the copy (the stored config as Alex set it): the Season
   card's bank line, the market's reserves, each character's step and why — no step with gold but the raid's kit
   while the reserve stands.
3. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said); the reference follows: `docs/arch/planner/gold.md`, `docs/arch/planner/bank.md`,
   `docs/arch/planner/money.md`, `docs/arch/ui.md`, `docs/arch/sync.md`, `docs/arch/checks.md`; `check-docs` green.
4. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `097: a bank expansion stands outside the day's gold`.

## Report
`tasks/097-expansion-outside-the-day.report.md`, **at most 25 lines**: Summary (built, or already in with 095; the
checks red and green; the live lines — the reserve's line and what waits behind it; the gate's line; **restart
needed: yes — not inside a raid's window (20:30–22:15 UTC on 12-08 and 12-10)**) · Decisions for Alex (none is
expected) · How Alex verifies (after the restart: the Season card's bank line says the next expansion waits for
gold, not "above the ceiling"; the market's line shows the reserve "the next bank expansion 224,000"; about 12-12
the activity log: "bought a bank expansion for 224,000 gold: slots 170 → 190") · Files.
