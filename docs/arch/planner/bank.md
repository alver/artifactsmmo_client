# The planner: the bank

- Code: `src/plan/planner/bank.ts` (pure); the runtime's side is `bankCheck` in `src/state/planner.ts`, every deposit
  goes through `deposit` in `src/state/loopkit.ts`, the `expand` item is in `src/state/queue.ts`.

The numbers below are the first reading; a v2 file's `budget` takes their place (`budget.md`): `free` for
`TIDY_BELOW`, `EXPAND_BELOW` and `bank.slots` (not read in v2), `reserve` for `GOLD_FLOOR`, its `order` for `expansionCap`.

## Slots
- A slot is a code, whatever the quantity; a stack the bank holds needs none (`usedSlots`, `freeSlots`).
- The runtime's World carries `bankSlots` and `nextExpansion` (`state/planner.ts worldOf`); the forward model has
  none, so nothing in this file fires there.

## Outdated gear
- `tidyVerdicts`: every gear code of the bank (a weapon, tools included, a shield, helmet, body, legs, boots, ring or
  amulet — never an artifact, a rune, a bag or a utility) with its verdict and the clause that decided; memoised per
  World and name.
- Kept, in this order, when: its level is above the lowest combat level of the fighters that are on (a character with
  no role counts: `roles.ts fights`; with none on, everyone that is on) less `TIDY_MARGIN` 10 — the workers do not level
  combat (task 052); anyone wears it; a running step's `wear` names it; Alex keeps it (`bank.ts KEPT`: the wolf ears,
  his word of 11-28).
- Kept, then, when: a recipe uses it; an open objective's inputs, a bill or a gear piece asks for it; the current stage
  or a later one lists it in `pieces` (`docs/arch/planner/stage.md`), else in `party.raidPieces` ("the raid's pieces").
- Kept, last, when a solve the planner makes today picks it (`solvePicks`, asked only when something is left): each
  character's XP pick, the monsters of the open kill objectives and `src:` kills (for characters up to ten levels below
  the monster), the events it can be a member of, every gathering lane's tool.
- Else it goes, whatever it is made of (a rare ingredient lost included), by its way (`Verdict.way`): recycled when
  somebody that is on may recycle it (`supply.ts mayCraft`, the lane's crafter first: `by`); else sold to the merchant
  that buys it for gold (`acquire.ts npcForSell`: `buyer`); else no way out — kept, named on the Bank tab.
- Recycled, it is kept when what comes back needs a new slot, unless the codes that bring a new one free more slots
  than they add, together.
- `outdated` is "it goes and has a way out".

## The stage's drop
- `stage.json`'s `drop` (`World.drop`, the runtime's World only; `stage.ts dropOf`, the current stage's `offers` left out;
  `docs/arch/planner/stage.md`): the planning chat's list of what leaves the bank for good. The page only informs.
- A code on it goes whatever the tidy's clauses say, at any number of free slots, and what reaches the bank under it later goes
  too: a gear code recycled by somebody that is on (the tidy step, "Elderwood Staff ×15 (drop) recycled"), else destroyed; any other
  code destroyed (the delete step). Never sold, never waiting for a buyer, whatever a merchant pays (`soldKept`, `letGoSales`).
