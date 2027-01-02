// The planner's data (docs/design/planner.md B.1). Pure: no signals, no API.
// The runtime that uses it is src/state/planner.ts (task 008).

import type { AccountAchievement, ActiveEvent, BankItem, Character, GearSlot } from "../../types/api";
import type { BidLine, Offer, OfferLine } from "./market";
import type { Budget, Channel } from "./budget";

export type Lane = "combat" | "mining" | "woodcutting" | "fishing" | "alchemy"
                 | "weaponcrafting" | "gearcrafting" | "jewelrycrafting" | "cooking";

export type Gate =
  | { kind: "level"; lane: Lane; level: number }
  | { kind: "win"; monster: string; level: number }    // a SAFE win from bank + own gear; `level` = the atlas's guess, used only to bundle it behind a combat gate
  | { kind: "achievement"; code: string }              // a tile opened by another achievement
  | { kind: "event"; code: string }                    // the work exists only while this event is live
  | { kind: "layer"; type: string; code: string }      // no free route to any static tile carrying it
  | { kind: "group" }                                  // a boss: three characters (stage 4)
  | { kind: "raid"; monster: string };                 // task 071: a raid boss — its instance active (World.raids), a party's alone

export type Work =
  | { kind: "kill"; monster: string; drop?: string }   // units are kills, or items of `drop` (a combat_drop objective)
  | { kind: "gather"; resource: string; drop: string } // units are items of `drop`
  | { kind: "craft"; code: string; codes?: Record<string, number> } // task 041: a cut step's products and their counts (`code` the first)
  | { kind: "buy"; code: string; npc: string; currency: string; price: number; order?: string; ref?: number; bid?: true; cancel?: string; max?: number; /** Task 096 (A): the raid's purchase (its kit, its way in's stock) — outside the day's ceiling, its `spend` record says so. */ raid?: true } // task 032: `order` — a Grand Exchange sell order (npc "grand_exchange", gold), `ref` its reference; task 089 (A): `bid` — a buy order placed at `price` (units the step's; 0: none, a cancel alone) at most the listed `max`, `cancel` our standing one taken back first
  | { kind: "sell"; code: string; npc: string; /** Task 100: npc "grand_exchange" — an offer: never under `min`, a sell order at `price` (0: fills only), priced anew at the exchange against `ref`. */ min?: number; price?: number; ref?: number; /** Task 102 (D): a stale order of ours taken back first (its id) and the code offered under `under` (ours' price). */ cancel?: string; under?: number }
  | { kind: "task"; /** Task 129 (A): items tasks from the bank — `fill` the units of each code the bank fills (stock, one craft), `coins` the draws it may give back for a coin, `cancel` a held monsters task given back first. */ items?: { fill: Record<string, number>; coins: number; cancel?: string; /** what its one craft may make, by code */ make?: Record<string, number> } } | { kind: "favor" }
  | { kind: "recycle"; codes?: Record<string, number> } // the recycling objective; task 015: a tidy step's codes and copies
  | { kind: "use"; code: string }
  | { kind: "delete"; codes: Record<string, number> } // task 063: a marked code with no way out, its banked copies deleted
  | { kind: "level"; lane: Lane; to: number }
  | { kind: "train"; lane: Lane; code?: string; runs?: number; bank?: true; fleet?: string[]; xph?: number; listed?: true; keep?: number }; // a workshop skill through the `train` item: one level, or (task 029) `runs` of the recipe `code` the picker named (train.ts); task 039b: `bank` — a fighter's batch, from the bank only; task 091: `fleet` — codes the loop never sources (a capped fighter's kill), `xph` — the level's XP an hour (the craft set's swap pays at it); task 095 (D): `listed` — a recipe the stage's `train` names (recycled where the game recycles it), `keep` — the copies of a tool the fleet holds before any is recycled (one for its lane's holder)

/** A material of a craft or the currency of a buy: `per` units for one unit of the target, and where more comes from. */
export interface Input {
  code: string;
  per: number;
  source: Work; // a gather or a kill; a craft = made by another recipe (supply.ts opens it)
  gates: Gate[];
}

export interface Target {
  key: string;            // "ach:<code>:<objective index>" | "lvl:<lane>:<to>" | "src:<code>" | "mat:<code>" | "gear:<code>"
  achievement?: string;
  objective?: number;
  points: number;         // 0 for a level target
  work: Work;
  left: number;           // units still to do (from the achievements read; 1 for a level)
  gates: Gate[];
  inputs?: Input[];
  filler: boolean;
}

/** "supply": a `src:` / `mat:` / `gear:` step — material or a gear piece for an open parent (task 009). "tidy": outdated
 *  gear recycled to free bank slots (task 015, bank.ts), or a marked code deleted (task 063, bank.ts deleteStep). "cut": the bank's
 *  stones made gems (task 041, bank.ts cutStep). "bag": a bagful the bank refuses crafted where it is (task 063, bank.ts bagStep). */
