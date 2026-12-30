// The same rule played forward (design B.4, task 007 section 9): advance() applies a finished step by the
// estimates, forward() runs decide/advance until a time (road.ts gives it to the Roadmap). Pure.
//
// Task 009 section 8: gear is worn — when a step starts, its set (Step.wear) leaves the bank and what the character
// wore before goes back (a step with no set — craft, train, task, buy — returns it all); what a step gathers, drops
// and crafts is in the bank when it ends, at the expected quantities (fractions kept); a craft takes its materials
// from the bank, a buy its currency; a crafted gear piece is bank stock.
// Left out, on purpose: the XP of offerings and of an active favor (conservative; the favors are dropped from the
// World); what a `train` step sources inside its item (task 029: a train step of a named recipe takes its batch from the
// bank and puts back what recycling returns — A.5); utility potions, runes,
// artifacts and bags (not worn by the model). Task 012: a kill step's potions leave the bank when it ends (drinksOf:
// the brewed potion first, then its ingredients), so a covered ingredient's stock runs out as in play; a combat XP gain
// counts the worn set's wisdom. A level-up adds 5 max HP (the atlas's 115 + 5·L). Task 013, settled point 8: events
// are attended by expectation, no dice — per event code with open demand that can still pay, each member (the rule of
// settled point 3, the spawn assumed live: events.ts sharesOf) gives the share usable seconds a spawn ÷ the mean seconds
// between spawns of its time; the step under it takes that much longer (stretch) and the event's work — kills, drops at
// their expected rates, XP, the potions drunk — is applied after it as a kill or gather step's; demand met, the share ends.
// Task 027: a sale is credited on its merchant's calendar (sales: one mean gap after its item is in the bank), and the kills
// of its hunt are counted (World.hunted).

import { atlas } from "../../catalog/atlas";
import { item, itemName, monster as monsterOf, resource as resourceOf } from "../../catalog";
import { STAT_CODES } from "../../sim/types";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import { fightXp, spentShare, trainRecycles } from "../xp";
import { craftsPerLevel, hoursToLevel, levelOf, perOf } from "./cost";
import { met, rank } from "./decide";
import { achWaits, isOn } from "./gates";
import { achHours } from "./bundle";
import { calendar, eventOf, eventStep, eventWork, fareTiles, gapSec, materialCal, possibleMembers, sharesOf, stretch } from "./events";
import type { Share } from "./events";
import { consFree, consumed, potionSet, runeBought, runePays, stocksOf, useFoods } from "./consumables";
import { partyRune } from "./party";
import { bankSec, bankSecOf, craftWisdom, fareShort, fareWay, fightRec, homeBankOf, placeOf, winLevel } from "./reach";
import { available, dayLine, unbound, withSpent } from "./stock";
import { dayCap, offOrder } from "./budget";
import { loneStep, namedFor, withLone } from "./stage";
import { billOf, huntStop, namedBuys, saleWait } from "./supply";
import { isDone, targetsOf, unhandledOf } from "./targets";
import { itemsRate, playVisit, withCancel } from "./tasks";
import { craftXpOf, gatherXp } from "./xp";
import type { AccountAchievement, BankItem, Character, GearSlot } from "../../types/api";
import type { Core, Gate, Lane, Step, Target, Work, World } from "./types";

/** The slots the model wears (runes, artifacts, utilities and bags stay as they are). */
const WORN: GearSlot[] = GEAR_SLOTS.filter((g) => !g.startsWith("artifact") && !g.startsWith("utility") && g !== "bag");

/** A bank with `delta` added (code → quantity, may be fractional or negative). */
export function bankPlus(bank: BankItem[], delta: Map<string, number>): BankItem[] {
  if (!delta.size) return bank;
  const out = bank.map((b) => (delta.has(b.code) ? { ...b, quantity: b.quantity + delta.get(b.code)! } : b));
  for (const [code, q] of delta) if (!bank.some((b) => b.code === code)) out.push({ code, quantity: q });
  return out.filter((b) => Math.abs(b.quantity) > 1e-9);
}

/** Section 6: the step's set goes on at its start, what was worn before goes back to the bank; stats follow the gear. */
export function wear(world: World, step: Step): World {
  const idx = world.characters.findIndex((c) => c.name === step.character);
  if (idx < 0) return world;
  const ch = { ...world.characters[idx] } as Character & Record<string, number | string>;
  const delta = new Map<string, number>();
  const add = (code: string, q: number): void => void delta.set(code, (delta.get(code) ?? 0) + q);
  const stats = (code: string, sign: number): void => {
    for (const e of item(code)?.effects ?? []) {
      if (!STAT_CODES.has(e.code) || (e.code === "initiative" && ch.initiative == null)) continue; // task 025: the API's total follows the gear
      const f = e.code === "hp" ? "max_hp" : e.code;
      ch[f] = ((ch[f] as number) ?? 0) + sign * e.value;
    }
  };
  for (const g of WORN) {
    // task 025, settled point 5: a worn rune stays on (a reset does not strip it, a gathering step keeps it) unless a step's
    // set names one
    const now = slotCode(ch, g), want = g === "rune" ? step.wear?.rune ?? now : step.wear?.[g] ?? "";
    if (now === want) continue;
    if (now) { add(now, 1); stats(now, -1); }
    if (want) { add(want, -1); stats(want, 1); }
    ch[`${g}_slot`] = want;
  }
  if (!delta.size) return world;
  ch.hp = ch.max_hp as number;
  return { ...world, characters: world.characters.map((c, i) => (i === idx ? (ch as Character) : c)), bank: bankPlus(world.bank, delta) };
}

