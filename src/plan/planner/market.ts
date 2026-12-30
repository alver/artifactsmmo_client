// Task 032 (decision 83, Alex: let us try the market — be careful with prices): a need may be bought on the Grand Exchange.
// The runtime's World carries the last read's sell orders and the references the service has (state/market.ts,
// `world.market`); the forward model's World has none, so the outlook, the roads and the replay buy nothing and every
// decision without a market is the one of before. A need — rank()'s: a gear piece of the plan, one copy a wearer; a mat: or
// src: leaf of a first-tier or an objective's parent, its shortfall — with a sell order is bought from its lowest ask when
//   (1) it is no potion, food or their ingredient (decision 56 stands; nothing for stock, nothing sold, no buy order);
//   (2) its gold at the fleet's measured income (World.merchants, state/income.ts; none or 0: config.goldPerHour) plus the trip
//       (bank → the Grand Exchange → bank) is at most MARKET_PAYS (1, task 065: where gold is faster) of the hours its own
//       chain gives the same units (billOf as it prices today, a level road left out);
//   (3) the ask is at most MARKET_FAIR × the code's reference (no reference: not bought);
//   (4) it costs at most config.market.piece, the day's purchases (the steps in flight counted) at most config.market.day,
//       and the bank's gold after it covers what runePays asks (the floor, the fares, a due expansion) — a need that passes
//       1–3 and fails only here is wanted: shown, never bought.
// A purchase larger than (4) allows is cut to the units that fit (and judged on (2) again).
// Task 032b (B.2): a material with no source of ours (a drop of a monster or a boss nobody that is on is admitted against
// alone; not an event's) is priced in a bill by the market (`marketQuote`: its fair asks hold the units and the purse takes
// one), else it is out with the market's answer; its purchase skips rule 2 ("no source of ours": no chain to compare with).
// Task 032c: a piece the fleet cannot make is a bought candidate (gear.ts candidatesOf, `MarketNeed.bought`): rule 2 has no
// chain for it either. (B) Where rule 2 has nothing to compare with, the reference must come from at least MARKET_MIN_TRADES
// trades of 7 days — one from asks (the sellers' own standing price) or fewer trades holds no ask: not bought. And the units
// the others' purchases in flight take from an order are not on sale to this one (`bestOrder`).
// Pure.

import { catalog, item, itemName, monster } from "../../catalog";
import { atlas } from "../../catalog/atlas";
import { CRAFT_SEC, fightXp, trainRecycles } from "../xp";
import { BID_RAISE_H, OFFERS_MAX, OFFER_EVERY_H, OFFER_STALE_H, OFFER_TAX, MARKET_FAIR, MARKET_MIN_TRADES, MARKET_PAYS, RAID_SOON_H, TRAIN_HUNT } from "./config";
import { SPENDS, budgetOf, dayAll, goldFloor, marketDay, offOrder, orderOf, pieceGold, worthOf, type SpendPlace } from "./budget";
import { SLOTS_FOR_TYPE } from "../../types/api";
import { bossWorld, cookable, cookedOf, foodHp, stockPlans } from "./consumables";
import { healingFoods } from "../consumables";
import { codeSec, levelOf, stepSec } from "./cost";
import { isOn } from "./gates";
import { farmPotions, heldOf, keyWants, kitPotions, orderKept, reservesOf } from "./party";
import type { Reserve } from "./party";
import { CITY, admitted, craftWisdom, nearestSpot, placeOf, stayOf } from "./reach";
import { crafterOf, roleOf } from "./roles";
import { available, dayLeft, dayLine, ownLive, unbound } from "./stock";
import { billOf, fleetSec, rawMade } from "./supply";
import type { Parent } from "./supply";
import { SALMON, craftTarget, kitWaits, salmonStock, stageGates, trainLanes, trainPick } from "./train";
import { craftXpOf } from "./xp";
import { stageBids, stageBuy, stageOf, stageTrain, thirdsOf } from "./stage";
import { eventOf, paidDrop } from "./events";
import { sourceFor } from "./targets";
import { DUST, starDust } from "./star";
import type { Character } from "../../types/api";
import type { Gate, Lane, MarketOrder, MarketRef, Place, Work, World } from "./types";

/** A need as rank() hands it over: its key (gear:, mat:, src:), the units it is short of, its parent's label and score;
 *  `cons`: a potion, a food or their ingredient (rule 1). */
export interface MarketNeed { key: string; code: string; units: number; label: string; fit: number; any: number; /** Task 108 (D.2): a food's worth, the hours of rest a unit saves its eater — its "chain" (rule 1 lifted). */ saves?: number; cons?: boolean; via?: string[]; bought?: boolean; /** Task 082 (D): the raid's kit — rule 1 lifted. */ kit?: boolean; /** Task 084 (B): its parent's chain, hours. */ chain?: number; /** Task 086: the listed piece whose bill lacks this leaf alone (lastOf). */ last?: string; /** Task 087 (C): with the stage's gateOrder, its gate's rank (decide.ts `Candidate.gate`): at equal worth the higher first. */ gate?: number; /** Task 091 (C): an intermediate's raw codes (rawOf) — its own chain is their gather and its craft: the bank's raw makes the units it covers, which are not judged. */ raw?: string[]; /** Task 122 (C): a listed objective's leaf the stage's `bids` lists — rule 1 lifted, its `max` the price's check (no reference), its `count` the most held. */ bid?: { max: number; count?: number }; /** Task 137 (A): a listed `use` objective's teleport potion — rule 1 lifted, judged against its brewing. */ drink?: boolean }

/** Task 091 (C): an intermediate — a material one craft above a gather (a plank, a bar: a woodcutting or mining recipe whose every
 *  material is a gather); its raw codes, else undefined. */
export function rawOf(code: string): string[] | undefined {
  const r = item(code)?.craft;
  if (!r || (r.skill !== "mining" && r.skill !== "woodcutting")) return undefined;
  const raw = r.items.map((g) => g.code);
  return raw.every((c) => { const s = sourceFor(c); return typeof s !== "string" && s.work.kind === "gather"; }) ? raw : undefined;
}
/** Task 091 (C): the units of an intermediate the bank's raw makes now (the bank `name` may plan with), 0 for any other code. */
export function rawCovers(world: World, name: string, code: string): number {
  const r = item(code)?.craft;
  if (!r || !rawOf(code)) return 0;
  return Math.min(...r.items.map((g) => Math.floor((available(g.code, world, name) + (world.bags?.[g.code] ?? 0)) / g.quantity + 1e-9))) * Math.max(1, r.quantity);
}
/** A need with a sell order and the market's verdict: `rule` 0 = buy, else the first rule that refuses (4 = wanted). */
export interface Offer extends MarketNeed { order: MarketOrder; ask: number; gold: number; buyH: number; ownH: number; ref?: MarketRef | null; rule: 0 | 1 | 2 | 3 | 4; why: string; place?: Place; /** Task 096 (A): the raid's — outside the day's ceiling. */ raid?: true }
/** Task 096 (A): the raid's purchases — its kit (a potion, its leaves, a raid piece's leaf) and its way in's stock (the salmon). */
const raidNeed = (n: MarketNeed): boolean => !!n.kit || n.key === "stock:salmon" || !!n.via?.some((k) => k.startsWith("offer:kit:") || k.startsWith("offer:raid:"));
/** S10-20: the place a need's purchase spends on (budget.ts SPENDS): the raid's kit and stock, the farm's potions and a teleport potion
 *  (food), the workers' food, a stage's buy, a wearable, a material. */
const needPlace = (world: World, n: MarketNeed): SpendPlace => n.key === "stock:salmon" ? "the salmon's stock" : n.via?.some((k) => k.startsWith("farm:")) || n.drink ? "a potion on the exchange"
  : raidNeed(n) ? "the raid's kit" : n.saves != null ? "food on the exchange" : codePlace(world, n.code);
/** S10-20: a code's purchase on the exchange — a stage's buy, a wearable, else a material. */
export const bidPlace = (code: string): SpendPlace => (SLOTS_FOR_TYPE[item(code)?.type ?? ""] ? "a wearable's bid" : "a material's bid");
const codePlace = (world: World, code: string): SpendPlace => stageBuy(world, code) ? "a stage's buy" : SLOTS_FOR_TYPE[item(code)?.type ?? ""] ? "a wearable on the exchange" : "a material on the exchange";

/** The GE's single tile (the bank beside it: the trip, bank → exchange → bank, is about a minute with the bank's moves). */
const GE = "grand_exchange";
/** Rule 4's purse refusal — task 084 (C): the reserves that refused it by name, else the floor (the fares, the others'
 *  reservations, come out of the gold above it). */
const covers = (kept: Reserve[], over: boolean, floor: number): string => over || !kept.length ? `the bank's gold after it would go under the floor (${g(floor)}) with the fares`
  : `the bank's gold after it would not cover the reserve${kept.length > 1 ? "s" : ""}: ${kept.map((r) => `${r.name} (${g(r.gold)}: ${r.why})`).join(", ")}`;
/** Task 084 (A): a line's hours saved a gold — the purse serves the best first (no chain of ours: ∞, first). */
export const worth = (o: { ownH: number; buyH: number; gold: number }): number => (!Number.isFinite(o.ownH) ? Infinity : (o.ownH - o.buyH) / Math.max(1, o.gold));
const per1k = (o: { ownH: number; buyH: number; gold: number }): string => (Number.isFinite(worth(o)) ? `${(worth(o) * 1000).toFixed(2)} h a 1,000 gold` : "no source of ours");
/** Task 086: a raid's kit key (`offer:kit:<raid>:…`) whose window is open or opens within RAID_SOON_H — dated, it goes first
 *  (decide.ts rule `kit`) and the floor on worth does not judge its purchase. */
