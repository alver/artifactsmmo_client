# 049 — Bought where gold is faster; the kitchen's order

Read first: `docs/season-plan.md` (section 6 and the daily log), `tasks/048-demon-food-lanes.report.md`, `CLAUDE.md`
(the merchants' interrupt, the exchange's rule of 032, the tasks trader's buys, 048's one hunter and cook ahead),
`src/state/eventorders.ts`, `src/plan/planner/{supply,needs,decide,consumables}.ts`, `public/data/npc_items.json`.

## Where this starts
The top of `origin/rework`: 048's commit `da45f10`; if it is not there, say so and stop. The live service runs it
(run `sjba`, up since 10:25:54 UTC on 11-29). The working tree may hold the planning chat's files: `docs/rework.md`,
`docs/season-plan.md`, `stage.json` (`noCookAhead` added on 11-29), this file. Anything else uncommitted: say so and
stop.

## What is
- **The obsidian the fleet hunts is on sale.** `npc_items.json`: the Gemstone Merchant (the event
  `gemstone_merchant`, 90 minutes at (6, -1)) sells piece_of_obsidian for 350 gold. It came twice on 11-28,
  01:15–02:41 and 20:08–21:38 UTC; both verdicts: "nothing to do". That day the fighters stood at the Imp for
  obsidian from 14:28 to 18:53, and in the night after it three workers gave 17.5 hero-hours to 559 Imp kills for 24
  pieces — 8,400 gold at the merchant's price.
- **Gold comes by itself.** The fleet takes in 37–45k gold a day, 90% of it the fighters' kill gold (report 040):
  about 1,700 an hour whether anyone hunts or not. The bank held 159,645 on 11-28 at 22:52 and 37,433 on 11-29 at
  10:25 (three backpacks between). A piece at 350 is 12 minutes of that income; the Imp's drop is 1 in 50 (1–2), about
  33 kills — 0.8 h of Second, the fleet's fastest hunter (74–96 s a win).
- At 10:25 on 11-29 the Stage card asks: conjurer_skirt for First, short of 3 Obsidian Bars; obsidian_helmet for
  Fifth, short of 22 pieces. The whole list (a second skirt, two cloaks) is about 105 pieces: 37k gold.
- What exists: the exchange's rule (032) prices gold at `goldPerHour` 300 and buys under half the hours to make; the
  day's and the piece's budgets (25,000 and 10,000); the merchants' interrupt sells the `sell` list and buys the
  backpacks; the tasks trader's buys for coins.
- **The kitchen** (048's report): the cook ahead goes before a piece whose materials are banked — in Proof 2 Third
  cooks 2.6 h, then makes the Obsidian Helmet; the cheap foods heal less a cook-second than the fighters burn
  (chicken 18 HP, gudgeon 17, against 25), so Third cooks most of its hours while they last.

## Alex's rule (11-29)
**A material that is hard to get and can be bought is bought, when its gold is earned in the same time or faster than
the material would be got.** The planning chat's reading, to build:
- *Hard to get*: a material a need is short of whose source is a kill's drop or an event — not a gathering lane's
  own resource, not a craft from the bank.
- *The time to get it*: the hours the planner prices for the amount, by the hunter 048's rule names.
- *The time to buy it*: the hours in which the fleet takes in the gold that the bank does not hold yet — at the
  fleet's measured income, not at `goldPerHour` — plus, for an event's merchant that is not up, the wait for its
  visit (the mean gap of its visits in the journal).

## A. Bought where gold is faster
1. For every short material of a need that an NPC sells for gold — one that stands or an event's merchant — the
   planner compares the two times. **The same or less to buy: it is bought and nobody hunts it**; the need waits for
   the seller as a piece waits for an event's drop (048). More: hunted as today.
2. The buy rides the merchants' interrupt: the short amount, the gold taken from the bank, within the day's and the
   piece's budgets that exist. What an event (the demon's hour) or the bank already gives is counted first.
3. The Stage card and the verdict say it: "buy: Gemstone Merchant (event), not up — 22 at 350", who goes when it
   comes, and the two times.
4. The exchange's rule (032) is left as it is.

## B. The kitchen's order
1. **A piece first.** A piece of the cooking holder's craft whose materials are all banked is made before the cook
   ahead: it is minutes.
2. **`noCookAhead`** (`stage.json`, top level; the planning chat's): cooked foods the cook ahead does not make —
   today cooked_chicken and cooked_gudgeon. They stay raw in the bank. With the field left out everything is cooked,
   as 048 does.

## C. Read-only, into the report
1. Every material of the stage's pieces and of the tools that somebody sells for gold: the seller, the price, the
   hours to get it, the hours to buy it, the verdict. And each event merchant's visits since 11-21: how many, the
   mean gap.
2. The fleet's gold an hour as the meter reads it, for the last three days.

## Proof
1. Checks, red first on `da45f10`:
   - a listed piece short of obsidian, the Gemstone Merchant up, the gold banked → the interrupt buys the short
     amount within the budgets, nobody hunts the Imp, the piece is made;
   - the merchant not up and buying faster → nobody hunts, the card says "buy: … not up"; the demon's hour still
     counts its obsidian first;
   - buying slower (a small income, or a long wait) → hunted as today; the day's budget spent → no buy, hunted;
   - the cooking holder with the cook due and a piece's materials banked → the piece, then the cook;
   - `noCookAhead` names chicken and gudgeon → not cooked, beef and shrimp are; the field left out → all cooked.
2. The newest live state on a zero-call service with `stage.json`: the first three steps of each of the five; then
   the same with `gemstone_merchant` up. One line a step.
3. The gate: `npm run typecheck`, `npm run check`, the build into a temp directory.
4. `CLAUDE.md` follows. Commits, staged by path, pushed to `origin/rework`: `Rework notes` (`docs/rework.md`,
   `docs/season-plan.md`, `stage.json`) if they differ from `HEAD`, then `049: bought where gold is faster` (yours,
   this file).

## Rules
- Only `G:\alex\projects\artifactsmmo\` is changed; scratch in `D:\Temp`. The live service keeps running: no start,
  stop or restart, no build into `dist/`; no request to the game; nothing you run writes under `logs/`.
- No new dependencies, no new constants: the budgets are the market's, the income is measured. Do not edit
  `docs/rework.md`, `docs/season-plan.md` or `stage.json`.
- Gems are not spent. Nothing is sold that the `sell` list does not name.
- If the fleet's income has no meter and making one is more than a sum over the journal's gold, say so, use the
  last day's bank gold and kill gold as the report 040 did, and stop there; do not widen.
- Everything you write is in English.

## Report
`tasks/049-bought.report.md`, **at most 30 lines**: Summary (Proof 2 first; what is built; what is committed; the
gate's line) · C.1 as a table, C.2 · Decisions for Alex · How Alex verifies · Files.