const DAY = 864e5;

/** When a step that starts at `start` ends: its hours, then each UTC midnight crossed adds that character's
 *  share of the day's offerings (config.offeringsPerDay ÷ characters, offeringMin each). */
export function finish(start: number, hours: number, world: World): { end: number; offerings: number } {
  const per = world.config.offeringsPerDay / Math.max(1, world.characters.length);
  let end = start + hours * 3.6e6;
  let offerings = 0;
  for (let m = Math.floor(start / DAY) * DAY + DAY; m <= end; m += DAY) {
    offerings += per;
    end += per * world.config.offeringMin * 6e4;
  }
  return { end, offerings };
}

/** Achievement points of the account: every achievement with all objectives done. */
export const pointsOf = (world: World): number => world.achievements.reduce((t, a) => t + (isDone(a) ? a.points : 0), 0);

/**
 * Task 012, settled point 6: what a step's fights drink, leaving the bank when it ends — per kill work (the step's own
 * and its sources'), the potions the forecast of the set it is planned with drinks (reach.ts fightRec, `used`) × the
 * kills: the brewed potion first while the bank holds it (down to one unit), then its recipe's ingredients for the rest;
 * never below zero, a floor or what the others' running steps reserved. So the stock runs out as it will in play, and
 * the price (reach.ts potionPrice) returns to the field's.
 */
export function drinksOf(world: World, step: Step): Map<string, number> {
  // task 014, settled point 8: a step's consumables leave the bank with its withdraw (the mat: steps put them there); the
  // two shortcuts below (the one-unit stack, the ingredients drunk as if brewed) are report 013's model, consumables 0 only
  if (world.config.consumables ?? 1) return consFree(world) ? new Map() : consumed(world, step);
  const out = new Map<string, number>();
  const ch = world.characters.find((c) => c.name === step.character);
  if (!ch) return out;
  const kills: [string, number][] = [];
  if (step.work.kind === "kill") kills.push([step.work.monster, step.as === "supply" ? step.units : step.units * perOf(step.work)]);
  for (const s of step.sources ?? []) if (s.work.kind === "kill") kills.push([s.work.monster, s.times]);
  // what no running step reserved — the others' (stock.ts available, less the floor) and this one's own withdrawal (an
  // alchemy step that hunts its slimeballs drinks while it brews: the slimeballs it withdrew are the brew's)
  const left = (code: string): number => Math.max(0, available(code, world, step.character) - (step.withdraw?.[code] ?? 0) - (out.get(code) ?? 0));
  const take = (code: string, q: number, keep = 0): number => { const n = Math.min(q, Math.max(0, left(code) - keep)); if (n > 0) out.set(code, (out.get(code) ?? 0) + n); return n; };
  for (const [monster, n] of kills) {
    for (const [potion, k] of Object.entries(fightRec(ch, world, monster)?.forecast.used ?? {})) {
      // shortcut: a brewed stack is drunk down to one unit, not to none — the model plans a potion only while the pool holds
      // one, and in play the executor brews more from the bank (exec.ts provisionPotions); the rest comes from the
      // ingredients, and once they are gone the price is the field's. Upgrade with potions as supply through the bank.
      const rest = k * n - take(potion, k * n, 1);
      const r = item(potion)?.craft;
      if (rest <= 1e-9 || !r) continue;
      for (const g of r.items) take(g.code, (g.quantity * rest) / Math.max(1, r.quantity));
    }
  }
  return out;
}

