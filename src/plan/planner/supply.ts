// Supply through the bank (task 009 section 3). Every open target that consumes items — a craft or buy objective,
// a gear piece (gear.ts) — has a bill of materials: its recipe opened until each leaf is bank stock, a field source
// (a gather or a kill, with its gates) or out of reach for now (an event that is not live, a boss, a raid, another
// layer, gold, tasks coins with no fighter on). A code that is short is a target of its own:
//   src:<code>  its field source; units are actions (a rare drop is a run of ordinary chunks); task 027d: src:tasks_coin's
//               units are coins, a fighter's held task's kills (decide.ts, tasks.ts)
//   mat:<code>  its craft, from the bank; its inputs are demand in turn
// and the gear piece itself is gear:<code>, made by its crafter. What a step produces is in the bank when it ends.
// Supply is made for open demand only: when the parent closes its supply targets are gone. Pure.
// Task 012: a craft or trade step has its fixed seconds (cost.ts stepSec: the reset, the walks, the deposit), once a
// mat leaf in a bill; a craft of the chain — a mat leaf or the objective's own — whose level nobody that may craft it
// meets puts the road to that level (the one who gets there first, cost.ts hoursToLevel) into the parent's hours, and
// the parent waits when there is no road (settled point 8); decide.ts makes the level a candidate of the lane's role
// holders with the parent's score.
// Task 013, settled point 7: an event-only material (its field source carries an event gate) is a leaf like any other,
// priced by its calendar (events.ts materialCal: the spawns needed × the mean time between spawns, everybody that can
// ever be a member) — ∞ when nobody can, and the parent waits; with config.events 0 it is out of reach (a wall), as before.
// It is never a step of its own: the event interrupt does that work (decide.ts).
// Task 049 (Alex, 11-29: a material that is hard to get and can be bought is bought, when its gold is earned in the same time or
// faster than the material would be got): a kill's drop or an event's material an event's merchant sells for gold (the Gemstone
// Merchant's obsidian) is bought when its hours to buy — the gold the bank does not hold at the fleet's measured income (task 050,
// C.1: the wait for the merchant is not counted: the need waits for its next visit, nobody hunts) — are no more than its hours
// to hunt (048's hunter) or its event's calendar, within the market's budgets (the day's, a purchase's). Opt-in (`buys`): a
// piece and an objective (the parent then waits for the merchant, as a piece waits for an event's drop), the page's needs and the merchant's order (npcBuys). The leaf
// stays: an event that drops it (the demon's hour) still counts it first. With no World.merchants (the forward model), none.
// Task 118 (Alex, 12-16: the portal's obsidian is bought): a code the current stage's `merchant` line names for a listed objective
// (`named`) is bought at its merchant's next visit, outside the day's gold — no market budget, no hunt to beat (namedBuys: the merchants'
// order and the reserve by name); nobody hunts it for that objective; above the line's `max` or `gold`, or with no merchant to come (the
// forward model), it is out and the objective waits.

import { catalog, item, itemName, npc as npcOf } from "../../catalog";
import { CRAFT_SEC } from "../xp";
import { CHUNK_SEC, CRAFT_LANES, GATHER_LANES, GEAR_CRAFT } from "./config";
import { lineMax, marketDay, offOrder, pieceGold } from "./budget";
import { actionSec, codeSec, craftTrips, hoursToLevel, killWalk, levelOf, makePlace, perOf, stepSec } from "./cost";
import { isOn, met, outOfReach } from "./gates";
import { cachesOn, fightSecOf, planRec, admits, raidKeep } from "./reach";
import { crafterOf, roleOf } from "./roles";
import { available, outside } from "./stock";
import { eventOf, gapSec, materialCal, paidDrop } from "./events";
import { marketQuote, rawOf } from "./market";
import { bossWorld, stockPlans } from "./consumables";
import { hunterSec } from "./pick";
import { placeGates, sourceFor, targetsOf } from "./targets";
import { namedFor, stageOf } from "./stage";
import { heldOf } from "./party";
import type { Gate, Lane, MerchantLine, Target, Work, World } from "./types";

export interface Leaf { key: string; code: string; kind: "src" | "mat"; qty: number; work: Work; gates: Gate[] }
/** Task 012, settled point 8: a craft of the chain whose level nobody that may craft it meets — the road to it for the
 *  character that gets there first (∞: nobody has an XP source on the way). */
export interface Gated { code: string; lane: Lane; level: number; who?: string; hours: number }
export interface Bill {
  leaves: Map<string, Leaf>; // by key; src qty = items short, mat qty = products short
  out: string[];             // what is out of reach, with its price
  hours: number;             // field hours of the src leaves (the fleet's quickest character) + 5 s a mat run + each mat leaf's fixed step seconds + the gated roads + the event calendars
  crafts: number;            // the mat runs' share of `hours` (their fixed step seconds included)
  gated: Gated[];            // per lane the highest gated level of the chain, with its road (in `hours` when finite)
  /** Task 013, settled point 7: an event-only material's calendar (events.ts materialCal: the spawns needed × the mean
   *  time between spawns, everybody that can ever be a member) — in `hours`; ∞ = nobody can ever be one. */
  events: { code: string; event: string; qty: number; hours: number }[];
  /** Task 049: the materials bought from an event's merchant (`buys` asked) — in `hours` at their hours to buy. */
  buys: Buy[];
}
/** Task 049: a material bought from an event's merchant — `qty` items at `price`; its hours to buy (the gold the bank does not
 *  hold at the fleet's income; task 050: not the wait for the merchant) against its hours to hunt (048's hunter, else the bill's
 *  price) or its event's calendar. Task 050 (C.2): the merchant's last visit (ms) and its mean gap (s), where the journal has them. */
