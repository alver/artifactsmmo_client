// Bank-centric job gear — the bank is the single source of truth for equipment.
//
// jobGear() maps a job (fight a monster / gather a skill / craft) to the best
// gear set available RIGHT NOW in bank ∪ inventory ∪ equipped: fights go
// through the combat BIS solver; gather/craft jobs use a per-slot argmax over
// the non-combat effects (tool cooldown reduction, prospecting = drop chance,
// wisdom = XP). nextGearAction() is the stateless differ that turns "worn vs
// desired" into the ONE next swap action — re-derived from live state every
// tick, so it is reload-idempotent and self-heals when two characters race the
// same bank item. Utility slots are managed only when a desired map names them:
// fight sets do (the BIS solver picks potions from owned stock; the differ
// equips stacks and re-fills an emptied slot from the bank), gather/craft sets
// leave them alone (a reset strips them). The bag slot is always "best bag
// owned", never job-dependent, and is swapped last (capacity shrink is only
// safe with a light inventory at the bank).
//
// Pure module: catalog lookups only — no signals, no API.

import { catalog, item, tileAt } from "../catalog";
import { MIN_WIN, bestInSlot, canEquip, fightSig, killSeconds, lossSeconds, winSeconds } from "./bis";
import { brewablePotions } from "./consumables";
import { potionPriceOf } from "./xp";
import { GEAR_SLOTS, SLOTS_FOR_TYPE, slotCode, slotQuantity } from "../types/api";
import type { BankItem, Character, GearSlot } from "../types/api";
import type { Item } from "../types/catalog";
import type { GearJob, GearRecommendation } from "./types";
import type { FightForecast } from "../sim/combat";

/** The always-managed slots. Utility slots join only when a desired map names them (fight sets). */
export const MANAGED_SLOTS: GearSlot[] = GEAR_SLOTS.filter((s) => !s.startsWith("utility"));

/** Max stack a utility slot holds (the game 484-rejects more). */
const UTILITY_STACK = 100;

const isUtility = (g: GearSlot): boolean => g.startsWith("utility");

/**
 * Artifacts pinned to the hero: once owned, every job set includes one and no
 * swap or bank reset ever removes a worn copy (universal xp/drop/hp boosters
 * that are useful on EVERY job, so cycling them through the bank is pure
 * waste). Spare copies still belong in the bank. lost_world_map (wisdom +100,
 * Lv 20) is bought from the Nomadic Merchant event, one per character.
 */
export const PINNED_ARTIFACTS = new Set(["novice_guide", "lost_world_map"]);
/** Task 025, settled point 5: the rune the plan wears and buys; worn, no swap or reset takes it off (nextGearAction). */
export const PINNED_RUNE = "healing_rune";
/** An artifact a fight's solve picks for its stats (the Life Crystal, a totem), none of the pinned: worn from the bank and back as gear
 *  is — the wisdom and drop ones stay on whoever wears them. */
export const combatArtifact = (code: string | undefined): boolean => !!code && item(code)?.type === "artifact" && !PINNED_ARTIFACTS.has(code) && !!fightSig([code]);

/** Task 065 (B): a reset's set with `off` left out — a slot that would wear such a code, or that the set leaves alone while
 *  the character wears one, is stripped (the reset banks it; the job's own solve may keep a prospecting piece). */
export function withOff(ch: Character, desired: Partial<Record<GearSlot, string>>, off?: string[]): Partial<Record<GearSlot, string>> {
  if (!off?.length) return desired;
  const out = { ...desired };
  for (const g of GEAR_SLOTS) if (off.includes(out[g] ?? slotCode(ch, g))) out[g] = "";
  return out;
}

/** Every gear slot mapped to "" — the desired map for a full strip. */
export function stripAllMap(): Partial<Record<GearSlot, string>> {
  const out: Partial<Record<GearSlot, string>> = {};
  for (const g of GEAR_SLOTS) out[g] = "";
  return out;
}

/** Underlay that adds utility-slot strips to a reset whose desired map doesn't
 *  name them (gather/craft sets) — merge UNDER desired so a fight set's potion
 *  picks win: `{ ...RESET_UTILITY_STRIP, ...desired }`. */
export const RESET_UTILITY_STRIP: Partial<Record<GearSlot, string>> = { utility1: "", utility2: "" };

const layerOf = (ch: Character): string => (ch as { layer?: string }).layer ?? "overworld";

export const effectValue = (it: Item, code: string): number => {
  let v = 0;
  for (const e of it.effects ?? []) if (e.code === code) v += e.value;
  return v;
};

/** Everything the character can draw on: inventory + bank + worn gear, by count. */
export function ownedQtyOf(ch: Character, bank: BankItem[]): Map<string, number> {
  const q = new Map<string, number>();
  const add = (code: string, n: number) => {
    if (code && n > 0) q.set(code, (q.get(code) ?? 0) + n);
  };
  for (const s of ch.inventory ?? []) add(s.code, s.quantity);
  for (const b of bank) add(b.code, b.quantity);
  for (const s of MANAGED_SLOTS) add(slotCode(ch, s), 1);
  for (const s of ["utility1", "utility2"] as const) add(slotCode(ch, s), slotQuantity(ch, s) || 1);
  return q;
}

