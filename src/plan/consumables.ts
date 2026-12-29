// Between-fight food selection & sourcing — pure catalog scans.
//
// Fighters keep themselves fed through a three-tier chain, best healing first
// within each tier: eat what is already stocked (inventory ∪ bank), else cook
// the best food recipe the current stock can feed, else gather the raw
// materials in the field (skill permitting) and cook them. When no tier is
// feasible the runner simply heals by rest — food is opportunistic and never
// blocks a queue.

import { catalog, itemUses } from "../catalog";
import { USE_SEC, canEquip } from "./bis";
import { gatherSec } from "./xp";
import { restSeconds } from "../sim/cost";
import type { BankItem, Character } from "../types/api";
import type { FoodSpec } from "./types";
import type { CraftRecipe, Item, Resource } from "../types/catalog";

const effectValue = (it: Item, code: string): number => it.effects?.find((e) => e.code === code)?.value ?? 0;

const skillLevel = (ch: Character, skill: string): number =>
  (ch as unknown as Record<string, number>)[`${skill}_level`] ?? 0;

const invQty = (ch: Character, code: string): number => {
  let n = 0;
  for (const s of ch.inventory ?? []) if (s.code === code) n += s.quantity;
  return n;
};

const stockOf = (ch: Character, bank: BankItem[], code: string): number => {
  let n = invQty(ch, code);
  for (const b of bank) if (b.code === code) n += b.quantity;
  return n;
};

/** Healing foods the character may use, best heal first (pure catalog scan).
 *  A food that is another recipe's ingredient is feedstock, never a snack:
 *  2 apples + an egg make 640 HP of apple pie instead of 100; coconut and
 *  lava fish feed potions. */
export function healingFoods(ch: Character, exclude?: string): { it: Item; heal: number }[] {
  const out: { it: Item; heal: number }[] = [];
  for (const it of catalog().items.values()) {
    if (it.type !== "consumable" || it.subtype !== "food" || it.code === exclude) continue;
    if (itemUses(it.code).recipes.length) continue;
    const heal = effectValue(it, "heal");
    if (heal > 0 && canEquip(ch, it)) out.push({ it, heal });
  }
  return out.sort((a, b) => b.heal - a.heal);
}

/** Feeds a gear recipe: never cooked. 2 mushrooms = 220 HP of soup (44 s of
 *  rest) but 2/5 of a life ring — fighters cooked a hive order's mushrooms. */
export const gearMaterial = (code: string): boolean =>
  itemUses(code).recipes.some((r) => !["consumable", "utility"].includes(catalog().items.get(r.code)?.type ?? ""));

/** A food pick: what to eat between fights, and how much of it exists. */
export interface FoodChoice {
  code: string;
  heal: number; // HP per unit (the `heal` effect, applied by the `use` action)
  stock: number; // units already in inventory + bank
}

/**
 * Best between-fight healing food: highest `heal` among foods already stocked
 * in inventory ∪ bank. `exclude` bars a code from consideration (never eat the
 * task deliverable). `undefined` ⇒ rest-only.
 */