export interface Buy { code: string; qty: number; npc: string; name: string; event: string; up: boolean; price: number; buyH: number; huntH: number; last?: number; gap?: number; /** Task 118: the stage's `merchant` line names it — bought outside the day's gold, never hunted (huntH ∞). */ named?: true }

const sellerMemo = new Map<string, { npc: string; name: string; event: string; price: number; currency: string } | null>();
/** Task 049: the event's merchant that sells a code for gold (static per catalog); task 144 (A): `other`, for another currency (`currency`).
 *  shortcut: no NPC that stands sells a material that is hard to get (the standing ones trade runes for gold and items for
 *  items), so only an event's merchant is a seller — its purchase rides the merchants' interrupt; a standing seller would need a
 *  trigger of its own, as the rune's (planner.ts runeCheck) */
export function sellerOf(code: string, other = false): { npc: string; name: string; event: string; price: number; currency: string } | undefined {
  const k = other ? `~${code}` : code;
  let s = sellerMemo.get(k);
  if (s === undefined) {
    s = null;
    for (const ev of catalog().events.values()) {
      const n = ev.content.type === "npc" ? npcOf(ev.content.code) : undefined;
      const o = n?.items?.find((x) => x.code === code && (x.currency === "gold") !== other && x.buy_price != null);
      if (n && o) { s = { npc: n.code, name: n.name, event: ev.code, price: o.buy_price!, currency: o.currency }; break; }
    }
    sellerMemo.set(k, s);
  }
  return s ?? undefined;
}
/** Task 144 (A): the stage's purchases for another currency — each `trades` line (a `merchant` line with a `count`, stage.ts): `qty`, the units
 *  short of its count (banked, in bags and worn) that the banked currency above its `keep` pays at its event's merchant's visit (events.ts
 *  merchantOrder: no gold read or spent), and what the Stage card says of it (the seller, up or not, its last visit and mean gap). */
export function tradeBuys(world: World): { code: string; qty: number; price: number; currency: string; npc: string; name: string; up: boolean; held: number; count: number; keep: number; banked: number; last?: number; gap?: number }[] {
  return Object.entries(stageOf(world)?.trades ?? {}).flatMap(([code, l]) => {
    const sel = sellerOf(code, true);
    if (!sel) return []; // the validator's
    const h = heldOf(world, code), held = h.bank + h.bags + h.worn, banked = heldOf(world, sel.currency).bank, m = world.merchants;
    const qty = Math.max(0, Math.min(l.count - held, Math.floor(Math.max(0, banked - l.keep) / sel.price)));
    return [{ code, qty, price: sel.price, currency: sel.currency, npc: sel.npc, name: sel.name, up: world.events.some((e) => e.code === sel.event), held, count: l.count, keep: l.keep, banked,
      ...(m?.last?.[sel.event] ? { last: m.last[sel.event] } : {}), ...(m?.gaps[sel.event] ? { gap: m.gaps[sel.event] } : {}) }];
  });
}

/** Who may craft a recipe of `lane` once the level is there (mayCraft without the level): anyone for a gathering
 *  skill's recipe, the role holder for a gear crafting skill or cooking. */
const mayHold = (lane: Lane, name: string, world: World): boolean =>
  !(GEAR_CRAFT.includes(lane) || CRAFT_LANES.includes(lane)) || crafterOf(lane, world) === name;

/** Settled point 8: a craft at `level` of `lane` that nobody who is on and may craft it meets yet → the road for the
 *  one who gets there first (undefined: someone meets it). */
const roadMemo = new Map<string, Omit<Gated, "code">>();
const roadWorld = new WeakMap<World, Map<string, Omit<Gated, "code">>>();
export function gateRoad(lane: Lane, level: number, world: World): Omit<Gated, "code"> | undefined {
  // whoever may craft it and meets the level, on or not, is no gate (a crafter not on is section 7's business); the road
  // is walked by the ones that are on
  if (world.characters.some((c) => mayHold(lane, c.name, world) && levelOf(c, lane) >= level)) return undefined;
  const may = world.characters.filter((c) => isOn(c.name, world) && mayHold(lane, c.name, world));
  // Task 020: a crafting lane's road is the atlas's hours × the config's (cost.ts levelHoursEstimate) — a function of the
  // levels, the measured level hours and the two config numbers, kept for good; a gathering lane's turns on whether a
  // node or a recipe gives XP at each level (where the character stands, the bank, the events), kept for its World only
  // (it was kept for good on the levels and the layer: a road served from another World)
  const k = `${lane}|${level}|${may.map((c) => `${c.name}:${levelOf(c, lane)}`).join(";")}|${Object.entries(world.costs).filter(([key, v]) => key.startsWith(`level:${lane}:`) && v.n >= 3).map(([key, v]) => `${key}=${v.sec}`).join(";")}|${world.config.craftK}|${world.config.craftAbove40}`;
  const gather = GATHER_LANES.includes(lane);
  let memo = gather ? roadWorld.get(world) : roadMemo;
  if (!memo) roadWorld.set(world, (memo = new Map()));
  const hit = cachesOn() || gather ? memo.get(k) : undefined;
  if (hit) return hit;
  let best: Omit<Gated, "code"> = { lane, level, hours: Infinity };
  for (const c of may) {
    const h = hoursToLevel(lane, levelOf(c, lane), level, world, c);
    if (h < best.hours) best = { lane, level, who: c.name, hours: h };
  }
  if (!gather && roadMemo.size >= 5000) roadMemo.clear();
  if (cachesOn() || gather) memo.set(k, best);
  return best;
}

const secMemo = new WeakMap<World, Map<string, number>>();
/** Seconds a field action takes for the quickest character that is on and meets the source's gates (∞: nobody yet).
 *  A price, so a kill is judged and timed by the planning-grade solve (reach.ts planRec), not the full one.
 *  shortcut: a kill is priced by the highest-level character that wins it, not the quickest of all; upgrade if a
 *  low-level fighter is ever the much faster one */