/** Best owned bag by inventory_space; ties keep the worn one. Never "" while a bag is worn. Task 044 (A.1): every set's bag —
 *  the planner's kill step's too (planner/wears.ts kitOf, on its pool). */
export function bestBag(ch: Character, qty: Map<string, number>): string {
  const worn = slotCode(ch, "bag");
  const wornIt = worn ? item(worn) : undefined;
  let best = worn;
  // An unknown worn bag (catalog gap) is never replaced — Infinity keeps it.
  let bestVal = worn ? (wornIt ? effectValue(wornIt, "inventory_space") : Infinity) : -1;
  for (const code of qty.keys()) {
    const it = item(code);
    if (!it || it.type !== "bag" || !canEquip(ch, it)) continue;
    const v = effectValue(it, "inventory_space");
    if (v > bestVal) {
      best = code;
      bestVal = v;
    }
  }
  return best;
}

/**
 * Task 044 (B.2): the artifact slots chosen by the job, all three named ("" strips). The pinned ones first (owned, wearable),
 * then `first` (a fight set's combat artifacts), then by the job: a fight — wisdom, then prospecting (the pearl before the doll,
 * which does nothing there); a gather — drops, a cooldown cut as 100 PP a 10% (task 2026-11: the doll), the cut first on a tie;
 * a craft — wisdom and the cut. An artifact worth nothing to the job stays only where it is worn (no swap for nothing), but a combat
 * one goes back to the bank for whoever fights next. Distinct
 * (the game's 485); a chosen code worn keeps its slot, the others fill the rest in order — so a worn pinned one is never
 * displaced (nextGearAction drops a slot whose pinned artifact a set would replace). It replaces the pin overlay, which wrote a
 * worn pinned code over the job's pick in its slot (a second copy: novice_guide twice in the executor's fight sets).
 */
export function artifactsFor(ch: Character, qty: Map<string, number>, kind: "fight" | "gather" | "craft", toolEffect = "", first: string[] = [], unpin = false): Partial<Record<GearSlot, string>> {
  const worn = new Set(ARTIFACT_GROUP.map((g) => slotCode(ch, g)).filter(Boolean));
  // task 142 (A, B): `unpin` — a job whose XP the stage does not ask: no pin, no wisdom tier, and a worn wisdom artifact worth nothing leaves
  const pin = (c: string): boolean => !unpin && PINNED_ARTIFACTS.has(c);
  const score = (it: Item): number => {
    const w = unpin ? 0 : effectValue(it, "wisdom"), p = effectValue(it, "prospecting"), fast = toolEffect ? -effectValue(it, toolEffect) : 0;
    return kind === "fight" ? w * 1e3 + p : kind === "gather" ? (p + 10 * fast) * 1e6 + w : w + fast;
  };
  // an unasked fight wears neither wisdom artifact: the guide's 25 HP would move the fight outside the verdict (task 142's review)
  const cands = [...qty.keys()].filter((c) => (qty.get(c) ?? 0) > 0 && !(unpin && kind === "fight" && PINNED_ARTIFACTS.has(c))).map((c) => item(c)).filter((it): it is Item => !!it && it.type === "artifact" && canEquip(ch, it));
  const rank = (it: Item): number => (pin(it.code) ? 0 : first.includes(it.code) ? 1 : score(it) > 0 ? 2 : worn.has(it.code) && !combatArtifact(it.code) && !(unpin && PINNED_ARTIFACTS.has(it.code)) ? 3 : 4);
  const fast = (it: Item): number => (toolEffect ? -effectValue(it, toolEffect) : 0);
  const chosen = cands.filter((it) => rank(it) < 4)
    .sort((a, b) => rank(a) - rank(b) || score(b) - score(a) || fast(b) - fast(a) || b.level - a.level || Number(worn.has(b.code)) - Number(worn.has(a.code)) || a.code.localeCompare(b.code))
    .slice(0, ARTIFACT_GROUP.length).map((it) => it.code);
  const out: Partial<Record<GearSlot, string>> = {};
  for (const g of ARTIFACT_GROUP) if (chosen.includes(slotCode(ch, g))) out[g] = slotCode(ch, g);
  const rest = chosen.filter((c) => !Object.values(out).includes(c));
  for (const g of ARTIFACT_GROUP) if (out[g] === undefined) out[g] = rest.shift() ?? "";
  return out;
}

/** A BIS recommendation as a full desired slot map: utilities included ("" strips), the artifacts by the fight (task 044) +
 *  the bag rule applied. */
export function jobSetFromRecommendation(ch: Character, bank: BankItem[], rec: GearRecommendation, unpin = false): Partial<Record<GearSlot, string>> {
  const out: Partial<Record<GearSlot, string>> = {};
  const qty = ownedQtyOf(ch, bank);
  for (const g of GEAR_SLOTS) out[g] = rec.slots[g] ?? "";
  // the solve's combat artifacts stay first (its verdict counts them); its others are the fight's order's to choose
  Object.assign(out, artifactsFor(ch, qty, "fight", "", ARTIFACT_GROUP.map((g) => rec.slots[g] ?? "").filter((c) => c && fightSig([c])), unpin));
  out.bag = bestBag(ch, qty);
  return out;
}

