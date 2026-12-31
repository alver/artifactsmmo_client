// Task 036 (decision 89; docs/season-plan.md): the engine follows the stage. `stage.json` (the repo's root, written by the
// planning chat) holds the plan's stages as data; the runtime's World carries them (`World.stages`, state/stage.ts reads the
// file) and the forward model keeps them, so a road moves from one stage to the next as its fighters level. The current
// stage is the first whose `fighters` level some fighter (roles.ts: role fighter) has not reached; the last stays. A field a
// stage leaves out narrows nothing; a World with no stages is the one of before. What it narrows:
//   crafts       a gear craft is trained to its number and not past it; one the stage does not name is not trained
//                (train.ts craftTarget, decide.ts levelCand);
//   pieces       the fighters' gear work asks only for a wearable on the list, made or bought (gear.ts candidatesOf);
//   achievements only a listed achievement is an objective (targets.ts) — so only a listed kill's monster joins the pick's
//                bonus; the others still complete and are claimed;
//   spawns       task 135: an open achievement named here and not on `achievements` is demand at an event's spawn alone
//                (targets.ts spawnTargets, events.ts eventDemand) — no standing kill or gather, no parent, no need, no bid;
//   gathering    no gathering lane (a worker's free hours go to its lane's best node — decide.ts fallback, pick.ts pickNode);
//                the Stage card shows each lane against its number. Three readings: alchemy, named, has a holder (roles.ts
//                rolesOf: the highest alchemy) and is trained to its number and not past it, brewed in bulk from the bank as a
//                gear craft is trained (task 043; train.ts, stageCraft below); fishing keeps the cooking holder off every hunt
//                while below it and is its fishing step's aim (pick.ts noHunt); each number is what one hunter a drop reads (a
//                slower worker hunts a listed piece's drop only when its own lanes stand at their numbers).
//   party        task 070: `third` — a worker that is on joins the fighters' party (thirdOf; party.ts partyChoice); it stays a
//                worker for everything else (its role, its lanes, stageOf's fighters); task 107: or a list — the farm's thirds
//                (thirdsOf), `raidThird` the raid's (else the list's first). Task 071: `raids` — the raids the party
//                attends every window while the stage is in force (party.ts raidChoice). Task 073: `runes` — the count of a
//                rune the party holds while the stage is in force (party.ts listedRunes). Task 083: `raidPieces` — wearables
//                the raid's sets may ask beside `pieces` (raidPieces below). Task 132: `raidParties` — the most parties at a
//                raid (absent: the best split, party.ts raidSplit; 1: one party). Task 133: `farm` — a boss → the potions a farm
//                win may drink (party.ts farmBank; absent: the bank less the island's, farmKept).
//   hands        a worker → a gathering skill it does not hold → the level its free hours train it to (decide.ts rule `hand`).
//   fallbacks    task 137 (D): a worker → a gathering skill its fallback gathers at its best node instead of its lane's (decide.ts fallback).
//   lone         task 115: a worker → hours a UTC day its lone fight takes its fallback's place though its product is asked
//                (decide.ts; the day's count World.lone).
//   short        task 117: hours — a worker's rule `short` (ahead of `need`) takes a listed objective whose achievement ends within
//                them (decide.ts; left out: WORKER_SHORT_H).
//   merchant     task 118: a code → { for, max, gold } — what `for`'s bill is short of it is bought at its event's merchant's next visit,
//                outside the day's gold, and nobody hunts it for `for` (supply.ts billOf's `named`, events.ts merchantOrder).
//                Task 144: a code → { count, keep } — one an event's merchant sells for another currency, bought at its visit up to
//                `count` held with the banked currency above `keep`, no gold (`trades`: supply.ts tradeBuys, events.ts merchantOrder).
//   make         task 138: a listed wearable → { count } — made up to `count` copies worn and banked, though no work asks it (gear.ts (h)).
// S10-19: a file with `"v": 2` is the second reading (v2Of, docs/arch/planner/stage.md): each stage and line ends by its `until`, the
// lines in force lie over the stage in force, and pieces, train, achievements, crafts and gathering.fishing prefer instead of forbid.
// S10-20: and its `budget` holds gold (budget.ts, docs/arch/planner/budget.md); its `priorities` gold keys, `bank` and `worthFloor` are not read.
// Pure.

import { achievement, catalog, item, monster as monsterOf, npc as npcOf } from "../../catalog";
import { npcForSell } from "../acquire";
import { SLOTS_FOR_TYPE } from "../../types/api";
import { CRAFT_LANES, DEFAULTS, GATHER_LANES, GEAR_CRAFT } from "./config";
import { levelOf } from "./cost";
import { heldOf } from "./party";
import { crafterOf, roleOfCh } from "./roles";
import { isDone } from "./targets";
import { trainPick } from "./train";
import type { Lane, MerchantLine, PlannerConfig, Stage, Until, World } from "./types";
import type { Character } from "../../types/api";
import { atlas } from "../../catalog/atlas";
import { lineMax, parseBudget, type Budget } from "./budget";

/** Task 109: the stage file's `priorities` — the planner's numbers and who it plays, in place of the stored config's (withPriorities);
 *  a key left out reads the stored config. */
export interface Priorities { minWin?: number; market?: { day?: number; piece?: number }; goldDay?: number; expansionCap?: number; raidGold?: number; on?: string[] }

/** S10-03 (F): what a re-read of the stage file changed — a list's codes (or a record's keys) added and removed, a number's or a kept
 *  key's value `from` → `to`; a list only reordered, whole. A stage's field is `<its name> · <field>`; a stage added or removed by
 *  name is the field `stages`. */
export interface StageChange { field: string; added?: string[]; removed?: string[]; from?: unknown; to?: unknown }
type StageLists = { stages?: Stage[]; sell?: Record<string, number>; taskKeep?: Record<string, number>; cut?: string[]; potions?: string[]; noCookAhead?: string[]; drop?: string[]; bank?: { slots: number }; budget?: Budget };
export function stageChanges(a: StageLists, b: StageLists): StageChange[] {
  const out: StageChange[] = [];
  const same = (x: unknown, y: unknown): boolean => JSON.stringify(x) === JSON.stringify(y);
  const keysOf = (v: unknown): string[] | undefined => (Array.isArray(v) ? v.map(String) : v && typeof v === "object" ? Object.keys(v) : undefined);
  const diff = (field: string, x: unknown, y: unknown): void => {
    if (same(x, y)) return;
    const kx = keysOf(x), ky = keysOf(y);
    if (!kx && !ky) return void out.push({ field, from: x ?? null, to: y ?? null }); // a number (a name: a stage's fighters, short, worthFloor)
    const ax = kx ?? [], ay = ky ?? [], added = ay.filter((k) => !ax.includes(k)), removed = ax.filter((k) => !ay.includes(k));
    const list = Array.isArray(x) || Array.isArray(y), kept = list ? [] : ay.filter((k) => ax.includes(k) && !same((x as Record<string, unknown>)[k], (y as Record<string, unknown>)[k]));
    const of = (v: unknown, ks: string[]): Record<string, unknown> => Object.fromEntries(ks.map((k) => [k, (v as Record<string, unknown>)[k]]));
    out.push({ field, ...(added.length ? { added } : {}), ...(removed.length ? { removed } : {}), ...(kept.length ? { from: of(x, kept), to: of(y, kept) } : {}),
      ...(list && !added.length && !removed.length ? { from: x, to: y } : {}) });
  };
  for (const f of ["drop", "sell", "taskKeep", "cut", "potions", "noCookAhead", "bank", "budget"] as const) diff(f, a[f], b[f]); // S10-22: and a v2 file's budget (a line's: `<line> · budget`)
  const as = a.stages ?? [], bs = b.stages ?? [];
  diff("stages", as.map((s) => s.name), bs.map((s) => s.name));
  for (const s of bs) {
    const o = as.find((x) => x.name === s.name);
    if (o) for (const k of [...new Set([...Object.keys(o), ...Object.keys(s)])].filter((k) => k !== "name")) diff(`${s.name} · ${k}`, (o as unknown as Record<string, unknown>)[k], (s as unknown as Record<string, unknown>)[k]);
  }
  return out;
}