export function fleetSec(work: Work, gates: Gate[], world: World): number {
  let m = secMemo.get(world);
  if (!m) secMemo.set(world, (m = new Map()));
  const k = work.kind === "kill" ? `kill:${work.monster}` : work.kind === "gather" ? `gather:${work.resource}` : JSON.stringify(work);
  let s = m.get(k);
  if (s == null) {
    s = Infinity;
    const by = [...world.characters].sort((a, b) => b.level - a.level || (a.name < b.name ? -1 : 1));
    for (const c of by) {
      if (!isOn(c.name, world) || !gates.every((g) => (g.kind === "win" ? true : met(g, c, world)))) continue;
      if (work.kind !== "kill") { s = Math.min(s, actionSec(work, c, world)); continue; }
      const w = bossWorld(world, work.monster); // task 032b: a boss as a step would fight it
      const r = planRec(c, w, work.monster);
      if (admits(r, w)) { s = fightSecOf(r!, w, c.name, work.monster) + killWalk(c, w, work.monster); break; }
    }
    // task 093 (A): nobody admitted with what the fleet holds — a stock's plan (a capped fighter with the potions the fleet brews) is a
    // source of ours, at its potion and win seconds a kill
    if (!Number.isFinite(s) && work.kind === "kill") s = stockPlans(world).get(work.monster)?.sec ?? s;
    m.set(k, s);
  }
  return s;
}

const tradeMemo = new Map<string, { work: Work & { kind: "buy" }; gates: Gate[] } | null>();
/** An NPC that sells the code for another item (not gold), on a tile with a free route: the trade. Task 017, settled
 *  point 11: tasks coins too when `coins` (config.tolls 1; coinsOn) — the Tasks Trader's crystals, cure and fabric.
 *  Static per catalog, memoised for good. */
export function tradeOf(code: string, coins = false): { work: Work & { kind: "buy" }; gates: Gate[] } | undefined {
  const k = `${coins ? "c" : ""}${code}`;
  let t = tradeMemo.get(k);
  if (t === undefined) {
    t = null;
    for (const n of catalog().npcs.values()) {
      const o = (n.items ?? []).find((x) => x.code === code && x.buy_price != null && x.currency !== "gold" && (coins || x.currency !== "tasks_coin"));
      const g = o && placeGates("npc", n.code); // spends: no gold (its currency is never gold)
      if (o && g && typeof g !== "string") { t = { work: { kind: "buy", code, npc: n.code, currency: o.currency, price: o.buy_price! }, gates: g }; break; }
    }
    tradeMemo.set(k, t);
  }
  return t ?? undefined;
}
/** Task 017, settled point 11: whether tasks coins are spent (on an objective's own material, a needed piece's). */
export const coinsOn = (world: World): boolean => !!(world.config.tolls ?? 1);

/** Why a code with no field source and no recipe cannot be had, with its price where there is one. */
export function priceOf(code: string, qty: number): string {
  for (const n of catalog().npcs.values()) {
    const o = (n.items ?? []).find((x) => x.code === code && x.buy_price != null);
    if (!o) continue;
    const n2 = Math.ceil(qty) * o.buy_price!;
    return o.currency === "gold" ? `${itemName(code)} costs gold: ${n2} at ${n.name}`
      : o.currency === "tasks_coin" ? `${itemName(code)} costs tasks coins: ${n2}`
      : `${itemName(code)} is bought with ${n2} ${itemName(o.currency)}`;
  }
  const raid = [...catalog().monsters.values()].find((m) => m.type === "raid_boss" && m.drops.some((d) => d.code === code));
  if (raid) return `${itemName(code)} drops from a raid (${raid.code})`;
  const s = sourceFor(code);
  return typeof s === "string" ? s : `${itemName(code)}: no source`;
}

/**
 * Open `demand` ([code, qty]) against the bank this character may plan with: stock first, then the field source,
 * else the recipe, as deep as the recipes go. `vb` is the virtual bank (shared when several parents are opened in
 * turn); fresh when omitted. `sec0` (task 029): the seconds of a field action as this bill prices it — fleetSec, or a
 * training's suppliers (train.ts). `market` (task 032b, B.2): a material with no source of ours (no character that is on
 * sources it; not an event's) is priced by the market (market.ts marketQuote) — else it is out with the market's answer;
 * false: the own chain alone (market.ts ownHours).
 */