/** Whether some set owned right now (bank ∪ bag ∪ worn) wins vs the monster — the reset's own BIS solve. */
export function canWinWithOwned(ch: Character, bank: BankItem[], monster: string): boolean {
  return !!ownedFightForecast(ch, bank, monster)?.win;
}
/** The forecast of the best set owned right now vs the monster (undefined = no set at all). */
export function ownedFightForecast(ch: Character, bank: BankItem[], monster: string): FightForecast | undefined {
  return ownedFightRec(ch, bank, monster)?.forecast;
}
/** The best set owned right now vs the monster, with its win rate p (task 025: admitted at `minWin`, the executor's floor). */
export function ownedFightRec(ch: Character, bank: BankItem[], monster: string, minWin = MIN_WIN, unpin = false): GearRecommendation | undefined {
  const qty = ownedQtyOf(ch, bank);
  if (unpin) for (const c of PINNED_ARTIFACTS) qty.delete(c); // task 142 (A): the three slots searched without the wisdom artifacts
  return bestInSlot(ch, monster, { owned: new Set(qty.keys()), ownedQty: qty, includeCraftable: false, potionPrice: potionPrice(bank), minWin })[0];
}

const wayInMemo = new WeakMap<object, Set<string>>();
/** Task 125 (A.2): the items a conditional transition asks carried (`has_item`, "inventory or equipped": the Cultist Cloak at Rosenblood's
 *  door) — a way in, which a gather's or a craft's set gives back to the bank where another piece does as well. */
export function wayIns(): Set<string> {
  const maps = catalog().maps;
  let s = wayInMemo.get(maps);
  if (!s) wayInMemo.set(maps, (s = new Set(maps.flatMap((m) => (m.interactions?.transition?.conditions ?? []).filter((k) => k.operator === "has_item").map((k) => k.code)))));
  return s;
}
/** Task 012: the price of a potion a fight drinks in the executor's solves — xp.ts potionPriceOf over the bank given
 *  (an ingredient it holds for 100 runs is free), as the planner's core prices it. */
const potionPrice = (bank: BankItem[]): ((code: string) => number) =>
  potionPriceOf((c) => bank.reduce((t, b) => t + (b.code === c ? b.quantity : 0), 0)).price;
/** Task 023: a forecast fight's seconds as the executor prices it (bis.ts killSeconds: the fight, the rest back to full,
 *  its potions at the bank's price) — a train loop's hunt resting between fights. */
export const fightSeconds = (f: FightForecast, bank: BankItem[]): number => killSeconds(f, potionPrice(bank));
/** Task 025: a fight's expected seconds a win as the executor prices it — a won attempt (fightSeconds) and a lost one (the
 *  fight, its potions, the rest from 1 HP; the executor knows no way back: shortcut, it is the planner's to price) at p. */
export const fightWinSeconds = (f: FightForecast, p: number, bank: BankItem[]): number => winSeconds(killSeconds(f, potionPrice(bank)), lossSeconds(f, potionPrice(bank)), p);

/**
 * The best gear set for a job from what is owned right now (bank ∪ inventory ∪
 * equipped — nothing is crafted here). Absent slots in the result are
 * unmanaged; "" means "strip this slot to the bank". Fights always get a set —
 * the solver falls back to the best-effort (longest-surviving) set when
 * nothing owned can win; whether to fight is the runner's forecast gate's
 * call. `undefined` = no set at all (unknown monster / job "none") — callers
 * keep the current gear.
 */