const w0 = (s: Step): Work => s.work;
/** The world after a step has finished, by the estimates. */
export function advance(world: World, step: Step): World {
  const idx = world.characters.findIndex((c) => c.name === step.character);
  if (idx < 0) return world;
  const ch = { ...world.characters[idx] } as Character & Record<string, number>;
  const start = world.clock?.[ch.name] ?? world.now;
  const { end, offerings } = finish(start, step.hours, world);
  const prog = new Map<string, number>(); // "<objective type>:<target>" → units
  const add = (k: string, n: number): void => void prog.set(k, (prog.get(k) ?? 0) + n);
  const xp = new Map<Lane, number>();
  const gain = (lane: Lane, n: number): void => void xp.set(lane, (xp.get(lane) ?? 0) + n);
  const odds = (d: { rate: number; min_quantity: number; max_quantity: number }): number => (d.min_quantity + d.max_quantity) / 2 / d.rate;
  const delta = new Map<string, number>(); // the bank at the step's end
  const put = (code: string, q: number): void => void delta.set(code, (delta.get(code) ?? 0) + q);
  // Task 017, settled point 9: the gold moves (config.tolls 1) — a kill earns its monster's mean gold (min..max), a
  // round trip pays its fares and consumes its keys. Tasks' gold, sales and expansions are left out.
  const tolls = !!(world.config.tolls ?? 1);
  let gold = tolls ? -(step.toll?.gold ?? 0) : 0;
  let fares = step.party?.raid ? 0 : -gold; // task 096 (A): the day's sum — the fares this step pays (a raid's aside)
  if (tolls) for (const [k, q] of Object.entries(step.toll?.keys ?? {})) put(k, -q);
  // task 025, settled point 2: the forward model throws no dice — a kill step's expected losses, (1 − p) ÷ p a win, walk
  // back through the fares and keys of the way back (step.fight.back); their seconds and potions are in the step's price
  const back = tolls && w0(step).kind === "kill" ? step.fight?.back : undefined;
  if (back && step.fight!.p > 0) {
    const losses = (step.as === "supply" ? step.units : step.units * perOf(step.work)) * ((1 - step.fight!.p) / step.fight!.p);
    gold -= losses * back.gold;
    if (!step.party?.raid) fares += losses * back.gold;
    for (const [k, q] of Object.entries(back.keys)) put(k, -losses * q);
  }
  // task 027d: a visit to the tasks master (tasks.ts playVisit) — a finished task turned in (its coins banked, `task:`
  // counted), the step's cancel paid with a coin, a monsters task drawn from the rotation
  let drawn = world.drawn ?? 0;
  const visit = (cancel?: string, take = true): void => {
    const v = playVisit(ch, drawn, cancel, take);
    put("tasks_coin", v.coins);
    add("task:", v.done);
    drawn = v.drawn;
  };
  if (step.visit?.at === "start") visit(step.visit.cancel);
  // task 039c: a party's fight is counted once — its kills on the leader's step — and every member's XP at the party's average level
  // (the docs); task 133 (B): its drops and gold on every member's (a roll a member: the journal's `party` records of 12-15…26 and the
  // board's farms — 342 coins from 276 Empress wins of a trio)
  const lead = !step.party || step.party.leader === ch.name;
  const field = (w: Work, actions: number): void => {
    if (w.kind === "kill") {
      const m = monsterOf(w.monster);
      if (!m) return;
      if (tolls) gold += (actions * ((m.min_gold ?? 0) + (m.max_gold ?? 0))) / 2;
      if (lead) add(`combat_kill:${m.code}`, actions);
      // task 027d: the kills count for the held monsters task whatever the fight is for (the game's rule)
      if (ch.task === m.code && ch.task_type === "monsters") ch.task_progress = Math.min(ch.task_total, ch.task_progress + actions);
      for (const d of m.drops) { add(`combat_drop:${d.code}`, actions * odds(d)); put(d.code, actions * odds(d)); }
      gain("combat", actions * fightXp(m.level, m.hp, m.type, step.party?.avg ?? ch.level, ch.wisdom ?? 0)); // task 012: the worn set's wisdom (wear keeps the stat)
    } else if (w.kind === "gather") {
      const r = resourceOf(w.resource);
      if (!r) return;
      for (const d of r.drops) { add(`gathering:${d.code}`, actions * odds(d)); put(d.code, actions * odds(d)); }
      gain(r.skill as Lane, actions * gatherXp(r.level, levelOf(ch, r.skill as Lane)));
    }
  };
  const w = step.work;
  if (w.kind === "kill" || w.kind === "gather") field(w, step.as === "supply" ? step.units : step.units * perOf(w));
  for (const s of step.sources ?? []) field(s.work, s.times);
  if (w.kind === "craft") {
    const r = item(w.code)?.craft;
    add(`crafting:${w.code}`, step.units);
    put(w.code, step.units);
    if (r) {
      const runs = step.units / Math.max(1, r.quantity);
      for (const g of r.items) put(g.code, -g.quantity * runs);
      gain(r.skill as Lane, runs * craftXpOf(w.code, levelOf(ch, r.skill as Lane), craftWisdom(ch, world, r.skill))); // task 091 (B): in the craft's set
    }
  }
  if (w.kind === "buy") { add(`npc_buy:${w.code}`, step.units); put(w.code, step.units); put(w.currency, -w.price * step.units); }
  if (w.kind === "use") { put(w.code, -step.units); add(`use:${w.code}`, step.units); } // task 137 (B): a teleport's potions drunk, the hero at its landing (place)
  // Task 029 (A.5): a train step of a named recipe takes its batch from the bank — what the bank lacks the crafter sourced
  // inside the step — and puts back what recycling returns (by expectation: the share recycleReturn ÷ the materials); its
  // runs give their XP and count as crafts and recycles
  if (w.kind === "train" && w.code && w.runs) {
    const r = item(w.code)?.craft;
    if (r) {
      // task 078 (A): a rare material of a recycled product (a coin's cure or crystal) counted as spent (xp.ts spentShare)
      // task 095 (D): a listed recipe is recycled where the game recycles it; a tool's copy for its lane's holder is banked whole
      const back = trainRecycles(w.code, w.listed), kept = Math.min(w.keep ?? 0, w.runs);
      for (const g of r.items) put(g.code, -Math.min(g.quantity * ((w.runs - kept) * spentShare(w.code, g.code, w.listed) + kept), available(g.code, world, ch.name)));
      add(`crafting:${w.code}`, w.runs);
      if (back) { add("recycling:", w.runs - kept); if (kept) put(w.code, kept); }
      else put(w.code, w.runs * Math.max(1, r.quantity)); // task 043: a product not recycled (alchemy's potions) is banked, as in play
      gain(w.lane, w.runs * craftXpOf(w.code, levelOf(ch, w.lane), craftWisdom(ch, world, w.lane)));
    }
  }
  if (step.visit?.at === "end") visit();
  // task 129 (A): an items step — its tasks and their coins (tasks.ts itemsRate: a task's, less the draws given back) only where the
  // measured mean of its tasks stands (`task:items`, three steps); before that none: its hours pass. A held task it gives back costs its
  // coin, and it ends holding none (shortcut: the bank's traded units are not taken off — its codes are the bank's big stocks)
  if (w.kind === "task" && w.items) {
    if (ch.task && ch.task_progress >= ch.task_total) visit(undefined, false); // a finished monsters task it turns in: its coins and its count
    if (w.items.cancel && ch.task === w.items.cancel) put("tasks_coin", -1);
    if ((world.costs["task:items"]?.n ?? 0) >= 3) { add("task:", step.units); put("tasks_coin", step.units * itemsRate(ch as Character, world, w.items.fill).coins); }
    Object.assign(ch, { task: "", task_type: "", task_progress: 0, task_total: 0 });
  }
  if (w.kind === "task" && step.as !== "supply") { // the filler's task-loop: the task held (else a draw) worked and turned in
    if (!ch.task) visit();
    ch.task_progress = ch.task_total;
    visit(undefined, false); // shortcut: its hours stay TASK_SEC's (measured) whatever the task; it ends holding none, as in play
  }
  add("favor:", offerings);
  // task 012, settled point 6: the fights drank; task 110 (D.4): a listed `use` objective's food eaten counts for it
  for (const [code, q] of drinksOf(world, step)) { put(code, -q); if (useFoods(world).has(code)) add(`use:${code}`, q); }

  const need = atlas()?.xpNeeded ?? [];
  for (const [lane, n] of xp) {
    const lk = lane === "combat" ? "level" : `${lane}_level`, xk = lane === "combat" ? "xp" : `${lane}_xp`;
    ch[xk] = (ch[xk] ?? 0) + n;
    while (ch[lk] < 50 && need[ch[lk]] && ch[xk] >= need[ch[lk]]) {
      ch[xk] -= need[ch[lk]];
      ch[lk]++;
      if (lane === "combat") ch.max_hp += 5;
    }
  }
  if (w.kind === "train" && !w.code) {
    add("recycling:", craftsPerLevel(w.lane, levelOf(ch, w.lane)).recycled);
    ch[`${w.lane}_level`] = Math.min(50, levelOf(ch, w.lane) + 1);
    ch[`${w.lane}_xp`] = 0;
  }
  ch.hp = ch.max_hp;
  // task 023 (022's P0s): a tolled step's last item walks back to a bank on the home side, as in play — never stranded
  // task 095 (E3): with a bank behind an achievement open on the step's side (the island's) it stays there, the way back's fare in
  // its pocket — counted when it sails home (below), not at the trip in
  const home = step.place && step.toll?.via.length ? homeBankOf(step.place) : undefined;
  const stays = !!home && tolls && !Number.isFinite(bankSec(step.place!)) && Number.isFinite(bankSecOf(step.place!, world));
  const at = home && !stays ? home : step.place;
  if (stays) { const back = Math.min(step.toll!.gold, fareWay(step.place!, home!)?.gold ?? 0); ch.gold = back; fares -= back; }
  else if (tolls && at && (ch.gold ?? 0) > 0 && !step.toll?.via.length && Number.isFinite(bankSec(at)) && !Number.isFinite(bankSec(placeOf(ch as Character))) && Number.isFinite(bankSecOf(placeOf(ch as Character), world))) { fares += ch.gold; ch.gold = 0; } // it sailed home on the pocket's fare
  if (at) Object.assign(ch, { x: at.x, y: at.y, layer: at.layer });

  const characters = world.characters.map((c, i) => (i === idx ? (ch as Character) : c));
  const achievements = progressed(world.achievements, prog, Math.max(...characters.map((c) => c.level)), end);
  // task 027: the kills of a sale's hunt (supply.ts huntStop)
  const sold = step.target.startsWith("src:") && w.kind === "kill" ? step.target.slice(4) : "";
  const hunted = sold && targetsOf(world).some((t) => t.work.kind === "sell" && t.work.code === sold) ? { ...world.hunted, [sold]: (world.hunted?.[sold] ?? 0) + step.units } : world.hunted;
  const out = withSpent({ ...world, characters, achievements, bank: bankPlus(world.bank, delta), clock: { ...world.clock, [ch.name]: end }, ...(gold ? { bankGold: world.bankGold + gold } : {}), ...(hunted ? { hunted } : {}), ...(drawn !== (world.drawn ?? 0) ? { drawn } : {}) }, fares, end);
  const out2 = step.visit?.cancel ? withCancel(out, ch.name, end - step.hours * 3.6e6) : out; // task 125 (D): the day's cancels
  return loneStep(step.reason?.rule, step.why) ? withLone(out2, ch.name, step.hours * 3600, end) : out2; // task 115: the day's lone seconds
}

