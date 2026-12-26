// The planner's knobs (docs/design/planner.md A.6) and constants. Pure.

import type { Lane, PlannerConfig } from "./types";

/** A step is one chunk of about 90 minutes (design C.3: a better step waits for the chunk to end). */
export const CHUNK_SEC = 5400;

/** Work with no other use: tasks, recycling, obsidian, pearls (design A.2 item 7; report 005 decision 1). */
export const FILLER = ["tasks_coins_fan", "ecologist", "the_planet_thanks_you", "making_a_nether_portal", "pearl_fisher"];

export const GATHER_LANES: Lane[] = ["mining", "woodcutting", "fishing", "alchemy"];
export const CRAFT_LANES: Lane[] = ["weaponcrafting", "gearcrafting", "jewelrycrafting", "cooking"];
/** The workshop skills the `train` item levels (state/store.ts CRAFT_TRAIN_SKILLS — alchemy is not one). */
export const TRAIN_LANES: Lane[] = CRAFT_LANES;
/** The three skills whose atlas hours are a model artefact (design A.5). */
export const GEAR_CRAFT: Lane[] = ["weaponcrafting", "gearcrafting", "jewelrycrafting"];

/** Task 031, A (Alex: the other players get next to nothing from potions — do not make them): false — no potion is a need
 *  (consumables.ts consumableNeeds names none, so none is a parent of supply, and no potion set is solved for a need); a fight
 *  is admitted on the gear, the rune and food, and the potions the bank holds are drunk at today's price until they are gone.
 *  true — 030's. `config.potions` overrides it for the roads and the checks only. */
export const POTIONS = false;
/** Task 031, B (Alex: Third is the kitchen instead of the alchemist): true — the roles of DEFAULTS.roles' kitchen (Third cooks
 *  and fishes, alchemy is nobody's lane); a food need of the fighters' road is a worker's (1a); while a fighter's fight step rests
 *  or its food take is short, the bank's raw food is the cook's step before the rest of (1a) (decide.ts rule `cook`); the
 *  kitchen's fishing and cooking rise to the next food tier in its tier (3). false — 030's. `config.kitchen` overrides it for
 *  the roads and the checks only (the roles stay DEFAULTS.roles': a road with the other value passes its roles in its patch).
 *  False by task 031's rule (D.3): from the World of 11-26 the later fighter reaches combat 50 on road day 34 with it, 33
 *  without (report 031). */
export const KITCHEN = true;

/** Task 032 (decision 83, Alex: let us try the market — be careful with prices): the market's purse, `config.market` — the gold a
 *  UTC day (0 = nothing is bought) and the most one purchase (a piece, or a step's batch of a material) may cost. Task 065 (E):
 *  Alex's live values (25,000 and 10,000 before). */
export const MARKET_DAY_GOLD = 50_000;
export const MARKET_PIECE_GOLD = 20_000;
/** Task 032, B.3: an ask is bought at most at this × the code's reference. */
export const MARKET_FAIR = 1.25;
/** Task 032c (B): where a purchase has no chain of ours to compare with (a material with no source of ours, a piece the fleet
 *  cannot make), its reference must be the median of at least this many trades of 7 days — not the asks. */
export const MARKET_MIN_TRADES = 3;
/** Task 032, B.2: a purchase pays when its gold plus the trip is at most this share of its own chain's hours. Task 065 (A; Alex,
 *  11-29: bought when its gold is earned in the same time or faster): 1, the gold at the fleet's income (market.ts). */
export const MARKET_PAYS = 1;
/** Task 086 (Alex, 12-04): a line with a chain of ours is bought only where it saves at least this many hours a 1,000 gold — a
 *  stage's `worthFloor` overrides it (0: off). */
export const WORTH_FLOOR = 0.5;
/** Task 032, B.3 (the service's, state/market.ts): the reference's windows — the trades of 7 days; with none, the lowest asks
 *  of 72 h once the code has been on sale for 24 h; a code's trades read at most once an hour. */
export const MARKET_WINDOWS = { tradesMs: 7 * 86_400_000, asksMs: 72 * 3_600_000, onSaleMs: 24 * 3_600_000, readMs: 3_600_000 };