export type Answer = "objective" | "level" | "filler" | "fallback" | "supply" | "tidy" | "cut" | "bag";

export interface Place { x: number; y: number; layer: string }

/** One field item a craft or buy step runs before it crafts or buys. */
export interface Source { code: string; work: Work; times: number }

export interface Step {
  key: string;            // "<target.key>@<character>#<n>" — n counts the consecutive chunks of this target
  target: string;
  character: string;
  as: Answer;
  work: Work;             // for a level target: the kill or gather that levels the lane, or `train`
  units: number;          // chunk size, about CHUNK_SEC at the current unit cost
  hours: number;
  score: number;
  why: string;
  place?: Place;          // the tile the work is on (none for task, train)
  sources?: Source[];     // field work before a craft or a buy
  withdraw?: Record<string, number>; // bank stock the step's items will take (reservations, stock.ts)
  until?: number;         // the work is on an event tile that expires then
  wear?: Record<string, string>; // slot → code: the set its job wears, out of the others' pool while it is not on yet (stock.ts)
  parent?: string;        // a supply step: the key of the parent it is for (the best-scoring one)
  for?: string;           // a gear step: the character the piece is made for
  toll?: Toll;            // task 017: the conditional transitions of its round trip (bank → place → bank), in `withdraw` too
  fight?: FightVerdict;   // task 025: a kill step's verdict on the set it wears (its why states it; the runtime's end record)
  off?: string[];         // task 065 (B): a worker's worn pieces handed to a fighter (World.hand): its reset leaves them in the bank
  stay?: true;            // task 130 (A): a kill's belt's step — a stay: its fight item's food in the bag's room, topped up at a bank-off (queue.ts stayOf)
  /** Task 027d: a visit to the tasks master (tasks.ts) — `start`: before the work, turn a finished task in, cancel `cancel`
   *  (a coin from the bank), take a monsters task; `end`: after the fights, turn the finished task in and take the next. */
  visit?: { at: "start" | "end"; cancel?: string };
  /** Task 028 (A.1): the why in parts, built where the why is (decide.ts) — the why stays the one string of record. */
  reason?: Reason;
  /** Task 039c: a boss fought by a party — this step is the deciding member's share; state/planner.ts writes every other
   *  member's (its set, food and key) into its queue under the same `key`, the leader fights with `participants`. */
  party?: PartyStep;
}
export interface PartyStep {
  key: string;
  boss: string;
  leader: string;
  avg: number;            // the party's average level, rounded down: its fight XP's level (the docs)
  p: number;
  turns: number;
  members: { name: string; wear: Record<string, string>; withdraw: Record<string, number>; toll?: Toll; /** Task 139 (B): its potions a fight in the plan. */ use?: Record<string, number> }[];
  /** Task 071 (B): a raid's step — its code, the instance's opening and end (ms); no kill count: it lasts to the window's end. */
  raid?: { code: string; opens: number; ends: number; gold?: number; /** S10-20: a v2 budget's reserve, where it is not GOLD_FLOOR (the runner's way back in). */ floor?: number };
  /** Task 107 (C.4): the farm's — under an event's order: a member a spawn asks goes (eventorders.ts busyOf), the others wait. */
  farm?: true;
}

/** Task 028: the rule of a role's order that took a step (decide.ts ORDER): a fighter's first · forging · a need's kill ·
 *  the XP pick · the free pass; a worker's need · short · craft ahead · today · fallback; anyone's tidy. Task 029: a fighter's
 *  training's kill (`train-kill`), a worker's batch from the bank (`train`). Task 077: a capped fighter's kit's kill, a listed
 *  objective's kill, its task (`kit`, `objective`, `task`). */
export type Rule = "first" | "party" | "forging" | "need-kill" | "train-kill" | "xp-pick" | "free" | "train" | "need" | "need-cons" | "short" | "craft-ahead" | "today" | "fallback" | "tidy" | "cook" | "market" | "fed" | "cut" | "tool" | "wall" | "gate" | "bag" | "kit" | "objective" | "ahead" | "gate-gather" | "train-gather" | "train-ahead" | "task" | "isle" | "lone" | "hand" | "farm" | "farm-kit" | "star" | "drink";
/** Task 028 (A.1): a step's reason in parts. */
export interface Reason {
  role?: "fighter" | "worker";
  rule: Rule;
  cap?: true;             // task 077 (A): a fighter at the level cap — its order is ORDER.cap
  goal: string;           // "combat 27 → 50", "Skull Wand ×1"
  for?: string;           // whom it is for (a fighter, a parent's label); none: the account
  because: string[];      // why this one: the rate, the win rate, the seconds a win, the points, what it saves
  limits: string[];       // rests and why, the potions and food it takes, a bag cap, a toll
  next?: { text: string; score: number; fits: boolean }[]; // up to three candidates that ranked next (fits: by the deadline's score)
  serves?: string;        // S10-08 (P5): the root goal the step serves (`lvl:First:combat:30`, `ach:<code>`) or `none:<cause>`; set by s10 alone
}