/** The achievements with `prog` ("<objective type>:<target>" → units) added; a combat_level objective by the top level. */
function progressed(list: AccountAchievement[], prog: Map<string, number>, top: number, end: number): AccountAchievement[] {
  return list.map((a): AccountAchievement => {
    if (isDone(a)) return a;
    let changed = false;
    const objectives = a.objectives.map((o) => {
      const n = o.type === "combat_level" ? (top >= o.total ? o.total - o.progress : 0) : (prog.get(`${o.type}:${o.target ?? ""}`) ?? 0);
      if (n <= 0 || o.progress >= o.total) return o;
      changed = true;
      return { ...o, progress: Math.min(o.total, o.progress + n) };
    });
    if (!changed) return a;
    const b = { ...a, objectives };
    return isDone(b) ? { ...b, completed_at: new Date(end).toISOString() } : b;
  });
}

/** Task 027: a sale (an open `sell` target; events on) is credited on its merchant's calendar — one mean gap between spawns
 *  (supply.ts saleWait) after a whole unit of its item is in the bank: the units leave the bank, the objective moves.
 *  `due` holds per target the time it sells. */
function sales(w: World, due: Map<string, number>, t: number): World {
  if (!(w.config.events ?? 1)) return w;
  for (const tg of targetsOf(w)) {
    if (tg.work.kind !== "sell") continue;
    const code = tg.work.code, have = w.bank.find((b) => b.code === code)?.quantity ?? 0;
    if (have < 1 - 1e-6) { due.delete(tg.key); continue; }
    const at = due.get(tg.key);
    if (at == null) { due.set(tg.key, t + saleWait(tg) * 3.6e6); continue; }
    if (at > t) continue;
    const q = Math.min(tg.left, Math.floor(have + 1e-6));
    due.delete(tg.key);
    const top = Math.max(...w.characters.map((c) => c.level));
    w = { ...w, bank: bankPlus(w.bank, new Map([[code, -q]])), achievements: progressed(w.achievements, new Map([[`npc_sell:${code}`, q]]), top, at) };
  }
  return w;
}