export const DEFAULTS: PlannerConfig = {
  deadline: "2027-02-24T00:00:00Z",
  exclude: [],
  first: [],
  letGo: [], // task 062: the Bank tab's marks
  weight: {},
  filler: FILLER,
  // Task 009: every role pinned, so roles never follow levels. Task 027 (Alex, decisions 63, 64): two fighters, three
  // workers — one owner a gathering skill, no craft changes hands. Task 029 (B.2, B.4): Second stays a worker (its
  // `fighterFrom` went: two fighters until the planning chat says otherwise); cooking is Fourth's (027g: Third cooked 328 h
  // and the fighters waited for its potions).
  // Task 031 (B.1, KITCHEN): Third is the kitchen — gearcrafting and cooking, fishing; Fourth keeps jewelrycrafting, mining and
  // woodcutting; alchemy is nobody's lane (roles.ts rolesOf). Without the kitchen, 030's.
  // Task 039b (A.1; Alex, 11-23 and 11-28: the third fighter is for the group fights): Second is a fighter — woodcutting is
  // Fourth's (rolesOf), weaponcrafting stays its pin and is trained in whole batches from the bank (train.ts, decide.ts).
  // Task 043 (A; Alex, 11-28 evening: the party waits, Second goes back to the workers): Second is a worker again with its lanes
  // of before 039b; 039b's rule for a fighter that holds a craft stays in the code, unused.
  roles: {
    First: { role: "fighter" },
    Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] },
    Third: KITCHEN ? { role: "worker", craft: ["gearcrafting", "cooking"], gather: ["fishing"] } : { role: "worker", craft: ["gearcrafting"], gather: ["alchemy", "fishing"] },
    Fourth: KITCHEN ? { role: "worker", craft: ["jewelrycrafting"], gather: ["mining", "woodcutting"] } : { role: "worker", craft: ["jewelrycrafting", "cooking"], gather: ["mining", "woodcutting"] },
    Fifth: { role: "fighter" },
  },
  on: { First: true, Second: true, Third: true, Fourth: true, Fifth: true }, // task 065 (E): the live value (008: Fifth alone)
  offeringsPerDay: 10, // measured 2026-11-17 and 11-18 (report 006); the cap is 15
  offeringMin: 20,
  craftK: 0.1,
  craftAbove40: 60,
  // Task 025, settled point 2: the floor of a fight's rolled win rate (Alex, decision 61: 0.75). It guards against the
  // model's error; the price (the expected seconds a win, a loss priced in) chooses. "safe" and "win" ended with it.
  risk: { minWin: 0.75 },
  // Task 011: the price factor of a potion a fight drinks, in every solve and price of the core (reach.ts potionPrice).
  // For the replay's row B (0: potions free) only: the UI does not show it, the executor's own solves (jobgear.ts)
  // keep 1, and a patch over it is never written.
  potionK: 1,
  // Task 012: 1 = an ingredient the stock covers for 100 runs is free (xp.ts potionPriceOf, reach.ts potionPrice); 0 =
  // the field price always — the replay's row C only, with the same rules as potionK.
  potionStock: 1,
  // Task 013: 1 = an event is priced by its calendar (events.ts) and the forward model attends it by expectation; 0 = an
  // event is a wall and the forward model has none — the replay's row E only, with the same rules as potionK.
  events: 1,
  // Task 014: 1 = potions and food are needed, made through the bank and taken by the step that planned them, priced as
  // the chain (consumables.ts); 0 = report 013's model whole — its prices, its KILL_LOG, its drinksOf — the replay's
  // row C only, with the same rules as potionK.
  consumables: 1,
  // Task 015, settled point 5: the most one bank expansion may cost (Alex, 2026-11-20: 60,000; his to move with a patch).
  // The price doubles with each (7,000 → 14,000 → 28,000 in the log). Task 065 (E): 112,000, the live value — the next one.
  expansionCap: 112_000,
  // Task 017, settled point 10: 1 = the conditional transitions open to the planner and the runner, tasks coins are spent
  // on an objective's own material, a kill step the stock caps to a sliver is no candidate, the forward model's gold
  // moves; 0 = report 016's model whole — the replay's row only, with the same rules as potionK (not in the UI).
  tolls: 1,
  // Task 017, settled point 5 (design D.2: a character-hour of fights earns about 236 gold, of tasks 124): a fare's gold
  // counts as hours at this rate in the score of the step and of the chain it serves.
  goldPerHour: 300,
  // Task 032: the market's purse (the Priorities card's two rows; 0 a day = nothing is bought).
  market: { day: MARKET_DAY_GOLD, piece: MARKET_PIECE_GOLD },
  // Task 071 (E): the most gold one raid window's entries may take (5,000 a member an entry, again after a lost fight), the
  // bank's floor kept (the Priorities card's row).
  raidGold: 0, // task 072 (C): no entry paid by the fare unless Alex opens the purse (Priorities)
  // Task 096 (A, Alex 12-08): the most gold the fleet spends by its own decisions in one UTC day, all channels together (a
  // fare, the exchange, a bid's lock, a merchant, a rune, a stage's buy, an expansion); 0: no ceiling. The raid stands outside.
  goldDay: 0,
};

