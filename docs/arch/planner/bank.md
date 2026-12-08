# The planner: the bank

- Code: `src/plan/planner/bank.ts` (pure); the runtime's side is `bankCheck` in `src/state/planner.ts`, every deposit
  goes through `deposit` in `src/state/loopkit.ts`, the `expand` item is in `src/state/queue.ts`.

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

## Alex's mark
- `config.letGo`: item codes, gear or not; the Bank tab writes the whole list (`setPlannerConfig`).
- A marked gear code goes whatever the clauses say (its why "marked"), at any number of free slots: recycled by
  somebody that is on, else sold; the worn copies stay, the banked ones go — once no running step holds one (its
  `withdraw`, a `wear` its character does not own yet: `stock.ts reserved`), which the tidy (every copy free to it) and
  the merchants (`soldKept`) wait for.
- A marked code that is no gear is sold whole to its merchant.
- A marked code with no way out — nobody that is on recycles it, no merchant buys it — is deleted (the delete step,
  below); one with a buyer waits for its buyer, one somebody recycles is recycled. The planner deletes nothing unmarked.
- The mark stays until Alex takes it off: what reaches the bank under that code later goes too. Nothing is made, hunted
  or gathered for a sale.

## The Bank tab's verdicts
- `bankFates`: every bank code's fate — "goes: recycled by <who>", "goes: [n] sold to <merchant> at its next visit" (a
  marked code, an outdated piece with no recycler, a code of the sell list above its count), "goes: deleted" (a marked
  code with no way out), "kept: <clause>" (a material: the recipes that use it, up to which level), "no way out" (an
  unmarked piece); with the count of recipes that use it and their highest level, and `noWay` when a mark would delete it
  (nobody that is on recycles it, no merchant buys it: the 🗑 confirm says so).
- `state/planner.ts bankView` (in `SYNCED`) holds it, rebuilt on the planner's minute (`bankViewNow`, about one
  decision's cost) and at once when a mark changes; sent only when it changed.

## The tidy step
- `tidyStep`: while fewer than `TIDY_BELOW` 40 slots are free (task 041), or while a marked code may be recycled, a step
  that goes before any other of every rank (`decide.ts rank`, rule `tidy`, goal "free bank slots"); none while another
  character's tidy step runs.
- Its codes: the ones that go by recycling this character may recycle at the recipe's level (at 40 free or more only the
  marked ones), every copy of them free to it, not blocked for it (`tidy:<code>`); a fighter only pieces of a gear craft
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
  `npcForSell` buyer), every banked copy free to the character (`stock.ts available`: never what a running step holds;
  a worn copy is no banked one), up to three codes, the most copies first, not blocked for it (`delete:<code>`).
- A step of the tidy's rank (`decide.ts rank`, rule `tidy`, right after the tidy step) and `as` "tidy": one at a time
  with the tidy's, and "something is left to tidy" while it runs; at any number of free slots; none in the forward model.
- Target `delete:<code>`, work `delete` with the codes and copies, the copies reserved (`withdraw`), its hours the walk
  to the bank and a `delete` call a bagful (`DELETE_SEC` 3 s whatever the quantity: the 18 calls of 12-01); its why "tidy: <Code> ×n deleted (marked; no recycler, no buyer): frees …".
- Compiled to a `delete` item a code (`docs/arch/runner.md`): at the bank a bagful withdrawn and deleted, again until
  the bank holds none; a `delete` record each call. A mark taken off drops the code's `delete` items at once.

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
- `expansionOk`: the next expansion may be bought when its price is at most `config.expansionCap` (Priorities' "a bank
  expansion may cost at most", one `setPlannerConfig`) and the bank keeps `GOLD_FLOOR` 5,000 gold after it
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
- Below `EXPAND_BELOW` 10 free slots, with no `expand` item queued and nothing left to tidy (`tidyLeft`): when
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
  only while a running step holds banked copies of it (`stock.ts reserved`).
- `letGoSales`: the codes the merchants sell whole — the outdated gear with no recycler and the marked codes but the
  gear somebody recycles.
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
- `plan: bank — <free> of <slots> slots free and nothing left to tidy: <name> buys an expansion for <price> gold (…)`.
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
  `bank-delete`, `bank-full-deposit`, `bank-full-stuck`, `bank-not-owned`,
  `bank-462-read`, `bag-opened`, `planner-claims`, `planner-merchant`, `merchant-keeps-sap` (`docs/arch/checks.md`).