- Kept while somebody wears it (the worn copies stay), a running step holds it (`stock.ts reserved`), or a need asks it — a leaf, at any
  depth, of a need of any character's decision: `decide.ts rank`'s `asked`, an offer's test (`docs/arch/planner/bids.md`) — its leaves'
  shortfall and what its bills take from the bank (Fourth's jewelrycrafting at 32 asks 128 Gold Bars) —, with the needs the deciding
  character's decision does not carry: the raid's way in (the brewer's), the offerings (the alchemy holder's), the kit and a spawn's stock
  (a worker's, a capped fighter's), their bills on the bank as its own; and the way in's leaves to the deadline (`train.ts wayAhead`:
  the Enchanted Mushroom a trip behind its fare gathers, `docs/arch/planner/party.md`), and what any character's last decision asked
  (`World.dropAsks`: First's Red Cloth for its cloak). The banked copies count toward the need first:
  no trip while they cover it. The need gone, it goes.
- With such a code banked free to the character, `rank` decides the tidy, the delete and the cut after the needs, in that order; its
  Ranking carries `asked` (the Bank tab's fate, `state/planner.ts dropAsked`: the most any character's last decision asks).
- Nothing keeps a step from bringing a code on it (a fallback's gather, a kill's drop): it goes at the next tidy.

## Alex's mark
- `config.letGo`: item codes, gear or not; the Bank tab wrote it until task 101, the page no longer does. With a `drop` field in the
  stage file, an empty one too, it is not read (`bank.ts letGoOf`): a raw line at boot and at each read of the stage
  ("config.letGo: 34 codes not read — the stage's drop decides"); the stored config is not edited. With no `drop` field:
- A marked gear code goes whatever the clauses say (its why "marked"), at any number of free slots: recycled by
  somebody that is on, else sold; the worn copies stay, the banked ones go — once no running step holds one (its
  `withdraw`, a `wear` its character does not own yet: `stock.ts reserved`), which the tidy (every copy free to it) and
  the merchants (`soldKept`) wait for.
- A marked code that is no gear is sold whole to its merchant.
- A marked code with no way out — nobody that is on recycles it, no merchant buys it — is deleted (the delete step,
  below); one with a buyer waits for its buyer, one somebody recycles is recycled. The planner deletes nothing but a
  marked code or one of the stage's `drop`.
- The marks stay as stored: what reaches the bank under a marked code later goes too. Nothing is made, hunted or gathered
  for a sale.

## The Bank tab's verdicts
- `bankFates`: every bank code's fate — "goes: recycled by <who>", "goes: [n] sold to <merchant> at its next visit" (a
  marked code, an outdated piece with no recycler, a code of the sell list above its count), "goes: deleted" (a marked
  code with no way out), "kept: <clause>" (a material: the recipes that use it, up to which level), "no way out" (an
  unmarked piece); with the count of recipes that use it and their highest level.
- With the stage's `drop` it names the list that decides: "goes: destroyed (drop)", "goes: recycled by Second (drop)", "kept: a
  need asks 128 (on drop)", "goes: 2 sold to Gemstone Merchant at its next visit (sell)", "offered on the exchange from 200
  (offers)" (a code of the current stage's `offers`); with no `drop` field the texts are as before.
- `state/planner.ts bankView` (in `SYNCED`) holds it, rebuilt on the planner's minute (`bankViewNow`, about one
  decision's cost) and at once when a mark changes; sent only when it changed.

## The tidy step
- `tidyStep`: while fewer than `TIDY_BELOW` 40 slots are free (task 041), or while a marked or dropped code may be recycled, a step
  that goes before any other of every rank (`decide.ts rank`, rule `tidy`, goal "free bank slots") but a raid's at its pull (`raid.md`);
  none while another character's tidy step runs.
- Its codes: the ones that go by recycling this character may recycle at the recipe's level (at 40 free or more only the
  marked and dropped ones), every copy of them free to it, not blocked for it (`tidy:<code>`); a fighter only pieces of a gear craft
  it holds; by level, the codes of the `sell` list last (`World.sell`, the runtime's World only: with slots enough they
  wait for their buyer); of one workshop, at most three.
- Target `tidy:<code>`, `Step.as` `"tidy"`, every copy reserved (`withdraw`), its hours the walk and `xp.ts CRAFT_SEC`
  a copy; its why says the slots it frees ("a → b free of S") and what comes back.
- Compiled to [recycle ×N of each code, deposit-all] with no reset: a craft reset strips the worn set into a nearly
  full bank and can wear the very piece to recycle (task 015).
- `tidyLeft`: "something is left to tidy" is "somebody that is on has a tidy step, or runs one" — a step in flight
  counts, else the others' codes read as nothing left during the last one and an expansion is bought early (task 017).

## The delete step
- `deleteStep`: the marked codes with no way out (a gear code's verdict `way` "none"; any other code with no
  `npcForSell` buyer) — with the stage's `drop` its codes instead, whatever a merchant pays (a gear code nobody that is on
  recycles, any other code), not one a need of the decision asks —, every banked copy free to the character (`stock.ts available`: never what a running step holds;
  a worn copy is no banked one), up to three codes, the most copies first, not blocked for it (`delete:<code>`).
- A step of the tidy's rank (`decide.ts rank`, rule `tidy`, right after the tidy step) and `as` "tidy": one at a time
  with the tidy's, and "something is left to tidy" while it runs; at any number of free slots; none in the forward model.