export function billOf(world: World, name: string, demand: [string, number][], vb = new Map<string, number>(), price = true, sec0: (w: Work, gates: Gate[], world: World) => number = fleetSec, market = true, buys: boolean | number = false, made: boolean | "trade" = false, named?: Record<string, MerchantLine>): Bill {
  const bill: Bill = { leaves: new Map(), out: [], hours: 0, crafts: 0, gated: [], events: [], buys: [] };
  const laneTop = new Map<Lane, { code: string; level: number }>(); // settled point 8: per lane the highest craft level of the chain
  const evQty = new Map<string, number>(); // task 013: an event-only material's quantity, priced by its calendar at the end
  const evOn = !!(world.config.events ?? 1);
  /** A new leaf: true. Task 012, settled point 4: a mat leaf's step has its fixed seconds, once a leaf. */
  const leaf = (key: string, code: string, kind: Leaf["kind"], work: Work, gates: Gate[], q: number): boolean => {
    const l = bill.leaves.get(key);
    if (l) l.qty += q;
    else bill.leaves.set(key, { key, code, kind, qty: q, work, gates });
    return !l;
  };
  const fixed = (w: Work): number => stepSec(makePlace(w, world)) / 3600;
  /** Task 049: `q` items of a kill's drop or an event's material from its event's merchant — when buying is as fast or faster and
   *  the purse holds it (a purchase at most the piece's budget, the day's left counted over this bill's vb: "$gold", "$spent"). */
  const buyOf = (code: string, q: number, ev: boolean, s: { work: Work; gates: Gate[] }): Buy | undefined => {
    const m = world.merchants, sel = buys && m ? sellerOf(code) : undefined;
    if (!m || !sel) return undefined;
    const n = Math.ceil(q - 1e-9), gold = n * sel.price;
    if (offOrder(world, "materials")) return undefined; // S10-20: a merchant's material off the budget's order: hunted (spends: a merchant's material)
    const day = marketDay(world) - m.spent - (vb.get("$spent") ?? 0);
    // the purse: hunted as today. Task 054: a piece's purchase is one a copy — each fighter's piece a need inside the budget
    if (gold > Math.min(pieceGold(world) * (typeof buys === "number" ? Math.max(1, buys) : 1), day)) return undefined;
    const have = vb.get("$gold") ?? available("gold", world, name), short = Math.max(0, gold - have);
    const up = world.events.some((e) => e.code === sel.event);
    const gap = m.gaps[sel.event];
    if (!up && !(gap > 0)) return undefined; // a merchant the journal has not seen come twice: no next visit to wait for
    const buyH = short > 0 ? short / m.income : 0; // task 050 (C.1): the hours to earn the gold, not the wait for the merchant
    const h = hunterSec(code, world);
    const huntH = ev ? materialCal(code, q, world).hours : (q * (Number.isFinite(h) ? h : perOf(s.work) * sec0(s.work, s.gates, world))) / 3600;
    if (!Number.isFinite(buyH) || buyH > huntH) return undefined;
    vb.set("$gold", have - Math.min(have, gold));
    vb.set("$spent", (vb.get("$spent") ?? 0) + gold);
    return { code, qty: n, npc: sel.npc, name: sel.name, event: sel.event, up, price: sel.price, buyH, huntH, ...(m.last?.[sel.event] ? { last: m.last[sel.event] } : {}), ...(gap > 0 ? { gap } : {}) };
  };
  /** Task 118: `q` of a code the stage's `merchant` line names for this bill's achievement (`named`) — bought at its merchant's next visit
   *  outside the day's gold (no market budget, no hunt to beat); above the line's `max` or `gold`, or with no merchant to come (the forward
   *  model), it is out and the parent waits: nobody hunts it. */
  const namedBuy = (code: string, q: number, ln: MerchantLine): void => {
    const sel = sellerOf(code), n = Math.ceil(q - 1e-9), gold = n * (sel?.price ?? 0), m = world.merchants;
    const f = (x: number): string => Math.round(x).toLocaleString("en-US");
    if (!sel) return void bill.out.push(`${itemName(code)}: no event's merchant sells it`);
    const max = lineMax(world, code, ln.max, true); // S10-20: a v2 line with no max, the market's fair price
    if (sel.price > max) return void bill.out.push(`${itemName(code)}: the ${sel.name} sells it at ${f(sel.price)}, above the stage's ${f(max)}`);
    if (gold > ln.gold) return void bill.out.push(`${itemName(code)}: ${n} at ${f(sel.price)}, ${f(gold)} above the stage's ${f(ln.gold)}`);
    const off = offOrder(world, "materials"); // S10-20 (spends: a stage's merchant line)
    if (off) return void bill.out.push(`${itemName(code)}: ${off}`);
    if (!m) return void bill.out.push(`${itemName(code)}: the stage's purchase, ${n} at the ${sel.name}'s next visit (no merchant comes in the model)`);
    const s = sourceFor(code);
    if (typeof s !== "string") leaf(`src:${code}`, code, "src", s.work, s.gates, q);
    const have = vb.get("$gold") ?? available("gold", outside(world), name), short = Math.max(0, gold - have), gap = m.gaps[sel.event];
    vb.set("$gold", have - Math.min(have, gold));
    const b: Buy = { code, qty: n, npc: sel.npc, name: sel.name, event: sel.event, up: world.events.some((e) => e.code === sel.event), price: sel.price, buyH: short > 0 ? short / (m.income || world.config.goldPerHour) : 0, huntH: Infinity, named: true, ...(m.last?.[sel.event] ? { last: m.last[sel.event] } : {}), ...(gap > 0 ? { gap } : {}) };
    bill.hours += b.buyH;
    bill.buys.push(b);
  };
  const need = (code: string, q: number, depth: number): void => {
    if (q <= 1e-9) return;
    // task 014, settled point 9: what lies in a bag is stock on its way (World.bags; feedable and a withdrawal stay the bank's)
    const have = vb.has(code) ? vb.get(code)! : available(code, world, name) + (world.bags?.[code] ?? 0);
    const take = Math.min(have, q);
    vb.set(code, have - take);
    q -= take;
    if (q <= 1e-9) return;
    if (named?.[code]) return namedBuy(code, q, named[code]);
    // task 072 (B): a made parent's code by its recipe; task 133 (B): a trade parent's by its trade (the farm's keys for coins)
    const s = made === "trade" && depth === 0 && tradeOf(code, coinsOn(world)) ? "trade" : made === true && depth === 0 && item(code)?.craft ? "made" : sourceFor(code);
    if (typeof s !== "string") {
      // task 013, settled point 7: an event-only material is a calendar, not a wall (its other gates still decide)
      const ev = evOn && s.gates.some((g) => g.kind === "event");
      const eg = ev ? s.gates.find((g) => g.kind === "event") : undefined, from = eg?.kind === "event" ? eventOf(eg.code) : undefined;
      const sail = !!from && paidDrop(from, world); // behind a fare the stage's `alone` pays: the fare is its way, no wall
      const why = outOfReach(ev ? s.gates.filter((g) => g.kind !== "event" && !(sail && g.kind === "layer")) : s.gates, world);
      // task 122 (C): a code the stage's `bids` lists, out of our reach (the Lava Fish's spot), is the market's — bought or bid for; such
      // an event's drop too, the spawn up or not (attended all the same: events.ts demandOf), so the piece's other leaves do not wait
      // task 138 (C): and an event's drop while its event is down — bought or bid for, the piece's other leaves made meanwhile
      const down = !!from && !world.events.some((e) => e.code === from.code);
      const mb = (why || sail || down) && market && stageOf(world)?.bids?.[code] ? marketQuote(world, name, code, q) : undefined;
      if (mb?.hours != null) return void (leaf(`src:${code}`, code, "src", s.work, s.gates, q), (bill.hours += mb.hours));
      if (why) return void bill.out.push(`${itemName(code)}: ${why}`);
      const b = ev || s.work.kind === "kill" ? buyOf(code, q, ev, s) : undefined; // task 049: before the leaf's own price
      leaf(`src:${code}`, code, "src", s.work, s.gates, q);
      if (b) return void ((bill.hours += b.buyH), bill.buys.push(b));
      if (ev) evQty.set(code, (evQty.get(code) ?? 0) + q);
      else if (price) {
        let sec = sec0(s.work, s.gates, world);
        // task 014, settled point 2: a gathering source at a level nobody that is on meets (the nettle of a minor health
        // potion: alchemy 20) is a road like a gated craft's — its level goes to the lane's roads, its gathers are priced
        // at the node; consumables 1 only (report 013's bill reads ∞ there)
        const lv = !Number.isFinite(sec) && (world.config.consumables ?? 1) && s.work.kind === "gather" ? s.gates.find((g) => g.kind === "level" && GATHER_LANES.includes(g.lane)) : undefined;
        const by = lv && world.characters.find((c) => isOn(c.name, world));
        if (lv?.kind === "level" && by && s.gates.every((g) => g === lv || world.characters.some((c) => isOn(c.name, world) && met(g, c, world)))) {
          sec = actionSec(s.work, by, world);
          if ((laneTop.get(lv.lane)?.level ?? 0) < lv.level) laneTop.set(lv.lane, { code, level: lv.level });
        }
        // task 032b (B.2): no source of ours — the market's price, or out with its answer (no market: ∞, as before)
        const mq = !Number.isFinite(sec) && market ? marketQuote(world, name, code, q) : undefined;
        if (mq) return mq.hours != null ? void (bill.hours += mq.hours) : void bill.out.push(`${itemName(code)}: ${mq.why}`);
        bill.hours += (q * perOf(s.work) * sec) / 3600;
      }
      return;
    }
    const r = item(code)?.craft;
    if (r && depth < 6) {
      const runs = Math.ceil(q / Math.max(1, r.quantity) - 1e-9);
      const w: Work = { kind: "craft", code };
      // task 045 (B): its fixed seconds a round trip a bagful, priced once the leaf's whole quantity is known (below)
      leaf(`mat:${code}`, code, "mat", w, [{ kind: "level", lane: r.skill as Lane, level: r.level }], runs * Math.max(1, r.quantity));
      const s = (runs * CRAFT_SEC) / 3600;
      bill.hours += s;
      bill.crafts += s;
      const lane = r.skill as Lane;
      if ((laneTop.get(lane)?.level ?? 0) < r.level) laneTop.set(lane, { code, level: r.level });
      for (const g of r.items) need(g.code, g.quantity * runs, depth + 1);
      return;
    }
    // A trade for another item (hard leather for cowhide, cloth for wool): no gold — its currency is demand in turn, and
    // the trade is a mat: step (withdraw, buy, deposit-all). Task 017: tasks coins too, from the bank down to COIN_FLOOR.
    const t = tradeOf(code, coinsOn(world));
    if (t && depth < 6) {
      const why = outOfReach(t.gates, world);
      if (why) return void bill.out.push(`${itemName(code)}: the trader is behind ${why}`);
      const n = Math.ceil(q - 1e-9);
      const isNew = leaf(`mat:${code}`, code, "mat", t.work, t.gates, n);
      bill.hours += (5 * Math.ceil(n / 50)) / 3600 + (isNew ? fixed(t.work) : 0); // a buy of up to a bagful is one action
      need(t.work.currency, t.work.price * n, depth + 1);
      return;
    }
    if (code === "tasks_coin" && coinsOn(world)) {
      // task 027d: coins are earned — a fighter that is on works its task for them (decide.ts src:tasks_coin), priced as
      // codeSec's coin; with no fighter, task 017's wall and its honest reason (the bank's above the floor, of the demand)
      if (!world.characters.some((c) => isOn(c.name, world) && roleOf(c.name, world) === "fighter")) return void bill.out.push(`tasks coins: ${Math.floor(have)} of ${Math.ceil(have + q)}`);
      leaf("src:tasks_coin", code, "src", { kind: "task" }, [], q);
      if (price) bill.hours += (q * codeSec(code, world.characters[0], world)) / 3600;
      return;
    }
    bill.out.push(priceOf(code, q));
  };
  for (const [code, q] of demand) need(code, q, 0);
  for (const l of bill.leaves.values()) {
    if (l.kind !== "mat" || l.work.kind !== "craft") continue;
    const s = stepSec(makePlace(l.work, world), undefined, craftTrips(l.code, Math.ceil(l.qty / Math.max(1, item(l.code)?.craft?.quantity ?? 1) - 1e-9), world)) / 3600;
    bill.hours += s;
    bill.crafts += s;
  }
  if (!price) return bill; // only the leaves wanted (bundle.ts unmetOf): no roads, no calendars
  for (const [code, q] of evQty) {
    const c = materialCal(code, q, world);
    bill.events.push({ code, event: c.event, qty: q, hours: c.hours });
    bill.hours += c.hours;
  }
  // settled point 8: a gated craft of the chain — the road to its level for whoever gets there first is in the hours
  for (const [lane, g] of laneTop) {
    const road = gateRoad(lane, g.level, world);
    if (!road) continue;
    bill.gated.push({ code: g.code, ...road });
    if (price) bill.hours += road.hours;
  }
  return bill;
}

