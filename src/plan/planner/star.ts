// Task 124: the Shattered Star, the event of 2026-12-18 → 2027-01-17 UTC. The Archaeologist trades a Star Fragment for 100 Star Dust
// and the New Year's Star (an artifact: dmg +25, critical strike +8, prospecting +100, haste +5) for six fragments; one star a hero,
// five in all. Pure.
//   B: the dust becomes fragments as it comes — a free worker's step (decide.ts rule `star`): the stars the bank's fragments make, else
//      the fragments the bank's dust makes, a bagful (the dust rides in the bag, 100 a fragment); after the fifth star, or the event, none.
//   C: a banked star is in every fight's pool (a listed artifact, docs/arch/planner/needs.md) — the fighters' first, then the party's
//      thirds', then the rest's (decide.ts's pool hook, `starOut`).
//   E: the dust the stars short still take, for the stage's `bids.star_dust` (market.ts bidsOf): closed when held, and on the last day.

import { itemName, npc } from "../../catalog";
import { heldOf } from "./party";
import { roleOf } from "./roles";
import { stageOf, thirdOf, thirdsOf } from "./stage";
import { available } from "./stock";
import { tradeOf } from "./supply";
import { lacking } from "./wears";
import type { Character } from "../../types/api";
import type { Work, World } from "./types";

export const STAR = "new_year_star", FRAGMENT = "star_fragment", DUST = "star_dust";
/** The event's last minute (https://artifactsmmo.com/news/the-shattered-star: it ends on 2027-01-17 UTC). */
export const STAR_END = Date.parse("2027-01-17T23:59:00Z");
/** E: the dust's bid closes as the event's last day starts — what it bought is still traded that day. */
export const STAR_BID_END = Date.parse("2027-01-17T00:00:00Z");
/** One star a hero, five in all. */
export const STARS = 5;

const held = (world: World, code: string): number => { const h = heldOf(world, code); return h.bank + h.bags + h.worn; };

/** The stars short and what the fleet holds toward them; undefined once five are held, after the event, or with a catalog that lacks the
 *  trades. `need`: the fragments the stars short still take, those held counted. */
export function starPlan(world: World): { short: number; frags: number; dust: number; need: number; fp: number; sp: number } | undefined {
  const f = tradeOf(FRAGMENT)?.work, s = tradeOf(STAR)?.work;
  if (!(world.now < STAR_END) || !f || !s) return undefined;
  const short = STARS - held(world, STAR);
  if (short < 1) return undefined;
  const frags = held(world, FRAGMENT);
  return { short, frags, dust: held(world, DUST), need: Math.max(0, short * s.price - frags), fp: f.price, sp: s.price };
}

/** B: `ch`'s trip now — the stars the bank's fragments make (six each), else the fragments the bank's dust makes, at most what the stars
 *  short still take and what its bag carries (the dust rides in it); undefined: no trip. */
export function starTrip(world: World, ch: Character): { work: Work & { kind: "buy" }; units: number; withdraw: Record<string, number>; why: string } | undefined {
  const p = starPlan(world);
  if (!p) return undefined;
  const f = tradeOf(FRAGMENT)!.work, s = tradeOf(STAR)!.work;
  const frags = Math.floor(available(FRAGMENT, world, ch.name) + 1e-9), dust = Math.floor(available(DUST, world, ch.name) + 1e-9);
  const state = `${dust.toLocaleString("en-US")} dust and ${frags} fragments banked; ${STARS - p.short} of ${STARS} stars held; the event ends 01-17`;
  const stars = Math.min(p.short, Math.floor(frags / p.sp));
  if (stars >= 1) return { work: s, units: stars, withdraw: { [FRAGMENT]: stars * p.sp }, why: `${itemName(STAR)} ×${stars} for ${stars * p.sp} ${itemName(FRAGMENT)} at the ${npc(s.npc)?.name ?? s.npc} (${state}) — the fighters' first, then the party's thirds', then the rest's` };
  const units = Math.min(p.need, Math.floor(dust / p.fp), Math.floor(ch.inventory_max_items / p.fp));
  if (units < 1) return undefined;
  return { work: f, units, withdraw: { [DUST]: units * p.fp }, why: `${itemName(FRAGMENT)} ×${units} for ${(units * p.fp).toLocaleString("en-US")} ${itemName(DUST)} at the ${npc(f.npc)?.name ?? f.npc} (${state}; ${p.need} fragments to the ${p.short} stars short; a bagful: ${p.fp} dust a fragment)` };
}

/** E: the dust the stars short take less the fragments held (`gross`: market.ts bidsOf takes the held dust off) and less the dust held too
 *  (`net`: the buy step's) — while both the stage's `pieces` (the star) and `bids` (the dust) list them, before the event's last day. */
export function starDust(world: World): { gross: number; net: number } | undefined {
  const st = stageOf(world), p = starPlan(world);
  if (!p || !(world.now < STAR_BID_END) || !st?.pieces?.includes(STAR) || !st.bids?.[DUST]) return undefined;
  const gross = p.need * p.fp;
  return gross > 0 ? { gross, net: Math.max(0, gross - p.dust) } : undefined;
}

/** Task 142 (C): the Altar Totem — a short copy goes as the star's (decide.ts's pool hook). */
export const TOTEM = "altar_totem";
/** C: the banked stars out of `name`'s pool — a worker's while a fighter that is on lacks one, and while one of the party's thirds lacks
 *  one when it is none of them. Task 142 (C): so is the totem while short (`code`). */
export function starOut(world: World, name: string, code = STAR): number {
  if (roleOf(name, world) !== "worker" || !world.bank.some((b) => b.code === code)) return 0;
  const thirds = [...new Set([...thirdsOf(world), thirdOf(world)].filter((n): n is string => !!n))];
  return lacking(world, code, "fighter") + (thirds.includes(name) ? 0 : lacking(world, code, "worker", thirds));
}