export const kitSoon = (world: World, k: string): boolean => {
  const r = k.startsWith("offer:kit:") ? world.raids?.[k.split(":")[2]] : undefined;
  return !!r && ((r.status === "active" && (r.end ?? Infinity) > world.now) || r.next - world.now <= RAID_SOON_H * 3.6e6);
};
/** Task 086: the listed piece (a stage's `pieces`, or a raid piece of the kit: `offer:kit:<raid>:<piece>`) of `parents` whose
 *  bill lacks nothing but `units` of `code` — with them in the bank, no leaf but its own craft, nothing out, no craft level short.
 *  shortcut: the piece reads the whole bank, not what supplyNeeds leaves it after the better parents; upgrade if a last leaf is
 *  bought while a better parent takes the piece's other materials. */
export function lastOf(world: World, name: string, code: string, units: number, parents: Parent[]): string | undefined {
  const listed = new Set(stageOf(world)?.pieces ?? []);
  for (const p of parents) {
    const [a, b, , c] = p.key.split(":"), piece = a === "gear" && listed.has(b) ? b : a === "offer" && b === "kit" && c && !["utility", "consumable"].includes(item(c)?.type ?? "") ? c : undefined;
    if (!piece) continue;
    const bill = billOf(world, name, p.demand, new Map([[code, available(code, world, name) + (world.bags?.[code] ?? 0) + units]]), false, fleetSec, false, false, !!p.made);
    if ([...bill.leaves.keys()].every((k) => p.demand.some(([d]) => k === `mat:${d}`)) && !bill.out.length && !bill.gated.length) return piece; // a raid piece's own craft aside
  }
  return undefined;
}
const fmtH = (h: number): string => (!Number.isFinite(h) ? "∞" : h < 10 ? h.toFixed(1) : String(Math.round(h)));
const g = (n: number): string => Math.round(n).toLocaleString("en-US");
export const refText = (r: MarketRef): string => `${g(r.price)} (the median of ${r.n} ${r.from === "trades" ? `trade${r.n === 1 ? "" : "s"} of 7 days` : "lowest asks over 72 h"})`;
/** Task 032c (B): with no chain of ours to compare with, a reference holds an ask only when it comes from MARKET_MIN_TRADES
 *  trades or more; else why not (undefined: it serves). */
const thin = (r: MarketRef): string | undefined => (r.from === "trades" && r.n >= MARKET_MIN_TRADES ? undefined : `${r.from === "trades" ? r.n : 0} trade${r.from === "trades" && r.n === 1 ? "" : "s"} in 7 days, no price to hold the ask against`);

/** Task 036 (B.2; 033b, 035): a kill of the own chain is priced as today (fleetSec) only where someone of ours hunts it — a
 *  worker or a character with no role that is on and admitted, or a fighter admitted that gets combat XP from it (035) and
 *  takes it for this need (033b: a training's alone only with TRAIN_HUNT); else ∞: no source of ours, rule 2 has no own
 *  hours to compare with. */
const huntedSec = (train: boolean) => (w: Work, gates: Gate[], world: World): number => {
  if (w.kind !== "kill") return fleetSec(w, gates, world);
  const m = monster(w.monster), bw = bossWorld(world, w.monster), th = world.config.trainHunt ?? TRAIN_HUNT, cap = atlas()?.xpNeeded.length ?? Infinity;
  // task 077 (A): a fighter at the cap is the hunter of what it is admitted to, at 0 XP
  const hunts = (c: Character): boolean => roleOf(c.name, world) !== "fighter" || c.level >= cap || ((!train || th) && !!m && fightXp(m.level, m.hp, m.type, c.level) > 0);
  // task 093 (A): a stock's plan hunts it too — not a training's alone (a training's leaf asks no stock)
  return world.characters.some((c) => isOn(c.name, world) && hunts(c) && admitted(c, bw, w.monster)) || (!train && stockPlans(world).has(w.monster)) ? fleetSec(w, gates, world) : Infinity;
};

/** Hours the plan's own chain takes for `units` of a code from here: billOf as it prices today, the code itself opened (not
 *  taken from the bank), a level road left out; ∞ when it cannot be had or a road is all it lacks. Task 036 (B.2): `train` — a
 *  need of a craft's training alone (its kills are hunted as huntedSec says). */
export function ownHours(world: World, name: string, code: string, units: number, train = false, raw?: string[]): number {
  return ownOf(world, name, code, units, train, raw).hours;
}
/** ownHours with the tasks coins its chain lacks (task 084, B): their count and their hours in it. Task 091 (C): `raw` — an
 *  intermediate's raw codes, opened too: the units judged are those the bank's raw does not make, so their chain is the gather. */
function ownOf(world: World, name: string, code: string, units: number, train: boolean, raw?: string[]): { hours: number; coins: number; coinH: number } {
  const b = billOf(world, name, [[code, units]], new Map([[code, 0], ...(raw ?? []).map((c): [string, number] => [c, 0])]), true, huntedSec(train), false); // the own chain: no market in it
  if (b.out.length) return { hours: Infinity, coins: 0, coinH: 0 };
  const h = b.hours - b.gated.reduce((s, x) => s + x.hours, 0), coins = b.leaves.get("src:tasks_coin")?.qty ?? 0;
  return { hours: Number.isFinite(h) ? h : Infinity, coins, coinH: (coins * codeSec("tasks_coin", world.characters[0], world)) / 3600 };
}
/** Task 084 (B): the coins a capped fighter earns on its standing task (its order's last rule) cost the fleet nothing — where the
 *  coins a chain lacks come within the hours the parent's other leaves take (its chain less this code's own) at the capped
 *  fighters' measured take a day (World.merchants.coins: the coins their steps banked over 24 h). Else, or with no capped fighter
 *  on, they are priced as any coin. shortcut: the other leaves' hours are the fleet's sum, not the wall clock; upgrade if a coin
 *  material waits on a bill the workers split. */
function capCoins(world: World, coins: number, other: number): { free: boolean; why: string } | undefined {
  const cap = atlas()?.xpNeeded.length ?? Infinity;
  const fs = world.characters.filter((c) => c.level >= cap && isOn(c.name, world) && roleOf(c.name, world) === "fighter");
  if (!(coins > 0) || !fs.length) return undefined;
  const take = fs.reduce((t, c) => t + (world.merchants?.coins?.[c.name] ?? 0), 0), by = (take * Math.max(0, other)) / 24, n = Math.ceil(coins - 1e-9);
  const who = `${fs.map((c) => c.name).join(" and ")}'s task${fs.length > 1 ? "s" : ""} (${Math.round(take)} a day)`;
  return by >= coins ? { free: true, why: `the ${n} coins short are ${who}, within the ${fmtH(Math.max(0, other))} h its other leaves take` }
    : { free: false, why: `the ${n} coins short: ${who}, not within the ${fmtH(Math.max(0, other))} h its other leaves take` };
}

/** The lowest ask of a code that is not this account's (then the most units, then the id) — task 032c: less the units the
 *  others' purchases in flight take from it (`name` the deciding character). */
export function bestOrder(world: World, code: string, name = ""): MarketOrder | undefined {
  const m = world.market;
  const taken = new Map<string, number>();
  for (const [n, x] of Object.entries(world.current)) if (n !== name && x?.work.kind === "buy" && x.work.order) taken.set(x.work.order, (taken.get(x.work.order) ?? 0) + x.units);
  return m?.orders.filter((o) => o.code === code && (!m.account || o.account !== m.account)).map((o) => (taken.has(o.id) ? { ...o, quantity: o.quantity - taken.get(o.id)! } : o)).filter((o) => o.quantity > 0)
    .sort((a, b) => a.price - b.price || b.quantity - a.quantity || (a.id < b.id ? -1 : 1))[0];
}

/** Rule 4's numbers: the gold a purchase may cost, what is left of the day (the others' purchases in flight counted as
 *  spent) and the bank's gold after the floor, the fares, a due expansion and (task 070, B) the party's wanted runes — task
 *  077 (D): not for the salmon's stock (`keep` false), bought beside them. */
// task 084 (C): `free` the bank's gold above the floor (the others' reservations, their fares, off), `kept` the reserves by name
// task 096 (A): `gold` what the day's ceiling leaves (config.goldDay; `free` is read with it lifted, so each bound says its own why)
function purseOf(world: World, name: string, keep = true, max?: number): { day: number; piece: number; left: number; free: number; kept: Reserve[]; gold: number } {
  const m = world.market!;
  const day = marketDay(world), piece = max ?? pieceGold(world); // task 079 (D): a stage's buy, its max; S10-20: a budget's day and piece
  const flying = Object.entries(world.current).reduce((s, [n, x]) => s + (n !== name && x?.target.startsWith("buy:") ? x.withdraw?.gold ?? 0 : 0), 0);
  return { day, piece, left: day - m.spent - flying, free: available("gold", unbound(world), name), kept: orderOf(world) ? [] : reservesOf(world, keep).filter((r) => r.gold > 0), gold: dayLeft(world, name) }; // S10-20: with an order, each purchase keeps its channels' (orderKept)
}
/** Task 084 (C): the reserves a purchase of `code` keeps — all but a stage's buy's own; task 089 (C): the raid's kit inside its
 *  dated hours (`kit`) goes before a due expansion. */
const keptFor = (kept: Reserve[], code: string, kit = false): Reserve[] => kept.filter((r) => r.code !== code && !(kit && r.expansion));
const sum = (rs: Reserve[]): number => rs.reduce((t, r) => t + r.gold, 0);

/** Task 032b (B.2): `q` units of a code with no source of ours, as a bill prices them — the fair sell orders (not this
 *  account's, at most MARKET_FAIR × the reference; one unread yet counts as fair here, the purchase itself waits for it) hold
 *  them, cheapest first, and the purse takes one today: their gold at goldPerHour plus the trip (`hours`); else only the
 *  market's answer. Undefined without a market (the forward model) or with config.market.day 0: no source, as before. */