/** The stages of a file's text, the codes the catalog does not know (or that cannot be what their field asks) left out and
 *  named. Throws where the text is no stage list (the caller keeps the last good one). Task 041: and the top-level `sell`
 *  (a code → the count the bank keeps; one no merchant buys for gold is left out) and `cut` (products of one material).
 *  Task 045 (D): and `potions` (the potions the fleet will use, usedPotions; one that is no potion left out). Task 101: and `drop`
 *  (the codes destroyed: dropOf; one the catalog lacks or that stands on `sell` left out). Task 109: and `priorities` (prioritiesOf; `heroes`
 *  the account's characters, a name in `on` that is none of them left out). */
export function parseStages(text: string, heroes: string[] = Object.keys(DEFAULTS.on)): { stages: Stage[]; unknown: string[]; sell?: Record<string, number>; taskKeep?: Record<string, number>; cut?: string[]; potions?: string[]; noCookAhead?: string[]; drop?: string[]; bank?: { slots: number }; priorities?: Priorities; budget?: Budget } {
  const raw = JSON.parse(text) as { v?: unknown; stages?: unknown; lines?: unknown; budget?: unknown; sell?: Record<string, unknown>; taskKeep?: Record<string, unknown>; cut?: unknown; potions?: unknown; noCookAhead?: unknown; drop?: unknown; bank?: { slots?: unknown }; priorities?: unknown };
  // S10-19: `"v": 2` is the second reading (stageOf); a file with no `v` is read as before
  const v2 = raw?.v === 2;
  if (raw?.v != null && !v2) throw new Error(`v ${JSON.stringify(raw.v)} (2 or none)`);
  if (!Array.isArray(raw?.stages) || (!v2 && !raw.stages.length)) throw new Error("no `stages` list");
  const unknown: string[] = [];
  if (!v2) unknown.push(...(["lines", "budget"] as const).filter((k) => raw[k] != null).map((k) => `${k} (a v2 field)`));
  if (v2 && raw.lines != null && !Array.isArray(raw.lines)) unknown.push("lines (not a list)");
  const entry = (s0: Record<string, unknown>, i: number, line = false): Stage | undefined => {
    const s = line && typeof s0?.name !== "string" ? { ...s0, name: `line ${i + 1}` } : s0;
    if (typeof s?.name !== "string" || (!v2 && typeof s.fighters !== "number")) throw new Error(`stage ${i + 1}: a name${v2 ? " is" : " and a fighters level are"} asked`);
    // S10-19: in v2 a stage or a line with no `until` (or one of no kind) is named and left out; v1 names the v2 fields
    const until = v2 ? untilOf(s.until, heroes) : undefined;
    if (v2 && !until) return void unknown.push(`${s.name}: ${s.until == null ? "no until" : `until ${JSON.stringify(s.until)} (not a level, done or held)`}: left out`);
    if (v2 && s.fighters != null) unknown.push(`${s.name}: fighters (v2 reads until)`);
    if (!v2) unknown.push(...["until", "from", "skip"].filter((k) => s[k] != null).map((k) => `${s.name}: ${k} (a v2 field)`));
    if (v2 && !line && s.skip != null) unknown.push(`${s.name}: skip (a line's only)`);
    // S10-20: a line may carry two of the top's fields — `budget` (its keys over the top's) and `noCookAhead` (added); a stage neither
    if (v2 && !line) unknown.push(...(["budget", "noCookAhead"] as const).filter((k) => s[k] != null).map((k) => `${s.name}: ${k} (a line's only)`));
    const budget = v2 && line && s.budget != null ? parseBudget(s.budget, `${s.name}: `, unknown) : undefined;
    const noCook = v2 && line && s.noCookAhead != null ? cooked(s.noCookAhead, `${s.name}: `, unknown) : undefined;
    if (v2) unknown.push(...Object.keys(s).filter((k) => !FIELDS.includes(k)).map((k) => `${s.name}: ${k} (not a stage's field)`));
    const from = v2 && typeof s.from === "string" ? s.from : undefined;
    if (v2 && s.from != null && from == null) unknown.push(`${s.name}: from (not a string)`);
    const levels = (field: "crafts" | "gathering", ok: Lane[]): Record<string, number> | undefined => {
      const v = s[field] as Record<string, unknown> | undefined;
      if (v == null) return undefined;
      const out: Record<string, number> = {};
      for (const [k, n] of Object.entries(v)) {
        if (ok.includes(k as Lane) && typeof n === "number") out[k] = n;
        else unknown.push(`${s.name}: ${field}.${k} (${ok.includes(k as Lane) ? "not a level" : field === "crafts" ? "not a gear craft" : "not a gathering skill"})`);
      }
      return out;
    };
    const codes = (field: "pieces" | "achievements" | "spawns" | "skip", known: (c: string) => string | undefined): string[] | undefined => {
      const v = s[field];
      if (v == null) return undefined;
      return (Array.isArray(v) ? v : []).filter((c): c is string => {
        const why = typeof c === "string" ? known(c) : "not a code";
        if (why) unknown.push(`${s.name}: ${field} ${String(c)} (${why})`);
        return !why;
      });
    };
    const crafts = levels("crafts", GEAR_CRAFT), gathering = levels("gathering", GATHER_LANES);
    const pieces = codes("pieces", (c) => { const it = item(c); return !it ? "unknown" : !SLOTS_FOR_TYPE[it.type] || it.subtype === "tool" ? "not a wearable" : undefined; });
    const achievements = codes("achievements", (c) => (achievement(c) ? undefined : "unknown"));
    const spawns = codes("spawns", (c) => (achievement(c) ? undefined : "unknown")); // task 135 (A)
    const skip = v2 && line ? codes("skip", (c) => (achievement(c) || item(c) ? undefined : "unknown")) : undefined; // S10-19 (C)
    // task 070 (A): `party.third` — a name (whether it is a worker that is on is the World's: thirdOf); another key is named.
    // Task 071 (B): `party.raids` — the raids the party attends, each a raid on the map (an unknown code named and left out)
    let party: Stage["party"];
    if (s.party != null) for (const [k, v] of Object.entries(typeof s.party === "object" ? (s.party as Record<string, unknown>) : { "": s.party })) {
      if (k === "third" && typeof v === "string") party = { ...party, third: v };
      // task 107 (C.1): or a list of names — the farm's thirds (thirdsOf); `raidThird`, a name — the raid's third with a list
      // task 110 (A.5): an empty list is no third (no farm, no raid's third but `raidThird`)
      else if (k === "third" && Array.isArray(v) && v.every((x) => typeof x === "string")) party = { ...party, third: v as string[] };
      else if (k === "raidThird" && typeof v === "string") party = { ...party, raidThird: v };
      else if (k === "raids" && Array.isArray(v)) party = { ...party, raids: v.filter((c): c is string => {
        const ok = typeof c === "string" && catalog().maps.some((m) => m.interactions?.content?.type === "raid" && m.interactions.content.code === c);
        if (!ok) unknown.push(`${s.name}: party.raids ${String(c)} (not a raid)`);
        return ok;
      }) };
      // task 073 (B): `party.runes` — a rune a merchant sells for gold → the count the party holds (a whole number from 0 up)
      else if (k === "runes" && v != null && typeof v === "object" && !Array.isArray(v)) {
        const runes: Record<string, number> = {};
        for (const [c, n] of Object.entries(v as Record<string, unknown>)) {
          const why = item(c)?.type !== "rune" || ![...catalog().npcs.values()].some((x) => x.items?.some((o) => o.code === c && o.currency === "gold" && o.buy_price != null)) ? "no merchant sells it for gold" : typeof n !== "number" || !Number.isInteger(n) || n < 0 ? "not a count" : undefined;
          if (why) unknown.push(`${s.name}: party.runes ${c} (${why})`);
          else runes[c] = n as number;
        }
        party = { ...party, runes };
      }
      // task 083 (B): `party.raidPieces` — wearables the raid's sets may ask beside `pieces` (an unknown code, a tool, potion or rune named)
      else if (k === "raidPieces" && Array.isArray(v)) party = { ...party, raidPieces: v.filter((c): c is string => {
        const it = typeof c === "string" ? item(c) : undefined, why = !it ? "unknown" : !SLOTS_FOR_TYPE[it.type] || it.subtype === "tool" || it.type === "utility" || it.type === "rune" ? "not a piece" : undefined;
        if (why) unknown.push(`${s.name}: party.raidPieces ${String(c)} (${why})`);
        return !why;
      }) };
      // task 132 (C): `party.raidParties` — the most parties at a raid (a whole number from 1; 1: one party as before)
      else if (k === "raidParties" && typeof v === "number" && Number.isInteger(v) && v >= 1) party = { ...party, raidParties: v };
      // task 133 (B): `party.farm` — a boss → the potions a farm win may drink (an unknown boss or a code no potion named and left out)
      else if (k === "farm" && v != null && typeof v === "object" && !Array.isArray(v)) {
        const farm: Record<string, string[]> = {};
        for (const [b, ps] of Object.entries(v as Record<string, unknown>)) {
          if (monsterOf(b)?.type !== "boss" || !Array.isArray(ps)) { unknown.push(`${s.name}: party.farm ${b} (${monsterOf(b)?.type !== "boss" ? "not a boss" : "not a list"})`); continue; }
          farm[b] = ps.filter((c): c is string => { const ok = typeof c === "string" && item(c)?.type === "utility"; if (!ok) unknown.push(`${s.name}: party.farm ${b} ${String(c)} (not a potion)`); return ok; });
        }
        party = { ...party, farm };
      }
      else unknown.push(`${s.name}: party${k ? `.${k}` : ""} (${k === "third" ? "not a name or a list of names" : k === "raidThird" ? "not a name" : k === "raids" || k === "raidPieces" ? "not a list" : k === "runes" || k === "farm" ? "not a map" : k === "raidParties" ? "not a count from 1" : "not known"})`);
    }
    // task 079 (D): `buy` — a wearable → { count, max, when }: a piece bought (count copies at most, max gold each) once `when` is held
    let buy: Stage["buy"];
    if (s.buy != null) for (const [c, v] of Object.entries(typeof s.buy === "object" && !Array.isArray(s.buy) ? (s.buy as Record<string, unknown>) : { "": s.buy })) {
      const x = (v ?? {}) as { count?: unknown; max?: unknown; when?: unknown }, it = item(c);
      const why = !it || !SLOTS_FOR_TYPE[it.type] ? "not a wearable" : typeof x.count !== "number" || !Number.isInteger(x.count) || x.count < 1 ? "not a count" : (x.max != null || !v2) && (typeof x.max !== "number" || !(x.max > 0)) ? "not a price" : typeof x.when !== "string" || !item(x.when) ? "`when` not a code" : undefined;
      if (why) unknown.push(`${s.name}: buy${c ? `.${c}` : ""} (${why})`);
      else buy = { ...buy, [c]: { count: x.count as number, ...(x.max != null ? { max: x.max as number } : {}), when: x.when as string } }; // S10-20: a v2 line's max optional (budget.ts lineMax)
    }
    // task 138 (B): `make` — a listed wearable → { count }: made up to `count` copies worn and banked, though no work asks it (a code that
    // is no wearable or not on the stage's `pieces`, a piece with no recipe, a count that is no whole number from 1 named and left out)
    let make: Stage["make"];
    if (s.make != null) for (const [c, v] of Object.entries(typeof s.make === "object" && !Array.isArray(s.make) ? (s.make as Record<string, unknown>) : { "": s.make })) {
      const n = (v as { count?: unknown } | null)?.count, it = item(c);
      const why = !it || !SLOTS_FOR_TYPE[it.type] || it.subtype === "tool" ? "not a wearable" : !pieces?.includes(c) ? "not on the stage's pieces" : !it.craft ? "no recipe: `buy` it" : typeof n !== "number" || !Number.isInteger(n) || n < 1 ? "not a count" : undefined;
      if (why) unknown.push(`${s.name}: make${c ? `.${c}` : ""} (${why})`);
      else make = { ...make, [c]: { count: n as number } };
    }
    // task 086: `worthFloor` — hours a 1,000 gold, from 0 up
    const wf = v2 ? undefined : s.worthFloor, worthFloor = typeof wf === "number" && wf >= 0 ? wf : undefined;
    if (wf != null && worthFloor == null) unknown.push(`${s.name}: worthFloor (not hours a 1,000 gold from 0 up)`);
    if (v2 && s.worthFloor != null) unknown.push(`${s.name}: worthFloor (v2 reads budget.worth)`); // S10-20
    // task 117 (B): `short` — hours from 0 up (another value named and left out)
    const sh = s.short, short = typeof sh === "number" && sh >= 0 ? sh : undefined;
    if (sh != null && short == null) unknown.push(`${s.name}: short (not hours from 0 up)`);
    // task 118 (A): `merchant` — a code an event's merchant sells for gold → { for, max, gold }: bought for `for` at the merchant's next
    // visit (a code no event's merchant sells, a `for` that is no achievement of the stage's list, a `max` or `gold` that is no number above
    // 0 named and left out)
    let merchant: Stage["merchant"], trades: Stage["trades"];
    if (s.merchant != null) for (const [c, v] of Object.entries(typeof s.merchant === "object" && !Array.isArray(s.merchant) ? (s.merchant as Record<string, unknown>) : { "": s.merchant })) {
      const x = (v ?? {}) as { for?: unknown; max?: unknown; gold?: unknown; count?: unknown; keep?: unknown };
      // task 144 (A): a line with a `count` and no `for` — a code an event's merchant sells for another currency, held up to the count, `keep`
      // of the currency left (a code none sells so, a count or keep that is no whole number from 0 up named and left out)
      if (x.count != null && x.for == null) {
        const other = [...catalog().events.values()].some((e) => e.content.type === "npc" && npcOf(e.content.code)?.items?.some((o) => o.code === c && o.currency !== "gold" && o.buy_price != null));
        const n = (y: unknown): boolean => typeof y === "number" && Number.isInteger(y) && y >= 0;
        const why = !other ? "no event's merchant sells it for another currency" : !n(x.count) ? "`count` not a count" : x.keep != null && !n(x.keep) ? "`keep` not a count" : undefined;
        if (why) unknown.push(`${s.name}: merchant${c ? `.${c}` : ""} (${why})`);
        else trades = { ...trades, [c]: { count: x.count as number, keep: (x.keep as number | undefined) ?? 0 } };
        continue;
      }
      const sold = [...catalog().events.values()].some((e) => e.content.type === "npc" && npcOf(e.content.code)?.items?.some((o) => o.code === c && o.currency === "gold" && o.buy_price != null));
      const why = !sold ? "no event's merchant sells it for gold" : typeof x.for !== "string" || !achievement(x.for) ? "`for` not an achievement" : !achievements?.includes(x.for) ? `${x.for} not on the stage's achievements` : (x.max != null || !v2) && (typeof x.max !== "number" || !(x.max > 0)) ? "`max` not a price" : typeof x.gold !== "number" || !(x.gold > 0) ? "`gold` not a number above 0" : undefined;
      if (why) unknown.push(`${s.name}: merchant${c ? `.${c}` : ""} (${why})`);
      else merchant = { ...merchant, [c]: { for: x.for as string, ...(x.max != null ? { max: x.max as number } : {}), gold: x.gold as number } };
    }
    // task 087 (C): `gateOrder` — gear crafts, each once (one that is no gear craft named and left out)
    const gateOrder = s.gateOrder == null ? undefined : (Array.isArray(s.gateOrder) ? s.gateOrder : [s.gateOrder]).filter((c, j, a): c is string => {
      const why = typeof c !== "string" || !GEAR_CRAFT.includes(c as Lane) ? "not a gear craft" : a.indexOf(c) !== j ? "twice" : undefined;
      if (why) unknown.push(`${s.name}: gateOrder ${String(c)} (${why})`);
      return !why;
    });
    // task 089 (A): `bids` — a code → { max }: a buy order may be placed for it, at most `max` gold a unit; task 093 (C): `count`, the
    // most units the fleet holds and bids for together (one that is no whole number from 1 left out and named, the line kept)
    let bids: Stage["bids"];
    if (s.bids != null) for (const [c, v] of Object.entries(typeof s.bids === "object" && !Array.isArray(s.bids) ? (s.bids as Record<string, unknown>) : { "": s.bids })) {
      const { max, count } = (v ?? {}) as { max?: unknown; count?: unknown };
      const why = !item(c) ? "not a code" : (max != null || !v2) && (typeof max !== "number" || !Number.isInteger(max) || max < 1) ? "not a price" : undefined;
      const n = count == null ? undefined : typeof count === "number" && Number.isInteger(count) && count >= 1 ? count : null;
      if (n === null && !why) unknown.push(`${s.name}: bids.${c}.count (not a count)`);
      if (why) unknown.push(`${s.name}: bids${c ? `.${c}` : ""} (${why})`);
      else bids = { ...bids, [c]: { ...(max != null ? { max: max as number } : {}), ...(n ? { count: n } : {}) } };
    }
    // task 100: `offers` — a code → { min, keep? }: sold on the exchange, never under `min` gold a unit, `keep` units left in the bank
    // (a line with an unknown code, a `min` that is no whole number from 1 or a `keep` that is no whole number from 0 named and left out)
    let offers: Stage["offers"];
    if (s.offers != null) for (const [c, v] of Object.entries(typeof s.offers === "object" && !Array.isArray(s.offers) ? (s.offers as Record<string, unknown>) : { "": s.offers })) {
      const { min, keep } = (v ?? {}) as { min?: unknown; keep?: unknown };
      const why = !item(c) ? "not a code" : typeof min !== "number" || !Number.isInteger(min) || min < 1 ? "not a price" : keep != null && (typeof keep !== "number" || !Number.isInteger(keep) || keep < 0) ? "`keep` not a count" : undefined;
      if (why) unknown.push(`${s.name}: offers${c ? `.${c}` : ""} (${why})`);
      else offers = { ...offers, [c]: { min: min as number, ...(keep ? { keep: keep as number } : {}) } };
    }
    // task 095 (D): `train` — a gear craft → the recipes it trains on (a key that is no gear craft, a code that is no recipe of it named)
    let train: Stage["train"];
    if (s.train != null) for (const [k, v] of Object.entries(typeof s.train === "object" && !Array.isArray(s.train) ? (s.train as Record<string, unknown>) : { "": s.train })) {
      if (!GEAR_CRAFT.includes(k as Lane) || !Array.isArray(v)) { unknown.push(`${s.name}: train${k ? `.${k}` : ""} (${GEAR_CRAFT.includes(k as Lane) ? "not a list" : "not a gear craft"})`); continue; }
      const list = v.filter((c): c is string => {
        const why = typeof c !== "string" || !item(c) ? "not a code" : item(c)!.craft?.skill !== k ? `no ${k} recipe` : undefined;
        if (why) unknown.push(`${s.name}: train.${k} ${String(c)} (${why})`);
        return !why;
      });
      if (list.length) train = { ...train, [k]: list };
    }
    // task 103 (A): `alone` — a monster → the potions a fight alone may drink against it though `potions` lists them (an unknown
    // monster, a code that is no potion named and left out); task 122 (D): an empty list kept — no potion at all against it
    let alone: Stage["alone"];
    if (s.alone != null) for (const [k, v] of Object.entries(typeof s.alone === "object" && !Array.isArray(s.alone) ? (s.alone as Record<string, unknown>) : { "": s.alone })) {
      if (!monsterOf(k) || !Array.isArray(v)) { unknown.push(`${s.name}: alone${k ? `.${k}` : ""} (${monsterOf(k) ? "not a list" : "not a monster"})`); continue; }
      const list = v.filter((c): c is string => {
        const why = typeof c !== "string" || !item(c) ? "not a code" : item(c)!.subtype !== "potion" ? "not a potion" : undefined;
        if (why) unknown.push(`${s.name}: alone.${k} ${String(c)} (${why})`);
        return !why;
      });
      if (list.length || !v.length) alone = { ...alone, [k]: list };
    }
    // task 115: `lone` — a worker → hours a UTC day (a value that is no number from 0 up named and left out; a name that is no worker
    // that is on is the World's: loneOff)
    let lone: Stage["lone"];
    if (s.lone != null) for (const [k, v] of Object.entries(typeof s.lone === "object" && !Array.isArray(s.lone) ? (s.lone as Record<string, unknown>) : { "": s.lone })) {
      if (typeof v === "number" && v >= 0) lone = { ...lone, [k]: v };
      else unknown.push(`${s.name}: lone${k ? `.${k}` : ""} (not a number)`);
    }
    // `hands` — a worker → { a gathering skill → a level } (another skill or a value that is no level named and left out)
    let hands: Stage["hands"];
    if (s.hands != null) for (const [k, v] of Object.entries(typeof s.hands === "object" && !Array.isArray(s.hands) ? (s.hands as Record<string, unknown>) : { "": s.hands })) {
      const to = Object.entries(v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {}).filter(([l, n]) => {
        const ok = GATHER_LANES.includes(l as Lane) && typeof n === "number" && n >= 1;
        if (!ok) unknown.push(`${s.name}: hands.${k}.${l} (${GATHER_LANES.includes(l as Lane) ? "not a level" : "not a gathering skill"})`);
        return ok;
      });
      if (to.length) hands = { ...hands, [k]: Object.fromEntries(to) as Record<string, number> };
      else if (!v || typeof v !== "object") unknown.push(`${s.name}: hands${k ? `.${k}` : ""} (not a skill and its level)`);
    }
    // task 137 (D): `fallbacks` — a worker → a gathering skill (a name that is no hero, a skill that is no gathering one named and left out;
    // a role is read at the decision alone, roles.ts roleOfCh: a hero that is no worker has no lanes there, its fallback its own)
    let fallbacks: Stage["fallbacks"];
    if (s.fallbacks != null) for (const [k, v] of Object.entries(typeof s.fallbacks === "object" && !Array.isArray(s.fallbacks) ? (s.fallbacks as Record<string, unknown>) : { "": s.fallbacks })) {
      if (heroes.includes(k) && GATHER_LANES.includes(v as Lane)) fallbacks = { ...fallbacks, [k]: v as string };
      else unknown.push(`${s.name}: fallbacks${k ? `.${k}` : ""} (${heroes.includes(k) ? "not a gathering skill" : "not a hero"})`);
    }
    const fighters = !v2 ? s.fighters as number : until && "level" in until && !until.skill && !until.hero ? until.level : 0;
    return { name: s.name, fighters, ...(until ? { until } : {}), ...(from ? { from } : {}), ...(line ? { line: true as const } : {}), ...(skip?.length ? { skip } : {}), ...(lone ? { lone } : {}), ...(hands ? { hands } : {}), ...(fallbacks ? { fallbacks } : {}), ...(short != null ? { short } : {}), ...(merchant ? { merchant } : {}), ...(trades ? { trades } : {}), ...(alone ? { alone } : {}), ...(train ? { train } : {}), ...(crafts ? { crafts } : {}), ...(gathering ? { gathering } : {}), ...(pieces ? { pieces } : {}), ...(achievements ? { achievements } : {}), ...(spawns ? { spawns } : {}), ...(party ? { party } : {}), ...(buy ? { buy } : {}), ...(make ? { make } : {}), ...(worthFloor != null ? { worthFloor } : {}), ...(gateOrder?.length ? { gateOrder } : {}), ...(bids ? { bids } : {}), ...(offers ? { offers } : {}), ...(budget ? { budget } : {}), ...(noCook ? { noCookAhead: noCook } : {}) };
  };
  // S10-19: a v2 file's lines follow its stages in one list, each marked `line` (stageOf tells them apart)
  const stages = [...raw.stages.map((s: Record<string, unknown>, i: number) => entry(s, i)), ...(v2 && Array.isArray(raw.lines) ? raw.lines.map((s: Record<string, unknown>, i: number) => entry(s, i, true)) : [])].filter((s): s is Stage => !!s);
  let sell: Record<string, number> | undefined;
  if (raw.sell != null) {
    sell = {};
    for (const [c, n] of Object.entries(raw.sell)) {
      const why = !item(c) ? "unknown" : typeof n !== "number" || n < 0 ? "not a count" : !npcForSell(c) ? "no merchant buys it for gold" : undefined;
      if (why) unknown.push(`sell ${c} (${why})`);
      else sell[c] = n as number;
    }
  }
  // task 129 (A): `taskKeep` — a code → the units the bank keeps from an items task (tasks.ts itemsFill); an unknown code or a count that
  // is no number from 0 up left out and named, as `sell`'s
  let taskKeep: Record<string, number> | undefined;
  if (raw.taskKeep != null) {
    taskKeep = {};
    for (const [c, n] of Object.entries(raw.taskKeep)) {
      const why = !item(c) ? "unknown" : typeof n !== "number" || !(n >= 0) ? "not a count" : undefined;
      if (why) unknown.push(`taskKeep ${c} (${why})`);
      else taskKeep[c] = n as number;
    }
  }
  const cut = raw.cut == null ? undefined : (Array.isArray(raw.cut) ? raw.cut : []).filter((c): c is string => {
    const it = typeof c === "string" ? item(c) : undefined;
    const why = typeof c !== "string" ? "not a code" : !it ? "unknown" : it.craft?.items.length !== 1 ? "not made of one material" : undefined;
    if (why) unknown.push(`cut ${String(c)} (${why})`);
    return !why;
  });
  const potions = raw.potions == null ? undefined : (Array.isArray(raw.potions) ? raw.potions : []).filter((c): c is string => {
    const why = typeof c !== "string" ? "not a code" : !item(c) ? "unknown" : item(c)!.subtype !== "potion" ? "not a potion" : undefined;
    if (why) unknown.push(`potions ${String(c)} (${why})`);
    return !why;
  });
  // task 049 (B.2): cooked foods the cook ahead does not make (one that is no cooked food left out)
  const noCookAhead = raw.noCookAhead == null ? undefined : cooked(raw.noCookAhead, "", unknown);
  const drop = raw.drop == null ? undefined : (Array.isArray(raw.drop) ? raw.drop : []).filter((c): c is string => {
    const why = typeof c !== "string" ? "not a code" : !item(c) ? "unknown" : raw.sell != null && c in raw.sell ? "also on sell" : undefined;
    if (why) unknown.push(`drop ${String(c)} (${why})`);
    return !why;
  });
  // task 102 (C): the bank's slots the planning chat asks for — a whole number of slots, else named and left out
  // S10-20: a v2 file's `bank` is named and not read (budget.free); its `budget` is read
  const n = raw.bank?.slots, bankOk = !v2 && typeof n === "number" && Number.isInteger(n) && n > 0;
  if (raw.bank != null && !bankOk) unknown.push(v2 ? "bank (v2 reads budget.free)" : `bank.slots ${JSON.stringify(n ?? null)} (not a number of slots)`);
  const priorities = raw.priorities == null ? undefined : prioritiesOf(raw.priorities, heroes, unknown, v2);
  const budget = v2 && raw.budget != null ? parseBudget(raw.budget, "", unknown) : undefined;
  return { stages, unknown, ...(sell ? { sell } : {}), ...(taskKeep ? { taskKeep } : {}), ...(cut ? { cut } : {}), ...(potions ? { potions } : {}), ...(noCookAhead ? { noCookAhead } : {}), ...(drop ? { drop } : {}), ...(raw.bank != null && bankOk ? { bank: { slots: n as number } } : {}), ...(priorities ? { priorities } : {}), ...(budget ? { budget } : {}) };
}
/** Task 049 (B.2): cooked foods (one that is no cooked food named and left out) — the top's `noCookAhead`; S10-20: and a line's. */
function cooked(v: unknown, where: string, unknown: string[]): string[] {
  return (Array.isArray(v) ? v : []).filter((c): c is string => {
    const why = typeof c !== "string" ? "not a code" : !item(c) ? "unknown" : item(c)!.craft?.skill !== "cooking" ? "not a cooked food" : undefined;
    if (why) unknown.push(`${where}noCookAhead ${String(c)} (${why})`);
    return !why;
  });
}