/** `need` (task 027): for a fighter's gear by need, a lane holder's tool (027c) or a consumable need — a worker's first tier. `out`: a worker's objective
 *  outside its lanes — its second tier only. */
/** Task 029: `train` — a leaf of a craft's training (train.ts); `covered` — a worker's train step whose batch the bank covers. */
/** Task 030: `gear` — a need of weapons and armour (a worker's tier (1a), GEAR_FIRST): a piece of gear work (a), a craft's training. */
/** Task 038: `staged` — a piece on the stage's list, or a leaf of one (a worker's rule `fed`). */
/** Task 044: `bag` — a bag's piece, or a leaf of one (gear.ts work (e)): no points behind it, a worker's beside the food. */
/** Task 045 (C.2): `offer` — a leaf of the day's alchemy offerings (train.ts offeringParents): no points, the holder's beside the food. */
/** Task 054 (B): `gate` — a leaf of a craft's training whose level an asked piece waits on (a worker's rule `gate`). */
/** Task 077 (A): `obj` — a leaf of an objective (an `ach:` parent): a capped fighter's rule `objective`. */
export interface Candidate { target: Target; step: Step; fit: number; any: number; need?: boolean; out?: boolean; road?: boolean; train?: boolean; covered?: boolean; gear?: boolean; staged?: boolean; bag?: boolean; offer?: boolean; tool?: boolean; wall?: boolean; gate?: number; obj?: boolean; kit?: 1 | 2; ahead?: boolean; next?: boolean; stocked?: boolean; farm?: boolean; make?: boolean; brew?: { potion: string; n: number } } // brew: a potion's leaf, the brews its held units pay (task 146; -Infinity: the brew); make: a leaf of the stage's `make` alone (task 138); gate: the listed pieces its gating craft holds back (task 080); kit: the raid's kit or a spawn's stock, 2 with a window within RAID_SOON_H (task 084)
/** Task 032: `market` — every need with a sell order and the market's verdict (market.ts), with a market only. */
export interface Ranking { step: Step; /** Task 110 (C): a capped worker's pass (rank's `asCap`) — the capped fighter's kill rule that took it. */ capKill?: { step: Step; rule: Rule; label: string }; objectives: Candidate[]; levels: Candidate[]; supply: Candidate[]; fillers: Candidate[]; lanes: Lane[]; market?: Offer[]; /** Task 089 (A): the lines of the bids (market.ts bidsOf). */ bids?: BidLine[]; /** Task 100: the offers' lines (market.ts offersOf). */ sales?: OfferLine[]; /** Task 101: the units a need of this decision asks of a code of the stage's drop (the Bank tab's fate). */ asked?: Record<string, number>; /** S10-03 (B): the three candidates ranked just below the step (today's scoring), each with the first rule of the role's order whose pool holds it. */ beat?: Beat[]; /** S10-03 (B): the candidates a filter removed before the ranking, a count by the filter's name (CUTS), and the three of highest score. */ cut?: Record<string, number>; cutTop?: Cut[]; /** S10-10 (P7): what a season 10 decision cut from a wall's chain and waits for (`wait:cycle:<piece>:<monster>`, `wait:depth:<code>`). */ waits?: string[]; /** Task 120 (B.2): the targets whose scoring threw, left out of this decision (the runtime's `defect` records). */ defects?: Defect[] }
/** Task 120 (B.2): a target whose scoring threw — its key, the message, the stack. */
export interface Defect { target: string; why: string; stack?: string }
export interface Beat { target: string; rule?: Rule; score: number }
export interface Cut { target: string; by: string; score?: number }
/** S10-07: a decision core — season 9's `decide.ts rank`, or another beside it (road.ts CORES): a World in, a Ranking out. The
 *  forward model and the page read `.step`; the runtime also its market, bids, sales, asked, beat, cut and the four lists. */
export type Core = (name: string, world: World, free?: boolean, asCap?: boolean) => Ranking;

/** Task 025, settled point 2: what the verdict says of a kill step's set — p, the rolled win rate; `sec`, the expected seconds
 *  a win (the walks to the bank left out); `back`: the fares and keys a lost attempt's way back takes (none: free). */
export interface FightVerdict { p: number; sec: number; back?: { gold: number; keys: Record<string, number> } }

/** Task 017: what a round trip through conditional transitions takes — the fares (gold), the keys it consumes, the item it
 *  carries and keeps, its transitions' seconds, and which transitions (their tiles). */
export interface Toll { gold: number; keys: Record<string, number>; carried: Record<string, number>; sec: number; via: string[] }

/** Task 027: a character's role (decisions 63, 64). A fighter takes fight work only; a worker its lanes and its craft, never
 *  a combat level or a kill objective (decide.ts). `fighterFrom`: a worker until that level of that skill, a fighter from
 *  then on — its gathering pins go to the next character that pins the lane (roles.ts). No `role`: neither, the rule before
 *  task 027 (the made-up worlds). */
