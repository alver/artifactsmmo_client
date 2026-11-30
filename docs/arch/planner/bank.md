# The planner: the bank

- **The bank (task 015, `src/plan/planner/bank.ts`)**: a slot is a code, whatever the quantity. The runtime's World
  carries `bankSlots` and `nextExpansion` (`worldOf`); the forward model has none, so nothing of this fires there
  (invariant 21). **Outdated gear** (`tidyVerdicts`): a gear code of the bank (weapon incl. tools, shield, helmet, body,
  legs, boots, ring, amulet) with a recipe, recyclable, some character that is on may recycle it (the lane's crafter
  first: `mayCraft`; and `xp.ts autoRecyclable`), at least `TIDY_MARGIN` 10 levels below the lowest combat level of the
  fighters that are on (task 052: the workers do not level combat — Fourth's 29 had kept 13 codes of level 20, 120
  pieces, by that clause alone; with no fighter on, everyone's; `check-gold` case 8; the mechanism checks whose fixture
  banks have under 40 free run with a roomy bank — `bankSlots` undefined: `check-alchemy`, `-demon`, `-fed`, `-seconds`,
  `-stage`, `-tools`; `check-alchemy` case 5 keeps the fixture's slots, its record `alchemy-none-052.json`: Second's
  step the tidy), worn by nobody (a worker's wear keeps its pieces by this clause), named by no running step's `wear`,
  picked by no solve the planner makes today (each character's XP pick, the open kill objectives' and `src:` kills'
  monsters ten levels up, the events it can be a member of, every gathering lane's tool), used by no recipe, asked for
  by no open objective's inputs, bill or gear piece; and what comes back is held, or the codes that bring a new one free
  more slots than they add. **The tidy step** (`tidyStep`, `Step.as` `"tidy"`, target `tidy:<code>`): while fewer than
  `TIDY_BELOW` 40 slots are free (task 041; 15 before) it goes before any other step (`rank()`), one character at a
  time, up to three codes of one workshop, every copy reserved (`withdraw`); compiled to `[recycle ×N of each code,
  deposit-all]` — no reset (a craft reset strips the worn set into a full bank and can wear the piece to recycle). **The
  expansion** (`state/planner.ts bankCheck`, the 5-minute tick, boot and every refusal): below `EXPAND_BELOW` 10 free
  with nothing left to tidy, the `bank` interrupt on the owned character with the shortest walk to a bank buys one
  (`expand` queue item: walk, withdraw the price — the game takes the character's gold —, `buyExpansion`, one read of
  `/my/bank`) when the price is at most `config.expansionCap` (60,000, not in the UI) and the bank keeps `GOLD_FLOOR`;
  else one line a day says why. **No slot, nothing to tidy, no purchase** (`bankStuck`): a step that would bring a code
  the bank holds no stack of (`newCodes`) is no candidate; an hourly line says what is stuck. **A 462 is an answer**
  (settled point 1, every character): `loopkit.ts deposit()` is every deposit — a code the bank has no slot for
  (`noSlotFor`, from `bankDetails.slots` and the codes `bankItems` holds) stays in the bag, the held codes go in (on a
  462 anyway: in a second request, and the local slots are corrected); `bankOff` with nothing bankable throws
  `BankFullError` before walking, and runLoop ends the item (never a pause); a gear swap never offers such a code;
  `deposit-all` is done when nothing bankable is left; the planner hears of it (`setNoSlotHook`: a `plan: bank` line,
  `bankCheck`) and does not block a step that ended empty for it. **Task 052 (Alex, 11-30): the bags are opened at
  once** — a consumable of subtype `bag` whose every effect is `gold` or `gems` (the small and plain bags of gold, 1,000
  and 2,500; of gems, 25 and 50) is used, never banked: `deposit()` uses every one in the bag first (one `use` a code;
  docs/api: no conditions, 478 when not carried), and, at its end, takes the bank's (one withdraw, when the bag has the
  room — else the next visit) and uses them, riding on that visit (`deposit-all` calls it with nothing to bank too); the
  gold lands in the pocket and goes the way pocket gold goes (`depositAll`'s sweep), the gems to the account (the
  planner spends none: 005's decision); a `bag` record a use; a code the game refuses to open is banked as any item from
  then on (no loop), one raw line. On no sell list, kept by no tidy (it is no gear). Scenario `bag-opened` (the fake
  opens a bag of gold; gems are not kept), `planner-claims` (a claimed bag of gems opened before the deposit). Lines:
  `plan: bank — <used> of <slots> slots used …` at boot, `<name> could not bank <codes> …`, `… buys an expansion for
  <price> gold`, `<name> bought a bank expansion for <price> gold: slots a → b, the next costs c`, `… not bought
  (<why>)`, `no slot free, nothing to tidy, no expansion …`. **The sell rule** (settled point 6): the merchant standing
  order sells no code any recipe uses (sap, shell left the list; golden shrimp and egg stayed), and `stock.ts floor` is
  the gold floor alone — task 041: only while `stage.json` has no `sell` list ("Event standing orders"). **Task 041
  (Alex, 11-28: no expansion at 112,000 — the bank is cleaned instead)**: `TIDY_BELOW` **40** (15 before: with 19 free
  it never ran; its verdicts, the level margin and the expansion's rules stay). **The cut** (`cutStep`, `Step.as`
  `"cut"`, rule `cut`, target `cut:<code>`): `stage.json`'s `cut` (products of one material: a gem is 24 stones,
  mining 20) — while the bank's stones make at least `CUT_MIN` 6 of them together, a step of the mining lane's holder
  (else the first character that is on with a recipe's level; one at a time), ranked right after the tidy (`rank()`); up
  to three products a step, the most first, compiled to `[craft ×N of each, deposit-all]` with no reset (the craft item
  withdraws a bagful of stones at a time and banks the gems between), the stones reserved (`withdraw`); it goes on, step
  after step, until no whole batch is left (the next step of a character whose last step cut), the remainder stays; no
  objective, training or need; the forward model has no `cut` (`road.ts`), so it does not cut. `check-gold`; scenario
  `planner-merchant` (the `sale` record).