/** Task 017, settled point 11: the tasks coins the bank keeps (a task's cancel fee needs one). Task 046 (C): 5 — a cancel a
 *  character (50 was a guess, and kept the steel tools waiting for coins since 11-25). */
export const COIN_FLOOR = 5;
/** Task 017: the tasks coins a task pays — the mean of public/data/tasks.json's 85 tasks (2 to 5 each). */
export const COINS_PER_TASK = 3.69;

/** Task 012, settled point 4: the bank actions of a craft, trade or gear step (the reset's deposit and swap, the
 *  withdrawal, the closing deposit) — the median of the 13 `mat:` / `gear:` steps of logs/dev.log on 11-19 (12–165 s;
 *  scripts/check-planner.mts prints them). The walks come from the routes (cost.ts stepSec). */
export const STEP_BANK_SEC = 42;

/** Gear by need (task 009 section 4): make it, then do the work, in at most this share of the work's hours without it. */
export const NEED_RATIO = 0.85;

/** Log factors on the simulator's and the docs' unit times (design A.3, map E). */
// Task 012: measured ÷ estimate (killSeconds with the docs' rest + the bank trips, in the sets the log shows with the
// pieces made by then) over every kill step of the planner's era (logs/dev.log 11-19, 23 samples; scripts/check-planner.mts
// prints them): the median, kept outside 0.9–1.1. Below 1 because most steps eat: food heals faster than rest (food is
// not modelled, task 012 settled point 3). It was 1.3 (map E: 51.9 s a fight against the 40 s the client assumed), on
// rest at 5 HP a second.
export const KILL_LOG_013 = 0.88;
/** Task 014, settled point 6: measured ÷ the estimate with healing priced as it is — eating where the step ate (one `use`,
 *  bis.ts USE_SEC, and the rest under one unit), rest by the docs where it rested — over report 012's eight decomposed kill
 *  steps of 11-19, the food a fight item made inside itself taken out of the measured (the new executor never makes it
 *  there: settled point 1). Median 1.087, inside 0.9–1.1: no factor (task 012's rule). With that food left in, over all
 *  23 kill samples, the median is 1.27; scripts/check-planner.mts prints both. No kill step ran after 11-20 08:06 UTC. */
export const KILL_LOG = 1;
/** The log factor of a kill as the World's config reads it: report 013's with consumables 0 (row C). */
export const killLog = (world: { config: { consumables?: number } }): number => ((world.config.consumables ?? 1) ? KILL_LOG : KILL_LOG_013);
export const GATHER_LOG = 1.05; // 30.6 s against the formula's 30–39 s

/** Task 014, settled point 3: consumables are made for the next HORIZON chunks of a work, plus MARGIN (a fifth). */
export const HORIZON = 2;
export const MARGIN = 1.2;
/** Task 090 (B, Alex 12-06): the cook runs ahead while the bank's cooked food is under the fighters' burn of this (a day; the
 *  burn of HORIZON chunks still caps a worker's food, consumables.ts fedOver). */
export const COOK_AHEAD_SEC = 86_400;
/** Task 104 (C): a worker that stays on the island (decide.ts, rule `isle`) sails home to cook while the bank's cooked food is under
 *  this share of the fighters' burn of a day (`Fed.day`). */
export const COOK_HOME = 0.5;
/** Task 025: a fight block's hours (state/planner.ts writes it; task 072, A: a party's loss is priced with it, party.ts). */
export const FIGHT_BLOCK_MS = 24 * 3600_000;
/** Task 072 (A): the fights of a raid's window whose potions are kept from the bosses' party pools (party.ts raidKept) and the
 *  kit's stock (party.ts kitPotions) — task 082 (B): the longer of the two windows read, 107 minutes on 12-01 at 193 s a fight. */
export const RAID_STOCK = 33;
/** Task 089 (B): a window's worth is what the windows were — the most fights of the last three played × RAID_STOCK_X (task 134 B:
 *  no floor), at most RAID_STOCK (party.ts raidStock); none on record, the last instance's at least RAID_STOCK_MIN; none read: RAID_STOCK. */