export interface RoleConfig { gather?: string[]; craft?: string[]; role?: "fighter" | "worker"; fighterFrom?: { skill: Lane; level: number } }

export interface PlannerConfig {
  deadline: string;                       // "2027-02-24T00:00:00Z"
  exclude: string[];                      // achievement codes the planner never works on
  first: string[];                        // achievement codes taken first whenever they are in reach
  weight: Record<string, number>;         // multiplies an achievement's points in the score (default 1)
  filler: string[];                       // ranked after the real candidates of its tier (rule 4: fits, then points per hour)
  roles: Record<string, RoleConfig>;     // pins a specialist; default: computed (B.3); task 027: fighter or worker
  on: Record<string, boolean>;            // which characters the planner owns (I.2; used by 008)
  offeringsPerDay: number;                // fleet-wide offerings a day the forward model counts (report 006: 10 of 15)
  offeringMin: number;                    // minutes one offering takes (design A.3, a guess)
  craftK: number;                         // × the atlas's craftTrain hours for the three gear crafting skills, up to 40
  craftAbove40: number;                   // hours a level of those skills above 40 (guess, design A.5)
  risk: { minWin: number };              // task 025: a fight is admitted when its rolled win rate p is at least minWin (Alex: 0.75; bis.ts MIN_WIN)
  potionK: number;                        // × the price of a potion a fight drinks, in the core's solves and prices (the replay's row B only; 1)
  potionStock: number;                    // task 012: 1 = an ingredient the stock covers is free (reach.ts potionPrice); 0 = the field price always (row C only)
  events: number;                         // task 013: 1 = an event is a calendar (events.ts) and the forward model attends it; 0 = a wall, no events (row E only)
  consumables: number;                    // task 014: 1 = potions and food by need, through the bank (consumables.ts); 0 = report 013's model whole (row C only)
  expansionCap: number;                   // task 015: the most gold one bank expansion may cost (Alex's number; not in the UI)
  tolls: number;                          // task 017: 1 = conditional transitions open, tasks coins spent; 0 = report 016's model whole (the replay's row only)
  goldPerHour: number;                    // task 017: gold a character-hour is worth (design D.2): a fare's price in hours
  sliver?: number;                        // task 017: a kill step the potion stock caps below this many kills (and a third of its chunk) is no candidate; 0 = off (the replay only)
  trainHunt?: boolean;                    // task 029: overrides config.ts TRAIN_HUNT (the roads and the checks only)
  gearFirst?: "off" | "all" | "pick";    // task 030: overrides config.ts GEAR_FIRST (the roads and the checks only)
  potions?: boolean;                      // task 031: overrides config.ts POTIONS (the roads and the checks only)
  kitchen?: boolean;                      // task 031: overrides config.ts KITCHEN (the roads and the checks only; the roles are DEFAULTS.roles')
  market?: { day: number; piece: number }; // task 032: the market's purse — the gold a UTC day (0: nothing is bought), the most a purchase costs
  raidGold?: number;                      // task 071 (E): the most gold one raid window's entries may take (the bank's floor kept)
  goldDay?: number;                       // task 096 (A): the most gold the fleet's own decisions spend in a UTC day, every channel together (0: no ceiling; the raid stands outside)
  letGo?: string[];                       // task 062: codes Alex let go (the Bank tab's 🗑 until task 101): recycled or sold whatever the tidy says; not read with the stage's drop
}

export type Costs = Record<string, { sec: number; n: number; at: number }>;

