# Sync: one read, then the echoes

## One sync at boot
- Read `src/state/sync.ts` and `src/state/apply.ts` together: the whole read budget is spent or saved there.
- `boot()` (`sync.ts`, called by `main.ts` once the port is bound): drops the deleted features' stored keys
  (`sync.ts dropOld`, `docs/arch/runner.md`), restores the persisted state (`persist.ts loadPersisted`), loads the
  catalog from `public/data/*.json` (`docs/arch/data.md`), then, with a token: `reconcile()`, `resumeQueue()`,
  `resumePlanner()`, the event orders and their poll (`watchEvents`), the market poll (`market.ts startMarket`).
- `reconcile()` is the one authoritative read of the account: `/my/characters`, `/my/bank`, `/my/bank/items`,
  `/events/active` and `/my/pending_items` at once, then `/accounts/{account}`. A failed bank, bank items, events,
  pending or account read keeps what is held (the bank's items: at boot the stored ones, with one raw line
  `sync: /my/bank/items not read (<message>) — the known bank kept: <n> codes`); a read that succeeds with no item is
  an empty bank. A failed characters read sets `lastError`.
- The pending items are the achievements' unclaimed payouts: the Achievements tab's badge and list. The planner's
  `claim` interrupt claims them; a claim's echo drops the row in `apply.ts`, with no read.
- `reconcile()` runs once a boot: the page has no Refresh (task 109), a restart is the read again. With no token the boot
  reads nothing; the page and the console say "no token: set TOKEN in `.env` and restart the service".