export function marketQuote(world: World, name: string, code: string, q: number): { hours?: number; why: string } | undefined {
  // task 093 (C): a code the stage's bids lists — where no fair ask holds the units, a bid at its most does (bidsOf places it)
  const r = askQuote(world, name, code, q), bid = stageBids(world)?.[code];
  if (!r || r.hours != null || !bid || !(bid.max >= 1)) return r; // S10-20: a v2 line with no max and no reference has no price
  const spot = nearestSpot(CITY, GE, GE, world), n = Math.ceil(q - 1e-9);
  return { hours: (n * bid.max) / world.config.goldPerHour + (spot ? stepSec(spot.place) / 3600 : 0), why: `${r.why}; a bid, ${n} at the stage's ${g(bid.max)}` };
}
function askQuote(world: World, name: string, code: string, q: number): { hours?: number; why: string } | undefined {
  const m = world.market;
  if (!m || !(marketDay(world) > 0)) return undefined;
  // task 079 (D): a stage's buy asks no reference — its max holds the ask and is the piece's budget
  const sb = stageBuy(world, code), ref = sb ? undefined : m.refs[code], low = bestOrder(world, code, name), n = Math.ceil(q - 1e-9);
  const no = (why: string): { why: string } => ({ why: `no source of ours; market: ${why}` });
  if (!low) return no("none on sale");
  if (sb && low.price > sb.max) return no(`ask ${g(low.price)} above the stage's ${g(sb.max)}`);
  if (ref === null) return no(`ask ${g(low.price)}, no reference (no trade in 7 days, under 24 h on sale)`);
  if (ref && thin(ref)) return no(thin(ref)!); // task 032c (B)
  if (ref && low.price > MARKET_FAIR * ref.price) return no(`ask ${g(low.price)} above ${MARKET_FAIR} × ${refText(ref)}`);
  const fair = m.orders.filter((o) => o.code === code && o.quantity > 0 && (!m.account || o.account !== m.account) && (sb ? o.price <= sb.max : !ref || o.price <= MARKET_FAIR * ref.price)).sort((a, b) => a.price - b.price);
  let gold = 0, got = 0;
  for (const o of fair) { const k = Math.min(n - got, o.quantity); gold += k * o.price; got += k; if (got >= n) break; }
  if (got < n) return no(`only ${got} of ${n} on sale at a fair price`);
  const ch = SPENDS[codePlace(world, code)], off = offOrder(world, ch); // S10-20: the order (spends: a material on the exchange)
  if (off) return no(`${itemName(code)} at ${g(low.price)}: ${off}`);
  const p = purseOf(world, name, true, sb?.max), kept = orderOf(world) ? orderKept(world, ch) : keptFor(p.kept, code);
  if (low.price > Math.min(p.piece, p.left, p.free - sum(kept), p.gold)) return no(`${itemName(code)} at ${g(low.price)}: ${low.price > p.piece ? `a purchase at most ${g(p.piece)}` : low.price > p.left ? `${g(Math.max(0, p.left))} of today's ${g(p.day)} left` : low.price > p.free - sum(kept) ? covers(kept, low.price > p.free, goldFloor(world)) : dayLine(world, name)}`);
  const spot = nearestSpot(CITY, GE, GE, world);
  return { hours: gold / world.config.goldPerHour + (spot ? stepSec(spot.place) / 3600 : 0), why: `no source of ours: bought, ${n} for ${g(gold)}` };
}

/** Every need of `needs` with a sell order, with the market's verdict (rules 1–4 above). Empty without a market or with
 *  config.market.day 0. */
export function marketOffers(world: World, name: string, needs: MarketNeed[], runes = true): Offer[] {
  const m = world.market, cfg = world.config;
  const ch = world.characters.find((c) => c.name === name);
  if (!m || !ch || !(marketDay(world) > 0)) return [];
  const spot = nearestSpot(placeOf(ch), GE, GE, world);
  const trip = spot ? stepSec(spot.place) / 3600 : Infinity;
  const { day, piece, left, free, kept, gold: dayGold } = purseOf(world, name, runes);
  const gph = world.merchants?.income || cfg.goldPerHour; // task 065 (A): the gold at the fleet's income
  const out: Offer[] = [];
  type Judged = { units: number; gold: number; buyH: number; ownH: number; pays: boolean; coins?: string };
  const admitted: { n: MarketNeed; base: Omit<Offer, keyof Judged | "rule" | "why">; units0: number; j0: Judged; sb?: { max: number; count?: number }; judge: (u: number) => Judged; at: (u: number) => string; hours: (j: Judged) => string }[] = [];
  for (const n of needs) {
    const order = bestOrder(world, n.code, name);
    if (!order || n.units < 1) continue;
    const ask = order.price;
    const base = { ...n, order, ask, ref: m.refs[n.code], place: spot?.place };
    const judge = (units: number): Judged => {
      const gold = ask * units, buyH = gold / gph + trip;
      if (n.saves != null) return { units, gold, buyH, ownH: n.saves * units, pays: buyH <= MARKET_PAYS * n.saves * units }; // task 108 (D.2): the rest it saves
      if (n.bought || n.bid) return { units, gold, buyH, ownH: Infinity, pays: true }; // 032c: never made; task 122 (C): the stage's max judges it
      const own = ownOf(world, name, n.code, units, !!n.via?.length && n.via.every((k) => k.startsWith("train:")), n.raw);
      // task 084 (B): the coins the chain lacks are the capped fighters' where they come in time — the chain without them
      const cc = capCoins(world, own.coins, (n.chain ?? 0) - own.hours), ownH = cc?.free ? own.hours - own.coinH : own.hours;
      return { units, gold, buyH, ownH, pays: buyH <= MARKET_PAYS * ownH, ...(cc ? { coins: cc.why } : {}) };
    };
    const at = (units: number): string => `${itemName(n.code)} ×${units} at ${g(ask)}`;
    if (!n.kit && !n.bid && !n.drink && n.saves == null && (n.cons || ["utility", "consumable"].includes(item(n.code)?.type ?? ""))) {
      out.push({ ...base, ...judge(Math.min(n.units, order.quantity, 100)), rule: 1, why: `${itemName(n.code)}: a potion, food or their ingredient is never bought` });
      continue;
    }
    // task 079 (D): a stage's buy (a bought piece) — up to its count held in the fleet; no reference asked: its max holds the ask
    // task 122 (C): a listed objective's leaf on the stage's `bids` the same way — up to its count less what is held or in flight
    const sb = n.bought ? stageBuy(world, n.code) : n.bid, had = sb ? heldOf(world, n.code) : undefined;
    const flying = n.bid ? Object.entries(world.current).reduce((t, [k, x]) => t + (k !== name && x?.target === `buy:${n.code}` ? x.units : 0), 0) : 0;
    const units0 = Math.min(n.units, order.quantity, 100, sb?.count != null ? sb.count - had!.bank - had!.bags - had!.worn - flying : Infinity); // the GE's 100 a buy
    if (units0 < 1) continue;
    const j0 = judge(units0);
    // task 032b (B.2): no chain of ours to compare with — rule 2 has nothing to say (∞ passes it), the why says so
    const hours = (j: Judged): string => `${g(j.gold)} gold is ${fmtH(j.buyH)} h with the trip ${Number.isFinite(j.ownH) ? `against ${fmtH(j.ownH)} h ${n.saves != null ? "of rest it saves" : "to make"}` : "— no source of ours"}${j.coins ? ` (${j.coins})` : ""}`;
    if (!j0.pays) { out.push({ ...base, ...j0, rule: 2, why: `${at(units0)}: ${hours(j0)} — more than to make` }); continue; }
    const ref = base.ref;
    if (sb && ask > sb.max) { out.push({ ...base, ...j0, rule: 3, why: `ask ${g(ask)} above the stage's ${g(sb.max)}` }); continue; }
    if (!sb && !ref) { out.push({ ...base, ...j0, rule: 3, why: `${at(units0)}: ${ref === null ? "no reference — no trade in 7 days and under 24 h on sale" : "no reference read yet"}` }); continue; }
    if (!sb && !Number.isFinite(j0.ownH) && thin(ref!)) { out.push({ ...base, ...j0, rule: 3, why: `${at(units0)}: ${thin(ref!)}` }); continue; } // task 032c (B)
    if (!sb && ask > MARKET_FAIR * ref!.price) { out.push({ ...base, ...j0, rule: 3, why: `ask ${g(ask)} above ${MARKET_FAIR} × ${refText(ref!)}` }); continue; }
    admitted.push({ n, base, units0, j0, sb, judge, at, hours });
  }
  // rule 4, the purse — task 084 (A): the lines rules 1–3 admit are served by their hours saved a gold, the best first (a stable
  // sort: a tie as seen); each takes the gold of the ones before it, a batch cut to what is left, else wanted
  let used = 0;
  const served: string[] = [];
  // task 086: the floor on worth (hours a 1,000 gold) — a line with a chain of ours saving less is wanted, but the raid's kit
  // within RAID_SOON_H and the last leaf a listed piece's bill lacks (no chain of ours: worth ∞, never under it)
  const floor = worthOf(world); // S10-20: a budget's worth
  for (const a of admitted.map((a, i) => ({ ...a, i })).sort((x, y) => worth(y.j0) - worth(x.j0) || (y.n.gate ?? 0) - (x.n.gate ?? 0) || x.i - y.i)) {
    const { n, base, units0, j0, sb, judge, at, hours } = a, ask = base.ask, ch = SPENDS[needPlace(world, n)], off = offOrder(world, ch);
    if (off) { out.push({ ...base, ...j0, rule: 4, why: `${at(units0)} wanted: ${off}` }); continue; } // S10-20
    const mine = orderOf(world) ? orderKept(world, ch) : keptFor(kept, n.code, !!n.via?.some((k) => kitSoon(world, k))), purse = free - sum(mine);
    const spared = n.last ? `the last the ${itemName(n.last)}'s bill lacks` : n.via?.some((k) => kitSoon(world, k)) ? `the raid's kit, its window within ${RAID_SOON_H} h` : undefined;
    const under = (j: Judged): boolean => worth(j) * 1000 < floor;
    const low = (j: Judged): Offer => ({ ...base, ...j, rule: 4, why: `${at(j.units)} wanted (${fmtH(j.ownH - j.buyH)} h it would save): saves ${per1k(j)}, under the floor on worth (${floor})` });
    if (!spared && under(j0)) { out.push(low(j0)); continue; }
    const caps: [number, number, string][] = [ // [units now, units with nothing served before it, why]
      ...(sb ? [] : [[Math.floor(piece / ask), Math.floor(piece / ask), `a purchase at most ${g(piece)}`] as [number, number, string]]),
      [Math.floor((left - used) / ask), Math.floor(left / ask), `${g(Math.max(0, left - used))} of today's ${g(day)} left`],
      [Math.floor((purse - used) / ask), Math.floor(purse / ask), covers(mine, ask > free - used, goldFloor(world))],
      ...(raidNeed(n) && !dayAll(world) ? [] : [[Math.floor((dayGold - used) / ask), Math.floor(dayGold / ask), dayLine(world, name)] as [number, number, string]]), // task 096 (A)
    ];
    const units = Math.min(units0, ...caps.map(([k]) => k));
    if (units < 1) {
      const c = caps.find(([k]) => k < 1)!, first = c[1] >= 1 && served.length ? `; the purse serves first ${served.slice(0, 2).join(", ")}${served.length > 2 ? ` and ${served.length - 2} more` : ""}` : "";
      out.push({ ...base, ...j0, rule: 4, why: `${at(units0)} wanted (${fmtH(j0.ownH - j0.buyH)} h it would save, ${per1k(j0)}): ${c[2]}${first}` });
      continue;
    }
    const j = units === units0 ? j0 : judge(units);
    if (!j.pays) { out.push({ ...base, ...j, rule: 2, why: `${at(units)}: ${hours(j)} — more than to make` }); continue; }
    if (!spared && under(j)) { out.push(low(j)); continue; } // the batch cut: its trip a larger share
    used += j.gold;
    served.push(`${at(units)} (${per1k(j)})`);
    out.push({ ...base, ...j, rule: 0, ...(raidNeed(n) ? { raid: true as const } : {}), why: `${at(units)} (${sb ? `the stage's ${n.bid ? "bids line" : "purchase"}, at most ${g(sb.max)} each` : `reference ${refText(base.ref!)}`}): ${hours(j)}${spared && under(j) ? `; ${per1k(j)}, under the floor on worth (${floor}): ${spared}` : ""}` });
  }
  return out;
}

/** Task 076 (B): the salmon's stock (train.ts salmonStock) bought — by the nearest of `names` (the runtime's: in no party) that
 *  is on and a worker, under the rules above as a need with no chain of ours (`bought`: rule 2 passes, the reference from 3
 *  trades at least; a smaller order taken whole, the rest still wanted) — else the wanted line that says why not. Undefined: no
 *  stock, or it is held. */
export function stockBuy(world: World, names: string[], open = false): { held: number; want: number; who?: string; offer?: Offer; line?: string } | undefined {
  const s = salmonStock(world, open);
  if (!s?.want) return s;
  const who = buyer(world, names);
  const wanted = (why: string) => ({ ...s, line: `${itemName(SALMON)} ×${s.want} wanted: ${why}` });
  if (!who) return wanted("no worker that is on is free");
  if (!world.market) return wanted("the exchange not read yet");
  if (!(marketDay(world) > 0)) return wanted("the market is off (its day at 0)");
  const o = marketOffers(world, who.name, [{ key: "stock:salmon", code: SALMON, units: s.want, label: `the salmon's stock for the raid's way in (${s.held} held)`, fit: 0, any: 0, bought: true }], false)[0]; // 077 (D): beside the runes' gold
  // the refusing why without its head "Salmon ×N at A[ wanted (…)]: " — the line names the units already
  return o?.rule === 0 ? { ...s, who: who.name, offer: o } : wanted(o ? o.why.replace(/^.+? ×\d+ at [\d,]+(?: wanted \([^)]*\))?: /, `the ask ${g(o.ask)} — `) : "no sell order stands");
}
/** Task 076 (B): the buyer of a stock — the nearest of `names` (the runtime's: in no party) that is on and a worker, by its walk to
 *  the exchange from where it stands. Task 104 (C): not one on the island with its bank open (stayOf): it works there in runs. */
export const buyer = (world: World, names: string[]): Character | undefined =>
  world.characters.filter((c) => names.includes(c.name) && isOn(c.name, world) && roleOf(c.name, world) === "worker" && !stayOf(world, c.name))
    .map((c) => ({ c, sec: nearestSpot(placeOf(c), GE, GE, world)?.sec ?? Infinity })).filter((x) => Number.isFinite(x.sec))
    .sort((a, b) => a.sec - b.sec || (a.c.name < b.c.name ? -1 : 1))[0]?.c;

/** Task 082 (D): the raid's kit short (each potion of a listed raid's kit the fleet brews, short of its window, and its chain's leaves the
 *  fleet lacks), then task 107 (D) the farm's potions the same way — kitBuy's needs. */
function kitNeeds(world: World): MarketNeed[] {
  const needs: MarketNeed[] = [];
  const rawVb = new Map<string, number>(); // task 140 (C): the bank's raw the sap takes, once for every potion below
  const add = (code: string, units: number, label: string, raid: string, potion: string): void => { if (units >= 1 && !needs.some((n) => n.code === code)) needs.push({ key: `kit:${code}`, code, units: Math.ceil(units - 1e-9), label, fit: 0, any: 0, kit: true, via: [`offer:kit:${raid}:${potion}`] }); }; // task 086: via, the raid's date
  for (const raid of stageOf(world)?.party?.raids ?? []) for (const k of kitPotions(world, raid)) {
    const short = k.want - k.held.bank - k.held.bags - k.held.worn;
    if (!k.brewer || short < 1) continue;
    add(k.code, short, `the raid's kit: ${itemName(k.code)} for the ${raid.replace(/_/g, " ")}`, raid, k.code);
    if (kitWaits(world, raid, k.code)) continue; // task 130 (B): its leaves wait for the one behind the cut door (the potion itself may be bought)
    // task 140 (C): less what the bank's raw makes (the Magic Sap of the wood while its tree is away)
    // shortcut: the raw the decisions' other bills keep (a listed piece's planks) counts here as the sap's, so the line may ask a few too few while
    // the planks wait; upgrade if the exchange ever sells the sap
    for (const l of billOf(world, k.brewer, [[k.code, short]]).leaves.values()) if (l.kind === "src") add(l.code, l.qty - rawMade(world, k.brewer, l.code, l.gates, l.qty, rawVb), `the raid's kit: ${itemName(l.code)} for ${itemName(k.code)}`, raid, k.code);
  }
  // task 107 (D): the farm's potions the same way, after the raid's (party.ts farmPotions: its want counts the raid's window first)
  // (its want holds the raid's window: a code the raid asks takes the larger count)
  const addF = (code: string, units: number, label: string, boss: string): void => { const n = needs.find((x) => x.code === code); if (n) n.units = Math.max(n.units, Math.ceil(units - 1e-9)); else if (units >= 1) needs.push({ key: `kit:${code}`, code, units: Math.ceil(units - 1e-9), label, fit: 0, any: 0, kit: true, via: [`farm:${boss}:${code}`] }); };
  for (const k of farmPotions(world)) {
    const short = k.want - k.held.bank - k.held.bags - k.held.worn;
    if (!k.brewer || short < 1) continue;
    addF(k.code, short, `the farm's potions: ${itemName(k.code)} for the ${k.boss.replace(/_/g, " ")}`, k.boss);
    for (const l of billOf(world, k.brewer, [[k.code, short]]).leaves.values()) if (l.kind === "src") addF(l.code, l.qty - rawMade(world, k.brewer, l.code, l.gates, l.qty, rawVb), `the farm's potions: ${itemName(l.code)} for ${itemName(k.code)}`, k.boss);
  }
  return needs;
}
/** S10-20: the raid's kit due (budget.ts `raid`: party.ts orderKept) — its potions and leaves short (not the farm's: food) at their lowest
 *  asks, one line; none on sale or no market: none. */
export function kitDue(world: World): Reserve[] {
  const ns = world.market ? kitNeeds(world).filter((n) => n.via?.some((k) => k.startsWith("offer:kit:"))) : [], who = ns.length ? buyer(world, world.characters.map((c) => c.name)) : undefined;
  if (!who) return [];
  // what rules 1–3 admit (and the floor on worth): bought, or wanted for the purse alone — each line's whole shortfall, at most what its
  // lowest order holds (not one purchase's 100)
  const xs = marketOffers(world, who.name, ns).filter((o) => o.rule === 0 || (o.rule === 4 && !/under the floor on worth|off the budget/.test(o.why)))
    .map((o) => ({ o, units: Math.min(ns.find((n) => n.code === o.code)!.units, o.order.quantity) }));
  const gold = xs.reduce((t, x) => t + x.units * x.o.ask, 0);
  return gold > 0 ? [{ name: "the raid's kit", gold, why: `the raid's kit: ${xs.map((x) => `${itemName(x.o.code)} ×${x.units} at ${g(x.o.ask)}`).join(", ")}`, channel: SPENDS["the raid's kit"] }] : [];
}
/** Task 082 (D, Alex 12-04): the raid's kit bought where it is sold — rule 1 lifted for the kit alone: each potion of a listed
 *  raid's kit the fleet brews, short of its window (party.ts kitPotions), and each leaf of its chain the fleet lacks for that
 *  shortfall (billOf, the bank's first), judged by rules 2 to 4 as any need's leaf (`kit`; the potion against its whole chain's
 *  hours); the one that saves the most hours bought by the nearest of `names` that is on and a worker (a smaller order taken whole,
 *  the rest still wanted); else each one's wanted line, and `refs` the codes on sale whose reference is not read yet. Undefined:
 *  no kit short. */
export function kitBuy(world: World, names: string[]): { lines: string[]; refs: string[]; who?: string; offer?: Offer } | undefined {
  const needs = kitNeeds(world);
  if (!needs.length) return undefined;
  const who = buyer(world, names);
  // the wanted lines, the codes with one why on one line: "Greater Health Potion ×419, Egg ×203 wanted: no sell order stands"
  const linesOf = (ws: [MarketNeed, string][]): string[] => { const by = new Map<string, string[]>(); for (const [n, why] of ws) by.set(why, [...(by.get(why) ?? []), `${itemName(n.code)} ×${n.units}`]); return [...by].map(([why, xs]) => `${xs.join(", ")} wanted: ${why}`); };
  const all = (why: string) => ({ lines: linesOf(needs.map((n) => [n, why])), refs: [] });
  if (!who) return all("no worker that is on is free");
  if (!world.market) return all("the exchange not read yet");
  if (!(marketDay(world) > 0)) return all("the market is off (its day at 0)");
  const offers = marketOffers(world, who.name, needs), pass = offers.filter((o) => o.rule === 0).sort((a, b) => worth(b) - worth(a) || (b.gate ?? 0) - (a.gate ?? 0) || (a.code < b.code ? -1 : 1))[0]; // task 084 (A); 087 (C)
  const lines = linesOf(needs.filter((n) => n.code !== pass?.code).map((n) => {
    const o = offers.find((x) => x.code === n.code);
    return [n, o ? o.why.replace(/^.+? ×\d+ at [\d,]+(?: wanted \([^)]*\))?: /, `the ask ${g(o.ask)} — `) : "no sell order stands"];
  }));
  return { lines, refs: offers.filter((o) => o.rule === 3 && o.ref === undefined).map((o) => o.code), ...(pass ? { who: who.name, offer: pass } : {}) };
}

/** Task 108 (D.2, Alex 12-14): the most a food is bought at, a HP (12 gold a Cooked Salmon). */
export const FOOD_GOLD_HP = 0.03;
/** Task 108 (D.2): the foods on the exchange `ch` may eat — cooked, or a raw a cook of ours cooks alone into one — at their lowest
 *  ask, at most FOOD_GOLD_HP a HP of the cooked food; the cheapest a HP first. */
export function foodsOnSale(world: World, ch: Character): { code: string; hp: number; ask: number; perHp: number; cooked?: string }[] {
  const m = world.market;
  if (!m) return [];
  const eats = new Set(healingFoods(ch).map(({ it }) => it.code)), out: { code: string; hp: number; ask: number; perHp: number; cooked?: string }[] = [];
  for (const code of new Set(m.orders.filter((o) => o.quantity > 0 && (!m.account || o.account !== m.account)).map((o) => o.code))) {
    const c = eats.has(code) ? { code, per: 1 } : cookedOf(code), hp = c && eats.has(c.code) && (c.code === code || cookable(world, c.code)) ? foodHp(c.code) / c.per : 0;
    const ask = hp > 0 ? bestOrder(world, code, ch.name)?.price : undefined;
    if (ask != null && ask / hp <= FOOD_GOLD_HP) out.push({ code, hp, ask, perHp: ask / hp, ...(code !== c!.code ? { cooked: c!.code } : {}) });
  }
  return out.sort((a, b) => a.perHp - b.perHp || (a.code < b.code ? -1 : 1));
}
/** Task 108 (D.2): who food is bought for — a worker that is on, running its lone fight (rule `lone`) or a third's share of the
 *  farm — and the HP it lacks: what it rested the last 24 h (World.merchants.heal, the journal's) less what it owns (World.own). */
export function foodEaters(world: World): { name: string; hp: number; for: string }[] {
  const thirds = thirdsOf(world), out: { name: string; hp: number; for: string }[] = [];
  for (const c of world.characters) {
    const s = world.current[c.name], rest = world.merchants?.heal?.[c.name]?.rest ?? 0;
    const lone = s?.reason?.rule === "lone", farm = !!s?.party?.farm && thirds.includes(c.name);
    if (!isOn(c.name, world) || roleOf(c.name, world) !== "worker" || !(lone || farm) || !(rest > 0)) continue;
    const own = Object.entries(ownLive(world)[c.name] ?? {}).reduce((t, [code, q]) => t + q * foodHp(code), 0);
    const hp = (rest * c.max_hp) / 100 - own;
    if (hp >= 1) out.push({ name: c.name, hp, for: lone ? "its lone fight" : "its share of the farm" });
  }
  return out;
}
/**
 * Task 108 (D.2, Alex 12-14: cooked food for the workers' fights may be bought inside the day's ceilings): for each eater
 * (foodEaters) the foods on sale it may eat (foodsOnSale) as needs whose worth is the rest they save it — a unit's HP at its
 * rest's 1% of its max HP a second (`saves`) against the gold at the engine's price of an hour (rule 2) and the floor on worth
 * (rule 4) — under the market's other rules (a reference, the purse, the day's gold); the best bought by the nearest of `names`
 * that is on and a worker, credited to its eater (World.own). Asked after the salmon's stock and the raid's kit and the farm's
 * potions (state/planner.ts salmonCheck). Nothing on sale: the line "… no food on the exchange under 0.03 gold a HP".
 * shortcut: an ask taken, no bid placed; upgrade if the exchange's food comes as bids.
 */
export function foodBuy(world: World, names: string[]): { lines: string[]; refs: string[]; who?: string; offer?: Offer; eater?: string } | undefined {
  const eaters = foodEaters(world);
  if (!eaters.length) return undefined;
  const who = buyer(world, names), lines: string[] = [], refs: string[] = [];
  let best: { o: Offer; eater: string } | undefined;
  for (const e of eaters) {
    const ch = world.characters.find((c) => c.name === e.name)!, sale = foodsOnSale(world, ch);
    if (!sale.length) { lines.push(`food for ${e.name} (${e.for}): no food on the exchange under ${FOOD_GOLD_HP} gold a HP`); continue; }
    if (!who) { lines.push(`food for ${e.name}: no worker that is on is free`); continue; }
    const needs: MarketNeed[] = sale.map((f) => ({ key: `food:${f.code}@${e.name}`, code: f.code, units: Math.ceil(e.hp / f.hp), label: `food for ${e.name}'s ${e.for.replace(/^its /, "")}`, fit: 0, any: 0, saves: (f.hp * 100) / ch.max_hp / 3600 }));
    const offers = marketOffers(world, who.name, needs);
    refs.push(...offers.filter((o) => o.rule === 3 && o.ref === undefined).map((o) => o.code));
    const pass = offers.filter((o) => o.rule === 0).sort((a, b) => worth(b) - worth(a) || (a.code < b.code ? -1 : 1))[0];
    if (pass && (!best || worth(pass) > worth(best.o))) best = { o: pass, eater: e.name };
    if (!pass) lines.push(`food for ${e.name} (${e.for}): ${offers.map((o) => o.why).join("; ") || "none bought"}`);
  }
  return { lines, refs: [...new Set(refs)], ...(best && who ? { who: who.name, offer: best.o, eater: best.eater } : {}) };
}

/** Task 089 (A): what the bid for a listed code (the stage's `bids`) does now — `act` place (`units` at `price`, `gold` locked),
 *  raise (ours taken back, `cancel`, and placed anew), cancel (the need closed); none: ours stands, or none is placed, and `why`
 *  says which. `ref`: no other bid and no reference read yet (the caller asks for it). */
export interface BidLine { code: string; act?: "place" | "raise" | "cancel"; units: number; price: number; max: number; gold: number; cancel?: string; why: string; for: string; ref?: boolean }
const hhmm = (t: number): string => `${new Date(t).toISOString().slice(11, 16)}Z`;
const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);
/**
 * Task 089 (A, Alex 12-06: buy orders for the trainings' event drops, "be careful with prices"): the bids of a listed code, by the
 * deciding character `name` (its walk prices the trip). A code is needed where a stage training stands under its gate (the stage's
 * gateOrder gate, else its craft number) and a recipe of it at the holder's level takes the code (train.ts trainPick `only`); its
 * count is the runs left to the gate — each run counted once across the listed codes, the cheaper gold a run (its units × the
 * listed max) first — less what the fleet holds, the others' purchases in flight and a fair ask bought first (`needs`: and a
 * listed piece's leaf of the code, its units). A fair ask that covers it all: no bid. The price: one above the best bid of
 * another account, else the 7 days' median, at most the listed max; judged as a purchase at that price (rule 2, the floor on
 * worth). Ours is raised only when another's bid stands above it and under the max, at most once in BID_RAISE_H hours. The
 * purse: an order at most config.market.piece, the gold locked in all our bids at most config.market.day, the day's (the locks of
 * the day counted, market.spent), the bank's gold after the floor, the fares and the reserves but a due expansion's (it is
 * bought from what the bids leave). A code the exchange refused a bid for (market.hold) waits; one in another's bid step too.
 */