/** Task 013: an event the character attended while the step ran — its share of the time, the actions and hours it took. */
export interface Attended { code: string; share: number; actions: number; hours: number; perKill?: Record<string, number>; fare?: number; /** Task 112 (A): a boss's spawn's party. */ party?: Share["party"] }
export interface Played { at: number; step: Step; events?: Attended[] }
export interface Forward { world: World; played: Played[]; steps: number; completed: { code: string; points: number; at: number }[] }

/**
 * decide → wear → advance until `until`: the character free first decides next (ties in account order), seeing the
 * others' running steps as `current` and its own last one; its set goes on at once; a step is applied when it ends.
 * Steps still running at `until` are not counted. `onEnd` sees the world just after a step was applied — and after each
 * event step (task 013: the events the character attended while its step ran, by expectation — events.ts sharesOf; the
 * step takes that much longer, events.ts stretch, and the event's work is applied after it like a kill or gather step's).
 * Task 019, settled point 2: `seed` — per character a step in flight, what is left of it (road.ts leftOf): it does not
 * decide at its clock, its step ends first, its hours after the clock, and is applied like any other.
 * Task 020: a character that is off (config.on) is not played — no decision, no step, its gear stays on it; `keep` false
 * keeps no played step (`played` empty, `steps` counts them: road.ts reads the count only).
 * S10-07: `core` decides — season 9's `rank` unless another is given (road.ts CORES).
 */