export interface World {  // everything decide() reads — a snapshot, so it runs in a check script
  now: number;
  characters: Character[]; bank: BankItem[]; bankGold: number;
  /** Task 096 (A): the gold the fleet's own decisions spent on the UTC `day` (the journal's `spend` records and the bids' locks, the
   *  raid's apart; the forward model's own count) — what config.goldDay bounds (stock.ts dayLeft). Another day's counts as none. */
  spentDay?: { day: string; gold: number };
  /** Task 096 (A): by name, the way-back fare a character behind a paid way holds in its pocket (reach.ts homed): spent already. */
  wayHeld?: Record<string, number>;
  achievements: AccountAchievement[]; events: ActiveEvent[];
  /** What the others are on. For the deciding character: the step it just finished (its +10%). */
  current: Record<string, Step | undefined>;
  costs: Costs;
  /** Key "<target key>@<character>". `levels`: a long block (three strikes) also ends when one of these lanes passes its level. */
  /** Task 063 (C): `bank` — a `noslot` end's: the bank's codes and the character's bag when it ended (state/planner.ts); the
   *  block holds while they are the same. */
  blocked: Record<string, { until: number; why: string; levels?: Record<string, number>; level?: number; set?: string; bank?: string }>;
  config: PlannerConfig;
  /** Forward model only: when each character is free (ms). Missing = `now`. */
  clock?: Record<string, number>;
  /** Task 010: each character's active offering favors (today's offerings cache); pickMonster / pickNode count their
   *  XP while they last. The forward model drops them. */
  favors?: Record<string, Favor[]>;
  /** Task 014, settled point 9: what lies in the bags of the characters beyond their own steps' inputs — stock on its
   *  way to the bank (the runtime's worldOf; the forward model banks at a step's end). The bills count it; a step's
   *  withdrawal and what a craft can feed now (stock.ts available) do not. */
  bags?: Record<string, number>;
  /** Task 015, settled point 2: the bank's slots (BankDetails.slots) and the next expansion's price — the runtime's World
   *  only. A slot is a code, whatever the quantity (bank.ts freeSlots). The forward model has none: no tidy, no purchase. */
  bankSlots?: number;
  nextExpansion?: number;
  /** Task 097: set by bank.ts expansionDue alone, on the copy its tidy question is asked on — there the expansion is due by definition. */
  dueKept?: true;
  /** S10-20: set by stock.ts unbound alone where a v2 budget holds the day — its copy reads none (budget.ts dayCap). */
  dayLifted?: true;
  /** S10-20: set by stock.ts raidWorld alone — the channel a fare on this World spends on (reach.ts mayOf; else `fares`). */
  fareChannel?: Channel;
  /** S10-20: a v2 file's top `budget` (budget.ts budgetOf: a line's keys over it). The runtime's World and the forward model's. */
  budget?: Budget;
  /** Task 027: the kills done for a sale's item, by code (the golden egg's chickens); the hunt stops at supply.ts huntStop.
   *  The runtime's PlannerState.hunted; the forward model counts its own. */
  hunted?: Record<string, number>;
  /** Task 027d: the forward model's tasks drawn so far, fleet-wide — the rotation's counter (tasks.ts drawOf). */
  drawn?: number;
  /** Task 032: the Grand Exchange as the service last read it (state/market.ts) — the runtime's World only; the forward model
   *  has none, so it buys nothing (market.ts). */
  market?: Market;
  /** Task 036: the plan's stages (stage.json, state/stage.ts) — the runtime's World and the forward model's; none: the World
   *  of before (stage.ts). */
  stages?: Stage[];
  /** Task 041 (B): the products of one material cut from the bank's stock (stage.json `cut`) — the runtime's World only; the
   *  forward model has none (road.ts), so it does not cut. */
  cut?: string[];
  /** Task 062: stage.json's `sell` (code → the count the bank keeps) — the tidy takes these codes last (bank.ts tidyStep). The
   *  runtime's World only; the forward model has none (road.ts). */
  sell?: Record<string, number>;
  /** Task 129 (A): stage.json's top-level `taskKeep` — code → the units the bank keeps from an items task (tasks.ts itemsFill). */
  taskKeep?: Record<string, number>;
  /** Task 101: stage.json's `drop` — the codes destroyed, a gear code recycled where somebody that is on may (bank.ts); with it, even
   *  empty, Alex's marks (config.letGo) are not read. The runtime's World only; the forward model has none (road.ts). */
  drop?: string[];
  /** Task 102 (C): stage.json's `bank.slots` — while the bank has fewer, the next expansion is due (stage.ts bankAsk, bank.ts
   *  expansionDue). The runtime's World only; the forward model has none (road.ts). */
  bankTo?: number;
  /** Task 045 (C.2): today's alchemy offerings an owned character cannot brew itself (state/planner.ts offeringAsks) — a need
   *  of the alchemy holder (train.ts offeringParents). The runtime's World only: the forward model has none (road.ts). */
  offerings?: { name: string; code: string; quantity: number }[];
  /** Task 045 (D): stage.json's `potions` — the potions the fleet will use (stage.ts usedPotions; none: 043's nine). */
  potions?: string[];
  /** Task 049: what a purchase from an event's merchant is judged on (supply.ts billOf) — the fleet's gold an hour as the meter
   *  reads it (state/income.ts), each event's mean gap between visits in the journal (seconds; two visits at least) and the
   *  gold the market and these purchases took today; task 050 (C.2): each event's last visit (its spawn's created_at, ms). The
   *  runtime's World only: the forward model has none (road.ts), so it buys nothing and hunts as before. Task 084 (B): `coins`, the
   *  tasks coins each character's steps banked over the last 24 h (a capped fighter's take a day, market.ts capCoins); task 090
   *  (B): `heal`, the fighters' burn as the journal read it (consumables.ts judgeFed). */
  merchants?: { income: number; gaps: Record<string, number>; spent: number; last?: Record<string, number>; coins?: Record<string, number>; /** Task 090 (B): what each character healed over the 24 h (state/income.ts): its rest's seconds, the units it ate by code. */ heal?: Record<string, { rest: number; used: Record<string, number> }> };
  /** Task 049 (B.2): stage.json's `noCookAhead` — cooked foods the cook ahead does not make (consumables.ts stockCook). */
  noCookAhead?: string[];
  /** Task 065 (B): the copies of the stage's pieces a fighter's road asks that are that fighter's (gear.ts handOver, on the World
   *  without them): worn by a worker — counted as held by the fighter, out of the worker's sets (reach.ts poolOf), banked at its
   *  next reset (Step.off) —, or the bank's — out of the workers' and the other fighters' pools (decide.ts's pool hook). The
   *  runtime's World only (state/planner.ts); the forward model has none. */
  hand?: Hand[];
  /** Task 071 (A): the raids read (state/raids.ts), by code — the runtime's World only; the forward model has none, so the
   *  outlook plays no raid. */
  raids?: Record<string, Raid>;
  /** Task 075 (B): the raids' kept plans (PlannerState.raidPlans), by code — the runtime's World only. */
  raidPlans?: Record<string, KeptRaid>;
  /** Task 132 (B): the raids' settled splits (PlannerState.raidSplits, party.ts raidSplitSearch), by code — the runtime's World only. */
  raidSplits?: Record<string, { parties: string[][]; kit: string[][] }>;
  /** Task 133 (B): the farm's kept sets (PlannerState.farmSets, party.ts farmSearch), by boss — the parties whose searched sets pass;
   *  the runtime's World only. */
  farmSets?: Record<string, { members: string[]; slots: Partial<Record<GearSlot, string>>[] }[]>;
  /** Task 080 (C): the events' stocks of the pass before (consumables.ts stocksOf: the runtime's last decision, the forward model's
   *  previous one), by potion — its count and the monsters whose spawn it is for; a fight alone at another monster leaves the
   *  potion out of its pool while the fleet holds no more (reach.ts soloQty). */
  stocks?: Record<string, { want: number; monsters: string[]; /** Task 093 (A): a monster's stock — its hunter (one hunter stays one). */ hunters?: Record<string, string>; /** Task 122 (A): a kill's belt — the kills of its hunter's step, by monster (reach.ts strands budgets a loss's fares over them). */ steps?: Record<string, number>; /** Task 130 (A): a kill's belt — the kills its asks still take, by monster (the next pass's belt is chosen for them). */ asks?: Record<string, number> }>;
  /** Task 084 (D): the characters an interrupt holds now — a spawn's trip or a party (state/planner.ts worldOf, from the queues),
   *  so a capped fighter there is not the hunter (decide.ts). The runtime's World only: the forward model has none (road.ts). */
  away?: Record<string, string>;
  /** Task 108 (B): the characters whose queue an interrupt heads now, and what it is ("its offerings", "an event's trip", …): the
   *  farm's party pulls none of them (party.ts pulled). The runtime's World only (road.ts). */
  inside?: Record<string, string>;
  /** Task 108 (D): a worker's own food, cooked units by code — its lone kills' drops (cooked or still raw in the bank) and the food
   *  bought for its lone fight or its farm's third's share; out of the fighters' day, its own whole (consumables.ts ownOf). The
   *  runtime's World only (road.ts): credited at a lone step's end and a purchase's, debited by the steps that take it. */
  own?: Record<string, Record<string, number>>;
  /** Task 108 (C): the drop codes the characters' decisions ask (state/planner.ts dropAsked), task 125 (E): each kept a day after the last
   *  decision that asked it: the tidy and the delete keep them. Runtime only. */
  dropAsks?: Record<string, number>;
  /** Task 125 (B): the brews (consumables.ts brewsOf: a parent's key → its potion and demand) a decision of the last 24 h had open — their
   *  raw stays the brew's (the cook takes what is over). Runtime only (road.ts). */
  brews?: Record<string, { code: string; q: number }>;
  /** Task 115: the seconds each worker's lone steps (stage.ts loneStep) ran on the UTC `day` — the journal's ends and the running
   *  step's seconds (state/income.ts), the forward model's own count (forward.ts advance). Another day's counts as none. */
  lone?: { day: string; sec: Record<string, number> };
  /** Task 125 (D): the tasks each character cancelled on the UTC `day` — the journal's step records (state/income.ts), the forward
   *  model's own count (forward.ts advance). Another day's counts as none. */
  cancels?: { day: string; by: Record<string, number> };
}
/** Task 075 (B): an admitted raid plan kept in the planner's storage — each member's slots (its rune and potions with them), its
 *  p, its damage a won fight, when it was admitted (ms). */