- Target `delete:<code>`, work `delete` with the codes and copies, the copies reserved (`withdraw`), its hours the walk
  to the bank and a `delete` call a bagful (`DELETE_SEC` 3 s whatever the quantity: the 18 calls of 12-01); its why "tidy: <Code> ×n deleted (marked; no recycler, no buyer): frees …",
  with the drop "tidy: Copper Ore ×5526 (drop) and Highwayman Dagger ×3 (drop; nobody recycles it) deleted: frees …".
- Compiled to a `delete` item a code (`docs/arch/runner.md`): at the bank a bagful withdrawn and deleted, again until
  the bank holds none; a `delete` record each call. A mark taken off, or a code off the stage's `drop` at a read of the stage, drops
  the code's `delete` items at once (`state/planner.ts dropDeletes`).

## A bagful worked where it is
- `bagStep`: with no slot free, a code of the character's bag the bank holds no stack of, at least half the bag (the
  cook's fish, the miner's ore), that it may craft at its level, from the bag alone, into a product the bank holds a stack
  of: that craft, every run the bag makes (the most runs first), not blocked for it (`bag:<product>`).
- It goes before the tidy (`decide.ts rank`, rule `bag`, goal "the bag free again"); `as` "bag", target
  `bag:<product>`, no withdrawal; compiled to [craft, deposit-all] with no reset, as the cut. None with a slot free or in
  the forward model; no such craft: the `noslot` end waits (below).

## The cut
- `cutStep`: the products `stage.json`'s `cut` lists (`World.cut`, the runtime's World only) that are made of one
  material — a gem of its stones — made from the bank's stock; no objective, training or need.
- It starts while the bank's stones make at least `CUT_MIN` 6 of them together, and goes on step after step (the
  next step of a character whose last step cut) until no whole batch is left; the remainder stays.
- By the mining lane's holder, else by the first character that is on with a recipe's level; one at a time.
- Up to three products a step, of one workshop, the most first, products blocked for the character (`cut:<code>`)
  left out; the stones reserved (`withdraw`); its hours a round trip bank ↔ workshop a bagful of stones and
  `xp.ts CRAFT_SEC` a product.
- Ranked right after the tidy (rule `cut`, goal "the bank's stones cut"); compiled to [craft ×N of each,
  deposit-all] with no reset (the craft item withdraws a bagful of stones at a time and banks what it made between).
- The forward model has no `World.cut` (`road.ts`), so it does not cut.

## The expansion
- The stage's `bank` (`{ "slots": 190 }`, `World.bankTo`, the runtime's World only; `stage.ts bankAsk`, `docs/arch/planner/stage.md`): while
  the bank has fewer slots, the next expansion is due at any number of free slots and whatever is left to tidy — bound as below by its
  cap and the floor, reserved by name while the gold is short, outside the day's gold, one `expand` item on a character in no party;
  its why "due: the stage asks 190 slots (170 now), under its cap of 250,000", the Season card's "the next is bought now — due: the
  stage asks 190 slots (170 now)". At the number or past it, or with no field: as below (`EXPAND_BELOW`).
- `expansionOk`: the next expansion may be bought when its price is at most `config.expansionCap` (the stage's
  `priorities.expansionCap`, else the stored config) and the bank keeps `GOLD_FLOOR` 5,000 gold after it
  (`src/plan/events.ts`). It stands outside the day's gold (`docs/arch/planner/gold.md`): bound by its cap and the floor
  alone, due and reserving by name whatever the ceiling.
- `expansionDue` (the reserve, `docs/arch/planner/money.md`) asks "nothing left to tidy" on a copy of the World where the
  expansion is due by definition (`World.dueKept`, its price kept aside): a verdict asks the needs, a need its quote, the
  quote the reserves, the reserves whether the expansion is due — on the World itself the question would ask itself.
- `expansionLine`: the Season card's word on it (`state/planner.ts bankBuy`, in `SYNCED`, rebuilt with `bankView` and at
  once when the cap changes): "the next is not bought: <above the cap of …, the bank would keep … under the floor, or
  something is left to tidy>", else when it is bought.
- `bankCheck` runs at boot (once the first achievements read is done), on the planner's five-minute heartbeat and at
  once when a deposit met no slot; nothing with nobody on or before the bank's details are known.
