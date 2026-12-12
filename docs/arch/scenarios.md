# The harness and the scenarios

## A scenario
- A runner scenario (`scripts/scenarios/<name>.mts`) boots the real engine through `boot()` against a fake game behind
  `fetch` on a virtual clock, runs queues to the end and asserts on the world, the action trace and the queue.
- It calls `index.mts scenario` with a `ScenarioDef` and a body; `scripts/check.mts` runs it as any check
  (`docs/arch/checks.md`): by name it prints its trace, queues, dev log and journal.
- `guard.mts`, imported first, refuses to run (exit 2) on any storage but the runner's scratch file (`AMMO_CHECK_DB`, in
  an `ammo-check-*` directory of the OS temp dir) and on one that is not empty unless a restart's: importing the engine
  writes to whatever storage the process was given.
- The boot: the fake as `globalThis.fetch`; the dev log and the journal's file sinks into memory — `t.devlog()`,
  `t.journal(kind?)`, `t.files()` hold what the service would write under `logs/`; the catalog from `public/data/` (a
  missing file is a harness error, never the live API; only the atlas may be absent); the token `harness`; the world
  seeded, `setup()`, the planner's patch; then `boot()` — a failed boot sync is a harness error.
- `ScenarioDef` (it extends `fake.mts WorldInit`): `known` (an audit reference: the scenario reproduces a recorded
  defect and must fail; none carries one now), `bounces`, `expect598`, `limits` (default 500 actions and 180
  virtual minutes; passing either fails), `planner` (the planner's config patch, `setPlannerConfig` before boot),
  `setup`.
- The handle `t`: `world` (the fake's truth and its fault injection), `boot` (1, or 2 after a restart), `carried`,
  `devlog`, `journal`, `files`, `restart`, `queue(name, items)` (append and start: `addItem`, `startQueue`), `insert`
  (ahead of the head, as the planner's writers do), `run({ until?, minutes? })` (virtual time until the condition, the
  minutes, or no queue running), `q`, `calls(action?, who?)`, `inv`, `bank`, `queueWrites`, `ok`, `eq`.
- Helpers of `index.mts`: `achievement`, `merchantEvent`, `fieldEvent`, `lizardSet`, `planLines`, `eventLines`.
- `t.restart(carry)` stops the engine where it stands (as a killed service) and boots a second one in a
  new process on the same storage, the fake's world (pending faults and forced fights stay) and the clock; the
  body runs again there (`t.boot` 2, `t.carried`); its verdict is the scenario's.

## The checks on every scenario
- The mirror check: every character of the engine equals the fake's, the bank item by item, the bank's gold.
- The bounce check: a withdrawal of a code followed by a deposit of it by the same character with only moves between
  fails the scenario — two parts of the runner disagreeing about working stock — unless it declares `bounces: true`.
- The layer check: any action the fake answered 598 (the right x, y on the wrong layer, or the wrong tile) fails the
  scenario unless it declares `expect598: true`.
- The verdict is the last line: `ok [N actions, M virtual min]`, `FAIL — …` or `known defect reproduced (…)`.
- Exit codes: 0 pass; 1 fail — a `known` scenario that passes too ("fixed? remove the marker"); 2 a harness error (an
  unanswerable call, a broken boot); 3 a known defect reproduced.
- A failure prints the last 40 calls, the queues, the last 30 dev-log lines and journal records; a named run prints all.

## The virtual clock (`scripts/harness/clock.mts`)
- `Date`, `setTimeout` and `setInterval` follow one counter that moves only inside `advance`, which jumps from timer to
  timer (ties in creation order); between two timers the real event loop turns once, so every promise continuation of
  the last callback runs before the clock moves.
- Every scenario starts at `T0`, 12:00 UTC on 2026-01-15, half a day from the 00:05 UTC offerings trigger;
  `AMMO_CHECK_NOW` starts it elsewhere — a restart's second process, `late.mts` imported first (21:50 UTC),
  `journal-files` (22:50).
- `drain` fires what is due within a few hundred ms without yielding: buffered writes land, no engine code continues.

## The fake game (`scripts/harness/fake.mts`)
- A `fetch` for the game's API: shapes from `docs/api/openapi.json`, codes and formulas from
  `docs/audit/domain-rules.md`; a rule nobody confirmed is marked `guess:` in the code.
- Another origin, a call it does not implement, or a request after the body is over ends the scenario as a harness
  error.
- The world (`WorldInit`): characters (any Character field, `bag`, `layer`; a new one has the naked base HP 115 + 5 ×
  level, initiative 100, every skill at 1, a bag of 100 + 2 × (level − 1)), `bank`, `gold`, `events`, `achievements`,
  `pending`, `offerings`, the bank's `slots` (default 500), `nextExpansion` (4,500) and `ladder`, the tasks' `draws`
  (default Chicken ×50), a `raid` (its code and boss, `opensIn` minutes, its hours and pool; `world.raid`).
- Beside it: `world.ge` and `world.geHistory` (the exchange), `world.skew` (the game's clock less the engine's),
  `world.yields` (a source's fixed yield), `world.geFail` and `world.publicFault` (refused public reads),
  `world.readFail` (a path's next account reads answer 503; kept over a restart), and the
  counters `trace` (every action call), `reads` (account reads), `geReads`, `geHistoryReads`, `publicReads`.
- Fault injection: `world.fault({ who?, action?, n, code, message? })` answers the next n matching calls with the code
  (`"network"`: a transport failure); `world.forceFight(who, …)` fixes its next fights (result, HP lost, turns, gold,
  drops, potions drunk).
- An action runs on a copy and is committed whole, so a refusal changes nothing; every cooldown is at least 3 s; a call
  inside the character's cooldown by the game's clock (`world.skew`) answers 499.
- `move` walks its own path-finding, written apart from `route.ts` so a region the engine gets wrong answers 595:
  four-neighbour steps on one layer around blocked tiles, a restricted tile only from another, never through a
  conditional tile; 490 already there, 596 blocked, 496 a gated tile whose achievement the scenario has not completed;
  each map crossed 5 s.
- `transition`: 404 none, 492 a gold fare short, 478 a key or carried item missing (`has_item` counts bag and worn,
  keeps it; a key `cost` is consumed), 496 any other condition (an achievement's); 5 s.
- `gathering` and `fight` yield a drop on every rate-th action at its minimum quantity (or `world.yields`); a tool's cut
  shortens a gather or a craft.
- `crafting`: 5 s a run; 497 when the products do not fit once the materials are gone. `recycling`: on the item's
  workshop at its level, `xp.ts recycleReturn` units of the recipe's ingredients back.
- The bank: item and gold deposits and withdrawals, 462 for a code with no stack and no free slot; `bank/buy_expansion`
  adds 20 slots for the character's gold, the next price doubled unless `ladder` gives it.
- `equip`, `unequip`, `npc/buy`, `npc/sell`, `grandexchange/buy`, `create_buy_order` and `cancel` (`geFill` fills ours
  into a pending item); `use` heals with a food, opens a bag (its gold into
  the pocket, gems not kept) and takes a teleport to its map, the item consumed (a walk onto restricted tiles
  stays refused); any other consumable ends the scenario; `offering/accept` and `offering` from the
  scenario's list; `task/new`, `task/complete`, `task/cancel` (monsters tasks; a cancel takes a tasks coin);
  `claim_item/{id}`.
- `fight` alone: `simulate()` with a fixed random source (circular on purpose — it tests the runner, not the simulator)
  or the forced outcome; it drinks the worn potions it uses; a won kill of the held task's monster counts for the task;
  a loss wakes the character at (0, 0) on the overworld with 1 HP.
- `fight` with `participants`: a boss only (486), two more at most (422), each on the tile (598) and off cooldown (499);
  `simulateParty` or the leader's forced fight; each member its own drops and gold; a loss wakes all at (0, 0); every
  member in the fight's cooldown and echoed.
- `fight` on the raid's tile: 567 before its opening, after its end or with its pool empty; the members as a party's;
  the forced fight (its `dmg`) or `simulateParty` (won: a member stands at turn 100); the pool less the damage; each
  member's XP the boss's formula on the damage at the average level; each drinks its worn potions; a loss wakes all at
  (0, 0). At the instance's end one pending row: a coin a 5,000 of the account's damage (25 at most), a small bag of gold
  a 25,000 (3 at most).
- Reads: `/my/characters`, `/my/bank`, `/my/bank/items`, `/events/active` (live events only), `/my/pending_items`, the
  account and its achievements, `/my/{name}/offerings` (the day's skills are the list's categories but combat).
- Public reads: the exchange's orders from `world.ge`, an order by its id, a code's trades from `world.geHistory` (404
  when none); the leaders' read asked without a token, byte for byte from report 024's snapshot under
  `docs/strategy/024/snapshot/`; `/raids/{code}` without a token from `world.raid` (counted in `world.raidReads`).
- Not modelled: XP and levels (as the scenario set them), task trades and exchange, give; the achievements are what the
  scenario wrote, nothing the fake does moves them; the altar has no favor effects, XP reward or rotation.

## The scenarios
- 115 scenarios, a family a section below, one line each; `potions: true` in a line: the scenario sets that switch.

## Scenarios: the runner's answers
- `transient-faults` — a transport failure, 499, 497 and 461, each once, ridden out; injection reaches every layer.
- `486-after-500` — a server 500 then 486 on the retry: the 486 is held like the 500 and the queue goes on.
- `486-keeps-coming` — a 486 that keeps coming is retried 6 times 5 s apart, then pauses, the code in the error.
- `598-is-an-answer` — one 598 reruns the item on a tile picked anew, a second in a row skips it; never a pause.
- `cooldown-skew` — the game's clock off the engine's: as many actions an hour as with none, no 499.
- `no-route` — a target behind a keyed transition (the lich) and a place pinned there: the item skipped and said, no move
  sent, the next item runs.
- `old-queue-item` — a stored item with x, y and no layer runs on the overworld; a character underground walks out
  first.

## Scenarios: the queue's items
- `gather-and-bank` — a gather ×25 with a 10-item bag banks off every fifth; a deposit-all the last bagful.
- `craft-from-bank` — a craft ×3 from the bank: withdraw, walk to the workshop, craft.
- `fight-and-rest` — fights with `food: false` rest between; a forced loss walks back from (0, 0), heals, carries on.
- `food-from-bank` — fights with food on: the hurt fighter fetches cooked food, eats where a wound is worth a portion,
  rests the rest; nothing goes back.
- `shop-and-reset` — a purchase from the pocket, a sale to an event merchant, a full bank reset into the mining set.
- `reset-stashes` — a `gear` item with `reset` banks the bag but `keep` and the set, the pocket's gold and every worn
  slot the set leaves.
- `swap-keeps-loot` — a tool swap on the bank tile leaves the carried ore in the bag; banked only when full.
- `swap-makes-room` — a full bag at the bank: the swap banks exactly the room it needs, and completes.
- `buy-head-changes` — a buy whose head changed in flight buys once: the purchase is recorded on the item.
- `buy-with-bank-gold` — the gold comes from the bank, one `npc/buy`, a `spend` record.
- `buy-with-item-currency` — an offer priced in an item (wool for cloth) is bought once.
- `task-visit` — the `task-visit` item: an items task cancelled with a coin from the bank and a monsters task taken; a
  finished task turned in and a new one taken; no coin anywhere, the task kept; a fight item's kills count for its task.

## Scenarios: crafts and recycling
- `craft-fits-products` — a craft's batch takes the room of its products: cheese, 95 milk a trip in a bag of 191.
- `craft-full-twice` — a 497 with only the craft's materials in the bag banks the bag and re-sizes the batch; a second
  ends the step blocked at once (`bounces`).
- `recycle-restart` — a restart inside a recycle's cooldown: the call counted at its echo, the item done, no second
  withdrawal.

## Scenarios: transitions and tolls
- `transition-gather` — gold rocks behind a free transition: two transitions a round trip, no 598.
- `transition-fight` — rats in an interior: fight, rest, the bag full, to the bank and back in.
- `transition-key` — lava fish behind a keyed transition: the reset takes the key, it rides `keep`,
  the transition consumes it, the free way back walked, the catch banked.
- `transition-toll` — the isle's fares: the reset withdraws and keeps them, the bank-off and the closing deposit-all
  walk out paying; each a `spend` record.
- `transition-carried` — a `has_item` transition: the cloak rides `keep` through the fights, lets the fighter in, and
  the closing deposit-all banks it.
- `transition-no-way-back` — on the isle with no fare: each item ends with a line, no pause.
- `island-piece` — on the isle, a piece's material banked: the next step sails home once and makes it.
- `transition-refused` — a fare at the gold floor: no step behind the boat, nothing spent.
- `gold-day`, `gold-day-rune`: `planner/gold.md`; `island-secured`, `island-alone`: `checks-cap.md`.

## Scenarios: the bank
- `bank-full-deposit` — a 462: the held code goes in a second deposit, the new one stays in the bag, the next resets do
  not offer it; a `plan: bank` line; nothing paused or blocked.
- `bank-not-owned` — the same for a character the planner does not own: its bank-off and deposit-all leave the code.
- `bank-462-read` — after a 462 the bank's details and items are read once; a second within ten minutes reads nothing.
- `bank-tidy` — tidy steps recycle outdated gear before anything else, a workshop's codes whole, until `TIDY_BELOW`
  slots are free; then an ordinary step.
- `bank-expand` — nothing to tidy and few slots free: the bank interrupt buys one expansion on the character nearest a
  bank, with its lines; over `config.expansionCap` nothing, a `plan: bank` line and `bankBuy` saying so; a cap the page
  writes moves it to the floor. `bank-expand-stage`: the stage's `bank`.
- `bank-full-craft` — a full bank, three refused pieces in a bag of 108: the craft runs to its 150 units in batches the
  room beside them takes, the pieces stay aboard.
- `bank-noslot-once` — a bag full of a code the full bank has no slot for: each fallback starts once in ten minutes, one
  line and one `noslot` end each, then a wait; no flap, brake, block or strike; tried again past ten minutes.
- `bank-delete`, `bank-drop` — a marked code with no buyer and no recipe; the stage's `drop` (`planner/bank.md`): a bagful
  deleted at a time until the bank holds none, a `delete` record each.
- `bank-full-stuck` — no slot, nothing to tidy, no expansion: a step bringing a new code is no candidate, the character
  works with what the bank holds, a `plan: bank` line within the hour.
- `bag-opened` — a carried bag of gold is opened before the deposit, the bank's bags taken and opened on the same visit,
  the gold banked, a `bag` record a use.

## Scenarios: the planner's loop
- `planner-picks-kill` — boot, achievements read, decide, the step's items, the next step: never an owned character
  without a running queue.
- `planner-supply-step` — a `src:copper_ore` step (reset, gathers, deposit-all) for a dagger's bars: sampled, not
  blocked.
- `planner-takes-over` — switched on: the queue's items logged and dropped, the first step runs; the harness's `addItem`
  leaves the owned queue as it is.
- `planner-off` — switched off mid-step: no `pl:` item left, the queue empty and stopped, blocks and costs kept, and
  nobody writes to it after.
- `planner-restart` — a restart mid-step: re-attached by ids, counter and running seconds kept, no new decision.
- `planner-step-pauses` — a paused item blocks target@character 6 h with its error; another step runs at once.
- `planner-ends-empty` — a target gone before the first unit (598 twice): blocked as a stall (`expect598`).
- `planner-stalled` — a counter still past max(20 min, 5 × the unit) of running: replaced and blocked "stalled".
- `planner-stall-hunt` — a level step hunting with kills and no unit is work, not a stall.
- `planner-stall-level` — a level step with no XP, kill, gather or craft of its own (483 injected) is blocked at 60
  minutes of running, summed over a restart; the block line says what stood still.
- `planner-flapping` — a target started six times in ten minutes is blocked 30 minutes for that character, one
  `flapping` line, and the same `start()` decides again (the fallback).
- `planner-brake-target` — the brake is per target: different short supply steps are work; one kill target is blocked.
- `planner-never-idle` — every target blocked: `decide()` returns the fallback gather chunk and it runs.
- `planner-inflight-left` — a running `ach:` step counts in the World only what it still has to do.
- `planner-claims` — a completion read, one pending-rewards read, a `claim` interrupt on the character with the emptiest
  bag; a claimed bag of gems is opened before the deposit.
- `planner-interrupt-offering` — the offering interrupt goes ahead of the running fight, does the day's offering, and
  the step resumes with its counter; its seconds are not the step's.
- `planner-offering-catchup` — at boot one offering interrupt for each owned character, none for another; one already
  done ends at once; a pause at the altar (a 422) removes it and it comes back an hour later.
- `planner-merchant` — the Nomadic Merchant's order for an owned character goes in through `interrupt()` ahead of the
  running item; the step resumes with its counter.

## Scenarios: stalls of a craft
- `stall-bagful` — a craft step of three bagfuls, each call cooling down long, runs to its end with no block.
- `stall-bagful-restart` — a restart in the second call's cooldown: the cooldown waited out (a 499), the bagful banked,
  the third call made; done with exactly the step's materials.
- `stall-bagful-more` — the same with a bagful more in the bank: three calls, the fourth bagful left.
- `stall-craft-still` — a craft that never lands (499 for 50 minutes) is blocked as stalled at two of its longest calls
  with their trip.
- `stall-boot-drop` — at boot a "stalled: its counter still" block on a craft target is dropped with its strikes, a
  brake block the floor would not write now too; the other blocks stay.

## Scenarios: consumables and food
- `consumables-fight-takes` — a fight step's reset withdraws exactly its planned potions and food, the next tops them up
  without banking first, a gather's reset banks the rest.
- `consumables-run-dry` — the planned potions run out: the fight item ends, the step is sampled, nothing blocked.
- `consumables-no-field-brew` — no gather or brew inside a fight item: a supply step brews from the bank, then the kill
  runs with its take (`potions: true`).
- `consumables-supply-chain` — potions through the bank by whoever is placed best: one character gathers and brews, the
  other kills with the stock (`potions: true`).
- `consumables-not-owned` — a character the planner does not own brews its potions and cooks raw food inside its item.
- `consumables-event-trip` — an event trip takes what its kills drink, ends when they are gone; with the reserve empty
  the next spawn has no member ("its stacks buy 0 kills").
- `consumables-food-bag` — a reset takes at most half the bag of planned food; the bank-off keeps it, banks the drops.
- `consumables-food-fits` — the planned food is one the fight's loss covers at least once: chicken eaten, wolf meat
  kept.
- `food-level-eats` — a fighter's level step with food banked eats between fights instead of resting the loss.
- `kill-sliver` — potions for a sliver of kills: no kill step, the potions' need first (`potions: true`).

## Scenarios: fights
- `fight-wears-plan` — a fight step wears its `wear`, not the executor's solve; a piece the bank lacks: one raw line and
  the executor's solve.
- `fight-brake` — losses as forecast run on; far fewer wins than forecast end the step and block the monster for that
  character, the why naming forecast and won; no pause.
- `fight-on-hp` — 93 HP lost a fight: with bass it eats one at a 300 deficit, never rests; no food, it rests once its p
  at the HP in hand drops; a set at 79.7% rests after each fight.
- `loss-fight-step` — a fight step and an event trip lose two fights in a row and go on; a `loss` record each.
- `loss-offering` — an offering's fights lost twice go on, and the offering is completed.
- `loss-train-hunt` — a train loop's hunt lost twice goes on.
- `rune-bought` — a healing rune bought where it pays, through the merchant interrupt, once; worn.
- `rune-stays` — a worn rune stays through a gathering reset and a fight step whose set names none.
- `pearl-bought` — 20 small pearls banked and a pearl wanted: one bought through the merchant interrupt; the fighter's
  kill step wears it in the doll's slot, a gather keeps the doll.

## Scenarios: events and merchants
- `event-fleet-monster` — a monster spawn with demand: an `event` interrupt for each capable owned character, each
  resuming its own step after; one `plan: event` line; no bounce.
- `event-resource-skill` — a resource spawn: those at its skill level go, the one below stays with its reason.
- `event-skips-unable` — only the member that wins the monster with the bank's set goes.
- `event-enough` — a small demand takes one member; the others stay, "not needed".
- `event-not-needed` — a spawn nobody needs: nobody goes, one line however many polls.
- `event-too-far` — too little time left after the walk and the reset: nobody goes, the line gives the minutes.
- `event-late-offering` — after 22:00 UTC a character with its offering open is no member; another goes (`late.mts`).
- `event-take-pays` — a member's kills are what its take pays for; members are added until the demand is met, a share
  under `SLIVER` is none.
- `event-trip-takes-plan` — a trip's plan stays inside the stock; its reset takes what it planned, wears its set.
- `event-covered` — the demand covered mid-trip: the next poll ends the trips, the way back kept.
- `lab-collars` — the hellhound's stock brewed, its hunter's 24 kills, the 4th collar ends it.
- `merchant-order` — a merchant while an unowned character works: no trip, nothing sold or bought.
- `merchant-keeps-sap` — with no `sell` list, nothing a recipe uses is sold: no trip.

## Scenarios: the market and coins
- `market-poll` — the market read writes a whole line at boot, a changed code's line, nothing for a failed read, a
  `gone` line.
- `market-buy` — a material bought: one history read for its reference, then `buy:copper_bar` — deposit-all, the exact
  gold, the order read by its id, bought, deposit-all; a `spend` record; the day's gold counted.
- `market-counter` — the order's price moved or the order gone at the counter: nothing bought, the gold banked again, a
  `market` record, the order not taken again before the next read.
- `market-bought-piece` — a piece with no recipe on sale is bought by a worker and worn by the fighter's next step.
- `market-bid`, `market-bid-refused`, `market-offer`, `market-offer-fill`, `market-offer-refused`, `market-offer-stale` — bids and offers
  (`planner/bids.md`).
- `coins-own-material` — tasks coins above `COIN_FLOOR` buy an objective's crystal (a `spend` record); with none above
  the floor the objective waits, "tasks coins: 0 of 8".

## Scenarios: offerings
- `offering-drained-stack` — a drained potion stack re-solves the set; the fights win with what is left and it
  completes.
- `offering-keeps-lizard-eyes` — an offering never takes an event-only material from the bank; a lower bracket instead.
- `offering-retry` — an offering left open is tried again that day once its item is banked, a craft offering's potion
  taken from the bank.
- `offering-retry-category` — the hour between retries is a category's.
- `offering-598` — a 598 at the altar once: looked for again, accepted and completed; twice in a row: the offering
  skipped, the next item runs; never a pause (`expect598`).

## Scenarios: training
- `train-from-bank` — the train item crafts its runs from the bank, recycles, no hunt, ends at them.
- `train-bank-only` — a train item with `bank`, a drop missing, ends without a hunt.
- `train-fleet-wait` — a train step whose materials went ends with no unit, no block, no strike; such a block standing at
  boot is dropped.
- `train-hunt-eats` — a train item short of a drop hunts it, eats the bank's food in the room its batch leaves.
- `train-hunt-verdict` — the hunt wears the set its verdict judged, no brew set, and fights.
- `train-gear-loop` — the hunt's set withdrawn into a nearly full bag is worn, not banked again.
- `train-bag-room` — the hunt takes no more than the bag holds beside its batch (`trainRoom`).
- `train-craft-set` — after a hunt the craft set worn before a batch of 5, not before a last single run.

## Scenarios: the journal, the files, the boot
- `journal-step` — a gather step and a kill step: a `step` and an `end` record each, the meter's groups summing to the
  wall seconds; what was withdrawn, drunk, eaten and banked.
- `journal-block` — a step that ends empty and one that pauses: each `end` says how, a `block` each, a `pause` record.
- `journal-interrupt` — an interrupt inside a step: `int` and `int-end` with its own meter; the `end` holds only its
  own.
- `journal-restart` — a restart mid-step: the second `boot` names the re-attached step; its `end` is partial.
- `journal-files` — across an hour's and a day's turn: lines and records in their own hour's and day's files, the day's
  World snapshot once a day (a World built from it alone decides), the status rewritten whole every minute.
- `leaders-daily` — the leaders' read once a UTC day at 12:22, its requests without a token, one at a time and spaced,
  the bodies byte for byte, one `leaders` record; a restart does not read twice; a 429 or a 503 ends the day's read.
- `outlook-service` — the outlook's service side with a fake runner: the road lands on the signal, in the journal and
  the status; a config change kills the child and starts another 30 s later; a failing child leaves the last road; ↻ at
  most once a minute; a restart shows the stored road.
- `cleanup-boot` — what deleted features stored is dropped at boot, a raw line each; the planner's step re-attaches; a
  kept item of a character that is off runs to its end.
- `boot-bank-read-fails` — a restart whose `/my/bank/items` read fails: the stored bank is kept, a raw line says so,
  and the planner's first step is the one it took on the bank read before.

## Scenarios: a party
- `party-step` — three members reach the lich through its keyed transition (a key each) and wait; the leader fights with
  `participants` twice; every echo folded; a `party` record a fight; no other interrupt meanwhile.
- `party-loss` — a lost boss fight is an outcome: every member at (0, 0) takes its next entry's key from the bank, walks
  back through the keyed transition and the party fights on to its kills; the boss blocked for nobody.
- `party-brake` — three losses in a row against a forecast near a sure win: the first two are outcomes, the third is the
  brake's — the step ends for all, the boss blocked for each member, the why "the brake vs Lich: forecast …, won 0 of 3".
- `raid-window` — the raid's step: each member pays the 5,000 toll and stands on (−4, 10); no fight before the opening;
  a win, a loss (every member fetches its fare and walks in again), wins until the pool is empty, then the window's end
  ends it for all, no block; each `party` record with its damage and the potion stacks before and after; the
  rewards read after the end, claimed once the party is over (8 coins, a bag of gold opened); the window's `raid` record.
- `raid-purse` — the window's purse (20,000) cannot pay the way back in after a loss: the step ends for all, the why,
  no fare fetched, no block.
- `raid-potion` — the raid's way in by the Enchanted Potion, the purse at 0: each member `use`s its entry's potion from
  the bank and stands on (−4, 10) before the opening, no transition; a loss — each uses its spare at (0, 0), back on the
  tile, the step goes on; a second loss with no spare and none banked: the step ends for all with the why, no block; six
  `spend` records `way`.
- `raid-rides` — Thursday's trio (`raid-2026-12-03.json`) in the raid, First's take 400 Greater Health in a bag of 420:
  its reset wears 100 and carries 300; forced wins drink 22 a fight; on the tile the slot is topped up from the bag each
  time it falls under 50 (66 four times, then 36); after 18 fights the gate falls under the floor where the stacks whole
  pass — the step ends for all, "the kit: 4 Greater Health Potion left, a fight drinks 24", no block.
- `raid-refused` — as `raid-rides`, every `equip` of First's refused (491) after the first fight: the top-up refused once, said,
  no pause; the slot rides as it is until it no longer pays, then the same end ("the kit: 0 … left"), no block.
- `raid-brake` — the same trio with its potions in hand loses three raid fights (forced): each member back in by an
  Enchanted Potion from the bank after the first two, the third is the brake's — the Pixie blocked for each member
  ("the brake vs Pixie: …"), no "the kit:".
- `salmon-stock` — the salmon's stock (the Enchanted Fairy listed, nobody fishing 40, none banked): no order — the page's
  line "Salmon ×50 wanted: no sell order stands"; an order of 100 at 2 laid between two reads — on the tick after the
  read that shows it, Pia's (a gathering worker's) `merchant` interrupt: the exact gold withdrawn, 50 bought by the
  order's id, a `spend` `market` record, 50 banked, the line gone; her gather step runs on.
