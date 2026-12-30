// A step → today's queue items (design C.1): at most four, none infinite, ids `pl:<step.key>:<i>`. Pure.

import { item, resource as resourceOf } from "../../catalog";
import { perOf } from "./cost";
import type { Character } from "../../types/api";
import type { GearJob } from "../types";
import type { QueueItem, QueueItemInput } from "../queue";
import type { Step, Work } from "./types";

const jobOf = (w: Work): GearJob =>
  w.kind === "kill" ? { kind: "fight", monster: w.monster }
  : w.kind === "gather" ? { kind: "gather", skill: resourceOf(w.resource)?.skill ?? "" }
  : w.kind === "train" ? { kind: "craft", skill: w.lane }
  : w.kind === "craft" ? { kind: "craft", skill: item(w.code)?.craft?.skill }
  : { kind: "none" };

/** The field item of a kill or a gather work, `times` actions. Task 014: a planner's fight item carries `take`, the
 *  consumables its step planned (none: {}) — the plan is their one writer. */
const fieldItem = (w: Work, times: number, take: Record<string, number> = {}, wear?: Record<string, string>, toll?: Record<string, number>): QueueItemInput =>
  w.kind === "kill" ? { kind: "fight", monster: w.monster, times, done: 0, gear: true, take, ...(wear ? { wear } : {}) }
  : w.kind === "gather" ? { kind: "gather", code: w.drop, resource: w.resource, times, done: 0, gear: true, ...(toll ? { take: toll } : {}) }
  : (() => { throw new Error(`no field item for ${w.kind}`); })();

/** Task 017, settled point 6: what a toll takes along — the fares (`gold`), the keys and the carried item. */
const tollTake = (step: Step): Record<string, number> | undefined => {
  const t = step.toll;
  if (!t?.via.length) return undefined;
  const out: Record<string, number> = { ...t.keys, ...t.carried };
  if (t.gold) out.gold = t.gold;
  return out;
};