export interface KeptRaid { members: { name: string; slots: Partial<Record<GearSlot, string>> }[]; p: number; dmg: number; at: number }
/** Task 071 (A): a raid as the service last read it (GET /raids/<code>): its boss, the next opening, the window's length, the
 *  instance (open or the last one: its status, start, end, the pool left of its total) and the gold this window's entries took. */
export interface Raid { code: string; monster: string; next: number; hours: number; status?: string; start?: number; end?: number; left?: number; total?: number; spent?: number; /** Task 089 (B): the fights of our last played windows (the journal's `raid` `window` records), oldest first, three at most. */ played?: number[]; /** Task 130 (B): the last instance's real end (the read's `ended_at`; `end` is its schedule's). */ ended?: number; /** Task 131 (D): the potions our last played windows drank and their fights (their `window` records), oldest first, three at most. */ drank?: { fights: number; potions: Record<string, number> }[] }

/** Task 065 (B): a copy of `code` that is fighter `to`'s: worn by worker `from`, else the bank's. */
export interface Hand { code: string; to: string; from?: string }

/** Task 036: a stage of the season plan (stage.json): it is current until every fighter has reached `fighters`. A field left
 *  out narrows nothing (stage.ts). */
export interface Stage {
  name: string;
  fighters: number;
  crafts?: Record<string, number>;     // a gear craft trained to this level, not past it; one not named is not trained
  gathering?: Record<string, number>;  // a gathering skill's level this stage aims at — narrows no lane; alchemy, fishing and a worker's drop hunt read it (stage.ts)
  pieces?: string[];                   // the only wearables the fighters' gear work may ask for (made or bought)
  achievements?: string[];             // the only achievements chased as objectives
  spawns?: string[];                   // task 135 (A): open achievements that are demand at an event's spawn alone (targets.ts spawnTargets)
  party?: { third?: string | string[]; raidThird?: string; raids?: string[]; runes?: Record<string, number>; raidPieces?: string[]; raidParties?: number; farm?: Record<string, string[]> }; // task 070: a worker that joins the fighters' party (stage.ts thirdOf); task 071: the raids the party attends; task 073: the runes the party holds (party.ts listedRunes); task 083: the wearables the raid's sets may ask beside `pieces` (stage.ts raidPieces); task 132: the most parties at a raid (party.ts raidSplit); task 133: a boss → the potions a farm win may drink (party.ts farmBank)
  buy?: Record<string, { count: number; max?: number; when: string }>; // task 079 (D): a piece bought on the exchange though the fleet's crafter makes it (gear.ts candidatesOf)
  make?: Record<string, { count: number }>; // task 138 (B): a listed piece made up to `count` copies worn and banked, though no work asks it (gear.ts work (h))
  worthFloor?: number;                 // task 086: the hours a 1,000 gold a purchase with a chain of ours saves at least (market.ts; left out: WORTH_FLOOR, 0 off)
  gateOrder?: string[];                // task 087 (C): gear crafts — the first still under its gate is served first (stage.ts gateRank)
  train?: Record<string, string[]>;    // task 095 (D): a gear craft → the only recipes it trains on, from the level the first of them is craftable at (train.ts trainPick)
  offers?: Record<string, { min: number; keep?: number }>; // task 100: the codes sold on the exchange, never under `min` gold a unit, `keep` units left in the bank (market.ts offersOf)
  alone?: Record<string, string[]>;    // task 103 (A): a monster → potions a fight alone may drink against it though `potions` lists them (stage.ts aloneOf)
  bids?: Record<string, { max?: number; count?: number }>; // task 089 (A): the codes a buy order may be placed for, at most `max` gold a unit (market.ts bidsOf); task 093 (C): `count`, the most units held and bid for together
  lone?: Record<string, number>;       // task 115: a worker → hours a UTC day its lone fight takes its fallback's place though the product is asked (stage.ts loneOf)
  hands?: Record<string, Record<string, number>>; // a worker → a gathering skill it does not hold → the level its free hours train it to (a second hand at an event's node: decide.ts)
  fallbacks?: Record<string, string>;  // task 137 (D): a worker → the gathering skill its fallback gathers in place of its lane's (decide.ts fallback)
  short?: number;                      // task 117 (B): hours — a worker's rule `short` takes a listed objective whose achievement ends within them (decide.ts; left out: WORKER_SHORT_H)
  merchant?: Record<string, MerchantLine>; // task 118: a code an event's merchant sells → its purchase for a listed achievement, outside the day's gold (supply.ts billOf's `named`)
  trades?: Record<string, { count: number; keep: number }>; // task 144 (A): a `merchant` line with a `count` — a code an event's merchant sells for another currency, held up to `count`, `keep` of the currency left (supply.ts tradeBuys)
  // S10-19: the second reading (a file's `"v": 2`, stage.ts). `fighters` is then the plain level of `until`, else 0.
  until?: Until;                       // the stage or line stands until this comes (stage.ts reached)
  from?: string;                       // "book <read>" or "chat <day>: <why>"
  line?: true;                         // a hand's line, laid over the stage in force (World.stages holds the lines after the stages)
  skip?: string[];                     // a line's: achievements not chased, wearables and recipes off `pieces` and `train`
  v?: 2;                               // stageOf's merged stage of a v2 file: the five preferences read it
  budget?: Budget;                     // S10-20: a line's `budget` — its keys over the top's while it stands (budget.ts budgetOf)
  noCookAhead?: string[];              // S10-20: a line's `noCookAhead` — added to the top's while it stands (consumables.ts stockCook)
}
/** S10-19: a v2 stage's or line's end — every fighter at `level` (or the fleet's highest `skill`, or `hero`'s combat), an achievement
 *  done, or each code held (banked, in bags and worn together). */