- Below `EXPAND_BELOW` 10 free slots (or the stage asking more slots: at any number, whatever is left to tidy), with no `expand` item
  queued and nothing left to tidy (`tidyLeft`): when
  `expansionOk`, the `bank` interrupt on the owned character not in a party with the shortest walk to a bank (then by
  name), one `expand` item at the agreed price.
- Otherwise a line a day says why it is not bought; with no slot free at all, a line an hour says what is stuck.
- The `expand` item: walk to the nearest bank; a price above the agreed one skips the item; the game takes the price
  from the character's gold, so the missing gold is withdrawn first (the bank short of it: an error).
- The purchase is recorded on the item before its cooldown, so a restart never buys twice; then one read of
  `/my/bank` (it failing, the slots +20 and the next price doubled locally).

## No slot, nothing to tidy, no purchase
- `bankStuck`: no slot free, no code that goes by recycling and no expansion that `expansionOk` allows (a sale waits
  for a merchant).
- Then a step that would bring a code the bank holds no stack of is no candidate (`newCodes`: a craft's or a buy's
  product, a kill's or a gather's drops its chunk expects one unit of at least): `decide.ts rank` asks it of its
  candidates.

## A 462 is an answer
- `loopkit.ts deposit` is every deposit of items: a code the bank has no slot for (`noSlotFor`: a code it holds no
  stack of, beyond its free slots — from `bankDetails.slots` and the codes `bankItems` holds) stays in the bag, the
  rest goes in (task 015).
- A 462 the game answers anyway: the local slots are corrected to the codes the bank holds, those codes go in one more
  call (never a retry of the same deposit), and the bank's details and items are read once (`readBankAfter462`, at
  most one read in ten minutes; a failed read leaves the local count).
- `exec.ts bankOff`: a full bag of codes the bank has no slot for throws `BankFullError` before walking, and
  `runLoop` ends the item — never a pause, never a block.
- A gear swap keeps such a code in the bag (`exec.ts gearSwapStep`); `deposit-all` is done when nothing in the bag has
  a slot and the pocket is empty.
- The planner hears every refusal (`setNoSlotHook`): a line, a `bankCheck` at once, and a step that ends with no unit
  after it is taken once: no block and no strike, its start not counted by the brake or the ceiling, and no candidate
  for that character for `NOSLOT_MS` (10 min) or until the bank's slots and codes or its own bag's codes the bank has no
  slot for change (`state/planner.ts bankSig`, the block's `bank`; `worldOf` drops a block whose signature moved); one raw
  line and its `end` record `noslot`.
- A fallback that ended `noslot` is never "the one whose block ends first" (`decide.ts fallback`); with nothing else left
  the character waits (`BankWait`): one `no step` line and a `nostep` record with its `until`, no decision until the
  earliest such block runs out or the signature moves.
- So a refused piece stops no step: the craft item's batch is the room beside it (`docs/arch/runner.md`), and a step ends
  for the bank only when the bag has no room for its next unit and nothing in it can be banked.

## The bags of gold and gems
- A consumable of subtype `bag` whose every effect is `gold` or `gems` (the catalog's small and plain bags of gold and
  of gems) is used, never banked (task 052).
- `deposit` first uses every one in the bag (one `use` a code, the whole stack); after the deposit it withdraws the
  bank's (one withdraw, only when the bag has room for them all — else the next visit takes them) and uses them, riding
  on that visit; `depositAll` calls it with nothing to bank too.
- The gold lands in the pocket and goes the way pocket gold goes (`depositAll`'s sweep); the gems go to the account,
  and the planner spends none (task 005); a `bag` journal record a use.
- A bag the game refuses to open (403, 404, 476, 478, 496) is banked as any item for the rest of the run (no loop),
  with one raw line.
- The tidy never looks at them: they are no gear.

## What is sold
- The merchants' order — what is sold, kept and bought — is told in `docs/arch/sync.md`; `soldKept` keeps a gear
  code of the sell list by the tidy's own tests (a running step's `wear`, a solve of today: `solvePicks`), a marked code
  only while a running step holds banked copies of it (`stock.ts reserved`), a code of the stage's `drop` always, and the
  Shattered Star's dust and fragments while stars are short (`star.ts starPlan`: never the merchant's 600 gold a fragment).
