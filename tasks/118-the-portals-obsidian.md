# 118 — The portal's obsidian: a merchant's purchase named by the stage, outside the day's gold

**After 117 (the top of `origin/rework`; the service runs 115 or, once Alex has restarted, 117). Small to medium:
one field of the stage, the merchants' order's one more line, a listed code no filler, their checks and lines. No
refactor. Its heavy runs and its restart keep out of 20:30–22:15 UTC on 12-17, 12-19 and 12-20 (the raid's
windows).**

Read first: `tasks/116-what-hangs-what-gold-buys.report.md` (C, Decisions) with `docs/strategy/116/gold.md` (C.1
row 4, C.2) and `probe.mts`; `tasks/117-objective-near-its-end.report.md` (C: a craft the bank feeds in part);
`tasks/113-backpacks-for-the-fighters.md` and its report (the path this follows),
`tasks/097-expansion-outside-the-day.report.md`, `tasks/049-bought.report.md`; `docs/arch/sync.md` ("The merchants'
order"), `docs/arch/planner/gold.md` (whole), `money.md` (the reserves by name; "bought where gold is faster"),
`needs.md` (a material that waits for its merchant), `stage.md` (the fields and their warnings), `order.md` (the
worker's `short`).

## Why
- **Alex, 12-16: the portal's obsidian is bought** — making_a_nether_portal (2 points): 109 of 250 Obsidian Bars
  crafted; 141 bars are 564 Pieces of Obsidian, 154 banked, **410 short; the Gemstone Merchant sells a piece for
  350: 143,500 gold, one visit, outside the day's gold** (`docs/decisions.md`). The bank holds ~412,000, +70,000 a
  day; the backpacks' 100,000 (113) wait for the Nomadic Merchant; the next expansion is above its cap.
- The engine cannot do it (116 C.1 row 4, the probe and run `ma0u`):
  - the code is one of `config.ts FILLER`'s five, so listed it is still no parent (`supply.ts objectiveParents`):
    no hunter, no merchant's order — Fourth smelts the bars the bank feeds (39) and nothing else comes;
  - with FILLER lifted the bill is 143,500: `supply.ts buyOf` refuses it at `market.piece` 20,000 and the pieces
    are hunted — the imps, 138 h (074: the capped fighters gave obsidian 45% of 14 days). Inside `goldDay` 30,000
    it would be ~75 pieces a visit, six visits, the day's whole gold on each.
- The Gemstone Merchant came 9 times in the 7 days to 12-16, 90 minutes a visit, about every 27.7 h. No Piece of
  Obsidian stood on the exchange in those days (a bid at 54).
- 117 built the rest: a listed objective's own craft the bank feeds, whole or in part, is `short`'s, ahead of the
  needs — the 141 smelts are about an hour of Fourth once the pieces are banked.

## Where this starts
The top of `origin/rework` — name it (117's commit). The working tree holds the planning chat's files (this task,
`stage.json`, `docs/state.md`): commit them first as `Rework notes`.

## The change
- **A. The field.** A stage's `merchant`: `{ "<code>": { "for": "<achievement>", "max": <gold a unit>, "gold":
  <gold in all> } }`. While the stage lists `for`, it is open and its bill is short of `<code>` (the bank, the bags
  and the steps in flight counted: 410 today), the merchants' order buys that shortfall from an NPC that sells the
  code for gold, at its next visit: at most `max` a unit; nothing when the shortfall at the merchant's price is
  above `gold` (said: "…: 143,500 above the stage's 120,000"); the purchase is not bound by `market.piece`,
  `market.day`, `worthFloor` or the day's gold. Short of gold above the floor and the reserves, it buys the units
  that fit and the rest at the next visit. One errand of the order as the others are: the nearest free worker,
  and as many trips to the bank inside the visit as its bag asks (410 pieces are more than a bag). Left out with
  the reader's warning: a code no NPC sells for gold, a `for` that is no achievement, a `max` or `gold` that is no
  number above 0.
- **B. Its shortfall waits for the merchant.** A code a `merchant` line names is nobody's kill, gather, exchange
  purchase or bid for that achievement, in any rule and for any role (049's "it waits for the merchant's next
  visit, nobody hunts it", whatever `buyOf` would say of its gold); the wanted line names the seller, when it last
  came and its mean gap. What the bank holds is crafted meanwhile (117 C).
- **C. A listed code is no filler.** `targets.ts build`: an achievement the current stage lists is not `filler`,
  whatever `config.filler` holds (the four other fillers are not listed and stay). Listed with no `merchant` line
  the portal's bill is then hunted as any listed objective's — the proof shows it; the chat lists it only with
  the line.
- **D. Outside the day's gold, reserved by name.** As the backpack (113) and an expansion (097): the purchase reads
  the gold with the ceiling lifted, bound by `GOLD_FLOOR` and the reserves by name; while its shortfall is open
  its gold is itself a reserve by name (`party.ts reservedGold`), so the exchange's purse and a rune do not spend
  it. On the copy the backpacks and it both fit; where they would not, say which waits. Its `spend` record is
  counted and shown apart (`DayGold`, the status's `gold.day`, the page's and the digest's line: "…; a backpack
  100,000; the stage's purchase 143,500") and takes nothing from what is left of the day. The rest of the
  merchants' order stays inside the ceiling.
- **E. The forward model and the outlook**: nobody hunts a named shortfall there either; it is delivered at the
  merchant's next visit if the model plays that merchant's calendar, else it waits — say which the code does and
  what the outlook then shows for the portal.

## Rules
- **No request to the game from the task.** The live World from a copy of `.ammo/storage.db` and its `-wal` made in
  `D:\Temp` (never opened in place; `ammo:v1:token` never printed, logged or copied further); deleted at the end.
- `stage.json` and the stored config are not edited: the chat lists the code and writes the line after the restart.
- With no `merchant` field and the portal off the list, every decision and the merchants' order read as on the
  start's commit; the raid's party, kit, way in and pull read the same on both.

## The proof
1. Checks, red before the change (show it) — the copy's World, stage 5 with making_a_nether_portal listed and
   `"merchant": { "piece_of_obsidian": { "for": "making_a_nether_portal", "max": 350, "gold": 150000 } }`, a day's
   gold 30,000 with a few thousand spent:
   - the Gemstone Merchant up: the order buys 410 Pieces of Obsidian (143,500) in the trips its bag asks; the
     day's own sum and what is left of the day do not move; the line shows it apart;
   - no merchant up: no decision of the five holds a kill, gather, purchase or bid of the piece; Fourth smelts
     what the bank feeds under `short` (117 C); the wanted line names the Gemstone Merchant and its gap; the
     143,500 are reserved by name (an exchange purchase that needs them waits; the backpacks still fit);
   - `"max": 349`: nothing bought, said; `"gold": 120000`: nothing bought, said;
   - 100,000 gold above the floor and the reserves: the units that fit, the rest wanted;
   - the 410 banked: no purchase, the 141 bars smelted under `short`, the achievement done; the line inert after;
   - listed with no `merchant` line: the bill's hunters named (C) — and with the code off the list: as on the
     start's commit;
   - `goldDay` 0: the same purchase; a `for` the stage does not list: nothing bought, the reader's line;
   - a code no NPC sells for gold, a `max` that is no number: left out, the warnings.
2. A scenario on the fake: the stage's line, the merchant comes on the second day — nobody hunts before it, the
   errand buys the 410 in its trips, one `spend` apart from the day's gold, Fourth smelts, +2.
3. The live lines from a zero-call scratch service on the copy with the scratch stage of 1, a Gemstone Merchant
   spawn faked as 113's proof did: the order's line ("… · buy 410 Piece of Obsidian"), the day's gold line, the
   five's first decisions beside the start's commit (each change named).
4. E's answer, with the outlook's line for the portal.
5. The gate: `npm run typecheck`, `npm run check` whole (a check the plain run's backstop kills is run by name and
   said), for the page's line a build into a temp directory; the reference follows: `docs/arch/sync.md`,
   `docs/arch/planner/gold.md`, `money.md`, `needs.md`, `stage.md`, `docs/arch/checks.md`, `docs/arch/scenarios.md`,
   `docs/digest.md`; `check-docs` green.
6. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (the chat's files, if any are uncommitted),
   then `118: the portal's obsidian, a merchant's purchase named by the stage`.

## Report
`tasks/118-the-portals-obsidian.report.md`, **at most 30 lines**: Summary (the checks red and green; the live
lines; E; the gate's line; **restart needed: yes — not inside a raid's window, 20:30–22:15 UTC on 12-17, 12-19,
12-20**) · The stage's lines the chat is to write (the achievement and `merchant`, as JSON) · Decisions for Alex
(none is expected) · How Alex verifies (after the restart and the chat's lines, at the next Gemstone Merchant: the
activity log "Gemstone Merchant: … buy 410 Piece of Obsidian"; the `spend` records with `item: piece_of_obsidian`;
the digest's and the page's line "…; the stage's purchase 143,500", the day's own sum unmoved; then Fourth's card
"…: Making A Nether Portal: … Obsidian Bar from the bank now …" and the points +2) · Files. Its row in
`docs/tasks.md`.
