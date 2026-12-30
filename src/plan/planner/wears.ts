// Task 044: what the fleet wears beside a fight's set — a bag and the perfect pearl (docs/season-plan.md 8, package 7). Pure.
//   A.1: a kill step wears the largest bag of its pool (kitOf); a gather's and a craft's set already do (jobgear.ts jobGear).
//   A.3: a banked backpack is the workers' first — out of a fighter's pool while a worker that is on wears none (lacking).
//   B.1: a perfect pearl is bought at the archaeologist with the bank's 20 small pearls while one is wanted (pearlBuy; the
//        runtime's merchant interrupt, state/planner.ts pearlCheck), one at a time.
//   B.2: a kill step's artifacts by the fight — the pinned wisdom ones, the solve's combat ones, then prospecting: the pearl
//        before the doll (kitOf);
//        a banked pearl is the fighters' first — out of a worker's pool while a fighter lacks one.
//   B.3: small pearls are kept from the merchants while a pearl is wanted (pearlKept).

import { catalog, item } from "../../catalog";
import { canEquip } from "../bis";
import { PINNED_ARTIFACTS, artifactsFor, bestBag, ownedQtyOf } from "../jobgear";
import { isOn } from "./gates";
import { roleOf } from "./roles";
import { wisdomAsked } from "./stage";
import { available, poolBank } from "./stock";
import { GEAR_SLOTS, slotCode } from "../../types/api";
import type { Character } from "../../types/api";
import type { World } from "./types";

export const PEARL = "perfect_pearl";
export const BACKPACK = "backpack";

/** Copies of a code a character wears or carries. */
const holds = (ch: Character, code: string): number =>
  GEAR_SLOTS.filter((g) => slotCode(ch, g) === code).length + (ch.inventory ?? []).reduce((t, s) => t + (s.code === code ? s.quantity : 0), 0);

/** The pearl's seller, currency and price, from the catalog (public/data/npcs.json: the archaeologist at (6, 13), 20 small
 *  pearls; no condition). */
export function pearlOffer(): { npc: string; currency: string; price: number } | undefined {
  for (const n of catalog().npcs.values()) for (const o of n.items ?? []) if (o.code === PEARL && o.buy_price != null) return { npc: n.code, currency: o.currency, price: o.buy_price };
  return undefined;
}

/** B.1, B.3: the characters a perfect pearl is still wanted for — on, may wear one, wear or carry none — beyond the pearls the
 *  bank holds; the fighters first, then by name. */
export function pearlsWanted(world: World): Character[] {
  const it = item(PEARL);
  if (!it) return [];
  const banked = Math.floor(world.bank.reduce((t, b) => t + (b.code === PEARL ? b.quantity : 0), 0) + 1e-9);
  const fighter = (c: Character): number => (roleOf(c.name, world) === "fighter" ? 0 : 1);
  return world.characters.filter((c) => isOn(c.name, world) && canEquip(c, it) && !holds(c, PEARL))
    .sort((a, b) => fighter(a) - fighter(b) || (a.name < b.name ? -1 : 1)).slice(banked);
}

/** B.1: the purchase now, when one is due — a pearl wanted and the bank's small pearls (less what the steps reserved) pay for
 *  it; the first it is wanted for buys it (and banks it: its next kill step's reset wears it). */
export function pearlBuy(world: World): { who: string; npc: string; currency: string; price: number; why: string } | undefined {
  const o = pearlOffer(), want = pearlsWanted(world);
  if (!o || !want.length) return undefined;
  const have = available(o.currency, world, want[0].name);
  if (have < o.price) return undefined;
  return { who: want[0].name, ...o, why: `${Math.floor(have)} ${o.currency} in the bank; a pearl wanted for ${want.map((c) => c.name).join(", ")}` };
}

/** B.3: a code the merchants keep — the pearl's currency while a pearl is wanted. */
export const pearlKept = (world: World, code: string): boolean => code === pearlOffer()?.currency && pearlsWanted(world).length > 0;

/** A.3, B.2: the characters of a role that are on, may wear `code`, and wear, carry or have booked (their running step's set)
 *  none — the bank's copies kept for them out of the other role's pool (decide.ts's pool hook, stock.ts poolBank). Task 124 (C): of
 *  `only`, when given (the party's thirds). */
export function lacking(world: World, code: string, role: "fighter" | "worker", only?: string[]): number {
  const it = item(code);
  if (!it) return 0;
  return world.characters.filter((c) => isOn(c.name, world) && roleOf(c.name, world) === role && (!only || only.includes(c.name)) && canEquip(c, it) && !holds(c, code)
    && !Object.values(world.current[c.name]?.wear ?? {}).includes(code)).length;
}

/** A.1, B.2: what a kill step wears beside its fight set, from its pool — the largest bag, and the artifacts by the fight (the
 *  pinned ones, then the combat ones its set `wear` holds, then wisdom, then prospecting; a worn one worth nothing to the fight
 *  stays). Decide.ts adds it after the step's verdict, which counts the set's combat artifacts already; the rest moves no fight. */
export function kitOf(ch: Character, world: World, wear: Record<string, string> = {}, party = false): Record<string, string> {
  // the set's pieces (decide.ts wornAs); task 142: a party's member keeps the wisdom artifacts it wears (party.ts solves with them)
  const first = Object.entries(wear).filter(([g, c]) => g.startsWith("artifact") && !!c).map(([, c]) => c), qty = ownedQtyOf(ch, poolBank(world, ch.name));
  if (party) for (const g of ["artifact1", "artifact2", "artifact3"] as const) { const c = slotCode(ch, g); if (c && PINNED_ARTIFACTS.has(c) && !first.includes(c)) first.push(c); }
  for (const c of first) if (!qty.get(c)) qty.set(c, 1); // a raid piece: out of the pool, the raid's plan has it
  const out: Record<string, string> = {};
  // task 142 (A, B): where its fights earn no XP the stage asks, no pinned and no wisdom tier — the combat ones, then prospecting; a slot
  // left empty is named "" there (its reset banks a worn guide or map), a party's member's left alone
  const unpin = !wisdomAsked(ch, world, "combat");
  for (const [g, c] of Object.entries(artifactsFor(ch, qty, "fight", "", first, unpin))) if (c || (unpin && !party)) out[g] = c;
  const bag = bestBag(ch, qty);
  if (bag) out.bag = bag;
  return out;
}