export function bestFood(ch: Character, bank: BankItem[], exclude?: string): FoodChoice | undefined {
  try {
    for (const { it, heal } of healingFoods(ch, exclude)) {
      const stock = stockOf(ch, bank, it.code);
      if (stock > 0) return { code: it.code, heal, stock };
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/** Best healing food already IN HAND — what healOnce should eat right now. Task 087 (B): `deficit` — the best one it covers. */
export function carriedFood(ch: Character, exclude?: string, deficit = Infinity): FoodSpec | undefined {
  try {
    for (const { it, heal } of healingFoods(ch, exclude)) {
      if (invQty(ch, it.code) > 0 && heal <= deficit) return { code: it.code, heal };
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/** Task 090 (A): what one `use` eats — of the foods in hand the deficit covers, the one that heals the most in it (every unit the
 *  deficit takes, at most the units held: the best heal a second, a `use` being one action whatever its units); a tie to the bigger
 *  unit. Undefined: the deficit is under every unit in hand. */
export function biteOf(ch: Character, deficit: number, exclude?: string, first?: Set<string>): (FoodSpec & { n: number }) | undefined {
  let best: (FoodSpec & { n: number }) | undefined;
  // task 110 (D.3): a food a listed open `use` objective asks (`first`) goes ahead of the others, where the deficit covers a unit
  const pri = (c: string): number => (first?.has(c) ? 1 : 0);
  for (const { it, heal } of healingFoods(ch, exclude)) {
    const n = heal > 0 ? Math.min(Math.floor(deficit / heal), invQty(ch, it.code)) : 0;
    if (n > 0 && (!best || pri(it.code) > pri(best.code) || (pri(it.code) === pri(best.code) && n * heal > best.n * best.heal))) best = { code: it.code, heal, n };
  }
  return best;
}

/** Task 139 (B): a party member's meal before a fight — one `use` of the units that cover the deficit: of the foods in hand that cover it,
 *  a listed open `use` objective's first, then the least HP over; none covers: the one that heals the most. */
export function coverOf(ch: Character, deficit: number, exclude?: string, first?: Set<string>): (FoodSpec & { n: number }) | undefined {
  let best: (FoodSpec & { n: number; over: number; pri: number }) | undefined;
  for (const { it, heal } of healingFoods(ch, exclude)) {
    const have = invQty(ch, it.code);
    if (have < 1) continue;
    const n = Math.min(Math.ceil(deficit / heal - 1e-9), have), over = n * heal - deficit, pri = first?.has(it.code) ? 1 : 0;
    // covers (over ≥ 0) beats short — a second call; then the `use` objective's food; then the least over, of two short the most healed
    const better = !best || (over >= 0 !== best.over >= 0 ? over >= 0 : pri !== best.pri ? pri > best.pri : over >= 0 ? over < best.over : over > best.over);
    if (n > 0 && better) best = { code: it.code, heal, n, over, pri };
  }
  return best && { code: best.code, heal: best.heal, n: best.n };
}

/** Task 129 (B): on a stay, where the next fight is not fought on the HP in hand and no unit fits the deficit, the one unit in hand that tops
 *  it off — the least heal that covers it, where a use beats resting it (a 600 HP meat over 550 missing: one use, not ~110 s of rest). The
 *  bag's room, not the HP, is what a stay runs short of: two meats a fight carry more fights than a meat and five chickens. */
export function topOffOf(ch: Character, deficit: number, exclude?: string): (FoodSpec & { n: number }) | undefined {
  const f = healingFoods(ch, exclude).filter(({ it, heal }) => heal >= deficit && invQty(ch, it.code) > 0).sort((a, b) => a.heal - b.heal)[0];
  return f && restSeconds(deficit, ch.max_hp) > USE_SEC ? { code: f.it.code, heal: f.heal, n: 1 } : undefined;
}

/**
 * The surest resource tile that drops `code` at the character's current skill
 * (lowest drop `rate` = most frequent, then lowest resource level).
 */
export function gatherSourceFor(ch: Character, code: string): Resource | undefined {
  const rateOf = (r: Resource): number => r.drops.find((d) => d.code === code)?.rate ?? Infinity;
  return [...catalog().resources.values()]
    .filter((r) => r.drops.some((d) => d.code === code) && skillLevel(ch, r.skill) >= r.level)
    .sort((a, b) => rateOf(a) - rateOf(b) || a.level - b.level)[0];
}

/**
 * Whether gathering `short` and cooking one run beats just resting: the run's
 * healing must be worth 1.25× the rest its gather time would have bought (the
 * margin pays the walks and the cook). dev.log 2026-11: 1,222 gudgeon/shrimp
 * gathers for food ≈ 10 h of fishing to save ≈ 9 h of rest. gatherSec ignores
 * tool bonuses, so this errs toward resting. Passes from bass (fishing 30) up.
 */
function gatherPays(ch: Character, heal: number, recipe: CraftRecipe, short: CraftRecipe["items"]): boolean {
  let sec = 0;
  for (const g of short) {
    const r = gatherSourceFor(ch, g.code)!; // caller checked every short code is gatherable
    sec += g.quantity * (r.drops.find((d) => d.code === g.code)?.rate ?? 1) * gatherSec(r.level);
  }
  return restSeconds(heal * Math.max(1, recipe.quantity)) >= 1.25 * sec;
}

/**
 * Where the next batch of food comes from: "bank" = stocked, withdraw it;
 * "cook" = every ingredient is in stock, cook at the recipe's workshop;
 * "gather" = at least one ingredient must be gathered in the field first
 * (each is stocked or gatherable at the current skill). The executor
 * (exec.ts provisionFood) turns this into one action per tick.
 */
export type FoodPlan =
  | { source: "bank"; code: string; heal: number; stock: number }
  | { source: "cook" | "gather"; code: string; heal: number; recipe: CraftRecipe };

export function foodPlan(ch: Character, bank: BankItem[], exclude?: string): FoodPlan | undefined {
  try {
    const stocked = bestFood(ch, bank, exclude);
    if (stocked) return { source: "bank", ...stocked };

    // Cook/gather tiers share one scan: recipes the character can run NOW.
    let cook: FoodPlan | undefined;
    let gather: FoodPlan | undefined;
    for (const { it, heal } of healingFoods(ch, exclude)) {
      const recipe = it.craft;
      if (!recipe || skillLevel(ch, recipe.skill) < recipe.level || recipe.items.some((g) => gearMaterial(g.code))) continue;
      const short = recipe.items.filter((g) => stockOf(ch, bank, g.code) < g.quantity);
      if (short.length === 0) {
        cook ??= { source: "cook", code: it.code, heal, recipe };
        break; // foods come best-heal first — nothing below beats this
      }
      if (!gather && short.every((g) => gatherSourceFor(ch, g.code)) && gatherPays(ch, heal, recipe, short)) {
        gather = { source: "gather", code: it.code, heal, recipe };
      }
    }
    return cook ?? gather;
  } catch {
    return undefined;
  }
}

/**
 * Utility potions the character could put on RIGHT NOW or brew: an alchemy
 * recipe at the current skill, equippable, and every ingredient either stocked
 * (inventory ∪ bank) or gatherable at the current skill. Fed to the fight BIS
 * solver as extra candidates — adopted only when they beat the owned-only set
 * (see jobGear), and produced by exec.ts provisionPotions when the differ
 * can't find them.
 */
export function brewablePotions(ch: Character, bank: BankItem[]): string[] {
  try {
    const out: string[] = [];
    for (const it of catalog().items.values()) {
      if (it.type !== "utility" || !it.craft) continue;
      if (skillLevel(ch, it.craft.skill) < it.craft.level) continue;
      if (!canEquip(ch, it)) continue;
      const short = it.craft.items.filter((g) => stockOf(ch, bank, g.code) < g.quantity);
      if (short.every((g) => gatherSourceFor(ch, g.code))) out.push(it.code);
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * How many units of `food` to stock for `fightsLeft` fights: expected HP loss
 * with a 30% safety margin, capped to a third of the inventory so loot and
 * materials keep room, and always capped at what actually exists.
 */
export function foodQuantity(food: FoodChoice, perFightHpLoss: number, fightsLeft: number, ch: Character): number {
  const want = Math.ceil((perFightHpLoss * Math.max(1, fightsLeft) * 1.3) / food.heal);
  const cap = Math.max(1, Math.floor(ch.inventory_max_items / 3));
  return Math.min(want, cap, food.stock);
}