/** S10-19: the keys a v2 stage or line may hold (another is named and left out: a top-level field on a line, opening.json's noCookAhead). */
const FIELDS = ["name", "fighters", "until", "from", "skip", "crafts", "gathering", "pieces", "achievements", "spawns", "party", "buy", "make", "worthFloor", "short", "merchant", "gateOrder", "bids", "offers", "train", "alone", "lone", "hands", "fallbacks", "about", "budget", "noCookAhead"];
/** S10-19: a v2 `until` — a level (every fighter's; `skill`: the fleet's highest in it; `hero`: that hero's combat), an achievement `done`,
 *  or codes `held`; its codes and names known. Undefined: none, or not one of the three. */
function untilOf(u: unknown, heroes: string[]): Until | undefined {
  if (!u || typeof u !== "object" || Array.isArray(u)) return undefined;
  const x = u as Record<string, unknown>, keys = Object.keys(x);
  const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1;
  if ("level" in x) {
    const skill = x.skill, hero = x.hero;
    const ok = whole(x.level) && keys.every((k) => k === "level" || k === "skill" || k === "hero") && (skill == null || hero == null)
      && (skill == null || [...GATHER_LANES, ...CRAFT_LANES].includes(skill as Lane)) && (hero == null || heroes.includes(hero as string));
    return ok ? { level: x.level as number, ...(skill != null ? { skill: skill as string } : {}), ...(hero != null ? { hero: hero as string } : {}) } : undefined;
  }
  if (keys.length !== 1) return undefined;
  if (typeof x.done === "string") return achievement(x.done) ? { done: x.done } : undefined;
  const h = x.held && typeof x.held === "object" && !Array.isArray(x.held) ? Object.entries(x.held as Record<string, unknown>) : [];
  return h.length && h.every(([c, n]) => !!item(c) && whole(n)) ? { held: Object.fromEntries(h) as Record<string, number> } : undefined;
}
/** S10-19: an `until` has come, on the World alone (the service and a road end a line on the same step). */
export function reached(u: Until, world: World): boolean {
  if ("done" in u) { const a = world.achievements.find((x) => x.code === u.done); return !!a && isDone(a); }
  if ("held" in u) return Object.entries(u.held).every(([c, n]) => { const h = heldOf(world, c); return h.bank + h.bags + h.worn >= n; });
  if (u.hero) return (world.characters.find((c) => c.name === u.hero)?.level ?? 0) >= u.level;
  if (u.skill) return Math.max(0, ...world.characters.map((c) => levelOf(c, u.skill as Lane))) >= u.level;
  return world.characters.every((c) => roleOfCh(c, world.config) !== "fighter" || c.level >= u.level);
}