export const RAID_STOCK_X = 1.5;
export const RAID_STOCK_MIN = 12;
/** Task 130 (C): a member on the raid's dated work is a spawn's member only where the hours left to the window less the stay hold DATED_X
 *  times what the need still asks — the keys are a drop of 1 in 40: twice the mean kills holds 3 keys and more to their 95th percentile. */
export const DATED_X = 2;
/** Task 089 (A): a bid is raised at most once in these hours; a code the exchange refused a bid for is not bid for again for
 *  BID_HOLD_H (market.ts bidsOf). */
export const BID_RAISE_H = 4;
export const BID_HOLD_H = 6;
/** Task 100: at most this many sell orders of ours stand; one offer step at a time in the fleet, at most one in OFFER_EVERY_H (market.ts
 *  offersOf). A refused offer holds its code BID_HOLD_H. */
export const OFFERS_MAX = 10;
export const OFFER_EVERY_H = 1;
/** Task 102 (D): an order of ours with no unit sold for this many hours is stale — taken back and offered lower (market.ts offersOf). */
export const OFFER_STALE_H = 48;
/** Task 102 (D): what placing a sell order costs, a share of its total — none: the spec (docs/api/openapi.json) and the public docs
 *  (docs.artifactsmmo.com, the Grand Exchange page, read 12-12) name no tax or fee to place or to take back (the units come back to
 *  the inventory). A step down whose cut a unit is not above the tax a unit is not made (market.ts stepDown). */
export const OFFER_TAX = 0;
/** Task 084 (D): the raid's kit is dated — its kill leaf goes before the level-40 kit's at the cap while its window opens within
 *  these hours (or is open; decide.ts rule `kit`). */
export const RAID_SOON_H = 36;
/** Task 072 (B, C): a raid window's ways in — an entry and one way back for each of three members (the Enchanted Potion). */
export const RAID_WAYS = 6;
/** Task 076 (A, Alex 12-02): the salmon the bank keeps for the raid's way in while nobody fishes it (train.ts salmonStock). */
export const SALMON_STOCK = 50;
/** Task 029, A.3 (Alex: the crafts first now): true — a training's src: kill is a fighter's work before its XP pick, whoever
 *  else is admitted and whether or not it gives the fighter XP (the workers are the crafters); false — such a kill follows
 *  task 027g's rule (a worker that is on and admitted hunts it). `config.trainHunt` overrides it for the roads and checks only.
 *  Task 033 (Alex: a fighter fights for XP; the market sells the level-30 pieces now): false. */
export const TRAIN_HUNT = false;
/** Task 030, A (Alex: weapons and armour before potions): a worker's tier (1) — "off": one tier, as 2d3f66e ranks it; "all":
 *  two halves, (1a) weapons and armour (gear work (a), the craft level such a piece asks, a craft's training's leaves; last its
 *  own craft's train step the bank does not cover), (1b) the road's consumables and a lane holder's tool, only when (1a) has
 *  no candidate; "pick": as "all", the consumables of a fighter's XP pick of today in (1a). `config.gearFirst` overrides it
 *  for the roads and the checks only. */
export const GEAR_FIRST: "off" | "all" | "pick" = "all";

/** Task 013: a spawn is seen half a poll late on average (the 2-minute poll while event demand is open, sync.ts). */
export const EVENT_SEEN_SEC = 60;
/** Task 013, settled point 3: a member goes only with at least this much of the spawn left after the walk and the reset. */
export const EVENT_MIN_SEC = 15 * 60;
/** Task 013, settled point 7: the docs' mean time between two spawns of an event — a 1/rate chance a minute while it is
 *  not up (docs/api/openapi.json EventSchema; `cooldown` is the wait before one can be spawned with gems, not a natural
 *  spawn's) — is (rate + duration) minutes. × this: the spawns the docs expect over the log's span ÷ the spawns it holds
 *  — logs/dev.log 2026-11-17 10:51 to 11-20 08:06 UTC (69.2 h, the event poll's whole span): 54.2 expected, 33 seen,
 *  about three standard deviations short, so the log decides. One number for every event; scripts/check-planner.mts
 *  prints the samples per code. */
export const SPAWN_LOG = 1.64;
export const TASK_SEC = 1.95 * 3600; // log: hours per task
export const GUESS_KILL = 300; // seconds a kill with no forecast and no atlas time (the map's guess)
