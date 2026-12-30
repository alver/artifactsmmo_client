# S10-20 — The plan file's budget: report
- **Start.** `origin/rework` 4e2bd4f, the `season` copy (142/143 merged at the start, no conflict; before the landing `rework` moved to a96878f, 143 merged: one conflict, `party.ts`'s imports, joined as mine with 143's `memberWear`). No request. Runs, files, probes: `D:\Temp\s10-20`. **Restart needed: no** (last line).
- **Read now** (`"v": 2`): the top `budget` (`reserve`, `day`, `piece`, `worth`, `free` from 1, `order` of seven channels); a line's `budget` (its keys win, its order whole, the earlier line first) and `noCookAhead` (added); a line's `max` optional (the fair price; none or thin: no purchase, no bid).
  Named, not read in v2: `priorities.market`/`goldDay`/`expansionCap`/`raidGold`, `bank`, `worthFloor`. One function on the World, `budget.ts budgetOf`; a key left out is the stored config's (`day`: `config.goldDay`, the four outside as today).
- **Lines** (+/−): `budget.ts` 108; `party.ts` 106/42; `market.ts` 68/33; `stage.ts` 50/22; `events.ts` 28/11; `stock.ts` 26/10; `consumables.ts` 26/9; `bank.ts` 22/13; `state/planner.ts` 18/15; `types.ts` 13/4; `supply.ts` 12/7; `state/stage.ts` 9/6; `decide.ts` 8/7;
  reached beyond the list: `planner/events.ts` 4/3, `reach.ts` 4/1, `eventorders.ts` 3/2, `forward.ts` 2/1, `plan/queue.ts`/`state/queue.ts` 1–2 (the raid's re-entry floor); `spends:` comments: `compile.ts`, `targets.ts`; `day0.mts` 1; `check-budget.mts` 239; `check-stage-v2.mts` 4/4; `docs/arch/README.md` 1 (`check-docs` asks every reference file listed).
- **Proof 1.** Gate green (305 checks; 307 after the merge); the eight gold checks unedited. 12-30 snapshot, 3 days: `4f836168` before and after. Day 0, 28 days: no file `35c7dca1`, the opening's file `432262bb`, before and after.
- **2–6** (`check-budget`, 12 cases). 2: `["bank","pieces"]` buys the 224,000 expansion, the ring waits "would not cover the reserve: the next bank expansion"; `["pieces","bank"]` buys the ring; `["pieces"]` "bank: off the budget's order";
  runes first, the kit waits behind "Healing Rune for Second"; raid first, the kit is bought and Third's rune waits behind "the raid's kit (47,500)"; runes before the raid answers.
  3: a raid's steps in flight counted (4,300 left; 20,000 with no budget); a batch cut to 10; the kit, 2 Backpacks, 25 Obsidian "not bought: … the day's gold: 3,700 of 30,000 spent"; the expansion with the day spent.
  4: `free` 10 at 50 slots tidies at 41 codes, not 40, due once nothing tidies; reserve 50,000 kept; `piece` 1,000 refuses, a line's max 3,000 buys; worth refuses.
  5: a line's keys over the top's, then ended; the earlier wins; `noCookAhead` adds, ends; the parser's words; both examples whole. 6: 105 files, 17 places; an unmarked one fails.
- **7** (the opening's stages with `plan/opening.json`'s budget, day 0, 28 days; no file: 3.7·5.5·8.5, 58,058·145,695):

| order | 1st 20·25·30 | gold d7·d14 | bought with gold | sha |
|---|---|---|---|---|
| runes on | 3.7·5.5·8.5 | 58,058·159,235 | 5 healing runes (Fifth d4.3, First 6.5, Fourth 10.9, Third 11.8, Second 18.1) | `432262bb`, as with no budget |
| runes off | 3.7·5.8·9.3 | 74,040·140,995 | nothing | `93831c2c` |
- **C as built** (`budget.ts SPENDS`): bank: an expansion · runes: a hero's, the party's · raid: its fare, kit, salmon · pieces: a wearable bought or bid, a stage's buy, a merchant's · materials: the same, a `merchant` line · food: the workers', a potion · fares: a fare.
  Fit no channel: none; nearest: the farm's potions (food), a key's bid (materials); keys and way items spend no gold.
- **D** (`defaults`, 28 days; days to 10·20·30 at 0.85 · at 1; the 1st's 35, its level d28, points d14·d28; sha):

| run | First | Second | Third | Fourth | Fifth | 35 | d28 | pts | sha |
|---|---|---|---|---|---|---|---|---|---|
| no file | 1.7·3.8·9.1 · 1.8·4.5·8.9 | 3.5·13.6·— · 4.1·13·— | 4.7·12.7·— · 4.7·18.6·— | 3.7·12.7·— · 4.1·12.5·— | 1.6·3.7·8.5 · 1.8·4.4·8.7 | 13 · 12.5 | 36 · 36 | 24·44 · 25·44 | 35c7dca1 · 23c79977 |
| kept v2 | 1.6·3.6·8.2 · 1.6·3.7·8 | 3.5·10.7·— · 4.8·16.6·— | 3.7·13.1·— · 4.1·13.1·— | 3.8·14.5·— · 3.3·11.3·— | 1.7·3.6·8.1 · 1.7·3.8·8.1 | 13.4 · 12.8 | 40 · 41 | 22·51 · 27·55 | c8ddb366 · 573a89db |
| opening | 1.7·3.8·9.1 · same | 3.5·14.2·— · 3.5·18.6·— | 4.7·11·— · 4.7·10.7·— | 3.7·10.3·— · 3.7·10.2·— | 1.6·3.7·8.5 · same | 13.5 · 13.1 | 36 · 39 | 22·46 · 22·46 | 432262bb · 87d791a2 |
- The opening at 1 is `runs6/dr1`: S10-18's ratio (1 under a list, 0.85 past "to 30"), not "1 always".
  **The sandbox must show** the first expansions' prices (no cap under an order), the tidy and expansion at 50 slots and `free` 10, a thin exchange (no fair price, no line bought).
- **Phase 3 finds**: `day0.mts` reads the file's budget; a snapshot carries `World.budget`, which the gate must swap with `stages`. Left: `stageChanges` records no budget; the status's and the Roadmap's day line show `config.goldDay` (phase 4).
- **Reviews** (2 rounds, 36 findings). Repaired: a 0-gold bid looping, the runner's re-entry floor, refusals unsaid, `fares` closing the raid's way, due gold for what `piece` refuses, the merchants' order mixing day and order (`merchantPurse`, tested), runes nobody buys keeping a party waiting, `free` 0, endless recursion with runes before the raid, `piece` on a line's bids, a thin fair price, the rule's words.
  Answered: `fares` added to both examples (else no tolled way opens), the README line, `day` left out, display lines, a merchant line with no reference (its `gold` holds it), the due guards (deterministic in a process; a World with no budget never reaches them).
- **Restart.** The landing says one is due (`src/` changed); none is needed: the live file has no `v`, read as before (proof 1).

Run: 22:22–01:15 (local, 12-30 22:22 – 12-31 01:15) · claude-opus-5-5 · gate 2 runs, 1004 · 969 s each · review: 2 rounds, 36 findings, 17 repaired / 19 answered