- `letGoSales`: the codes the merchants sell whole — the outdated gear with no recycler and the marked codes but the
  gear somebody recycles (no drop code: its way is never a sale).
- Every buyer for gold in today's catalog is an event's merchant (the Nomadic, Fish, Gemstone, Timber and Herbal
  Merchants): no standing buyer, so a sale waits for the merchants' order.
- What a step may plan with holds back `GOLD_FLOOR` of gold and `COIN_FLOOR` of tasks coins, nothing else: no
  merchant's floor (`stock.ts floor`).

## The dev log
- The bank's lines in the raw log follow; every `plan: bank` line and the read after a 462 also write a `bank`
  journal record (`docs/journal.md`).
- `plan: bank — <used> of <slots> slots used (<free> free), the next expansion …, bank gold …; tidy below …, buy below
  … (cap …)` with the outdated codes when under `TIDY_BELOW` — once, at boot.
- `plan: bank — <name> could not bank <codes>: no slot (…) — kept in the bag` — at most an hour a character and codes.
- `plan: bank — <free> of <slots> slots free and nothing left to tidy: <name> buys an expansion for <price> gold (…)`; with the stage's
  `bank`, `plan: bank — the stage asks 190 slots (170 now): <name> buys …` (the `not bought` line likewise).
- `plan: bank — <name> bought a bank expansion for <price> gold: slots a → b, the next costs c` (the activity log
  too).
- `plan: bank — … the next expansion costs <price> gold: not bought (<why>)` — once a UTC day (the activity log too).
- `plan: bank — no slot free, nothing to tidy, no expansion (<why>): … ; kept in bags: …` — at most an hour.
- `bank read after a 462: <codes> codes of <slots> slots (<free> free)`.
- `plan <name>: <key> ended with no unit — the bank had no slot; no candidate for 10 min or until the bank's codes or
  its bag change`, and the activity log's `bank full — <item> ends: …` when an item ends for a full bag.
- `plan <name>: no step — <name> waits: <targets> ended with no slot in the bank — … (<hh:mm>Z at the latest)`.
- `<name> could not open <n>× <code>: … — banked as any item from now on`.

## Checks
- `check-gold`, `check-tidy`, `check-full-bank`; scenarios `bank-tidy`, `bank-expand`, `bank-full-craft`, `bank-noslot-once`,
  `bank-delete`, `bank-drop`, `bank-full-deposit`, `bank-full-stuck`, `bank-not-owned`,
  `bank-462-read`, `bag-opened`, `planner-claims`, `planner-merchant`, `merchant-keeps-sap` (`docs/arch/checks.md`).
- The drop waits (task 125): a code a need asked in a decision of the last 24 h (`World.dropAsks`: the runtime's
  `PlannerState.dropAsked`, each code's last ask kept a day — `bank.ts keepDay`, a restart loses none), or a code of the recipe tree
  of a piece the stage lists that the fleet holds none of (`bank.ts unmadeLeaves`), is not destroyed; its fate says so ("kept: a
  listed piece nobody has made asks it (on drop)").
- `check-drop` (`world-2026-12-09-1345.json`, a scratch `drop`): Copper Ore deleted, not sold; Cowhide and the Highwayman Dagger
  destroyed, the Elderwood Staff recycled by Second; Gold Bar kept while Fourth's jewelrycrafting at 32 asks 128, destroyed without
  (the listed pieces it makes held), kept with one of them nobody has made or a decision of the day's ask;
  the worn and the held copies stay; a code also on `sell` or the stage's `offers`, an unknown code named and left out; an empty
  `drop` leaves the marked Wool alone; no `drop` field: every step and fate as on d9ccbcb. Scenario `bank-drop`: Copper Ore ×5,526,
  Cowhide ×215 and two Elderwood Staffs gone — one recycle, a `delete` record a call, nothing sold with the Gemstone Merchant up,
  three slots more; the marked Wool stays, the line says the marks are not read.
- `check-drop` 8–9 (`world-2026-12-12-1918.json`): 4 Enchanted Mushrooms on a scratch `drop`, 6 potions held — none of the five
  deletes them, "kept: a need asks 108 (on drop)", Third goes for salmon; 222 held: they go. None banked: one trip of 108 behind the
  5,000 fare. `check-goldday` 16: the stage's `bank`. Scenario `bank-expand-stage`: bought at 26 of 50 free with `bank` 70, none without.
