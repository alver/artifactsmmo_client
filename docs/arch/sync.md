# Sync: one read, then the echoes

## The core invariant: one sync, then no polling

This is the whole design and the thing most likely to be violated by accident. Read `src/state/sync.ts` and
`src/state/apply.ts` together.

- At service start (`server/main.ts` → `boot()` in `sync.ts`): restore from storage, load static catalogs from
  `public/data/*.json` into memory, then do **exactly one** authoritative read of `/my/characters`, `/my/bank`,
  `/my/bank/items`, `/events/active`, `/my/pending_items` (unclaimed achievement payouts → 🎁 topbar badge + claim
  drawer; a claim's echo updates state, `apply.ts` drops the row — no re-read), account.

- **Time-limited map events** (`/events/active` → `activeEvents` signal in `store.ts`, helpers in
  `src/state/events.ts`): fetched in that sync and then by **the first standing poll** — `refreshEvents` in sync.ts,
  every 5 min, every 2 min while the planner's characters have event-gated demand open (task 013, `eventorders.ts
  eventPollMs`): events can't be seen in action echoes, spawn about daily (a 1/rate chance per minute while not up; the
  log of 11-17 to 11-20 holds 33 spawns where the docs expect 54, so the planner's mean gap is `SPAWN_LOG` 1.64 ×
  (rate + duration)) for 60–90 min, and `/events/active` is a public DATA endpoint (2,000/h per IP — 12 or 30 an hour
  never touch the 300/h account bucket; the realtime websocket that pushes `event_spawn` is members-only and the account
  isn't one). New spawns are logged (⚡). Each event's expiration is enforced **locally** by the 4 Hz clock. Event tiles
  overlay the static map everywhere — MapView drawing/hover/click, `liveTileAt`, `nearest()` in loopkit, and the Group
  fight's boss picker (`availableMonsters`, tagged ⚡).

- **The second standing poll: the market read (task 017, `src/state/market.ts`)**: `GET /grandexchange/orders`, every
  page (960 orders on 10 pages on 2026-11-21), at boot and every 10 minutes (every 20 above 10 pages) — a public DATA
  endpoint (the docs' `data` bucket: 200 a minute, 2,000 an hour per IP), never the account's — summed per code into
  `logs/market/<day>.jsonl` (a whole line at a run's start and a day's, then the codes that changed and `gone`), through
  the journal's file sinks (the harness: a Map; the fake answers it from `world.ge`, its reads counted in
  `world.geReads`, not `reads`). A failed poll writes nothing. `npm run market` is the reader.

- **Event standing orders** (`src/plan/events.ts` pure + `src/state/eventorders.ts` runtime, `reactToEvents` after every
  sync/poll): each live spawn (`eventKey` = code@created_at, handled set persisted in `ammo:v1:eventOrders`, mirrored as
  the synced `eventPlans` shown on Fleet's "Needs you" event rows) is handled once. Merchants: the nearest free owned
  character (running queue, its head not a `group` or `event` interrupt) gets the planner's `merchant` interrupt — sell
  — **task 041: `stage.json`'s `sell` list** ("The stage"; Alex, 11-28: what the plan asks for nothing is sold, sap is
  not): each listed code down to the count the bank keeps, to the merchant that buys it — the list replaces
  `SELL_FLOORS` and "no recipe uses it" (settled point 6 ends: the chat answers for the list), nothing off it is sold; a
  listed gear code is kept while a running step's `wear` names it or a solve of today picks it (`bank.ts soldKept`, the
  tidy's own test); one bagful of the character sent a visit, the most gold first (unit price), the rest waits for the
  next visit; under `MIN_SALE` 1,000 gold of sales and no purchase, no order; a file with no `sell`: today's rule — the
  `SELL_FLOORS` whitelist above its floor (golden shrimp/egg 0; task 015: never a code any recipe uses); `partial` sells
  complete when stock runs out; each sale a `sale` record (the merchant, the code, the count, the gold); nothing is
  hunted, gathered or made for the list, the golden egg's rule stays, the forward model sells nothing new —, then buy
  the `WISHLIST` — one `lost_world_map` per Lv 20+ character (pinned); task 044 (A.3; Alex, 11-28: the backpacks for the
  crafters first, the fighters do without for now): one `backpack` (50,000) per worker that is on (`merchantOrder`'s
  `workers`, from the planner's World), never for a fighter (2026-11-18's "no backpacks" ends); small pearls are kept
  from the sale while a perfect pearl is wanted (`wears.ts pearlKept`) — task 049: after the sales and before the
  wishlist, what the planner buys from this merchant rather than hunts (`supply.ts npcBuys` over `baseParents`, each
  code cut to the gold left; "The planner", bought where gold is faster) — from bank gold + the sales minus `GOLD_FLOOR`
  (20k), stopping at the first wish it can't fully pay for. Nobody free = retried next poll; nothing worth doing =
  "nothing to do". **Task 018: a character the planner does not own gets no order of any kind** (the old `fieldOrder`
  for monster and resource events, `ev:*` trip ids and the non-owned merchant trip are deleted).
  `scripts/check-events.mts`. **The planner's characters (task 013)**: a monster or resource spawn's members come from
  the core (`src/plan/planner/events.ts eventPlans` → `eventMembers`) at every poll while it is up, after the first
  achievements read; each member gets `interrupt(name, "event", tripOf(…), eventKey)` = [bank reset into the set for the
  work, fight or gather ×∞, the step underneath's own bank reset (else deposit-all)]; one `plan: event …` dev-log line
  per spawn (the demand, the members, every other owned character's reason), one more when someone joins later.

- After that, **nothing polls** the account. Every action endpoint echoes the full authoritative `character` (and bank
  item moves echo `bank`), so `applyActionResult` (`src/state/apply.ts`) is the single chokepoint that folds responses
  into state — no GET-after-write. Re-sync only on the manual Refresh button (`reconcile()`).

- Budgets to respect: per-account **read** endpoints are the scarcest (~300/hr) — never add polling/GET loops. Actions
  are ~2000/hr; automation loops are paced by the cooldown each action returns, which keeps them well under.

`src/api/client.ts` is the only place that does `fetch` to the game API (the tab's only fetches are `/rpc` in
`lib/remote.ts` and the catalog files). It handles 429 (rate-limit) and 499 (still-on-cooldown) retries, transient
network failures (transport-level backoff, 2s→30s over ~90s, then a code-0 ApiError — which the queue runner
holds-and-retries on instead of pausing), and pagination, and returns the unwrapped `data`. New API calls go through
`api()` / typed wrappers in `src/api/actions.ts`, which route every response through `applyActionResult`.

## State

`src/state/store.ts` holds all dynamic state as `@preact/signals` (`characters`, `bankItems`, `bankDetails`,
`selectedCharacter`, `panelTarget`, a 4 Hz `now` clock for cooldown countdowns, etc.). Components read signals directly
and re-render automatically. `src/state/persist.ts` mirrors the durable signals to the service's `localStorage` (key
`ammo:v1:state`) so a restart resumes instantly.