/** Task 039c: a step cut to the share `f` of its run (units, hours, take, a train step's runs, its sources' actions). */
const partOf = (s: Step, f: number): Step => (f >= 1 ? s : {
  ...s, units: s.units * f, hours: s.hours * f,
  ...(s.withdraw ? { withdraw: Object.fromEntries(Object.entries(s.withdraw).map(([c, q]) => [c, q * f])) } : {}),
  ...(s.work.kind === "train" && s.work.runs ? { work: { ...s.work, runs: s.work.runs * f } } : {}),
  ...(s.sources ? { sources: s.sources.map((x) => ({ ...x, times: x.times * f })) } : {}),
});

export function forward(world: World, until: number, onDecide?: (w: World, step: Step) => void, onEnd?: (w: World, step: Step, before: World) => void, seed?: Record<string, Step>, keep = true, core: Core = rank): Forward {
  const names = world.characters.map((c) => c.name).filter((n) => isOn(n, world));
  let w: World = { ...world, clock: { ...world.clock }, favors: undefined }; // the forward model ignores favors
  const free: Record<string, number> = Object.fromEntries(names.map((n) => [n, w.clock![n] ?? w.now]));
  const pending: Record<string, Step | undefined> = {};
  const attends: Record<string, { hours: number; events: Attended[] } | undefined> = {};
  const last: Record<string, Step | undefined> = { ...world.current };
  for (const [n, s] of Object.entries(seed ?? {})) if (n in free) { w.clock![n] = free[n]; pending[n] = last[n] = s; free[n] = finish(free[n], s.hours, w).end; }
  const played: Played[] = [];
  let steps = 0;
  const completed: Forward["completed"] = [];
  const due = new Map<string, number>(); // task 027: per sale target, when its merchant buys (sales)
  for (;;) {
    if (!names.length) break;
    let name = names[0];
    for (const n of names) if (free[n] < free[name]) name = n;
    const t = free[name];
    if (t >= until) break;
    if (pending[name]) {
      const before = new Set(w.achievements.filter(isDone).map((a) => a.code));
      // task 012: every running step as `current`, so what a step's fights drink leaves the others' reservations alone
      let prev: World = { ...w, current: { ...pending } };
      const at = attends[name];
      w = advance(prev, at ? { ...pending[name]!, hours: at.hours } : pending[name]!);
      onEnd?.(w, pending[name]!, prev);
      for (const e of at?.events ?? []) {
        const s = eventStep(name, e.code, e.actions, e.perKill, e.fare, e.party);
        if (!s) continue;
        prev = { ...w, current: { ...pending } };
        w = advance(prev, s);
        onEnd?.(w, s, prev);
      }
      for (const a of w.achievements) if (isDone(a) && !before.has(a.code)) completed.push({ code: a.code, points: a.points, at: t });
    }
    { // task 027: a sale on its merchant's calendar
      const was = w.achievements;
      w = sales(w, due, t);
      if (w.achievements !== was) for (const a of w.achievements) if (isDone(a) && !was.find((b) => b.code === a.code && isDone(b))) completed.push({ code: a.code, points: a.points, at: t });
    }
    const current = Object.fromEntries(names.map((n) => [n, n === name ? last[n] : pending[n]]));
    w = { ...w, now: t, current, clock: { ...w.clock, [name]: t } };
    // task 025, settled point 5: the planner buys a healing rune where it pays (consumables.ts runePays) — in play the
    // merchant interrupt's buy and equip (state/planner.ts runeCheck)
    if (runePays(w, name).pays) { const was = w.bankGold; w = runeBought(w, name); w = withSpent(w, was - w.bankGold); }
    // task 070 (B): the party's rune, bought once the bank frees its gold and banked — play's merchant interrupt goes ahead of its
    // wearer's step at once, so here at whoever's decision; one a decision, the second after it
    const pr = partyRune(w);
    if (pr) w = withSpent({ ...w, bankGold: w.bankGold - pr.price, bank: bankPlus(w.bank, new Map([[pr.code, 1]])) }, pr.price);
    const step = core(name, w).step;
    onDecide?.(w, step);
    // a party attends no event; task 107 (C.4): the farm's leader does (its members' shares wait to its end, as play's)
    const st = step.party && !step.party.farm ? { hours: step.hours, events: [] } : stretch(step.hours, sharesOf(name, w));
    const stocks = stocksOf(w); // task 080 (C): the events' stocks of this decision's World, the next one's pools
    w = wear(w, step);
    if (stocks || w.stocks) w = { ...w, stocks };
    steps++;
    if (keep) played.push(st.events.length ? { at: t, step, events: st.events } : { at: t, step });
    last[name] = pending[name] = step;
    attends[name] = st.events.length ? st : undefined;
    free[name] = finish(t, st.hours, w).end;
    // task 039c: a party's step pulls its other members — as play does (state/planner.ts joinParty), each one's running step is
    // cut where the party starts (what it did so far applied, pro rata), and its share of the party is its step, to the same end
    for (const pm of step.party?.members ?? []) {
      if (pm.name === name || !(pm.name in free)) continue;
      const s = pending[pm.name];
      if (s) {
        const t0 = w.clock?.[pm.name] ?? t, f = free[pm.name] <= t ? 1 : Math.max(0, Math.min(1, (t - t0) / Math.max(1, free[pm.name] - t0)));
        const part = partOf(s, f), prev: World = { ...w, current: { ...pending } };
        if (f > 0) { w = advance(prev, part); onEnd?.(w, part, prev); }
      }
      const ms: Step = { ...step, character: pm.name, key: step.key.replace(`@${name}#`, `@${pm.name}#`), wear: pm.wear, withdraw: pm.withdraw, toll: pm.toll };
      w = wear({ ...w, clock: { ...w.clock, [pm.name]: t } }, ms);
      if (keep) played.push({ at: t, step: ms });
      last[pm.name] = pending[pm.name] = ms;
      attends[pm.name] = undefined;
      free[pm.name] = free[name];
    }
  }
  return { world: w, played, steps, completed };
}