export function jobGear(ch: Character, bank: BankItem[], job: GearJob, planned?: Record<string, number>, unpin = false): Partial<Record<GearSlot, string>> | undefined {
  if (job.kind === "none") return undefined;
  const qty = ownedQtyOf(ch, bank);
  // task 142 (A): where the job's XP is not asked a fight's solve searches the three slots without the wisdom artifacts
  if (unpin && job.kind === "fight") for (const c of PINNED_ARTIFACTS) qty.delete(c);

  if (job.kind === "fight" && planned) {
    // Task 014, settled point 1: a step the planner owns counts as potions only the ones it planned (the fight item's `take`), free —
    // they are its stock — never a brewable one; its reset puts exactly those into the utility slots.
    for (const c of [...qty.keys()]) if (item(c)?.type === "utility" && !(c in planned)) qty.delete(c);
    const rec = bestInSlot(ch, job.monster, { owned: new Set(qty.keys()), ownedQty: qty, includeCraftable: false, potionPrice: () => 0 })[0];
    if (!rec) return undefined;
    const set = jobSetFromRecommendation(ch, bank, rec, unpin);
    const pots = Object.keys(planned).filter((c) => item(c)?.type === "utility").sort();
    set.utility1 = pots[0] ?? "";
    set.utility2 = pots[1] ?? "";
    return set;
  }

  if (job.kind === "fight") {
    // Utilities are IN the search: the solver may pick owned potion stacks
    // (restore healing / fight-start boosts) and the differ equips + refills
    // them, so the forecast counting them stays honest — fightRound's live
    // gate sees the worn stacks via currentFighter. ownedQty lets the ring
    // pair use two copies of the same ring.
    const price = potionPrice(bank);
    const opts = { owned: new Set(qty.keys()), ownedQty: qty, includeCraftable: false, potionPrice: price };
    const rec = bestInSlot(ch, job.monster, opts)[0];
    // Brewing escalation: potions the character could BREW (alchemy skill +
    // ingredients stocked or gatherable) join the search as extra candidates,
    // adopted only when they MATERIALLY beat the owned-only set — a win-flip,
    // a safe-flip, or a faster kill (fight + rest seconds). The solver's
    // fills-a-slot tiebreak alone must never send anyone on a brewing
    // expedition; a potion that never fires in the forecast saves 0 s and is
    // never adopted.
    // provisionPotions (exec.ts) produces what the differ can't find.
    const brews = brewablePotions(ch, bank);
    if (brews.length) {
      const recB = bestInSlot(ch, job.monster, { ...opts, extraCandidates: brews })[0];
      if (
        recB &&
        rec &&
        ((recB.forecast.win && !rec.forecast.win) ||
          (recB.p >= MIN_WIN && rec.p < MIN_WIN) ||
          (recB.forecast.win && killSeconds(recB.forecast, price) < killSeconds(rec.forecast, price)))
      ) {
        return jobSetFromRecommendation(ch, bank, recB, unpin);
      }
    }
    return rec ? jobSetFromRecommendation(ch, bank, rec, unpin) : undefined;
  }

  // Gather/craft: per-slot argmax. Gathering wants drops first, XP second;
  // crafting only gains from wisdom. Score 0 ⇒ the slot is stripped (combat
  // gear goes back to the bank for whoever fights next).
  const toolEffect = job.kind === "gather" ? `${job.skill}_gathering` : job.kind === "craft" && job.skill ? `${job.skill}_crafting` : "";
  const score = (it: Item): number => {
    const w = effectValue(it, "wisdom");
    const p = effectValue(it, "prospecting");
    // Cooldown cut on a non-tool slot (altar_doll: −10%): 10% faster gathering ≈ 100 PP; a craft's ~5 s only tiebreaks.
    const fast = toolEffect ? -effectValue(it, toolEffect) : 0;
    return job.kind === "gather" ? (p + 10 * fast) * 1e6 + w : w + fast;
  };

  const bySlot = new Map<GearSlot, { code: string; s: number }[]>();
  for (const code of qty.keys()) {
    const it = item(code);
    if (!it) continue;
    const slots = SLOTS_FOR_TYPE[it.type];
    if (!slots || it.type === "utility" || it.type === "bag") continue;
    if (!canEquip(ch, it)) continue;
    const s = score(it);
    if (s <= 0) continue;
    for (const g of slots) {
      if (!bySlot.has(g)) bySlot.set(g, []);
      bySlot.get(g)!.push({ code, s });
    }
  }

  // Tool: the weapon slot is scored by time reduction instead (tools carry a
  // negative `<skill>_gathering` / `<skill>_crafting` effect; most negative =
  // fastest). Deterministic ties (highest item level — best in class — then
  // worn, then code) — map order moves with the swap's own actions and must
  // never decide the winner.
  let tool = "";
  if (toolEffect) {
    const wornWeapon = slotCode(ch, "weapon");
    const lvl = (code: string): number => item(code)?.level ?? 0;
    let bestVal = 0;
    for (const code of [...qty.keys()].sort((a, b) => lvl(b) - lvl(a) || (a === wornWeapon ? -1 : b === wornWeapon ? 1 : 0) || a.localeCompare(b))) {
      const it = item(code);
      if (!it || it.subtype !== "tool" || !canEquip(ch, it)) continue;
      const v = -effectValue(it, toolEffect);
      if (v > bestVal) {
        bestVal = v;
        tool = code;
      }
    }
  }

  const remaining = new Map(qty);
  const take = (code: string): void => {
    remaining.set(code, (remaining.get(code) ?? 0) - 1);
  };
  // The artifacts (distinct: the game's 485) are artifactsFor's, below. Task 125 (A.2): of equal scores a way-in item (the cloak) last
  const ways = wayIns(), way = (c: string): number => (ways.has(c) ? 1 : 0);
  const pick = (g: GearSlot): string => {
    const worn = slotCode(ch, g);
    // Score, then a way-in item last, then best-in-class (item level), then
    // worn, then code — the fight evaluator's tie order.
    const top = (bySlot.get(g) ?? [])
      .filter((c) => (remaining.get(c.code) ?? 0) > 0)
      .sort((a, b) => b.s - a.s || way(a.code) - way(b.code) || (item(b.code)?.level ?? 0) - (item(a.code)?.level ?? 0) || (b.code === worn ? 1 : 0) - (a.code === worn ? 1 : 0) || a.code.localeCompare(b.code))[0];
    if (!top) return "";
    take(top.code);
    return top.code;
  };

  const desired: Partial<Record<GearSlot, string>> = {};
  for (const g of MANAGED_SLOTS) {
    if (g === "bag" || ARTIFACT_GROUP.includes(g)) continue;
    if (g === "weapon" && tool) {
      desired.weapon = tool;
      take(tool);
      continue;
    }
    desired[g] = pick(g);
  }
  Object.assign(desired, artifactsFor(ch, qty, job.kind === "gather" ? "gather" : "craft", toolEffect, [], unpin)); // task 044 (B.2): the doll
  desired.bag = bestBag(ch, qty);
  return desired;
}