/** The queue items of a step for its character. */
export function itemsOf(step: Step, ch: Character): QueueItem[] {
  if (step.character !== ch.name) throw new Error(`step ${step.key} is not ${ch.name}'s`);
  const w = step.work;
  // task 017, settled point 13: a kill step's reset and fight item wear the set the step planned (`wear`)
  const wear = w.kind === "kill" && step.wear && Object.keys(step.wear).length ? step.wear : undefined;
  // task 065 (B): and leaves a worker's pieces handed to a fighter in the bank (`off`)
  const reset = (x: Work): QueueItemInput => ({ kind: "gear", job: jobOf(x), reset: true, ...(wear && x === w ? { wear } : {}), ...(step.off?.length ? { off: step.off } : {}) });
  const sources = (step.sources ?? []).map((s) => fieldItem(s.work, s.times));
  let out: QueueItemInput[];
  // Task 009: a supply step (src:, mat:, gear:) is [gear reset, the field item or the craft, deposit-all] — what it
  // makes is in the bank when it ends; a src: step's units are actions. The craft item takes its materials from the
  // bank. A mat: step that is a trade (hard leather for cowhide) is [withdraw the currency, buy, deposit-all].
  const supply = step.as === "supply";
  // task 027d: the visit to the tasks master, before the work or after the fights (its coins banked by the deposit or the reset)
  const visit = (at: "start" | "end"): QueueItemInput[] => (step.visit?.at === at ? [{ kind: "task-visit", done: 0, ...(step.visit.cancel ? { cancel: step.visit.cancel } : {}) }] : []);
  switch (w.kind) {
    case "kill": case "gather":
      // task 039c: a party's step — the reset into its set with its food and key, the party's fight item (the leader fights
      // with `participants`; every member's item carries the party), and the members bank at its end
      if (step.party && w.kind === "kill") {
        const p = step.party;
        // task 071 (B): a raid's fight item has no count — it lasts to the window's end (state/queue.ts runParty)
        out = [reset(w), { ...fieldItem(w, p.raid ? 0 : step.units, step.withdraw, wear), party: { key: p.key, leader: p.leader, members: p.members.map((m) => m.name), p: p.p, turns: p.turns, ...(p.raid ? { raid: p.raid } : {}), ...(p.farm ? { farm: true } : {}), ...(p.members.some((m) => m.use) ? { use: Object.fromEntries(p.members.filter((m) => m.use).map((m) => [m.name, m.use!])) } : {}) } } as QueueItemInput, { kind: "deposit-all" }];
        break;
      }
      // task 017: a fight item's take is the step's withdraw (its consumables and its toll); a gather item's, its toll
      const field = fieldItem(w, supply ? step.units : Math.max(1, Math.ceil(step.units * perOf(w) - 1e-9)), step.withdraw, wear, tollTake(step));
      out = [...visit("start"), reset(w), step.stay ? ({ ...field, stay: true } as QueueItemInput) : field, ...visit("end"), ...(supply ? [{ kind: "deposit-all" } as const] : [])]; // task 130 (A): a belt's stay
      break;
    case "craft": {
      // task 041: a cut step — each product's whole batches from the bank (the craft item withdraws a bagful at a time and
      // banks what it made between them), what is left banked; no reset, as the tidy's (a bank nearly full)
      // task 063 (B): a bag step likewise — the craft from the bag (nothing to withdraw), its product banked
      if (step.as === "cut" || step.as === "bag") {
        out = [...Object.entries(w.codes ?? { [w.code]: step.units }).map(([code, quantity]): QueueItemInput => ({ kind: "craft", code, quantity, done: 0 })), { kind: "deposit-all" }];
        break;
      }
      if (supply) {
        out = [reset(w), { kind: "craft", code: w.code, quantity: step.units, done: 0 }, { kind: "deposit-all" }];
        break;
      }
      const tail: QueueItemInput[] = [...sources, { kind: "craft", code: w.code, quantity: step.units, done: 0 }];
      out = tail.length < 4 ? [reset(step.sources?.[0]?.work ?? w), ...tail] : tail;
      break;
    }
    case "buy": {
      // task 032: a Grand Exchange purchase — the bag emptied, the purchase at the exchange, the goods and any gold banked
      // task 089 (A.6): a bid — ours taken back (`cancel`), then placed at `price` (0: the cancel alone); the gold back banked
      if (w.bid) {
        out = [{ kind: "deposit-all" }, { kind: "ge-bid", code: w.code, quantity: w.price ? step.units : 0, price: w.price, max: w.max ?? w.price, ...(w.cancel ? { cancel: w.cancel } : {}), why: step.why.replace(/^.*?supply: /, "").slice(0, 300) }, { kind: "deposit-all" }]; // spends: a wearable's bid, a material's bid
        break;
      }
      if (w.order) {
        out = [{ kind: "deposit-all" }, { kind: "ge-buy", code: w.code, quantity: step.units, order: w.order, price: w.price, ...(w.ref != null ? { ref: w.ref } : {}), ...(w.raid ? { raid: true as const } : {}) }, { kind: "deposit-all" }]; // spends: a wearable on the exchange, a material on the exchange, a stage's buy, a potion on the exchange
        break;
      }
      // task 133 (B): a trader behind a paid way (the island's boat: a fare in gold alone, decide.ts goldToll) — its fare into the pocket
      // first, after a source's reset
      const fare: QueueItemInput[] = step.toll?.gold ? [{ kind: "withdraw", code: "gold", quantity: step.toll.gold }] : [];
      if (supply) { // a trade for a material: withdraw the currency, buy, bank what was bought
        out = [...fare, { kind: "withdraw", code: w.currency, quantity: w.price * step.units }, { kind: "buy", code: w.code, quantity: step.units, npc: w.npc }, { kind: "deposit-all" }]; // spends: no gold (a trade's currency: supply.ts tradeOf, targets.ts, star.ts)
        break;
      }
      const tail: QueueItemInput[] = [...fare, ...sources, { kind: "withdraw", code: w.currency, quantity: w.price * step.units }, { kind: "buy", code: w.code, quantity: step.units, npc: w.npc }]; // spends: no gold (a trade's currency)
      out = sources.length === 1 ? [reset(step.sources![0].work), ...tail] : tail;
      break;
    }
    case "sell": { // task 100: an offer — the units withdrawn, sold at the exchange (into buy orders, then a sell order), the gold banked
      if (w.npc !== "grand_exchange") throw new Error(`a ${w.kind} step has no queue items`);
      const why = step.why.replace(/^.*?supply: /, "").slice(0, 300);
      // task 102 (D): a stale order of ours taken back first and its units banked, then the new order — four items, so no deposit after
      // it: a fill's gold waits in the pocket for the next step's (the pocket's sweep)
      const back: QueueItemInput[] = w.cancel ? [{ kind: "ge-sell", code: w.code, quantity: 0, min: w.min ?? 1, price: 0, done: 0, cancel: w.cancel, why }, { kind: "deposit-all" }] : [];
      out = [{ kind: "deposit-all" }, ...back, { kind: "ge-sell", code: w.code, quantity: step.units, min: w.min ?? 1, price: w.price ?? 0, ...(w.ref != null ? { ref: w.ref } : {}), ...(w.under != null ? { under: w.under } : {}), done: 0, why }, ...(w.cancel ? [] : [{ kind: "deposit-all" } as const])];
      break;
    }
    case "task": // task 027d: a supply step of a task is its visit alone (src:tasks_coin with no task to work)
      // task 129 (A): an items step — the bag emptied, the items tasks worked from the bank, what is left banked
      if (w.items) { out = [{ kind: "deposit-all" }, { kind: "task-bank", times: step.units, done: 0, fill: { ...w.items.fill }, coins: w.items.coins, ...(w.items.cancel ? { cancel: w.items.cancel } : {}), ...(w.items.make && Object.keys(w.items.make).length ? { make: { ...w.items.make } } : {}) }, { kind: "deposit-all" }]; break; }
      out = [...visit("start"), ...(supply ? [] : [{ kind: "task-loop", master: "monsters", times: step.units, done: 0, gear: true } as const])];
      break;
    case "train": // task 029: `runs` of the recipe the step's picker named (train.ts), within its level
      out = [reset(w), { kind: "train", skill: w.lane, toLevel: 0, levels: 1, gear: true, ...(w.code && w.runs ? { code: w.code, runs: w.runs, done: 0 } : {}), ...(w.bank ? { bank: true } : {}), ...(w.fleet?.length ? { fleet: w.fleet } : {}), ...(w.xph ? { xph: w.xph } : {}), ...(w.listed ? { listed: true } : {}), ...(w.keep ? { keep: w.keep } : {}) }];
      break;
    case "recycle": {
      // task 015, settled point 4: a tidy step — every copy of each code recycled (the item withdraws them a bagful at a
      // time), what came back banked. No reset: a craft job's reset strips the worn set into a bank that is nearly full,
      // and its wisdom pick can be the very piece to recycle (copper boots: wisdom 10).
      const codes = Object.entries(w.codes ?? {});
      const skill = item(codes[0]?.[0] ?? "")?.craft?.skill;
      if (!codes.length || !skill) throw new Error(`a recycle step ${step.key} has no codes`);
      out = [...codes.map(([code, quantity]): QueueItemInput => ({ kind: "recycle", code, quantity, done: 0, skill })), { kind: "deposit-all" }];
      break;
    }
    case "use": // task 137 (B): a teleport's potions used one a call, a bagful at a time (the item withdraws them); the hero stays at its last landing
      out = [{ kind: "use", code: w.code, quantity: step.units, done: 0 }];
      break;
    case "delete": // task 063 (E): every banked copy of each marked code, a bagful at a time (the item withdraws and deletes)
      out = Object.entries(w.codes).map(([code, quantity]): QueueItemInput => ({ kind: "delete", code, quantity, done: 0 }));
      break;
    default:
      throw new Error(`a ${w.kind} step has no queue items`);
  }
  if (out.length > 4) throw new Error(`step ${step.key} needs ${out.length} items`);
  return out.map((it, i) => ({ ...it, id: `pl:${step.key}:${i}` }) as QueueItem);
}