/** A recipe's materials for `runs` runs. */
export const recipeDemand = (code: string, runs: number): [string, number][] => (item(code)?.craft?.items ?? []).map((g) => [g.code, g.quantity * runs]);

/** A parent of supply: an open craft or buy objective, or a gear piece (gear.ts), with the score of its whole chain. */
export interface Parent {
  key: string;            // the objective's target key, or gear:<code>
  label: string;          // for the why line
  points: number;         // the points behind it (× weight)
  fit: number;            // points that fit the deadline ÷ hours
  any: number;            // points ÷ hours
  hours: number;          // its whole remaining chain
  demand: [string, number][];
  gated?: Gated[];        // task 012: the chain's crafts whose level nobody that may craft them meets (finite roads)
  reserve?: boolean;      // task 014, settled point 7: an event's consumables — served before every other parent
  noField?: boolean;      // task 027g (B.4), 061: a food need — its bill opens no src: leaf (no gather or kill for food alone)
  waits?: string[];       // task 048 (A.4): a piece whose bill is short of an event's drop — the events it waits for (its other leaves wait too)
  buys?: boolean;         // task 049: a piece or an objective — its materials may be bought from an event's merchant (supplyNeeds)
  named?: Record<string, MerchantLine>; // task 118: an objective's codes the stage's `merchant` names — bought, never hunted (billOf's `named`)
  made?: boolean;         // task 072 (B): its demand's own codes made by their recipe, never hunted (the Enchanted Potion is a dryad's drop too)
  trade?: boolean;        // task 133 (B): its demand's own codes bought at their trader, never hunted (the farm's keys for coins)
  copies?: number;        // task 054: a piece's copies — one purchase each inside the market's piece budget (billOf's `buys`)
}
/** Task 054: what billOf's `buys` takes for a parent — false, or the purchases it may make (a piece's copies: a need each). */
export const buysOf = (p: Parent): number | false => (p.buys ? p.copies ?? 1 : false);