/** Task 109: the field `priorities` — named and left out: a value that is no number, a `minWin` outside 0.5–0.99, a negative gold, a name
 *  in `on` that is no character of the account, a key the field does not know; the rest kept. */
function prioritiesOf(v: unknown, heroes: string[], unknown: string[], v2 = false): Priorities | undefined {
  const map = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
  if (!map(v)) return void unknown.push("priorities (not a map)");
  const out: Priorities = {}, bad = (k: string, x: unknown, why: string): false => (unknown.push(`priorities: ${k} ${JSON.stringify(x)} (${why})`), false);
  const gold = (k: string, x: unknown): x is number => (typeof x !== "number" ? bad(k, x, "not a number") : x < 0 ? bad(k, x, "a negative gold") : true);
  for (const [k, x] of Object.entries(v)) {
    if (k === "minWin") { if (typeof x !== "number") bad(k, x, "not a number"); else if (x < 0.5 || x > 0.99) bad(k, x, "outside 0.5–0.99"); else out.minWin = x; }
    else if (v2 && (k === "goldDay" || k === "expansionCap" || k === "raidGold" || k === "market")) unknown.push(`priorities: ${k} (v2 reads budget)`); // S10-20
    else if (k === "goldDay" || k === "expansionCap" || k === "raidGold") { if (gold(k, x)) out[k] = x; }
    else if (k === "market") {
      if (!map(x)) { bad(k, x, "not a map"); continue; }
      for (const [k2, y] of Object.entries(x)) if (k2 !== "day" && k2 !== "piece") unknown.push(`priorities: market.${k2} (unknown key)`); else if (gold(`market.${k2}`, y)) out.market = { ...out.market, [k2]: y };
    } else if (k === "on") {
      if (!Array.isArray(x)) { bad(k, x, "not a list"); continue; }
      out.on = x.filter((h): h is string => typeof h === "string" && heroes.includes(h) || bad("on", h, "no character of the account"));
    } else unknown.push(`priorities: ${k} (unknown key)`);
  }
  return out;
}
/** Task 109: the stored config with the stage's priorities over it — a key the field holds in place of the stored one; `on` names who the
 *  planner plays (a character left off is off). The runtime (state/planner.ts configOf: the World, the executor's floor, the status, the
 *  outlook's child) and `npm run outlook` (a snapshot's `planner.priorities`) read through it. */