- Read when the service asks, never polled, neither exposed to the tab: `loadAchievements` (the planner's reads,
  `docs/arch/planner/core.md`) and `loadPendingRewards` (after a completion read, a raid's window, a filled bid). The
  offerings: `docs/arch/runner.md`.

## After the sync: the echoes
- Nothing polls the account. Every action endpoint echoes the authoritative `character` (a fight: `characters`; a give:
  the receiver too) and an item move the whole bank (a gold move: the bank's gold).
- `applyActionResult` (`src/state/apply.ts`) is the single chokepoint that folds an answer into state: no GET after a
  write. It also folds an offering's accept and complete, drops a claimed reward and hands each fight to the
  simulator's check (`sim/validate.ts`, `docs/arch/fight.md`).
- The account's reads, about 300 an hour, are the scarcest budget; actions are about 2,000 an hour, and the runners,
  paced by each action's cooldown, stay well under.

## The standing polls: public data endpoints
- Events: `/events/active` into `activeEvents` (`store.ts`; the helpers in `src/state/events.ts`). Read in the sync,
  then by `refreshEvents` (`sync.ts`) every `eventorders.ts eventPollMs`: 2 min while an owned character's World has
  event-gated demand open (`src/plan/planner/events.ts eventDemandOpen`), else 5 min (task 013).
- A failed events poll keeps the list; the next poll is scheduled whatever happened, and the event orders run after
  each one.
- Why a poll: an event is not seen in any echo; it spawns by chance (1 in `rate` a minute while not up) and lasts its
  `duration`. `/events/active` is a public data endpoint (2,000 an hour per IP), never the account's bucket; the
  realtime websocket that pushes `event_spawn` is for members, and the account is not one.
- A new spawn is a ⚡ line of the activity log. An event's expiry is enforced locally: the 4 Hz clock in `store.ts`
  drops one whose `expiration` has passed, and `src/state/events.ts liveEvents` reads only the unexpired.
- Event tiles overlay the static map: `MapView`'s drawing, hover and click, `src/state/events.ts liveTileAt`,
  `loopkit.ts nearest` and `loopkit.ts missingText`.
- The market read (task 017): `GET /grandexchange/orders`, every page, at boot and every `market.ts MARKET_MS`
  (10 min), every `MARKET_SLOW_MS` (20 min) while the orders take more than `MARKET_PAGES` (10) pages. A public data
  endpoint: the docs' `data` bucket, 200 a minute and 2,000 an hour per IP.
- Each read is one line of `logs/market/<day>.jsonl` (`market.ts marketLine`, `journal.ts writeMarket`, through the
  journal's file sinks): per code the lowest ask, the quantity at it, the quantity on sale and the sell orders, then
  the same four for the highest bid; whole (`full`) at a run's first read and a UTC day's, else the codes that changed
  and `gone`. A failed poll writes nothing. `npm run market` reads them (`docs/journal.md`, "The market").
- The last read's sell orders are kept for the planner's World (`market.ts marketOf`); what the planner buys with them
  and the trades' reference reads: `docs/arch/planner/money.md`.
- Its buy orders too (`World.market.buys`), ours by our account: no read of the account's own orders
  (`GET /my/grandexchange/orders`) — the public book names every order's account. A bid of ours whose open units went
  down at a read, not by a cancel of ours (`bidGone`), was filled: one pending-items read (`sync.ts rewardsRead`, at most
  once a read) and the claim interrupt (`docs/arch/planner/bids.md`).
- Our sell orders likewise (task 100): one of ours with fewer open units at a read, or gone (one taken back is dropped at once:
  `sellGone`), was sold — a `market` `sold` record and the same one pending-items read; each kept with its `created_at` (its age). One placed while the read was on its way
  (`sellPlaced`, kept by the local clock against the read's start) is kept as placed, neither sold nor forgotten.
- In the harness the market lines go to a Map; the fake answers the read from `world.ge` and counts it in
  `world.geReads`, not `reads`.
- The leaders' daily read: `docs/arch/data.md`.
- The raids' read (`src/state/raids.ts`): `GET /raids/<code>` for every raid a stage lists (`party.raids`), public
  (`client.ts publicGet`: no token, the data bucket) — at boot, once a day, a code not read yet within the hour, and from
  30 minutes before `next_start_at` every 5 minutes until the instance has ended. Kept in `raids` (synced; the World's
  `raids`, `planner.ts worldOf`): the boss, the next opening, the window's hours and weekdays, the instance's status,
  start, end and pool left, the rewards; a failed read keeps the last one (none at a boot: `raids` is not stored) and
  is read again within a minute (`RETRY_MS`) until it has failed `RETRIES` (3) times in a row, then as above; one poll's reads are 2 s apart
  (`READ_GAP_MS`), so a boot's reads do not draw each other's 429. A `raid` record (`what` `status`) at a process's first
  read and at each change of status.
- A raid window of ours (its fights, entries and their fares, the members inside, the parties' keys: `raidFight`, `raidEntry`,
  `raidOut`) is kept under `ammo:v1:raids`; its tolls are the window's spent purse (`docs/arch/planner/money.md`). A claim of the
  raid's rewards before the window's read ("Raid … rewards - <its start> UTC", matched by the minute and the raid's name) is kept
  on it (`claimed`): the record counts it, a row still pending at the read is counted there.
- After an instance of ours ended: one pending-items read (`sync.ts loadPendingRewards`) at its `rewards_distributed_at`,
  else 15 minutes after its end, once more an hour later if no raid row came; then `planner.ts claimPending` (the claim
  interrupt; one missed because its claimers were in a party is taken by the five-minute tick) and the window's `raid`
  record (`what` `window`: its `parties` where more than one; the World's `played` and `drank` are a party's share of each).
  The coins are banked; nothing spends or sells them.

## The event standing orders
- `src/plan/events.ts` is the pure half, `src/state/eventorders.ts` the runtime; `reactToEvents` runs after every sync
  and poll.
- Each live spawn (`src/state/events.ts eventKey`: `code@created_at`) is handled once: its verdict is kept in
  `eventPlans`, persisted under `ammo:v1:eventOrders`, synced, and shown under the live events on the Roadmap's Season
  card. An ended spawn's verdict goes; a verdict that changes writes an `event` record.
- A character the planner does not own gets no order of any kind (task 018).

## The merchants' order (`src/plan/events.ts merchantOrder`)
- A merchant spawn's order goes to the nearest free owned character by grid distance (owned, its queue running, its
  head no `group` or `event` interrupt), as the planner's `merchant` interrupt; the step underneath resumes after it.
- Nobody free: retried at the next poll. Nothing worth doing: "nothing to do", and the spawn is not looked at again.
- A merchant that sells a code the stage's `merchant` names is judged on a read that counts its objective's crafts:
  before the first achievements read (a boot) and while a step on that objective is in flight (its end reads them), it
  waits for the next poll.
- Sell, with a `sell` list in `stage.json` (task 041; `docs/arch/planner/stage.md`): each listed code down to the
  count the bank keeps, to a merchant that buys it for gold; nothing off the list is sold.
- Sell, with no list: the codes of `src/plan/events.ts SELL_FLOORS` above their floors, but never a code any recipe
  uses.
- Sell, list or not: every banked copy of the outdated gear nobody that is on may recycle and of Alex's marked codes
  (`bank.ts letGoSales`, `docs/arch/planner/bank.md`; no mark is read with the stage's `drop`), as a listed code kept at 0.
  A code of the stage's `drop` is never sold: it is destroyed (`soldKept`).
- Kept from a sale: a gear code a running step's `wear` names or a solve of today picks (`bank.ts soldKept`, the
  tidy's own test), a marked code only while a running step holds banked copies, the small pearls while
  a perfect pearl is wanted and they are not marked (`wears.ts pearlKept`), and the star's dust and fragments while stars are short.
- One bagful of the character sent a visit, the most gold a unit first; the rest waits for the next visit. A `sell`
  item is `partial`: it completes when the stock runs out. Each sale is a `sale` record.
- First of the purchases, the stage's from this merchant (`supply.ts namedBuys`: a code a stage's `merchant` line names,
  short for its listed achievement; `docs/arch/planner/gold.md`): with the gold its own reserve leaves in (`party.ts
  reservedGold`'s `except`, the merchant's code), as many units as that gold pays; an interrupt of its own after the
  order's (`stage:<spawn key>`, so its `spend` records count apart): `deposit-all`, then a buy of at most the bag of the
  character sent and a `deposit-all` after each, then the step underneath's own reset (410 pieces in a 217-item bag: two
  buys, three bank visits).
- Then, in that interrupt, the stage's purchases for another currency (`supply.ts tradeBuys`: a `merchant` line with a `count`,
  `docs/arch/planner/stage.md`): up to the count held (banked, bagged, worn), as many as the banked currency above the line's `keep`
  pays; a batch as the bag holds the currency and the units bought together (`deposit-all`, `withdraw` the currency, `buy`), banked
  after. No gold is read or spent: the day's gold, the purse and the reserves never see it; the queue's `buy` withdraws gold only
  for a gold price, and the journal's `spend` records only gold and coins. A spawn missed buys at the next visit; nobody waits for it.
- Then the planner's purchases from this merchant, the materials it buys rather than hunts (`supply.ts npcBuys` over
  `consumables.ts baseParents`; `docs/arch/planner/money.md`), each cut to the gold left.
- Then the wishlist in order: one `lost_world_map` for each character that may wear it, one `backpack` for each
  character that is on and may wear one, the fighters too; counted against the copies the account holds (bank, bags,
  worn).
- The budget is the bank's gold plus the sales less `GOLD_FLOOR` (5,000) and the reserves by name (`party.ts
  reservedGold`: a due expansion, the party's wanted runes, a stage's `buy` whose `when` is held, the stage's purchases
  from other merchants); the wishlist stops at the first wish it cannot pay for whole.
- The sales' gold, the planner's purchases and the maps stay inside the day's ceiling (`spend`, `stock.ts dayLeft`); the
  backpack and the stage's purchase stand outside it, as a bank expansion does: the floor and the reserves alone bound
  them (`docs/arch/planner/gold.md`).
- Under `MIN_SALE` (1,000) gold of sales and no purchase, no order — unless it sells an outdated or a marked code.
- Nothing is hunted, gathered or made for the list; the golden egg's sale is a planner objective
  (`docs/arch/planner/needs.md`); the forward model plays no merchant's order.

## The planner's event trips
- A monster or resource spawn's members come from the core (`src/plan/planner/events.ts eventPlans`, who goes and why:
  `docs/arch/planner/events.md`) at every poll while it is up, once the first achievements read is in.
- Taken, so not free for a spawn (`eventorders.ts busyOf`): a character in a party or a `group` interrupt, on another
  spawn's trip, or after 22:00 UTC with its offering interrupt queued. A member whose trip was removed (a pause) is
  not sent to that spawn again by this process.
- Each member gets `interrupt(name, "event", tripOf(…), eventKey)`: a bank reset into the set for the work, fight or
  gather ×∞, then the step underneath's own bank reset, else `deposit-all` (`planner/events.ts tripOf`); a fight
  carries the member's planned `wear` and `take`.
- A spawn whose demand is covered ends its members' trips: the reset and the fight go, the way back stays.
- A spawn nobody needs, or whose demand does not fit, is not judged again for its hour.
- One `plan: event …` raw line a spawn (the demand, the members, every other owned character's reason), one more when
  someone joins later.

## The API client (`src/api/client.ts`)
- The only `fetch` to the game. `api()` returns the unwrapped `data`; `getAllPages()` reads every page, 100 a page.
- Inside `api()`: a 429 waits its `Retry-After`; a 499 (still on cooldown) and a 461 (another character's bank
  transaction) wait the seconds the message names, else 2 s; at most 4 attempts.
- What is no answer of the game is retried with a growing wait, 2 s to 30 s, six times (about 90 s), then becomes a
  code-0 `ApiError`, which the queue runner holds and retries instead of pausing (`docs/arch/runner.md`): a transport
  failure (offline, DNS, a reset), and a bad answer — a status ≥ 500 the game does not define (`client.ts GAME_CODES`)
  whatever its body (a gateway's 502 "Bad Gateway"), or a body that is not the game's JSON (no `data`, no `error`). Its
  raw line: `api <method> <path> bad answer <status>: <the body's first 40 characters> — retry n/6 in Ns`.
- Not safe twice: if a lost answer's action landed, the retry gets a 499, waits it out and sends the action again.
- `act()` folds and returns only an echo with what every action echoes: a `cooldown` and the `character` (a fight: the
  `characters` and a `fight.result` of "win" or "loss"); any other answer is the code-0 error "an answer with no echo".
- `getAllPages()` retries a 429, the transport and a bad answer alike, not a 499 or a 461.
- `client.ts publicGet` (the leaders' read): no token, no `Authorization`, no retry. `client.ts accountIdle`: no
  `api()` call is in flight.
- A new API call goes through `api()` or a typed wrapper in `src/api/actions.ts`, whose answers pass through
  `applyActionResult`. Every `api()` call and its answer is a raw line, the token never.

## State
- `src/state/store.ts` holds the account's state as `@preact/signals`: `characters`, `bankItems`, `bankDetails`,
  `account`, `activeEvents`, `pendingRewards`, `offerings`, `achievements`, the activity `log`; and the tab's own
  (`selectedCharacter`, `panelTarget`, `route`). Components read the signals and re-render.
- The 4 Hz `now` clock in `store.ts` drives the cooldown countdowns.
- The status's `gold.day` and the synced `marketState.gold` are the day's gold of every channel against `config.goldDay`
  (`state/market.ts dayGold`, from the day's journal: `docs/arch/planner/gold.md`); the digest counts the same records.
- The runners' signals live in their modules (`queues`, `planner`, `outlook`, `last24`, `eventPlans`, `marketState`,
  `stageView`), each persisting its own key (`docs/arch/service.md`).
- `src/state/persist.ts` mirrors the durable signals of `store.ts` (the characters, the bank, the account, the log, the
  sync time, the live events, the pending rewards, today's offerings) to `ammo:v1:state` with a debounced save, so a
  restart paints at once before its sync; expired events and past offerings are dropped at load.