export function bidsOf(world: World, name: string, needs: MarketNeed[] = [], leaves = new Set<string>()): BidLine[] {
  const listed = stageBids(world) ?? {}, m = world.market, cfg = world.config, ch = world.characters.find((c) => c.name === name);
  if (!m || !ch) return [];
  const mine = (o: MarketOrder): boolean => !!m.account && o.account === m.account;
  const ours = (m.buys ?? []).filter(mine), pieces = new Set(stageOf(world)?.pieces ?? []);
  // a bid of a code that left `bids` (or with the market off) is taken back
  const bidOff = (code: string): string | undefined => offOrder(world, SPENDS[bidPlace(code)]); // S10-20 (spends: a wearable's bid, a material's bid)
  const gone = ours.filter((o) => !listed[o.code] || !(marketDay(world) > 0) || !!bidOff(o.code)).map((o): BidLine => ({ code: o.code, act: "cancel", cancel: o.id, units: o.quantity, price: o.price, max: 0, gold: 0, for: "nothing", why: `${itemName(o.code)} ×${o.quantity} at ${g(o.price)} taken back: ${!listed[o.code] ? "the code left the stage's bids" : bidOff(o.code) ?? "the market is off"}` }));
  if (gone.length || !Object.keys(listed).length || !(marketDay(world) > 0)) return gone;
  // the trainings' roads to their gates: per lane, the XP left, and per listed code the recipe that takes it
  type Use = { code: string; lane: Lane; recipe: string; per: number; xp: number; gate: number; L: number; /** task 102 (E): the holder's XP into L, its craft set's wisdom */ into: number; W: number };
  const uses: Use[] = [], xpLeft = new Map<Lane, number>(), xpAll = new Map<Lane, number>(), need = atlas()?.xpNeeded ?? [];
  for (const lane of trainLanes(world)) {
    const h = world.characters.find((c) => c.name === crafterOf(lane, world)), gate = stageGates(world).get(lane)?.gate ?? craftTarget(world, lane);
    if (!h || !isOn(h.name, world) || !roleOf(h.name, world) || levelOf(h, lane) >= gate) continue;
    const L = levelOf(h, lane);
    const into = ((h as unknown as Record<string, number>)[`${lane}_xp`]) ?? 0, W = craftWisdom(h, world, lane);
    let x = -into;
    for (let l = L; l < gate; l++) x += need[l] ?? 0;
    // the recipe of the training's own picker among those that take the code (train.ts trainPick `only`: its event taken as up);
    // none (its drop has no hunter of ours: the market is its source), the one a run of which the training would make were the
    // code bought — of the lane's at the holder's level that take it and train (xp.ts trainRecycles), the most XP an hour of a run's
    // other materials (billOf, the code given)
    for (const code of Object.keys(listed)) {
      const p = trainPick(lane, h, world, undefined, code), pp = p ? item(p.code)?.craft?.items.find((g) => g.code === code)?.quantity ?? 0 : 0;
      let best: { recipe: string; per: number; xp: number; rate: number } | undefined = p && pp > 0 && p.xp > 0 ? { recipe: p.code, per: pp, xp: p.xp, rate: Infinity } : undefined;
      // task 095 (D): with the stage's `train` no bid is counted for a recipe off the list
      const list = stageTrain(world, lane, L);
      if (!best) for (const it of catalog().items.values()) {
        const r = it.craft, per = r?.skill === lane && r.level <= L ? r.items.find((g) => g.code === code)?.quantity ?? 0 : 0, xp = per ? craftXpOf(it.code, L, craftWisdom(h, world, lane)) : 0;
        if (!r || !(xp > 0) || (list ? !list.includes(it.code) : !trainRecycles(it.code) && lane !== "alchemy")) continue;
        const b = billOf(world, h.name, r.items.map((g): [string, number] => [g.code, g.quantity]), new Map([[code, per]]));
        const rate = b.out.length ? 0 : xp / Math.max(1e-9, b.hours + CRAFT_SEC / 3600);
        if (rate > 0 && (!best || rate > best.rate || (rate === best.rate && it.code < best.recipe))) best = { recipe: it.code, per, xp, rate };
      }
      if (best) { uses.push({ code, lane, recipe: best.recipe, per: best.per, xp: best.xp, gate, L, into, W }); xpLeft.set(lane, Math.max(0, x)); xpAll.set(lane, Math.max(0, x)); }
    }
  }
  // shortcut: a code serves one training — the one where its listed max buys the most XP (12-06: weaponcrafting's staff and sword
  // by a hair over gearcrafting's boots and helm); upgrade if two trainings take the same code at once. The codes are served the
  // cheaper gold a run first
  const gx = (u: Use): number => (u.per * listed[u.code].max) / u.xp;
  uses.sort((a, b) => gx(a) - gx(b));
  const useOf = new Map<string, Use>();
  for (const u of uses) if (!useOf.has(u.code)) useOf.set(u.code, u);
  const run$ = (code: string): number => { const u = useOf.get(code); return u ? u.per * listed[code].max : Infinity; };
  const { day, piece, left, free, kept, gold: dayGold } = purseOf(world, name), purse = free - sum(kept.filter((r) => !r.expansion)); // A.5
  const gph = world.merchants?.income || cfg.goldPerHour, spot = nearestSpot(placeOf(ch), GE, GE, world), trip = spot ? stepSec(spot.place) / 3600 : Infinity;
  const floor = worthOf(world); // S10-20: a budget's worth
  let locked = ours.reduce((t, o) => t + o.quantity * o.price, 0), used = 0, usedDay = 0;
  const out: BidLine[] = [];
  // task 091 (C): a run is counted once across recipes, but a recipe's own codes (its skins and its planks) each count all of its
  // runs — from the lane's XP left when its first code was counted (`atFirst`); the lane's XP goes down by the most runs any of a
  // recipe's codes covers (`most`)
  const atFirst = new Map<string, number>(), most = new Map<string, number>();
  // task 102 (E): a recipe's runs over the lane's XP from `from` (counted from the holder's now: L starts at -into) to the gate, at most
  // `cap` runs — each level at that level's XP a run (craftXpOf), none from the first level it gives no XP at (ten above its own), as
  // the picker counts it (train.ts trainRoad)
  const walk = (u: Use, from: number, cap = Infinity): { runs: number; xp: number } => {
    let runs = 0, xp = 0, at = -u.into;
    for (let l = u.L; l < u.gate && runs < cap; l++) {
      const lo = Math.max(from, at), hi = Math.min(xpAll.get(u.lane) ?? 0, at + (need[l] ?? 0));
      at += need[l] ?? 0;
      if (hi <= lo) continue;
      const x = craftXpOf(u.recipe, l, u.W);
      if (!(x > 0)) break;
      const r = Math.min((hi - lo) / x, cap - runs);
      runs += r; xp += r * x;
    }
    return { runs, xp };
  };
  for (const code of Object.keys(listed).sort((a, b) => run$(a) - run$(b) || (a < b ? -1 : 1))) {
    const max = listed[code].max, u = useOf.get(code);
    if (!(max >= 1)) { out.push({ code, max, for: "nothing", units: 0, price: 0, gold: 0, why: `${itemName(code)}: no max and no reference — no price to bid at` }); continue; } // S10-20 (budget.ts lineMax)
    const own = ours.filter((o) => o.code === code).sort((a, b) => b.price - a.price)[0];
    const pieceUnits = needs.filter((n) => n.code === code && n.via?.some((k) => k.startsWith("gear:") && pieces.has(k.slice(5))) && !n.via.some((k) => k.startsWith("train:"))).reduce((t, n) => Math.max(t, n.units), 0);
    // task 122 (C): a listed objective's leaf of the code (the Lava Fish of potion_brewer) — its units, as a listed piece's
    const objUnits = needs.filter((n) => n.code === code && !!n.bid && !(leaves.has(code) && !n.via?.some((k) => k.startsWith("ach:")))).reduce((t, n) => Math.max(t, n.units), 0); // task 137: a potion's leaf alone is `leafUnits`
    // task 124 (E): the stars' dust — what the stars short take less the fragments held (the held dust comes off below); none on the last day
    const starUnits = code === DUST ? starDust(world)?.gross ?? 0 : 0;
    // task 136 (D): a listed raid's way-in key (party.ts keyWants: its next window's entries and ways back, the Sonnengott Key)
    const keyUnits = keyWants(world).filter((k) => k.key === code).reduce((t, k) => Math.max(t, k.want), 0);
    // task 137 (E): a leaf of a potion the decision's stocks, belts or kits ask (`leaves`: the Algae) — the line's count (less the held, below)
    const leafUnits = leaves.has(code) ? listed[code].count ?? 0 : 0, asks = Math.max(pieceUnits, objUnits, starUnits, keyUnits, leafUnits);
    if (u && !atFirst.has(u.recipe)) atFirst.set(u.recipe, (xpAll.get(u.lane) ?? 0) - (xpLeft.get(u.lane) ?? 0));
    const runs = u ? Math.ceil(walk(u, atFirst.get(u.recipe)!).runs - 1e-9) : 0;
    const forOf = u ? `${u.lane} ${u.L} → ${u.gate} (${itemName(u.recipe)}: ${runs} runs to the gate)` : starUnits ? "the New Year's Star" : pieceUnits ? "a listed piece's bill" : objUnits ? "a listed objective's bill" : keyUnits ? "a listed raid's way in" : leafUnits ? "the potions' leaves" : "no training under its gate takes it";
    const line = (x: Omit<BidLine, "code" | "max" | "for">): BidLine => ({ code, max, for: forOf, ...x });
    const covered = (units: number): void => {
      if (!u) return;
      const was = most.get(u.recipe) ?? 0, now = Math.max(was, units / u.per), from = atFirst.get(u.recipe)!;
      most.set(u.recipe, now);
      xpLeft.set(u.lane, Math.max(0, (xpLeft.get(u.lane) ?? 0) - (walk(u, from, now).xp - walk(u, from, was).xp)));
    };
    // task 091 (C): an intermediate (a plank) — the units the bank's raw makes (its Dead Wood ÷ 10) are held too
    const raw = rawOf(code), rawHave = raw ? rawCovers(world, name, code) : 0;
    const held = heldOf(world, code), have = held.bank + held.bags + rawHave;
    const flying = Object.entries(world.current).reduce((t, [n, x]) => t + (n !== name && x?.target === `buy:${code}` ? x.units : 0), 0);
    // task 093 (C): a listed `count` — the most units held and bid for together, whatever asks them (a training's runs never raise it)
    const cap = listed[code].count != null ? listed[code].count! - have - flying : Infinity;
    const want0 = Math.min(cap, runs * (u?.per ?? 0) + asks - have - flying);
    // task 093 (C): a listed piece's units with no source of ours (no hunter, no stock's plan: ownHours ∞); task 122 (C): an objective's
    const ownP = asks > 0 ? ownHours(world, name, code, asks, false, raw) : undefined, nosrc = ownP != null && !Number.isFinite(ownP);
    // or whose source is an event's drop behind a fare (events.ts paidDrop): its spawns are days apart, the bid is laid beside them
    const s0 = pieceUnits > 0 ? sourceFor(code) : undefined, eg = s0 && typeof s0 !== "string" ? s0.gates.find((x) => x.kind === "event") : undefined;
    const ev = eg?.kind === "event" ? eventOf(eg.code) : undefined, far = !!ev && paidDrop(ev, world);
    // a fair ask is bought first (the buy step): its units are in flight to this count; one that covers the whole, no bid
    const o = want0 >= 1 ? marketOffers(world, name, [{ key: `bid:${code}`, code, units: Math.ceil(want0 - 1e-9), label: forOf, fit: 0, any: 0, via: u ? [`train:${u.lane}`] : [], ...(raw ? { raw } : {}), ...(objUnits || leafUnits ? { bid: listed[code] } : {}) }])[0] : undefined;
    const fair = o?.rule === 0 ? o.units : 0, want = Math.ceil(want0 - fair - 1e-9);
    if (fair && want < 1) { covered(have + flying + fair); out.push(line({ units: own?.quantity ?? 0, price: own?.price ?? 0, gold: 0, why: `${itemName(code)}: a fair ask covers the ${Math.ceil(want0 - 1e-9)} wanted — bought first (${o!.why})${own ? `; ours ×${own.quantity} at ${g(own.price)} stands` : ""}` })); continue; }
    if (want < 1) { covered(have + flying); out.push(line({ ...(own ? { act: "cancel", cancel: own.id } : {}), units: own?.quantity ?? 0, price: own?.price ?? 0, gold: 0, why: `${itemName(code)}: the need has closed — ${have} held${rawHave ? ` (${rawHave} of them the bank's raw makes)` : ""}${flying ? `, ${flying} in flight` : ""}${cap <= 0 ? ` of the stage's count ${listed[code].count}` : u ? ` of the ${runs * u.per} the runs to the gate take` : ""}` })); continue; }
    const others = (m.buys ?? []).filter((b) => b.code === code && b.quantity > 0 && !mine(b)), best = others.length ? Math.max(...others.map((b) => b.price)) : undefined, ref = m.refs[code];
    // task 093 (C): a code nobody trades (no other bid, no trade of 7 days and no ask: the reference read and none) that a listed piece
    // with no source of ours lacks — the stage's most, for the piece's units alone
    const atMax = best == null && ref === null && (nosrc || far) && !fair;
    const price = best != null ? Math.min(best + 1, max) : ref ? Math.min(Math.round(ref.price), max) : atMax ? max : undefined;
    const priced = best != null ? (best + 1 > max ? `another's bid ${g(best)}, above the listed ${g(max)}: at the listed ${g(max)}` : `one above another's ${g(best)}, at most ${g(max)}`) : ref ? `the 7 days' ${refText(ref)}${ref.price > max ? `, above the listed ${g(max)}` : ""}` : atMax ? "no trade of 7 days, no ask: the stage's most" : "";
    const wantB = atMax ? Math.min(Math.ceil(asks - flying - 1e-9), want) : want;
    const stands = (why: string): BidLine => (covered(have + flying + fair + own!.quantity), line({ units: own!.quantity, price: own!.price, gold: 0, why: `${itemName(code)} ×${own!.quantity} at ${g(own!.price)} stands${why ? `: ${why}` : ""}` }));
    const heldUntil = m.hold?.[code] ?? 0;
    if (heldUntil > world.now) { out.push(own ? stands(`the exchange refused a bid; none placed until ${hhmm(heldUntil)}`) : (covered(have + flying + fair), line({ units: 0, price: 0, gold: 0, why: `${itemName(code)} ×${want} wanted: the exchange refused a bid; none placed until ${hhmm(heldUntil)}` }))); continue; }
    // another's bid step in flight: it waits; the units that step places cover their runs (the next code's count stays put)
    const placing = Object.entries(world.current).filter(([n, x]) => n !== name && x?.target === `bid:${code}`).map(([, x]) => x!);
    if (placing.length) { const units = placing.reduce((t, x) => t + (x.work.kind === "buy" && x.work.price ? x.units : 0), 0); out.push(own ? stands("another's bid step in flight") : (covered(have + flying + fair + units), line({ units: 0, price: 0, gold: 0, why: `${itemName(code)} ×${want}: another's bid step in flight` }))); continue; }
    // task 093 (C): ours for a listed piece's code, a source of ours now (a stock's plan): judged as any purchase at its price
    if (own && ownP != null && Number.isFinite(ownP)) {
      const gold = own.quantity * own.price, j = { ownH: ownHours(world, name, code, own.quantity, false, raw), buyH: gold / gph + trip, gold }, src = sourceFor(code);
      const fails = !(j.buyH <= MARKET_PAYS * j.ownH) ? `${g(gold)} gold is ${fmtH(j.buyH)} h with the trip against ${fmtH(j.ownH)} h to make — more than to make` : worth(j) * 1000 < floor ? `saves ${per1k(j)}, under the floor on worth (${floor})` : undefined;
      if (fails) { covered(have + flying); out.push(line({ act: "cancel", cancel: own.id, units: own.quantity, price: own.price, gold: 0, why: `${itemName(code)} ×${own.quantity} at ${g(own.price)} taken back: the ${typeof src !== "string" && src.work.kind === "kill" ? monster(src.work.monster)?.name ?? src.work.monster : itemName(code)} is hunted (${fails})` })); continue; }
    }
    // task 093 (C): a listed piece's bid above the price read now (a reference read later, another's bid under it) — lowered, at most
    // once in BID_RAISE_H
    const lower = !!own && asks > 0 && price != null && price < own.price;
    if (own && lower && world.now < (own.at ?? 0) + BID_RAISE_H * 3.6e6) { out.push(stands(`the price read now ${g(price!)} (${priced}); lowered at most once in ${BID_RAISE_H} h — at ${hhmm((own.at ?? 0) + BID_RAISE_H * 3.6e6)}`)); continue; }
    if (own && !lower) {
      // raised only when another's bid stands above ours and under the max, at most once in BID_RAISE_H
      if (best == null || best <= own.price) { out.push(stands(best != null ? `the best bid (another's ${g(best)} under it)` : "the only bid")); continue; }
      if (best >= max) { out.push(stands(`another's bid ${g(best)}, above the listed ${g(max)}`)); continue; }
      const next = (own.at ?? 0) + BID_RAISE_H * 3.6e6;
      if (world.now < next) { out.push(stands(`another's bid ${g(best)} above it; raised at most once in ${BID_RAISE_H} h — at ${hhmm(next)}`)); continue; }
    }
    if (price == null) { covered(have + flying + fair); out.push(line({ units: 0, price: 0, gold: 0, ref: ref === undefined, why: `${itemName(code)} ×${want} wanted: no other bid and ${ref === null ? "no trade in 7 days" : "no reference read yet"}` })); continue; }
    // the purse: a raise takes ours back first (its gold to the bank; a same-day lock back to the day)
    const back = own ? own.quantity * own.price : 0, backDay = own && dayOf(own.at ?? 0) === dayOf(world.now) ? back : 0;
    // S10-20: with the budget's order the gold its channel keeps (orderKept), else today's reserves but a due expansion's
    const kb = orderOf(world) ? orderKept(world, SPENDS[bidPlace(code)]) : kept.filter((r) => !r.expansion), pb = orderOf(world) ? free - sum(kb) : purse;
    const caps: [number, string][] = [
      [100, "the exchange's 100 an order"], // as its other orders (the buy order's schema names no most: the careful reading)
      ...(budgetOf(world) ? [] : [[Math.floor(piece / price), `an order at most ${g(piece)}`] as [number, string]]), // S10-20: a v2 line's code is bound by its max alone
      [Math.floor((day - locked + back) / price), `${g(Math.max(0, locked - back))} locked in bids of the ${g(day)}`],
      [Math.floor((left - usedDay + backDay) / price), `${g(Math.max(0, left - usedDay + backDay))} of today's ${g(day)} left`],
      [Math.floor((pb - used + back) / price), covers(kb, price > free - used + back, goldFloor(world))],
      ...(bidOff(code) ? [[0, bidOff(code)!] as [number, string]] : []),
      [Math.floor((dayGold - usedDay + backDay) / price), dayLine(world, name)], // task 096 (A): a lock counts the day it is locked
    ];
    const units = Math.min(wantB, ...caps.map(([k]) => k)), at = (n: number): string => `${itemName(code)} ×${n} at ${g(price)}`;
    if (units < 1) { if (own) { out.push(stands(`${lower ? "lowered" : "raised"} it would not fit: ${caps.find(([k]) => k < 1)![1]}`)); continue; } covered(have + flying + fair); out.push(line({ units: 0, price, gold: 0, why: `${at(wantB)} wanted: ${caps.find(([k]) => k < 1)![1]}` })); continue; }
    // judged as a purchase at that price: rule 2 and the floor on worth (a bid "wanted, not bought" is not placed)
    const gold = units * price, buyH = gold / gph + trip, ownH = atMax && nosrc ? Infinity : ownHours(world, name, code, units, !!u && !asks, raw), j = { ownH, buyH, gold };
    const hours = `${g(gold)} gold is ${fmtH(buyH)} h with the trip ${Number.isFinite(ownH) ? `against ${fmtH(ownH)} h to make` : "— no source of ours"}`;
    const refused = !(buyH <= MARKET_PAYS * ownH) ? `${hours} — more than to make` : worth(j) * 1000 < floor ? `saves ${per1k(j)}, under the floor on worth (${floor})` : undefined;
    if (refused) { if (own) { out.push(stands(`${lower ? "lowered" : "raised"}: ${refused}`)); continue; } covered(have + flying + fair); out.push(line({ units: 0, price, gold: 0, why: `${at(units)} not placed (${fmtH(ownH - buyH)} h it would save): ${refused}` })); continue; }
    covered(have + flying + fair + units);
    locked += gold - back; used += gold - back; usedDay += gold - backDay;
    out.push(line({ act: own ? "raise" : "place", units, price, gold, ...(own ? { cancel: own.id } : {}), why: `${own ? `${itemName(code)} ${lower ? "lowered" : "raised"} from ${g(own.price)}: ` : ""}a bid, ${at(units)} (${priced}${fair ? `; ${fair} bought first at the ask` : ""}${units < wantB ? `; ${wantB} wanted` : ""}): ${hours}` }));
  }
  return out;
}

/** Task 100: a sell order's price — the lower of one under another's lowest ask and the reference, never under `min`; undefined: neither
 *  is read (the runner's ge-sell prices anew with it from the book read at the exchange). */
export const offerPrice = (ask: number | undefined, ref: number | undefined, min: number): number | undefined => {
  const p = Math.min(ask != null ? ask - 1 : Infinity, ref != null ? Math.round(ref) : Infinity);
  return Number.isFinite(p) ? Math.max(min, p) : undefined;
};
/** Task 102 (D): a stale order's next price — today's (`p`, offerPrice's) when it is under ours, else 10% under ours, never under `min`;
 *  undefined: no step down — at its min, or a cut a unit not above the tax a unit (OFFER_TAX) a new order pays. */
export const stepDown = (p: number | undefined, ours: number, min: number, tax = OFFER_TAX): number | undefined => {
  const next = p != null && p < ours ? p : Math.max(min, Math.floor(ours * 0.9));
  return next < ours && ours - next > tax * next ? next : undefined;
};
/** Task 100: what the offer of a listed code (the stage's `offers`) does now — `act`: an offer step of `units`, `fill` of them sold into
 *  others' buy orders at `min` or more (the highest first), the rest in one sell order at `price` (0: none); none: `why` says why not.
 *  `ref`: the reference the step prices anew with; `read`: none read yet (the caller asks for it). */
export interface OfferLine { code: string; act?: true; units: number; fill: number; price: number; min: number; ref?: number; why: string; read?: boolean; /** Task 102 (D): a stale order of ours taken back first (its id, its units and price). */ cancel?: { id: string; units: number; price: number } }
/**
 * Task 100 (Alex 12-09: "sell the bars today"; the exchange's 100 orders an account are few, so only named codes): the offers of the
 * stage's listed codes, by the deciding character `name`. What is sold: the banked units free to the planner (stock.ts available: never
 * what a running step holds) less the line's `keep`; none while a need of the decision asks the code (`asked`: code → units, the decision's
 * leaves and what its bills take from the bank). Into another account's buy order at `min` or more first (never ours: 435), the highest
 * first; else one sell order a code while none of ours stands for it: at most 100 units, at the lower of one under another's lowest ask and
 * the reference (the 7 days' median), never under `min`; no ask and no reference read yet, or a reference read and none with no ask: no
 * order. A standing order is left alone (never re-priced, never taken back); at most OFFERS_MAX of ours stand; one offer step at a time in
 * the fleet, at most one in OFFER_EVERY_H; a code the exchange refused an offer for (market.sellHold) waits BID_HOLD_H. Task 102 (D): but one
 * with no unit sold for OFFER_STALE_H (its creation, its last `sold` record: market.soldAt) — taken back and offered again with the bank's
 * free units, at most 100, at stepDown's price; at its min it stands and says so.
 */
export function offersOf(world: World, name: string, asked: Map<string, number> = new Map()): OfferLine[] {
  const listed = stageOf(world)?.offers ?? {}, m = world.market;
  if (!m || !Object.keys(listed).length) return [];
  const mine = (o: MarketOrder): boolean => !!m.account && o.account === m.account;
  const ours = m.orders.filter(mine);
  let standing = ours.length;
  const busy = Object.entries(world.current).some(([n, x]) => n !== name && x?.target.startsWith("offer:")), next = (m.offeredAt ?? -Infinity) + OFFER_EVERY_H * 3.6e6, next0 = next;
  const out: OfferLine[] = [];
  for (const [code, { min, keep = 0 }] of Object.entries(listed)) {
    const N = itemName(code), line = (x: Partial<OfferLine> & { why: string }): void => void out.push({ code, units: 0, fill: 0, price: 0, min, ...x });
    const own = ours.find((o) => o.code === code), stands = own ? `; ours ×${own.quantity} at ${g(own.price)} stands` : "";
    if ((asked.get(code) ?? 0) > 0) { line({ why: `${N}: not offered — a need asks ${g(Math.ceil(asked.get(code)! - 1e-9))}${stands}` }); continue; }
    const banked = available(code, world, name), free = Math.floor(banked - keep + 1e-9);
    // task 102 (D): ours with no unit sold for OFFER_STALE_H — taken back, offered again lower (stepDown) with the bank's free units
    const since = own?.at != null ? Math.max(own.at, m.soldAt?.[own.id] ?? -Infinity) : undefined;
    if (own && since != null && world.now - since >= OFFER_STALE_H * 3.6e6) {
      const ref = m.refs[code], ask = bestOrder(world, code, name)?.price, p = offerPrice(ask, ref?.price, min), next = stepDown(p, own.price, min);
      const day = new Date(since).toISOString().slice(5, 10), head = `${N}: ours ×${own.quantity} at ${g(own.price)}`;
      const trades = ref?.lo != null ? `the trades ${g(ref.lo)}–${g(ref.hi!)}` : ref ? `the 7 days' ${refText(ref)}` : "no reference read yet";
      if ((m.sellHold?.[code] ?? 0) > world.now) { line({ why: `${head} stale since ${day}: the exchange refused an offer; none until ${hhmm(m.sellHold![code])}` }); continue; }
      if (next == null) { line({ ...(ref === undefined ? { read: true } : {}), why: `${head} stands — ${own.price <= min ? `stale at its min ${g(min)} since ${day}: ${trades}` : `stale since ${day}; a step down the tax of a new order eats`}` }); continue; }
      const units = Math.min(100, own.quantity + Math.max(0, free));
      const raw = Math.min(ask != null ? ask - 1 : Infinity, ref ? Math.round(ref.price) : Infinity), byAsk = ask != null && (!ref || ask - 1 <= Math.round(ref.price));
      const from = byAsk ? `another's ask ${g(ask!)}` : `the 7 days' ${refText(ref!)}`;
      const by = p !== next ? `10% under ours, at least ${g(min)}` : raw < min ? `${from}: under the listed min, at ${g(min)}` : `${byAsk ? `one under ${from}` : from}, at least ${g(min)}`;
      const wait = busy ? "another's offer step in flight" : world.now < next0 ? `one offer step in ${OFFER_EVERY_H} h — the next at ${hhmm(next0)}` : undefined;
      line({ ...(wait ? {} : { act: true as const }), units, fill: 0, price: next, ...(ref ? { ref: ref.price } : {}), ...(ref === undefined ? { read: true } : {}), cancel: { id: own.id, units: own.quantity, price: own.price }, why: `${head} stale since ${day}: taken back, ×${units} offered at ${g(next)} (${by}${ref?.lo != null ? `; ${trades}` : ""})${wait ? ` — waits: ${wait}` : ""}` });
      continue;
    }
    if (free < 1) { line({ why: `${N}: none to offer — ${g(banked)} free in the bank${keep ? `, ${g(keep)} kept` : ""}${stands}` }); continue; }
    if ((m.sellHold?.[code] ?? 0) > world.now) { line({ why: `${N} ×${free}: the exchange refused an offer; none until ${hhmm(m.sellHold![code])}${stands}` }); continue; }
    // into others' buy orders at `min` or more, the highest first
    let fill = 0;
    const into: string[] = [];
    for (const b of (m.buys ?? []).filter((x) => x.code === code && x.quantity > 0 && x.price >= min && !mine(x)).sort((a, b) => b.price - a.price || (a.id < b.id ? -1 : 1))) {
      if (fill >= free) break;
      const k = Math.min(free - fill, b.quantity);
      fill += k;
      into.push(`${k} into another's buy order at ${g(b.price)}`);
    }
    // the rest in one sell order: none while ours stands for the code or OFFERS_MAX of ours stand
    const rest = free - fill, ask = bestOrder(world, code, name)?.price, ref = m.refs[code];
    let units = 0, price = 0, sold = "";
    if (rest < 1) { /* all sold into buy orders */ } else if (own) sold = `ours ×${own.quantity} at ${g(own.price)} stands — no second order`;
    else if (standing >= OFFERS_MAX) sold = `${standing} of ours stand, ${OFFERS_MAX} at most`;
    else if (ref === undefined) sold = ask != null ? `another's ask ${g(ask)}, no reference read yet` : "no ask and no reference read yet";
    else if (ref === null && ask == null) sold = "nobody trades it — no trade of 7 days, no ask";
    else {
      price = offerPrice(ask, ref?.price, min)!;
      units = Math.min(rest, 100); // the exchange's 100 an order
      const byAsk = ask != null && (!ref || ask - 1 <= Math.round(ref.price));
      const by = byAsk ? `one under another's ask ${g(ask!)}` : `the 7 days' ${refText(ref!)}${ask != null ? `, under another's ask ${g(ask)}` : ""}`;
      sold = `${g(units)} at ${g(price)} (${price > Math.min(ask != null ? ask - 1 : Infinity, ref ? Math.round(ref.price) : Infinity) ? `${by}: under the listed min, at ${g(min)}` : `${by}, at least ${g(min)}`})`;
    }
    const total = fill + units, head = `${N} ×${total || free}`;
    if (total < 1) { line({ why: `${N} ×${free}: not offered — ${sold}`, ...(ref === undefined ? { read: true } : {}) }); continue; }
    const what = [...into, ...(units ? [`an offer, ${sold}`] : [])].join("; ") + (units || !sold ? "" : `; ${sold}`);
    const wait = busy ? "another's offer step in flight" : world.now < next ? `one offer step in ${OFFER_EVERY_H} h — the next at ${hhmm(next)}` : undefined;
    if (units) standing++;
    line({ ...(wait ? {} : { act: true as const }), units: total, fill, price, ...(ref ? { ref: ref.price } : {}), why: `${head}: ${what}${wait ? ` — waits: ${wait}` : ""}${rest > units && units ? `; ${rest - units} left for the next` : ""}` });
  }
  return out;
}