/** One unit of an objective, with nothing in the bank, is all field work the fleet can do, at most three sources,
 *  inside 2 × CHUNK_SEC: the objective's own step sources it (Tanner's Exchange), no supply targets. */
export function inStep(t: Target, world: World): boolean {
  if (namedFor(world, t.achievement)) return false; // task 118 (B): a stage's purchase is no field work of the step — it waits for the merchant
  let sec = 0;
  for (const i of t.inputs ?? []) {
    // task 013, settled point 1: event work has one writer, the event interrupt — never a step's field source
    if (i.source.kind === "craft" || i.gates.some((g) => g.kind === "event") || outOfReach(i.gates, world)) return false;
    sec += i.per * perOf(i.source) * fleetSec(i.source, i.gates, world);
  }
  return (t.inputs ?? []).length <= 3 && sec <= 2 * CHUNK_SEC;
}

/** An objective's demand — its inputs for the units left. Task 118 (A): with a stage's `merchant` line (`net`), less the units the others'
 *  steps in flight on it make (what they withdraw for them the bank no longer feeds: `available`). */
function demandOf(world: World, t: Target, name: string, net = false): [string, number][] {
  const fly = net ? Object.entries(world.current).reduce((u, [n, s]) => u + (s && n !== name && s.target === t.key ? s.units : 0), 0) : 0;
  // task 137 (A): a `use` of a raid's way-in potion (the Enchanted) is asked above what the listed raid keeps
  const keep = t.work.kind === "use" && t.left - fly > 0 ? raidKeep(world, t.work.code) : 0;
  return (t.inputs ?? []).map((i) => [i.code, i.per * Math.max(0, t.left - fly) + keep]);
}
const namedMemo = new WeakMap<World, { buys: Buy[]; out: string[] }>();
/** Task 118: the stage's purchases — each listed objective's codes its `merchant` lines name, short of the bank and the bags and the steps in
 *  flight: `buys` what its merchant's next visit buys (the merchants' order, outside the day's gold; party.ts reservesOf keeps its gold),
 *  `out` a line stopped and why ("Piece of Obsidian: 410 at 350, 143,500 above the stage's 120,000"). Memoised per World. */
export function namedBuys(world: World): { buys: Buy[]; out: string[] } {
  let hit = namedMemo.get(world);
  if (!hit) {
    hit = { buys: [], out: [] };
    for (const t of targetsOf(world)) {
      const named = namedFor(world, t.achievement);
      if (!named || t.filler || (t.work.kind !== "craft" && t.work.kind !== "buy")) continue;
      const b = billOf(world, "", demandOf(world, t, "", true), new Map(), false, fleetSec, true, false, false, named);
      hit.buys.push(...b.buys.filter((x) => x.named));
      hit.out.push(...b.out.filter((o) => Object.keys(named).some((c) => o.startsWith(`${itemName(c)}: `))));
    }
    namedMemo.set(world, hit);
  }
  return hit;
}

const parentMemo = new WeakMap<World, Map<string, Parent[]>>();
/** The open craft and buy objectives that need supply (section 3), with their chains. Filler is not a parent. Memoised
 *  per World and name (task 013: the event demand reads them too); a caller that adds to the list copies it. */