export function withPriorities(cfg: PlannerConfig, p: Priorities | null | undefined): PlannerConfig {
  if (!p) return cfg;
  return {
    ...cfg,
    ...(p.minWin != null ? { risk: { ...cfg.risk, minWin: p.minWin } } : {}),
    ...(p.market ? { market: { day: p.market.day ?? cfg.market!.day, piece: p.market.piece ?? cfg.market!.piece } } : {}),
    ...(p.goldDay != null ? { goldDay: p.goldDay } : {}),
    ...(p.expansionCap != null ? { expansionCap: p.expansionCap } : {}),
    ...(p.raidGold != null ? { raidGold: p.raidGold } : {}),
    ...(p.on ? { on: Object.fromEntries([...Object.keys(cfg.on), ...p.on].map((n) => [n, p.on!.includes(n)])) } : {}),
  };
}

/** Task 043 (B.3)'s nine, as task 043 named them — a party's kit (042: the splash potion, the element boosts), the greater health
 *  and health boost potions (from 40), the teleport potions: the list of a stage file with no `potions` (task 045, D). */
const USED = ["health_splash_potion", "air_boost_potion", "earth_boost_potion", "fire_boost_potion", "water_boost_potion", "greater_health_potion", "health_boost_potion", "forest_bank_potion", "recall_potion"];
/** Task 045 (D): the potions the fleet will use (stage.json `potions`, World.potions) — the alchemy lane's preference (train.ts). */
export const usedPotions = (world: Pick<World, "potions">): string[] => world.potions ?? USED;
/** Task 045 (D): the party's potions — the fight potions of that list (a utility slot's: the restore potions and the boosts).
 *  No fight alone takes one, whatever POTIONS says (reach.ts poolOf, consumables.ts potionSet, exec.ts fightSetFor); a party's
 *  solve does (party.ts setOf). The small ones (minor and plain health potions) are not on it: 031's rule. */