/**
 * The open achievements and what each waits for, fleet-wide (a gate counts as met when any character meets
 * it): unhandled, another layer, an event, a group, use, offerings, a level, gear (no admitted win, task 025, from the
 * bank), filler not reached, does not fit.
 */
export function waitingOf(world: World): { achievement: string; points: number; waits: string; why?: string }[] {
  const targets = targetsOf(world);
  const unhandled = unhandledOf(world);
  const top = (lane: Lane): number => Math.max(...world.characters.map((c) => levelOf(c, lane)));
  const calH = Math.max(0, (Date.parse(world.config.deadline) - world.now) / 3.6e6);
  const isEv = (g: Gate): boolean => g.kind === "event";
  /** Task 013, settled point 7: an event is waited for only when nobody can ever be a member or its calendar does not fit
   *  — an event objective's at its content, an event-only material's (a direct input or a leaf of a crafted one). */
  const evStuck = (ts: Target[]): boolean => !(world.config.events ?? 1) || ts.some((t) => {
    const w = eventWork(t);
    if (w && !(calendar(w.ev, w.actions, possibleMembers(w.ev, world, true), true).hours <= calH)) return true; // task 095 (E2): by its paid way too
    return (t.inputs ?? []).some((i) => {
      const leaves = i.source.kind === "craft" ? [...billOf(world, "", [[i.code, i.per * t.left]], undefined, false).leaves.values()] : [{ code: i.code, qty: i.per * t.left, gates: i.gates }];
      return leaves.some((l) => l.gates.some(isEv) && !(materialCal(l.code, l.qty, world).hours <= calH));
    });
  });
  const out: ReturnType<typeof waitingOf> = [];
  for (const a of world.achievements) {
    if (isDone(a)) continue;
    const u = unhandled.find((x) => x.achievement === a.code);
    if (u) { out.push({ achievement: a.code, points: a.points, waits: u.why.includes("raid") ? "a raid" : "unhandled", why: u.why }); continue; }
    const ts = targets.filter((t) => t.achievement === a.code);
    const sale = saleOf(ts, world);
    // task 012: a material made by another craft adds the gates of its bill (a craft gated at a level, settled point 8)
    const chain = (t: (typeof ts)[number]): Gate[] => (t.inputs ?? []).flatMap((i) => (i.source.kind === "craft" ? [...billOf(world, "", [[i.code, i.per * t.left]], undefined, false).leaves.values()].flatMap((l) => l.gates) : i.gates));
    const gs = ts.flatMap((t) => [...t.gates, ...chain(t)]).filter((g) => !world.characters.some((c) => met(g, c, world)));
    const has = (k: string): boolean => gs.some((g) => g.kind === k);
    // a gathering or crafting level nobody has an XP source on the way to
    const noRoad = gs.some((g) => g.kind === "level" && g.lane !== "combat" && g.level > top(g.lane) && !world.characters.some((c) => Number.isFinite(hoursToLevel(g.lane, levelOf(c, g.lane), g.level, world, c))));
    // Section 2: a combat gate nobody can price (no safe XP monster on the way) and a win nobody reaches within ten
    // levels wait for gear, not for a level.
    const combatGear = gs.some((g) =>
      (g.kind === "level" && g.lane === "combat" && g.level > top("combat") && !world.characters.some((c) => Number.isFinite(hoursToLevel("combat", c.level, g.level, world, c))))
      || (g.kind === "win" && !world.characters.some((c) => winLevel(c, world, g.monster) != null)));
    // task 020: a win the planner's potions make (consumables.ts potionSet, at the chain's price) waits for their stock, not gear
    const potions = combatGear && !!(world.config.consumables ?? 1) && gs.some((g) => g.kind === "win" && world.characters.some((c) => isOn(c.name, world) && !!potionSet(c, world, g.monster)));
    // task 017, settled points 4 and 11: a fare the gold budget cannot pay, coins the bank is short of
    const fare = has("layer") ? gs.map((g) => (g.kind === "layer" ? fareShort(world, g.type, g.code) : undefined)).find((s) => s != null && s > 0) : undefined;
    const coins = ts.flatMap((t) => (t.work.kind === "craft" || t.work.kind === "buy" ? billOf(world, "", (t.inputs ?? []).map((i): [string, number] => [i.code, i.per * t.left]), undefined, false).out : [])).find((o) => o.startsWith("tasks coins:"));
    // task 118 (E): a stage's purchase that waits — no merchant comes in the model; its `max` or `gold` in play
    const named = namedFor(world, a.code), bought = named && namedBuys(world).out.find((o) => Object.keys(named).some((c) => o.startsWith(`${itemName(c)}: `)));
    // task 094 (B): a place behind an achievement the account has not done waits for it, whatever else stands in the way
    const ach = gs.find((g) => g.kind === "achievement");
    // task 103: an event behind a fare whose paid way has members (the island's) waits for its spawn, not for the layer
    const eg = gs.find((g) => g.kind === "event"), ev = eg?.kind === "event" ? eventOf(eg.code) : undefined;
    const paidEv = ev && fareTiles(ev).length && possibleMembers(ev, world, true).length ? ev : undefined;
    const o = a.objectives[0];
    // task 094 (A): no gate stands — it does not fit only where nobody that is on does its work by the deadline, else it is in reach
    const fits = (): boolean => world.characters.some((c) => isOn(c.name, world) && achHours(a.code, c.name, world) <= calH);
    const waits =
      ach?.kind === "achievement" ? achWaits(ach.code, world)
      // task 096 (A): the bank pays it and the day's ceiling does not — the waiting list says so
      : fare != null ? offOrder(world, "fares") ?? (has("layer") && dayCap(world) && !gs.some((g) => g.kind === "layer" && (fareShort(unbound(world), g.type, g.code) ?? 0) > 0) ? dayLine(world) : `gold: ${Math.ceil(fare)} short for the fare`)
      : paidEv ? (evStuck(ts) ? "an event" : `waits for ${paidEv.name} (a spawn every ~${Math.round(gapSec(paidEv) / 3600)} h; ${o?.progress ?? 0} of ${o?.total ?? "?"})`)
      : has("layer") ? "another layer" : has("event") && evStuck(ts) ? "an event" : has("raid") ? "a raid" : has("group") ? "a group"
      : coins ? coins
      : bought ? "the stage's purchase"
      : ts.some((t) => t.work.kind === "use") ? "use" : ts.every((t) => t.work.kind === "favor") ? "offerings"
      // task 027: a sale — its item hunted (supply.ts huntStop), then the merchant's next spawn
      : sale ? sale.waits
      : potions ? "potions (an admitted win once they are made)"
      : combatGear ? "gear (no admitted win within ten levels)"
      : noRoad ? "a level with no XP source on the way"
      : gs.some((g) => g.kind === "level" && g.level > top(g.lane)) || has("win") ? "a level"
      : ts.some((t) => t.filler) ? "filler not reached" : fits() ? "in reach" : "does not fit";
    out.push({ achievement: a.code, points: a.points, waits, ...(sale && waits === sale.waits ? { why: sale.why } : bought && waits === "the stage's purchase" ? { why: bought } : {}) });
  }
  return out;
}

