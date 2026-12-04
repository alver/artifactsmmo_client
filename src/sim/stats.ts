// Catalog-backed stat derivations for a (possibly hypothetical) gear set — pure.
//
// The Character the API returns already carries its *current* totals (base +
// equipped gear). We need two things the raw totals don't give us:
//   1. the character's BASE stats (level-derived, gear stripped) so we can score
//      a *different* gear set — derived formula-free by subtracting the currently
//      equipped items' effects from the current totals;
//   2. a clean, normalized stat block + the list of *combat* effects (runes /
//      utilities) that the turn engine in combat.ts needs.
//
// Pure combat primitives live in ./types (no catalog dependency).

import { item } from "../catalog";
import { GEAR_SLOTS, slotCode, slotQuantity } from "../types/api";
import type { Character, GearSlot } from "../types/api";
import type { ItemEffect } from "../types/catalog";
import { STAT_CODES, STAT_KEYS, isCombatEffect, zeroStats } from "./types";
import type { EffectEntry, EffectiveStats, Fighter } from "./types";

export { ELEMENTS, elementDamagePct, isCombatEffect, isConsumableEffect, zeroStats } from "./types";
export type { Element, EffectEntry, EffectiveStats, Fighter } from "./types";

/** Fold one item's effects into a stat accumulator, collecting combat effects aside. */
function foldEffects(acc: EffectiveStats, effects: ItemEffect[] | undefined, combat: EffectEntry[], sign = 1, potion?: string): void {
  if (!effects) return;
  for (const e of effects) {
    if (STAT_CODES.has(e.code)) {
      acc[e.code as keyof EffectiveStats] += sign * e.value;
    } else if (isCombatEffect(e.code)) {
      combat.push(potion ? { code: e.code, value: sign * e.value, potion } : { code: e.code, value: sign * e.value });
    }
  }
}

/** A utility item's code (a potion a fight consumes), else undefined. */
const potionOf = (code: string): string | undefined => (item(code)?.type === "utility" ? code : undefined);

/** The non-empty item codes currently equipped in a character's 16 slots. */
export function equippedCodes(ch: Character): string[] {
  const out: string[] = [];
  for (const slot of GEAR_SLOTS) {
    const code = slotCode(ch, slot as GearSlot);
    if (code) out.push(code);
  }
  return out;
}

/** Task 025: a character's initiative before any item. The API's `initiative` is the worn items' + 100 on 40 of 40 fight
 *  sets (report 024, table 3a); a Character without the field (a made-up or old snapshot, the atlas's hypothetical one)
 *  starts here. */
export const BASE_INITIATIVE = 100;

/** The worn items' initiative — only for a Character that does not carry the API's total. */
function wornInitiative(ch: Character): number {
  let v = 0;
  for (const code of equippedCodes(ch)) for (const e of item(code)?.effects ?? []) if (e.code === "initiative") v += e.value;
  return v;
}

/** Character's current totals as a normalized stat block (base + equipped gear). */
export function currentStats(ch: Character): EffectiveStats {
  const s = zeroStats();
  s.hp = ch.max_hp;
  s.attack_fire = ch.attack_fire; s.attack_earth = ch.attack_earth;
  s.attack_water = ch.attack_water; s.attack_air = ch.attack_air;
  s.dmg = ch.dmg; s.dmg_fire = ch.dmg_fire; s.dmg_earth = ch.dmg_earth;
  s.dmg_water = ch.dmg_water; s.dmg_air = ch.dmg_air;
  s.res_fire = ch.res_fire; s.res_earth = ch.res_earth;
  s.res_water = ch.res_water; s.res_air = ch.res_air;
  s.critical_strike = ch.critical_strike; s.haste = ch.haste;
  s.wisdom = ch.wisdom; s.prospecting = ch.prospecting;
  s.initiative = ch.initiative ?? BASE_INITIATIVE + wornInitiative(ch);
  return s;
}

/**
 * Character's BASE stats with all gear stripped: current totals minus the effects
 * of everything currently equipped. Formula-free, so it survives game-balance
 * changes. Combat effects are dropped (they aren't part of the always-on block).
 */
export function baseStats(ch: Character): EffectiveStats {
  const s = currentStats(ch);
  const scratch: EffectiveStats = zeroStats();
  const junk: EffectEntry[] = [];
  for (const code of equippedCodes(ch)) foldEffects(scratch, item(code)?.effects, junk, 1);
  for (const k of STAT_KEYS) s[k] -= scratch[k];
  return s; // initiative: the API's total less the worn items' = BASE_INITIATIVE (task 025)
}

/**
 * Fold a gear set onto a *precomputed* base stat block. The BIS search reuses one
 * base across thousands of candidate sets, so this avoids re-deriving the base
 * (which re-scans the equipped gear) on every simulate() call.
 */
export function applyGear(base: EffectiveStats, codes: string[]): Fighter {
  const stats = { ...base };
  const effects: EffectEntry[] = [];
  for (const code of codes) foldEffects(stats, item(code)?.effects, effects, 1, potionOf(code));
  return { stats, effects };
}

/**
 * The Fighter (stats + combat effects) that results from equipping `codes` on top
 * of the character's base stats. `codes` is the full intended slot set (weapon,
 * armor, jewelry, artifacts, utilities, rune…). Unknown codes are ignored.
 */
export function fighterForGear(ch: Character, codes: string[]): Fighter {
  return applyGear(baseStats(ch), codes);
}

/** The Fighter for a character's *current* equipment, straight off its totals. */
export function currentFighter(ch: Character): Fighter {
  const stats = currentStats(ch);
  const effects: EffectEntry[] = [];
  for (const slot of GEAR_SLOTS) {
    const code = slotCode(ch, slot as GearSlot);
    if (!code) continue;
    const potion = potionOf(code);
    // task 027: a worn stack shorter than a fight's turns runs out in it (EffectEntry.qty) — the gate sees a short stack
    const q = potion ? slotQuantity(ch, slot as GearSlot) : SHORT_STACK;
    for (const e of item(code)?.effects ?? []) {
      if (isCombatEffect(e.code)) effects.push(potion ? { code: e.code, value: e.value, potion, ...(q < SHORT_STACK ? { qty: q } : {}) } : { code: e.code, value: e.value });
    }
  }
  return { stats, effects };
}
/** A stack this long never runs out: a side gets at most 50 turns of a fight's 100 (combat.ts MAX_TURNS). */
export const SHORT_STACK = 50;