// ── The swap differ ──────────────────────────────────────────────────────────

export interface GearActionOpts {
  /** Never deposited by the junk leg (task deliverables, food). */
  keep?: string[];
  /** false ⇒ skip the junk-deposit leg entirely. */
  junk?: boolean;
  /**
   * Full bank reset (job start): everything happens at the bank — the WHOLE
   * inventory (not just gear) plus all pocket gold is deposited first, and the
   * utility slots are managed too (fight sets re-equip potion stacks; other
   * jobs strip them). Combine with a total desired map (stripAllMap() /
   * RESET_UTILITY_STRIP underlay) so every unneeded slot is emptied.
   */
  reset?: boolean;
  /** Task 014, settled point 4: what a utility slot takes, per potion (default a whole stack, 100): an owned step's
   *  reset puts exactly its planned quantity on, topping a worn stack of the same potion up or taking the excess off. */
  utility?: Record<string, number>;
  /** Task 017, settled point 6: the pocket gold a reset leaves — a trip's fares (withdrawn by the step's reset). */
  gold?: number;
  /** Task 142 (A): a job whose XP the stage does not ask — a worn wisdom artifact is managed as any (no never-displace). */
  unpin?: boolean;
}

export type GearAction =
  | { kind: "goto-bank" }
  | { kind: "unequip"; slots: { slot: GearSlot; quantity: number }[] }
  | { kind: "equip"; items: { code: string; slot: GearSlot; quantity: number }[] }
  | { kind: "withdraw"; items: { code: string; quantity: number }[] }
  | { kind: "deposit"; items: { code: string; quantity: number }[] }
  | { kind: "deposit-gold"; quantity: number };

const LIKE_SLOT_GROUPS: GearSlot[][] = [
  ["ring1", "ring2"],
  ["artifact1", "artifact2", "artifact3"],
  ["utility1", "utility2"],
];

const ARTIFACT_GROUP: GearSlot[] = ["artifact1", "artifact2", "artifact3"];

/**
 * The game refuses to equip a second copy of the same artifact code (485
 * "This item is already equipped"), so a desired map repeating one across the
 * artifact slots is unsatisfiable no matter how many copies are owned. Keep
 * the copy that is already worn (or the first want) and drop the losing slots
 * from management (they keep whatever they wear). Returns a copy when changed
 * — frozen plans are never mutated. Belt-and-suspenders: jobGear no longer
 * produces such maps, but persisted queues may still carry old ones.
 */
function dedupeArtifacts(ch: Character, desired: Partial<Record<GearSlot, string>>): Partial<Record<GearSlot, string>> {
  let out = desired;
  const seen = new Set<string>();
  // Codes locked in place first: worn in an unmanaged slot, or want === worn —
  // the dedupe must never evict the slot that already wears the code.
  for (const g of ARTIFACT_GROUP) {
    const worn = slotCode(ch, g);
    if (worn && (desired[g] === undefined || desired[g] === worn)) seen.add(worn);
  }
  for (const g of ARTIFACT_GROUP) {
    const want = desired[g];
    if (!want || want === slotCode(ch, g)) continue;
    if (seen.has(want)) {
      if (out === desired) out = { ...desired };
      delete out[g];
    } else {
      seen.add(want);
    }
  }
  return out;
}

/** Permute desired values within interchangeable slot groups to keep worn
 *  items where they are (returns a copy — frozen plans are never mutated). */
function canonicalizeGroups(ch: Character, desired: Partial<Record<GearSlot, string>>): Partial<Record<GearSlot, string>> {
  let out: Partial<Record<GearSlot, string>> | null = null;
  for (const grp of LIKE_SLOT_GROUPS) {
    const present = grp.filter((g) => desired[g] !== undefined);
    if (present.length < 2) continue;
    const wants = present.map((g) => desired[g]!);
    const assigned = new Map<GearSlot, string>();
    for (const g of present) {
      const worn = slotCode(ch, g);
      const i = worn ? wants.indexOf(worn) : -1;
      if (i >= 0) {
        assigned.set(g, worn);
        wants.splice(i, 1);
      }
    }
    if (assigned.size === 0) continue; // nothing worn matches — keep as compiled
    for (const g of present) if (!assigned.has(g)) assigned.set(g, wants.shift() ?? "");
    for (const [g, code] of assigned) {
      if (desired[g] === code && !out) continue;
      out ??= { ...desired };
      out[g] = code;
    }
  }
  return out ?? desired;
}