export function objectiveParents(world: World, name: string, calH: number): Parent[] {
  let byName = parentMemo.get(world);
  if (!byName) parentMemo.set(world, (byName = new Map()));
  const k = `${name}|${calH}`;
  const hit = byName.get(k);
  if (hit) return [...hit];
  const out: Parent[] = [];
  for (const t of targetsOf(world)) {
    const sale = t.work.kind === "sell" && !!(world.config.events ?? 1); // task 027: a sale's item, hunted until the stop
    // task 110 (D.2): a listed `use` objective's food is its need — the units left less the banked and the bagged (billOf), its cook,
    // trade and raw the bill's leaves; the eating is the fighters' (no step: decide.ts planObjective)
    const use = t.work.kind === "use" && !!t.inputs?.length;
    if (!t.achievement || t.filler || (t.work.kind !== "craft" && t.work.kind !== "buy" && !sale && !use) || (!sale && !use && inStep(t, world))) continue;
    if (sale && (world.hunted?.[(t.work as { code: string }).code] ?? 0) >= huntStop(t)) continue; // waitingOf names it
    const named = namedFor(world, t.achievement), demand = demandOf(world, t, name, !!named);
    // task 137 (A): a teleport potion is brewed by its recipe, never hunted (the Enchanted Potion is a dryad's drop too)
    const made = use && t.inputs![0].source.kind === "craft" && !!item(t.inputs![0].code)?.effects?.some((e) => e.code === "teleport");
    const bill = billOf(world, name, demand, undefined, true, fleetSec, true, false, made, named);
    if (bill.out.length) continue; // waits: waitingOf names it
    // Task 012, settled point 8: the objective's own craft gated too (diamond_in_the_sky: mining 35) — per lane the road
    // to the highest gated level of the chain; ∞ (no XP source on the way): the parent waits, waitingOf names it.
    const r = t.work.kind === "craft" ? item(t.work.code)?.craft : undefined;
    const self = r && gateRoad(r.skill as Lane, r.level, world);
    const gated = [...bill.gated];
    if (self && t.work.kind === "craft") {
      const i = gated.findIndex((g) => g.lane === self.lane);
      if (i < 0) gated.push({ code: t.work.code, ...self });
      else if (gated[i].level < self.level) gated[i] = { code: t.work.code, ...self };
    }
    const road = gated.reduce((s, g) => s + g.hours, 0);
    if (!Number.isFinite(road) || !Number.isFinite(bill.hours)) continue;
    const own = use ? 0 : (t.left * (t.work.kind === "craft" ? CRAFT_SEC / Math.max(1, r?.quantity ?? 1) : 5) + stepSec(makePlace(t.work, world), undefined, t.work.kind === "craft" ? craftTrips(t.work.code, Math.ceil(t.left / Math.max(1, r?.quantity ?? 1)), world) : 1)) / 3600;
    const hours = Math.max(0.01, bill.hours - bill.gated.reduce((s, g) => s + g.hours, 0) + road + own);
    const points = t.points * (world.config.weight[t.achievement] ?? 1);
    // task 027: a sale waits for its merchant's next spawn after the hunt — in the fit, not the price (nobody works it)
    const wait = sale ? saleWait(t) : 0;
    out.push({ key: t.key, label: t.achievement, points, fit: hours + wait <= calH ? points / hours : 0, any: points / hours, hours, demand, gated, buys: true, ...(named ? { named } : {}), ...(made ? { made } : {}) });
  }
  byName.set(k, out);
  return [...out];
}

/** Task 027: a sale's item is hunted until one is in the bank — at most HUNT_STOP times its source's actions a unit (3: 95%
 *  sure of a drop; the golden egg's 3,000 chicken kills), counted in World.hunted. */
export const HUNT_STOP = 3;
export const huntStop = (t: Target): number => (t.inputs ?? []).reduce((s, i) => s + HUNT_STOP * i.per * t.left * perOf(i.source), 0);
/** Task 027: the hours a sale waits for its merchant once the item is in the bank — one mean gap between spawns. */
export function saleWait(t: Target): number {
  const g = t.gates.find((x) => x.kind === "event");
  const ev = g?.kind === "event" ? eventOf(g.code) : undefined;
  return ev ? gapSec(ev) / 3600 : 0;
}

/** A short code as a target for one character: what it is, how much is short, its best parent. */
/** `parent`: the best-scoring parent (the leaf's score); `via` (task 027e): every parent it serves — a worker's first tier holds a
 *  leaf any of whose parents is a need of the fighters' road (an event's reserve sorts first and may share the leaf). */
/** `own` (task 146, B): of `short`, the units `parent`'s own bill asks (the steps in flight taken off it first). */
export interface SupplyNeed { key: string; kind: "src" | "mat"; code: string; short: number; work: Work; gates: Gate[]; parent: Parent; via: string[]; own?: number }

/** The short codes of every parent, the bank shared in turn from the best-scoring parent down; `inFlight` = what
 *  the others' current steps of the same key are making (actions for src, products for mat). Task 049: `buys` (a decision's) —
 *  a parent that buys a material from an event's merchant (billOf's `buys`, a piece or an objective) waits for it: none of its
 *  leaves; the event's demand (events.ts) opens them all, so the demon's hour still counts its obsidian first. Task 100: `vb` the virtual
 *  bank, left as the bills leave it (what they take from the bank: decide.ts, an offer's `asked`). */