export type Until = { level: number; skill?: string; hero?: string } | { done: string } | { held: Record<string, number> };
/** Task 118: a stage's `merchant` line — its code bought for `for` (a listed achievement) at the merchant's next visit, at most `max` a unit and
 *  `gold` in all; nobody hunts it for that achievement. */
export interface MerchantLine { for: string; max?: number; gold: number }

/** Task 032: a sell order of the last read. */
export interface MarketOrder { id: string; code: string; price: number; quantity: number; account?: string | null; /** Task 089: a buy order's creation (ms); task 102: and a sell order's. */ at?: number }
/** Task 032, B.3: a code's reference price — the median unit price of its trades of 7 days (`n` trades), else of its lowest asks
 *  over 72 h (`n` samples). */
export interface MarketRef { price: number; n: number; from: "trades" | "asks"; /** Task 102 (D): the trades' lowest and highest unit price. */ lo?: number; hi?: number }
export interface Market {
  orders: MarketOrder[];                   // the sell orders of the last read
  refs: Record<string, MarketRef | null>;  // by code: null = none (no trade, on sale under 24 h); missing = not read yet
  spent: number;                           // the gold the market took today (UTC), the purchases' spend records
  account?: string;                        // this account: its own orders are never bought (435)
  buys?: MarketOrder[];                    // task 089 (A): the buy orders of the last read, ours (`account`) among them, with what we placed or took back since
  hold?: Record<string, number>;           // task 089 (A.7): by code, until when no bid is placed (the exchange refused one)
  sellHold?: Record<string, number>;       // task 100: by code, until when nothing is offered (the exchange refused an offer)
  offeredAt?: number;                      // task 100: the last offer step's last `market` record (one an hour)
  soldAt?: Record<string, number>;         // task 102 (D): by our sell order's id, its last `sold` record (the journal's three days)
}