export const partyPotions = (world: Pick<World, "potions">): Set<string> => new Set(usedPotions(world).filter((c) => item(c)?.type === "utility" && !NAMED_ONLY.has(c)));
/** Task 144 (B): the potions drunk only where a line names them, whatever the bank holds — the Champagne (1 Star Dust at the Nomadic
 *  Merchant): a fight alone against a monster whose `alone` names it (soloKept), a farm at a boss whose `party.farm` names it (party.ts
 *  stockOf); never a raid, a task's fight (decide.ts coinCandFor), an event's boss or a fight no line names. Off `partyPotions` too. */
export const NAMED_ONLY: ReadonlySet<string> = new Set(["champagne"]);
/** Task 103 (A): the current stage's `alone` potions against a monster — a fight alone there may wear and drink them though the
 *  stage's `potions` lists them (the island: the Sea Marauder on the party's Greater Health). None: no field, another monster. */
export const aloneOf = (world: World, monster?: string): string[] => (monster && stageOf(world)?.alone?.[monster]) || [];
/** Task 122 (D): the stage's `alone` names the monster with an empty list — a fight alone against it drinks no potion (the efreet before
 *  the sword and the three: the gear alone decides it). */
export const aloneNone = (world: World, monster?: string): boolean => !!monster && stageOf(world)?.alone?.[monster]?.length === 0;
let utilities: Set<string> | undefined;
/** Task 103 (A): the party's potions a fight alone against `monster` leaves out — partyPotions less the stage's word for it; task 122 (D):
 *  every potion where that word is none. */
export function soloKept(world: World, monster?: string): Set<string> {
  if (aloneNone(world, monster)) return (utilities ??= new Set([...catalog().items.values()].filter((i) => i.type === "utility").map((i) => i.code)));
  const kept = new Set([...partyPotions(world), ...NAMED_ONLY]), free = aloneOf(world, monster); // task 144 (B): the named-only ones too
  return free.length ? new Set([...kept].filter((c) => !free.includes(c))) : kept;
}

/** Task 083 (B): the current stage's `party.raidPieces` — made where the raid's kit plan wears them (party.ts kitPieces), kept by
 *  the tidy (bank.ts), out of every pool but the raid's (decide.ts setPoolOut; party.ts stockOf puts them back). */
export const raidPieces = (world: World): string[] => stageOf(world)?.party?.raidPieces ?? [];

const memo = new WeakMap<World, Stage | null>();
/** The current stage: the first whose `fighters` level some fighter has not reached, else the last; none without stages.
 *  S10-19: a v2 file's (its entries carry `until`) is v2Of's — the lines in force laid over the stage in force. */