const onBankTile = (ch: Character): boolean => {
  try {
    return tileAt(ch.x, ch.y, layerOf(ch))?.interactions.content?.type === "bank";
  } catch {
    return false;
  }
};

/** Equippable gear in hand that no desired slot wants — bound for the bank. */
function junkOf(inv: Map<string, number>, desired: Partial<Record<GearSlot, string>>, opts: GearActionOpts): { code: string; quantity: number }[] {
  if (opts.junk === false) return [];
  const keep = new Set(opts.keep ?? []);
  const wanted = new Set(Object.values(desired).filter(Boolean));
  const out: { code: string; quantity: number }[] = [];
  for (const [code, n] of inv) {
    if (n <= 0 || keep.has(code) || wanted.has(code)) continue;
    const it = item(code);
    if (!it || !SLOTS_FOR_TYPE[it.type] || it.type === "utility") continue; // gear only; potions stay
    out.push({ code, quantity: n });
  }
  return out;
}

/**
 * What to bank so the swap itself gets `need` more units of bag room (a strip,
 * a withdrawal or a bag change that would not fit): the junk gear first — it
 * is bound for the bank anyway — then only as much other stock as is still
 * missing. Never protected stock, never what an unmet slot is waiting for
 * (utility wants up to a full stack: a freshly brewed batch must not be
 * deposited out from under its own equip).
 *
 * This is the ONLY way a non-reset swap touches loot. It used to sweep the
 * whole bag whenever it stood on a bank tile, which made every gear step a
 * second bank-off: whatever a sourcing path had just withdrawn and its `keep`
 * list did not name went straight back (raw beef 2026-07-14, the tasks coin
 * 2026-11-04, a helper's raw material 2026-11-17). Loot leaves the bag through
 * bankOff when the bag is full, and through resets.
 */
function roomOf(
  ch: Character,
  inv: Map<string, number>,
  desired: Partial<Record<GearSlot, string>>,
  opts: GearActionOpts,
  junk: { code: string; quantity: number }[],
  need: number,
): { code: string; quantity: number }[] {
  if (opts.junk === false) return [];
  let short = need - junk.reduce((t, j) => t + j.quantity, 0);
  if (short <= 0) return junk;
  const skip = new Set([...(opts.keep ?? []), ...junk.map((j) => j.code)]);
  const wantCount = new Map<string, number>();
  for (const [g, c] of Object.entries(desired) as [GearSlot, string][]) {
    if (c && slotCode(ch, g) !== c) wantCount.set(c, (wantCount.get(c) ?? 0) + (isUtility(g) ? (opts.utility?.[c] ?? UTILITY_STACK) : 1));
  }
  const out = [...junk];
  for (const [code, n] of inv) {
    if (short <= 0) break;
    if (skip.has(code)) continue;
    const q = Math.min(short, n - (wantCount.get(code) ?? 0));
    if (q <= 0) continue;
    out.push({ code, quantity: q });
    short -= q;
  }
  return out;
}

/**
 * The ONE next action that moves the character toward `desired`, or null when
 * converged. Priority: unequip mismatches → equip from hand → withdraw from
 * bank → stow replaced/junk gear (only at the bank — never a dedicated trip
 * for a stray looted drop) → bag swap last. Loot is not the swap's business:
 * outside a reset it banks junk gear and the room it needs itself, nothing
 * more (roomOf). A desired item that is nowhere to
 * be found (not worn, not in hand, not banked) leaves its slot as-is, so
 * frozen plans containing not-yet-crafted gear are safe.
 */