/** An accepted offering's favor: × `xp` XP (and × `drop` drops) on its target for that character until `until` (ms). */
export interface Favor { type: "monster" | "resource" | "craft"; code: string; xp: number; drop: number; until: number }

/** A character's step as the runtime (src/state/planner.ts) tracks it. Kept after the step ends until the next
 *  decision, so `world.current[name]` of the deciding character is the step it just finished (the +10% of B.4). */
export interface Running {
  step: Step;
  startedAt: number;      // ms
  n: number;              // queue items the step compiled to (ids pl:<key>:0 … n−1)
  run: number;            // running seconds: one of the step's own items the head and the queue running (no interrupt, pause, outage hold, stopped service)
  progress: number;       // the step's counter (stall check)
  movedAt: number;        // `run` when the counter last moved
  units: number;          // units done (the last item's `done`; a buy's quantity once bought; a train step's level-up), the highest seen
  from?: number;          // a train step: the lane's level when it started
  lv?: { lane: Lane; level: number; run: number; full: boolean }; // a level step: running seconds into `level`; `full` = it began at an observed level-up
  over?: boolean;         // the step ended and was sampled or blocked; the next decision is due
}

export interface PlannerState {  // the synced, persisted signal of task 008 — key ammo:v1:planner
  current: Record<string, Running | undefined>;
  costs: Costs;                 // `level:<lane>:<L>` holds hours (cost.ts hoursToLevel), every other key seconds
  blocked: World["blocked"];
  strikes: Record<string, number>; // consecutive blocks of a target, any character; reset by a step of it that did units
  config: Partial<PlannerConfig>;  // Alex's patch over DEFAULTS (a later change of the defaults reaches a running installation)
  achievementsAt: number;       // the last successful achievements read
  /** Task 010: per owned character, the offerings day (the date of the most recent 00:05 UTC) whose offering interrupt
   *  was issued; `n` re-issues that day after a removed one (at most 3), the next one due at `again` (ms). */
  offered?: Record<string, { day: string; n: number; again?: number; retry?: number; retried?: Record<string, number> }>; // task 045: `retry`, the last retry (C.1); task 047b: `retried`, the last retry a category (read before `retry`)
  /** Task 027: the kills done for a sale's item, by code (World.hunted). */
  hunted?: Record<string, number>;
  /** Task 075 (B): the raids' kept plans, one a raid (party.ts raidKeep). */
  raidPlans?: Record<string, KeptRaid>;
  /** Task 132 (B): the raids' settled splits, by code (state/planner.ts raidSplitCheck). */
  raidSplits?: Record<string, { parties: string[][]; kit: string[][] }>;
  /** Task 133 (B): the farm's kept sets, by boss (state/planner.ts farmSearchCheck). */
  farmSets?: Record<string, { members: string[]; slots: Partial<Record<GearSlot, string>>[] }[]>;
  /** Task 108 (D): a worker's own food (World.own). */
  own?: Record<string, Record<string, number>>;
  /** Task 125 (B): the brews the decisions had open, each with its last decision's time (World.brews: a day). */
  brews?: Record<string, { code: string; q: number; at: number }>;
  /** Task 125 (E): the drop codes the decisions asked, each its last ask and when (World.dropAsks: a day). */
  dropAsked?: Record<string, { n: number; at: number }>;
}