export function stageOf(world: World): Stage | undefined {
  const ss = world.stages;
  if (!ss?.length) return undefined;
  let s = memo.get(world);
  if (s === undefined) {
    const fighters = world.characters.filter((c) => roleOfCh(c, world.config) === "fighter");
    memo.set(world, (s = ss[0].until ? v2Of(ss, world) : ss.find((x) => fighters.some((c) => c.level < x.fighters)) ?? ss[ss.length - 1]));
  }
  return s ?? undefined;
}
const laid = new WeakMap<Stage[], Map<string, Stage | null>>();
/** S10-19: the stage in force (the first whose `until` has not come; past the last, none) with the lines in force over it — a map key or
 *  a number of a line wins, a list adds, the earlier line over the later; a line's `skip` takes its codes off `pieces`, `achievements`,
 *  `spawns` and `train`. Null: neither. One object for each set in force, so the readers' memos hold. */
function v2Of(ss: Stage[], world: World): Stage | null {
  const on = ss.map((x, i) => (reached(x.until!, world) ? -1 : i)).filter((i) => i >= 0);
  const st = on.find((i) => !ss[i].line), ls = on.filter((i) => ss[i].line);
  const key = [st ?? "", ...ls].join(",");
  let byKey = laid.get(ss);
  if (!byKey) laid.set(ss, (byKey = new Map()));
  const hit = byKey.get(key);
  if (hit !== undefined) return hit;
  if (st == null && !ls.length) { byKey.set(key, null); return null; }
  const out: Record<string, unknown> = { ...(st != null ? ss[st] : { name: "lines", fighters: 0 }), v: 2 };
  for (const l of ls.map((i) => ss[i]).reverse()) for (const [k, x] of Object.entries(l)) {
    if (k === "name" || k === "fighters" || k === "until" || k === "from" || k === "line") continue;
    const y = out[k];
    out[k] = Array.isArray(x) ? [...new Set([...x, ...(Array.isArray(y) ? y : [])])] : x && typeof x === "object" ? { ...(y as object), ...x } : x;
  }
  const skip = new Set((out.skip as string[] | undefined) ?? []);
  if (skip.size) {
    for (const k of ["pieces", "achievements", "spawns"]) if (Array.isArray(out[k])) out[k] = (out[k] as string[]).filter((c) => !skip.has(c));
    if (out.train) out.train = Object.fromEntries(Object.entries(out.train as Record<string, string[]>).map(([l, cs]) => [l, cs.filter((c) => !skip.has(c))]).filter(([, cs]) => cs.length));
  }
  const s = out as unknown as Stage;
  byKey.set(key, s);
  inForce.set(s, key);
  return s;
}
const inForce = new WeakMap<Stage, string>();
/** S10-19: a memo's word for the stage in force — its name, and in a v2 file the stage and lines in force too (one name, many sets). */
export const stageKey = (world: World): string => { const s = stageOf(world); return !s ? "" : s.v === 2 ? `${s.name}#${inForce.get(s)}` : s.name; };
/** S10-19 (B): an achievement the stage prefers — a v2 stage's list (with no list, every one), and in v1 every objective (targets.ts
 *  lists those alone): the XP pick's bonus (decide.ts) and the bosses' parties (gear.ts need (d), party.ts) read the preferred alone. */
export const preferred = (world: World, code: string): boolean => { const st = stageOf(world); return st?.v !== 2 || !st.achievements || st.achievements.includes(code); };
/** S10-19: the stage in force and every stage after it (bank.ts: the pieces the planning chat still lists) — a v2 file's lines are
 *  in force already (laid over the first), never ahead. */
export function stagesAhead(world: World): Stage[] {
  const ss = world.stages ?? [], cur = stageOf(world);
  if (!cur) return [];
  if (cur.v !== 2) return ss.slice(ss.indexOf(cur));
  const i = ss.findIndex((x) => !x.line && x.name === cur.name && !reached(x.until!, world));
  return [cur, ...(i < 0 ? [] : ss.slice(i + 1).filter((x) => !x.line))];
}

/** Task 070 (A): the stage's `party.third` — a character that is on and a worker joins the fighters' party (party.ts
 *  partyChoice); a name that is neither is ignored (the Stage card names it: thirdOff). It stays a worker everywhere else. */
export function thirdOf(world: World): string | undefined {
  const p = stageOf(world)?.party, n = p?.raidThird ?? (Array.isArray(p?.third) ? p!.third[0] : p?.third); // task 107 (C.1): a list's raid third
  return workerOn(world, n) ? n : undefined;
}
const workerOn = (world: World, n: string | undefined): boolean => { const ch = world.characters.find((c) => c.name === n); return !!ch && !!world.config.on[ch.name] && roleOfCh(ch, world.config) === "worker"; };
/** Task 107 (C.1): the farm's thirds — `party.third` as a list, those of it that are on and workers, in its order (party.ts farmOf);
 *  none for a name (the start's party: the third of the raid and of a first kill alone). */
export function thirdsOf(world: World): string[] {
  const t = stageOf(world)?.party?.third;
  return Array.isArray(t) ? t.filter((n) => workerOn(world, n)) : [];
}
/** Task 115: the current stage's `lone` hours of a worker that is on — a UTC day's (0: none, a 0, no field, or no such worker). */
export const loneOf = (world: World, name: string): number => (workerOn(world, name) && stageOf(world)?.lone?.[name]) || 0;
/** Task 115: a name of the current stage's `lone` that is no worker that is on — the Stage card's lines. */
export const loneOff = (world: World): string[] => Object.keys(stageOf(world)?.lone ?? {}).filter((n) => !workerOn(world, n)).map((n) => `${stageOf(world)!.name}: lone.${n} (not a worker)`);
const dayOf = (t: number): string => new Date(t).toISOString().slice(0, 10);
/** Task 115: the seconds `name`'s lone steps ran on the UTC day of the World's `now` (World.lone: another day's is none). */
export const loneRan = (world: World, name: string): number => (world.lone?.day === dayOf(world.now) ? world.lone.sec[name] ?? 0 : 0);
/** Task 115: a step of a worker's lone hours — its lone fight (rule `lone`), or at the cap the capped kill rules in that place (their
 *  why's lead-in, decide.ts capS); a step's or a journal `step` record's rule and why. */
export const loneStep = (rule: unknown, why: unknown): boolean => rule === "lone" || (typeof why === "string" && why.startsWith("worker, at the cap:"));
/** Task 115: the part of `sec` running seconds that ended at `end` inside end's UTC day. */
export const lonePart = (sec: number, end: number): number => Math.max(0, Math.min(sec, (end - Date.parse(dayOf(end))) / 1000));
/** Task 115: the World with `name`'s lone step that ended at `end` after `sec` seconds counted (the forward model's count). */
export function withLone(world: World, name: string, sec: number, end: number): World {
  const day = dayOf(end), part = lonePart(sec, end), prev = world.lone?.day === day ? world.lone.sec : {};
  return part > 0 ? { ...world, lone: { day, sec: { ...prev, [name]: (prev[name] ?? 0) + part } } } : world;
}
/** Task 142 (A): whether a job in `lane` earns XP the stage file still asks of `ch` — where its wisdom artifacts (jobgear.ts
 *  PINNED_ARTIFACTS) stay pinned: combat for a fighter under the cap (every stage's `fighters` is at most it, and a fighter past the
 *  current stage's number still earns the road's XP), for a worker with the current stage's `lone` hours; a skill it holds
 *  (roles.ts crafterOf) under a stage's `crafts` or `gathering`, or under its `hands` level — a training runs only under its craft's
 *  number (train.ts craftTarget). A stage file that names no such level (no `crafts`, `gathering`, `hands`, `lone`), or no lane:
 *  asked, as with no stage (check-stage 7). */