export function nextGearAction(
  ch: Character,
  bank: BankItem[],
  desired: Partial<Record<GearSlot, string>>,
  opts: GearActionOpts = {},
): GearAction | null {
  // Like-slot groups are interchangeable: remap `desired` so wanted items the
  // character ALREADY wears stay in their current slot. Without this, a plan
  // whose ring1/ring2 assignment merely mirrors the worn one would strip and
  // re-equip both rings for nothing.
  desired = dedupeArtifacts(ch, canonicalizeGroups(ch, desired));
  // A worn PINNED artifact never leaves the hero: drop its slot from
  // management so neither a swap nor a reset strip touches it. Fresh jobGear
  // plans already keep it — this covers stale/frozen plans and stripAllMap.
  for (const g of opts.unpin ? [] : ARTIFACT_GROUP) {
    const worn = slotCode(ch, g);
    if (worn && PINNED_ARTIFACTS.has(worn) && desired[g] !== undefined && desired[g] !== worn) {
      desired = { ...desired };
      delete desired[g];
    }
  }
  // Task 025, settled point 5: a worn healing rune stays on — a reset does not strip it, a gathering or craft job keeps it;
  // only a set that names another rune takes it off
  if (slotCode(ch, "rune") === PINNED_RUNE && !desired.rune && desired.rune !== undefined) {
    desired = { ...desired };
    delete desired.rune;
  }
  const bankQty = new Map<string, number>();
  for (const b of bank) bankQty.set(b.code, (bankQty.get(b.code) ?? 0) + b.quantity);
  const inv = new Map<string, number>();
  let load = 0;
  for (const s of ch.inventory ?? []) {
    if (!s.code || s.quantity <= 0) continue;
    inv.set(s.code, (inv.get(s.code) ?? 0) + s.quantity);
    load += s.quantity;
  }
  const free = Math.max(0, ch.inventory_max_items - load);

  // Reset legs (job start, always at the bank): stash the whole load except
  // protected stock and what the desired set itself needs, then sweep the
  // pocket gold. Runs before the strip so unequipped gear (next ticks) always
  // finds a near-empty bag, and the depositItems echo refreshes the bank
  // signal before the withdraw leg computes.
  if (opts.reset) {
    if (!onBankTile(ch)) return { kind: "goto-bank" };
    const keep = new Set(opts.keep ?? []);
    // Count only the wants NOT already satisfied by the worn slot — a spare
    // copy of an already-worn item (e.g. a pinned artifact) belongs in the
    // bank, not the bag.
    const wantCount = new Map<string, number>();
    for (const [g, c] of Object.entries(desired) as [GearSlot, string][]) {
      // task 014: a planned utility quantity stays in the bag for its slot (an unplanned one: one unit, as before)
      if (c && slotCode(ch, g) !== c) wantCount.set(c, (wantCount.get(c) ?? 0) + (isUtility(g) && opts.utility ? (opts.utility[c] ?? UTILITY_STACK) : 1));
      // a planned top-up of a worn stack waits in the bag for its slot (else the stash banks what was just withdrawn)
      else if (c && isUtility(g) && opts.utility) wantCount.set(c, (wantCount.get(c) ?? 0) + Math.max(0, (opts.utility[c] ?? UTILITY_STACK) - slotQuantity(ch, g)));
    }
    const stash: { code: string; quantity: number }[] = [];
    for (const [code, n] of inv) {
      if (n <= 0 || keep.has(code)) continue;
      const excess = n - (wantCount.get(code) ?? 0);
      if (excess > 0) stash.push({ code, quantity: excess });
    }
    if (stash.length) return { kind: "deposit", items: stash };
    if (ch.gold > (opts.gold ?? 0)) return { kind: "deposit-gold", quantity: ch.gold - (opts.gold ?? 0) };
  }

  // Which desired slots actually need work, and is their item obtainable?
  // Supply counts inventory + bank + gear that this same swap will free up.
  // Utility slots are managed whenever the desired map names them (fight sets
  // pick potions; strips set ""): an emptied stack re-fills from the bank
  // because "" ≠ want re-activates the slot on the tick after it drains.
  const slots = GEAR_SLOTS.filter((g) => g !== "bag" && desired[g] !== undefined);
  const supply = new Map<string, number>();
  const addSupply = (code: string, n: number) => supply.set(code, (supply.get(code) ?? 0) + n);
  for (const [c, n] of inv) addSupply(c, n);
  for (const [c, n] of bankQty) addSupply(c, n);
  for (const g of slots) {
    const w = slotCode(ch, g);
    if (w && desired[g] !== w) addSupply(w, 1);
  }

  const active: { slot: GearSlot; want: string }[] = [];
  const strip: GearSlot[] = [];
  for (const g of slots) {
    const want = desired[g]!;
    const worn = slotCode(ch, g);
    if (want === worn) continue;
    if (want === "") {
      if (worn) strip.push(g);
      continue;
    }
    const s = supply.get(want) ?? 0;
    if (s <= 0) continue; // unavailability guard: leave the slot as-is
    supply.set(want, s - 1);
    active.push({ slot: g, want });
    if (worn) strip.push(g);
  }

  // A swap is not a bank-off. Outside a reset it deposits two things only: junk
  // gear (replaced, or wanted by no slot), and — on the bank tile — as much
  // other stock as the swap itself needs room for (see roomOf). Everything
  // else stays in the bag until the bag is full or a reset runs.
  const atBank = onBankTile(ch);
  // task 082 (B): a slot holds a stack at most — a raid's take past it waits in the bag (the reset's stash keeps it: wantCount)
  const utilityQty = (code: string): number => Math.min(opts.utility?.[code] ?? UTILITY_STACK, UTILITY_STACK);
  const junk = junkOf(inv, desired, opts);
  /** Room for `n` more units. In the field only junk gear earns the trip; null ⇒
   *  nothing to deposit — yield and let the caller's normal bank-off make room. */
  const makeRoom = (n: number): GearAction | null => {
    const items = atBank ? roomOf(ch, inv, desired, opts, junk, n) : junk;
    return items.length ? { kind: "deposit", items } : null;
  };

  // 0. On the bank tile, a strip that would not fit gets its room first, in
  //    one deposit (a utility stack costs its whole quantity).
  const stripQty = strip.reduce((t, g) => t + (isUtility(g) ? Math.max(1, slotQuantity(ch, g)) : 1), 0);
  if (atBank && stripQty > free) {
    const room = makeRoom(stripQty - free);
    if (room) return room;
  }

  // 1. Free the mismatched slots (one batched request). Utility stacks cost
  //    their whole quantity in inventory room, so the batch is capped by
  //    QUANTITY, not slot count — a too-big stack unequips partially and the
  //    next ticks drain the rest.
  if (strip.length) {
    if (free === 0) return makeRoom(1);
    const batch: { slot: GearSlot; quantity: number }[] = [];
    let room = free;
    for (const g of strip) {
      if (room <= 0) break;
      const qty = g.startsWith("utility") ? Math.min(Math.max(1, slotQuantity(ch, g)), room) : 1;
      batch.push({ slot: g, quantity: qty });
      room -= qty;
    }
    return { kind: "unequip", slots: batch };
  }

  // Task 014: a planned quantity on a worn stack of the same potion — the excess off (the reset's stash banks it), a
  // shortfall topped up from the bag, else from the bank. Only with opts.utility: an owned step's reset.
  if (opts.utility) for (const g of ["utility1", "utility2"] as GearSlot[]) {
    const want = desired[g];
    if (!want || slotCode(ch, g) !== want) continue;
    const have = slotQuantity(ch, g), t = utilityQty(want);
    if (have > t) return free >= have - t ? { kind: "unequip", slots: [{ slot: g, quantity: have - t }] } : makeRoom(have - t - free);
    if (have >= t) continue;
    const held = inv.get(want) ?? 0, banked = bankQty.get(want) ?? 0;
    if (held > 0) return { kind: "equip", items: [{ code: want, slot: g, quantity: Math.min(held, t - have) }] };
    if (banked > 0 && atBank && free > 0) return { kind: "withdraw", items: [{ code: want, quantity: Math.min(banked, t - have, free) }] };
  }

  // 2. Equip whatever is already in hand into the (now empty) slots.
  //    Utility slots take the whole held stack (game cap 100); a partial stack
  //    is fine — the slot only re-activates once it drains to empty.
  const equipNow: { code: string; slot: GearSlot; quantity: number }[] = [];
  const invLeft = new Map(inv);
  for (const a of active) {
    if (slotCode(ch, a.slot)) continue; // still occupied (capped unequip) — next tick
    const n = invLeft.get(a.want) ?? 0;
    if (n > 0) {
      const q = isUtility(a.slot) ? Math.min(n, utilityQty(a.want)) : 1;
      invLeft.set(a.want, n - q);
      equipNow.push({ code: a.want, slot: a.slot, quantity: q });
    }
  }
  if (equipNow.length) return { kind: "equip", items: equipNow };

  // 3. Withdraw the remainder from the bank (aggregate per code, capped by room).
  const need = new Map<string, number>();
  for (const a of active) {
    const target = isUtility(a.slot) ? utilityQty(a.want) : 1;
    const n = invLeft.get(a.want) ?? 0;
    if (n > 0) {
      invLeft.set(a.want, Math.max(0, n - target)); // covered by hand, waiting for its slot
      continue;
    }
    const banked = bankQty.get(a.want) ?? 0;
    if (banked > (need.get(a.want) ?? 0)) need.set(a.want, Math.min(banked, (need.get(a.want) ?? 0) + target));
  }
  if (need.size) {
    let room = free;
    const items: { code: string; quantity: number }[] = [];
    for (const [code, n] of need) {
      const q = Math.min(n, room);
      if (q > 0) {
        items.push({ code, quantity: q });
        room -= q;
      }
    }
    if (items.length) return { kind: "withdraw", items };
    return makeRoom([...need.values()].reduce((t, n) => t + n, 0)); // no room for the first piece
  }

  // 4. Bag last: swap only at the bank, the junk gear stowed, and only when
  //    the load survives the capacity shrink of removing the worn bag.
  const wantBag = desired.bag;
  if (wantBag !== undefined && wantBag !== "" && wantBag !== slotCode(ch, "bag") && ((inv.get(wantBag) ?? 0) > 0 || (bankQty.get(wantBag) ?? 0) > 0)) {
    if (!atBank) return { kind: "goto-bank" };
    if (junk.length) return { kind: "deposit", items: junk };
    const worn = slotCode(ch, "bag");
    if (worn) {
      const wornIt = item(worn);
      const shrunk = ch.inventory_max_items - (wornIt ? effectValue(wornIt, "inventory_space") : 0);
      if (load + 1 > shrunk) return makeRoom(load + 1 - shrunk); // too heavy to drop the bag — lighten it, or retry later
      return { kind: "unequip", slots: [{ slot: "bag", quantity: 1 }] };
    }
    if ((inv.get(wantBag) ?? 0) > 0) return { kind: "equip", items: [{ code: wantBag, slot: "bag", quantity: 1 }] };
    if (free > 0) return { kind: "withdraw", items: [{ code: wantBag, quantity: 1 }] };
    return makeRoom(1); // no room even for the bag
  }

  // 5. Converged on slots. Junk gear in hand goes to the vault when the
  //    character stands on it anyway — never a trip of its own, and never loot.
  if (atBank && junk.length) return { kind: "deposit", items: junk };
  return null;
}