/** Task 027: what an open sale waits for — its item in the bank (the merchant's next spawn), hunted (kills of the stop), or
 *  a hunt that stopped. */
function saleOf(ts: Target[], world: World): { waits: string; why: string } | undefined {
  const t = ts.length && ts.every((x) => x.work.kind === "sell") ? ts.find((x) => x.inputs?.length) : undefined;
  if (!t || t.work.kind !== "sell") return ts.length && ts.every((x) => x.work.kind === "sell") ? { waits: "a sale (no source for its item)", why: "" } : undefined;
  const code = t.work.code, name = itemName(code), merchant = `the ${t.gates.find((g) => g.kind === "event")?.code.replace(/_/g, " ") ?? "merchant"} (every ~${Math.round(saleWait(t))} h)`;
  const have = world.bank.find((b) => b.code === code)?.quantity ?? 0, kills = Math.round(world.hunted?.[code] ?? 0), stop = Math.round(huntStop(t));
  return have >= 1 - 1e-6 ? { waits: "a sale: the merchant", why: `${name} in the bank; ${merchant} buys it` }
    : kills >= stop ? { waits: "a sale: the hunt stopped", why: `no ${name} in ${kills} kills (the stop: ${stop}, 95% sure)` }
    : { waits: "a sale: its item is hunted", why: `${name}: ${kills} of at most ${stop} kills, then ${merchant}` };
}