export function supplyNeeds(world: World, name: string, parents: Parent[], inFlight: (key: string) => number, buys = false, vb = new Map<string, number>(), raw?: Map<string, number>): SupplyNeed[] {
  const out = new Map<string, SupplyNeed>();
  // task 146 (B): the farm's potions after every other parent of their score — the raid's window and a spawn's stock take the bank first
  const farm = (p: Parent): number => Number(p.key.startsWith("farm:"));
  for (const p of [...parents].sort((a, b) => Number(!!b.reserve) - Number(!!a.reserve) || b.fit - a.fit || b.any - a.any || farm(a) - farm(b) || (a.key < b.key ? -1 : 1))) {
    const bill = billOf(world, name, p.demand, vb, false, fleetSec, true, buys && buysOf(p), p.trade ? "trade" : !!p.made, p.named);
    if (bill.buys.length) continue; // task 049 (`buys`: a decision's): it waits for the merchant — none of its leaves is opened
    for (const l of bill.leaves.values()) {
      if (p.noField && l.kind === "src") continue;
      const qty = l.kind === "src" ? l.qty * perOf(l.work) : l.qty;
      const s = out.get(l.key);
      if (s) { s.short += qty; s.via.push(p.key); }
      else out.set(l.key, { key: l.key, kind: l.kind, code: l.code, short: qty, work: l.work, gates: l.gates, parent: p, via: [p.key], own: qty });
    }
  }
  // task 140 (C): after every bill, so their raw is kept first (a listed piece's planks), such a leaf is made of the raw they leave
  for (const s of [...out.values()]) {
    const r = s.kind === "src" ? rawCraft(s.code, s.gates, world) : undefined;
    if (!r) continue;
    const per = perOf(s.work), fly = inFlight(`mat:${s.code}`), want = Math.max(0, s.short / per - fly), made = rawMade(world, name, s.code, s.gates, want, vb);
    if (fly + made <= 1e-9) continue;
    const m = out.get(`mat:${s.code}`);
    if (m) { m.short += fly + made; m.via.push(...s.via.filter((k) => !m.via.includes(k))); }
    else out.set(`mat:${s.code}`, { ...s, key: `mat:${s.code}`, kind: "mat", short: fly + made, own: fly + made, work: { kind: "craft", code: s.code }, gates: [{ kind: "level", lane: r.skill as Lane, level: r.level }], via: [...s.via] });
    // its own steps in flight are subtracted below: a purchase of the code, in `fly` already, is not taken off twice (no gather while its event is down)
    s.short = (want - made) * per + inFlight(s.key);
    if (want - made <= 1e-9) out.delete(s.key);
  }
  if (raw) for (const s of out.values()) raw.set(s.key, s.short); // task 105 (D): each leaf's short before the steps in flight
  return [...out.values()].map((s) => ({ ...s, short: s.short - inFlight(s.key), own: Math.max(0, Math.min(s.own ?? s.short, s.short) - inFlight(s.key)) })).filter((s) => s.short > 1e-6);
}

/** Task 140 (C): the recipe of a code whose field source waits on its event, down, and that a gathering skill's craft makes of gathered raw
 *  (market.ts rawOf: the Magic Sap, 15 Magic Wood, while the Magic Apparition is away) — made from the bank's raw, not asked of the market,
 *  where a worker that is on has its level (Second, Fourth); with none it stays the market's and the calendar's. */
function rawCraft(code: string, gates: Gate[], world: World) {
  const r = gates.some((g) => g.kind === "event" && !world.events.some((e) => e.code === g.code)) && rawOf(code) ? item(code)?.craft : undefined;
  return r && world.characters.some((c) => isOn(c.name, world) && roleOf(c.name, world) !== "fighter" && levelOf(c, r.skill as Lane) >= r.level) ? r : undefined;
}
/** Task 140 (C): the units of such a code (rawCraft) the raw left in `vb` makes, `want` at most — that raw taken from `vb`. 0 for any other. */
export function rawMade(world: World, name: string, code: string, gates: Gate[], want: number, vb: Map<string, number>): number {
  const r = want > 1e-9 ? rawCraft(code, gates, world) : undefined;
  if (!r) return 0;
  const left = (c: string): number => (vb.has(c) ? vb.get(c)! : available(c, world, name) + (world.bags?.[c] ?? 0));
  const q = Math.max(1, r.quantity), runs = Math.min(Math.ceil(want / q - 1e-9), ...r.items.map((g) => Math.floor(left(g.code) / g.quantity + 1e-9)));
  if (runs < 1) return 0;
  for (const g of r.items) vb.set(g.code, left(g.code) - g.quantity * runs);
  return Math.min(want, runs * q);
}

/** Task 049 (A.2): what an event's merchant sells us when it comes — the materials every parent buys from it (billOf's `buys`),
 *  the bank and the gold shared from the best-scoring parent down (supplyNeeds' order), each code's units summed: each a
 *  purchase within the piece's budget, together within the day's; the merchant's order cuts them to the bank's gold. */
export function npcBuys(world: World, parents: Parent[], npc: string): { code: string; qty: number; price: number }[] {
  const vb = new Map<string, number>(), out = new Map<string, { code: string; qty: number; price: number }>();
  for (const p of [...parents].sort((a, b) => Number(!!b.reserve) - Number(!!a.reserve) || b.fit - a.fit || b.any - a.any || (a.key < b.key ? -1 : 1))) {
    for (const b of billOf(world, "", p.demand, vb, false, fleetSec, true, buysOf(p), false, p.named).buys) {
      if (b.npc !== npc || b.named) continue; // task 118: the stage's purchase is namedBuys'
      const x = out.get(b.code) ?? out.set(b.code, { code: b.code, qty: 0, price: b.price }).get(b.code)!;
      x.qty += b.qty;
    }
  }
  return [...out.values()];
}

/** Who may craft a recipe of `lane`: anyone with the level for a gathering skill's recipe (bars, planks, potions);
 *  the holder of the role for a gear crafting skill or cooking (settled point 5). */
export function mayCraft(lane: Lane, level: number, name: string, world: World): boolean {
  const ch = world.characters.find((c) => c.name === name);
  if (!ch || levelOf(ch, lane) < level) return false;
  return !(GEAR_CRAFT.includes(lane) || CRAFT_LANES.includes(lane)) || crafterOf(lane, world) === name;
}

/** Runs of a recipe (or units of a trade) the bank this character may plan with feeds now. */
export function feedable(code: string, world: World, name: string): number {
  const r = item(code)?.craft;
  if (!r) {
    const t = tradeOf(code, coinsOn(world));
    return t ? Math.floor(available(t.work.currency, world, name) / t.work.price + 1e-9) : 0;
  }
  return Math.min(...r.items.map((g) => Math.floor(available(g.code, world, name) / g.quantity + 1e-9)));
}