export function wisdomAsked(ch: Character, world: World, lane: string | undefined): boolean {
  const ss = world.stages;
  if (!lane || !ss?.some((s) => s.crafts || s.gathering || s.hands || s.lone)) return true;
  if (lane === "combat") return roleOfCh(ch, world.config) === "fighter" ? ch.level < (atlas()?.xpNeeded.length ?? Infinity) : loneOf(world, ch.name) > 0;
  const L = (ch as unknown as Record<string, number>)[`${lane}_level`] ?? 0, holds = crafterOf(lane, world) === ch.name;
  return ss.some((s) => L < Math.max(holds ? Math.max(s.crafts?.[lane] ?? 0, s.gathering?.[lane] ?? 0) : 0, s.hands?.[ch.name]?.[lane] ?? 0));
}
/** Task 101: the stage's `drop` less the current stage's `offers` (dropOff names those); undefined where the World has no `drop`
 *  field — Alex's marks (config.letGo) decide then. */
export const dropOf = (world: World): Set<string> | undefined => world.drop && new Set(world.drop.filter((c) => !stageOf(world)?.offers?.[c]));
/** Task 101: the codes of the stage's `drop` the current stage's `offers` lists too — left out, the Stage card's lines. */
export const dropOff = (world: World): string[] => (world.drop ?? []).filter((c) => stageOf(world)?.offers?.[c]).map((c) => `drop ${c} (also on ${stageOf(world)!.name}'s offers)`);
/** Task 102 (C): the bank's slots the stage file's `bank` asks for, while the bank has fewer (World.bankTo; the runtime's World only):
 *  the next expansion is due then (bank.ts expansionDue). Undefined: no field, no bank read, or the bank at the number or past it. */
export const bankAsk = (world: World): number | undefined => (world.bankTo != null && world.bankSlots != null && world.bankSlots < world.bankTo ? world.bankTo : undefined);
/** Task 102 (C): a `bank.slots` under the bank's slots — left out, the Stage card's line. */
export const bankOff = (world: World): string[] => (world.bankTo != null && world.bankSlots != null && world.bankTo < world.bankSlots ? [`bank.slots ${world.bankTo} (under the bank's ${world.bankSlots} slots)`] : []);
/** Task 070 (A): the stage's third when it is no worker that is on — the Stage card's line (undefined: none named, or it is one). */
export function thirdOff(world: World): string | undefined {
  const st = stageOf(world), p = st?.party;
  // task 107 (C.1): each name of a list and the raid's third that is no worker that is on
  const off = [...(Array.isArray(p?.third) ? p!.third : p?.third ? [p.third] : []).filter((n) => !workerOn(world, n)).map((n) => `party.third ${n}`), ...(p?.raidThird && !workerOn(world, p.raidThird) ? [`party.raidThird ${p.raidThird}`] : [])];
  return off.length ? `${st!.name}: ${off.join(", ")} (no worker that is on)` : undefined;
}

/** A.1: the level a gear craft is trained to — the stage's number, 0 for one it does not name; undefined: no stage crafts.
 *  Task 043 (B.1): alchemy's is the stage's `gathering` number; undefined where the stage names none (nobody's lane then).
 *  S10-19 (B): a v2 stage's number is a floor (train.ts craftTarget, decide.ts levelCand) and one it does not name is the engine's. */
export function stageCraft(world: World, lane: Lane): number | undefined {
  if (lane === "alchemy") return stageOf(world)?.gathering?.alchemy;
  const st = stageOf(world), c = st?.crafts;
  return c && GEAR_CRAFT.includes(lane) ? (c[lane] ?? (st!.v === 2 ? undefined : 0)) : undefined;
}
/** Task 095 (D): the recipes the current stage's `train` names for a craft, in force from the level the first of them is craftable
 *  at (`L`: the holder's) — the picker's only candidates (train.ts trainPick); undefined: today's picker. S10-19 (B): a v2 list stands
 *  only while one of it can be made now (its holder's pick takes it); else the craft is the engine's, for every reader. */
export function stageTrain(world: World, lane: Lane, L: number): string[] | undefined {
  const list = trainOf(world, lane, L);
  if (!list || stageOf(world)?.v !== 2) return list;
  let m = trainLive.get(world);
  if (!m) trainLive.set(world, (m = new Map()));
  let ok = m.get(lane);
  if (ok === undefined) {
    m.set(lane, true); // read again while the pick runs: the list stands
    const h = world.characters.find((c) => c.name === crafterOf(lane, world)), p = h && trainPick(lane, h, world);
    m.set(lane, (ok = !!p?.listed && !p.waits));
  }
  return ok ? list : undefined;
}
const trainLive = new WeakMap<World, Map<Lane, boolean>>();
/** Task 095 (D): a craft's `train` list as the file names it, in force from the level of its first — trainPick's own read. */
export function trainOf(world: World, lane: Lane, L: number): string[] | undefined {
  const list = stageOf(world)?.train?.[lane];
  return list && L >= Math.min(...list.map((c) => item(c)?.craft?.level ?? Infinity)) ? list : undefined;
}
/** Task 095 (D): the stage's `train` names the craft — S10-19: in a v2 file, while its list stands at its holder's level (stageTrain). */
export function trainNamed(world: World, lane: Lane): boolean {
  const st = stageOf(world);
  if (st?.v !== 2) return !!st?.train?.[lane];
  const h = world.characters.find((c) => c.name === crafterOf(lane, world));
  return !!h && !!stageTrain(world, lane, levelOf(h, lane));
}
/** Task 087 (C): a gating craft's rank among the gates (decide.ts `Candidate.gate`: the higher goes first) — with the current
 *  stage's `gateOrder`, its place on the list (the first highest; a craft off the list after them all); without it, `count`
 *  (the asked pieces it holds back: task 080's rule). */
export function gateRank(world: World, lane: string, count: number): number {
  const o = stageOf(world)?.gateOrder;
  if (!o) return count;
  const i = o.indexOf(lane);
  return i < 0 ? 1 : o.length - i + 1;
}
/** Task 118: the current stage's `merchant` lines bought for an achievement — a code → its line (undefined: none). */
export function namedFor(world: World, ach: string | undefined): Record<string, MerchantLine> | undefined {
  const out = Object.entries(stageOf(world)?.merchant ?? {}).filter(([, l]) => l.for === ach);
  return out.length ? Object.fromEntries(out) : undefined;
}
/** Task 079 (D): the current stage's `buy` entry of a piece — bought, though its crafter makes it (gear.ts candidatesOf). */
export const stageBuy = (world: World, code: string): { count: number; max: number; when: string } | undefined => {
  const b = stageOf(world)?.buy?.[code]; // S10-20: a v2 line with no max, the market's fair price (budget.ts lineMax)
  return b && (b.max != null ? (b as { count: number; max: number; when: string }) : { ...b, max: lineMax(world, code, undefined) });
};
const bidsMemo = new WeakMap<World, Record<string, { max: number; count?: number }>>();
/** S10-20: the stage in force's `bids`, each line's `max` resolved (budget.ts lineMax: a v2 line with none, the market's fair price);
 *  where every line writes its max, the stage's own object. */
export function stageBids(world: World): Record<string, { max: number; count?: number }> | undefined {
  const b = stageOf(world)?.bids;
  if (!b || Object.values(b).every((x) => x.max != null)) return b as Record<string, { max: number; count?: number }> | undefined;
  let r = bidsMemo.get(world);
  if (!r) bidsMemo.set(world, (r = Object.fromEntries(Object.entries(b).map(([c, x]) => [c, { ...x, max: lineMax(world, c, x.max) }]))));
  return r;
}
/** Task 049 (B.2): the cooked foods the cook ahead does not make (World.noCookAhead) — S10-20: and the lines in force' `noCookAhead`. */
export const noCookOf = (world: World): string[] | undefined => { const l = stageOf(world)?.noCookAhead; return l ? [...new Set([...(world.noCookAhead ?? []), ...l])] : world.noCookAhead; };
/** Task 043 (B.1): the stage names alchemy — a lane with a holder, trained to the stage's number. */
export const alchemyStaged = (world: World): boolean => stageCraft(world, "alchemy") != null;
