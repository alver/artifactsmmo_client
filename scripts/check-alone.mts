// Task 103: the Sea Marauder fought alone on the party's Greater Health, by the stage's word — on the live World of 12-12 21:20 UTC
// (scripts/fixtures/world-2026-12-12-2120.json: First and Fifth 50, just out of the raid's window; 746 Greater Health banked, the
// party's by the stage's `potions`; no Minor Health; the raid enchanted_fairy listed and read, its windows 0, 5 and 6 fights, the
// next 12-14 21:00), nothing running, a spawn of
// attacking_the_island put up at (−4, 17) behind the boat (1,000 gold each way), stage 5 listing secure_the_island and carrying
// `alone: { sea_marauder: [greater_health_potion] }` (a scratch copy of the stage file):
//   1. A: First and Fifth are the spawn's members by the paid way — each admitted at the config's floor, its potions a win, its
//      kills, the fare 2,000 in its take; the take names the Greater Health by the stage's word; what is left in the bank is above
//      the raid's next window (B), whose kit asks what it asked without the field;
//   2. A: the Greater Health is in the Sea Marauder's pool and plan, in no other monster's (the hellhound's);
//   3. B: the bank's Greater Health cut to the raid's next window — nobody, each line saying so;
//   4. as before: the field without the listing, the listing without the field, neither — the event's line word for word as on
//      5f3d4f1 (scripts/fixtures/lines-103.json, recorded there); the field read;
//   5. C: the island's stock — task 112 (B): its belt, the `alone` potion of First's and Fifth's sets (the Greater Health) for the
//      next hour above what is held, after the raid's window (its kit short of Air Res: none yet); the objective done, or unlisted: none;
//   6. a bad field: an unknown monster, a list that is none, `iron_bar` and an unknown code as potions — named, left out, the rest read.
// On 5f3d4f1 cases 1–6 fail (D:/Temp/ammo-103/red-check-alone.txt). npm run check -- check-alone
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import * as E from "../src/plan/planner/events";
import * as C from "../src/plan/planner/consumables";
import * as R from "../src/plan/planner/reach";
import * as P from "../src/plan/planner/party";
import { parseStages } from "../src/plan/planner/stage";
import type { ActiveEvent } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-2120.json", "utf8")) as { world: World }).world;
const before = JSON.parse(await readFile("scripts/fixtures/lines-103.json", "utf8")) as Record<"field" | "listing" | "neither", string>;
const ISLE = "attacking_the_island", ACH = "secure_the_island", M = "sea_marauder", GH = "greater_health_potion", MH = "minor_health_potion";
const ALONE = { [M]: [GH] };
type O = { list?: boolean; alone?: boolean; done?: boolean; gh?: number; mh?: number };
const spawn = (now: number): ActiveEvent => {
  const ev = catalog().events.get(ISLE)!, m = ev.maps[0];
  return { name: ev.name, code: ISLE, map: { map_id: 0, name: ev.name, skin: "", x: m.x, y: m.y, layer: m.layer, access: { type: "standard", conditions: [] }, interactions: { content: ev.content, transition: null } }, previous_map: { x: m.x, y: m.y, layer: m.layer, interactions: { content: null, transition: null } }, duration: ev.duration, expiration: new Date(now + 55 * 60_000).toISOString(), created_at: new Date(now - 5 * 60_000).toISOString() } as unknown as ActiveEvent;
};
const worldOf = (o: O = {}): World => {
  let bank = fx.bank;
  for (const [c, q] of [[GH, o.gh], [MH, o.mh]] as const) if (q != null) bank = [...bank.filter((b) => b.code !== c), ...(q > 0 ? [{ code: c, quantity: q }] : [])];
  const achievements = fx.achievements.map((a) => (o.done && a.code === ACH ? { ...a, completed_at: new Date(fx.now).toISOString(), objectives: a.objectives.map((x) => ({ ...x, progress: x.total })) } : a));
  const stages = fx.stages!.map((s): Stage => (s.name.startsWith("5") ? { ...s, ...(o.list ? { achievements: [...(s.achievements ?? []), ACH] } : {}), ...(o.alone ? { alone: ALONE } : {}) } : s));
  let w: World = { ...fx, bank, achievements, stages, current: {}, blocked: {}, events: [spawn(fx.now)], stocks: undefined, config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
// the start's commit has no aloneKept: an empty map there, so each case says its own red
const keptOf = (w: World): Map<string, number> => (P as { aloneKept?: (w: World, m: string) => Map<string, number> }).aloneKept?.(w, M) ?? new Map();
const plan = (w: World) => E.eventMembers(w.events.find((e) => e.code === ISLE)!, w);
const ch = (w: World, n: string) => w.characters.find((c) => c.name === n)!;
const tail = (line: string): string => line.slice(line.indexOf(" — ") + 3, line.indexOf(" — ") + 700);
const f1 = (x: number): string => (Math.round(x * 10) / 10).toString();
const cases: [string, boolean, string][] = [];
const BOTH: O = { list: true, alone: true };

{
  const w = worldOf(BOTH), p = plan(w), kept = keptOf(w).get(GH) ?? 0, gh = w.bank.find((b) => b.code === GH)?.quantity ?? 0;
  const taken = p.members.reduce((t, m) => t + (m.take?.[GH] ?? 0), 0), floor = R.minWinOf(w);
  const kit = (x: World): number | undefined => P.kitPotions(x, "enchanted_fairy").find((k) => k.code === GH)?.want;
  const rows = p.members.map((m) => { const r = R.fightRec(ch(w, m.name), w, M); return { m, p: r?.p ?? 0 }; });
  cases.push(["1. A: First and Fifth by the paid way on the party's Greater Health, named by the stage's word; above the raid's window",
    JSON.stringify(p.members.map((m) => m.name).sort()) === JSON.stringify(["Fifth", "First"]) && rows.every((x) => x.p >= floor && x.m.take?.gold === 2000 && (x.m.take?.[GH] ?? 0) > 0 && x.m.why.includes(" Greater Health Potion (the stage's word for the Sea Marauder)") && x.m.why.endsWith("; the fare 2,000"))
      && kept > 0 && gh - taken >= kept && kit(w) === kit(worldOf()),
    `${tail(p.line)}\n     ${rows.map((x) => `${x.m.name} p ${f1(x.p * 100)}% (floor ${floor * 100}%), a win: ${Object.entries(x.m.perKill ?? {}).map(([c, u]) => `${c} ${f1(u)}`).join(", ")}; ≈${f1(x.m.actions ?? 0)} kills`).join(" · ")}\n     Greater Health ${gh} banked, ${taken} taken, ${gh - taken} left; the raid's next window keeps ${kept} (the kit asks ${kit(w)}, without the field ${kit(worldOf())})`]);
}
{
  const w = worldOf(BOTH), f = ch(w, "First"), has = (m: string): boolean => !!R.fightOptions(f, w, m).ownedQty?.has(GH);
  const b = C.brewedPlan(f, w, M), h = C.brewedPlan(f, w, "hellhound");
  cases.push(["2. A: the Greater Health in the Sea Marauder's pool and plan, in no other monster's", has(M) && !has("hellhound") && !!b?.use.some(([c]) => c === GH) && !h?.use.some(([c]) => c === GH),
    `First's pool: Sea Marauder ${has(M)}, Hellhound ${has("hellhound")}; brewed plans: Sea Marauder ${JSON.stringify(b?.use.map(([c, u]) => [c, f1(u)]))}, Hellhound ${JSON.stringify(h?.use.map(([c, u]) => [c, f1(u)]))}`]);
}
{
  const kept = keptOf(worldOf(BOTH)).get(GH) ?? 0, p = plan(worldOf({ ...BOTH, gh: kept }));
  const why = (n: string): string => p.others.find((o) => o.name === n)?.why ?? "";
  const re = new RegExp(`^gate: no admitted win above the raid's window \\(Greater Health Potion: ${kept} held, the raid's next window keeps ${kept}\\)$`);
  cases.push(["3. B: the Greater Health cut to the raid's next window — nobody, the line says why", kept > 0 && !p.members.length && re.test(why("First")) && re.test(why("Fifth")), `${kept} banked: First — ${why("First")}; Fifth — ${why("Fifth")}`]);
}
{
  const field = plan(worldOf({ alone: true })), listing = plan(worldOf({ list: true })), neither = plan(worldOf());
  const read = parseStages(JSON.stringify({ stages: [{ name: "5", fighters: 50, alone: ALONE }] })).stages[0].alone;
  const same = (p: ReturnType<typeof plan>, k: keyof typeof before): boolean => !p.members.length && p.line === before[k];
  cases.push(["4. as before: the field alone, the listing alone, neither — the event's line as on 5f3d4f1; the field read",
    same(field, "field") && same(listing, "listing") && same(neither, "neither") && JSON.stringify(read) === JSON.stringify(ALONE),
    `the field alone: ${tail(field.line).slice(0, 120)}\n     the listing alone: ${tail(listing.line).slice(0, 160)}\n     neither: ${tail(neither.line).slice(0, 120)}\n     read: ${JSON.stringify(read)}`]);
}
{
  const label = (w: World): string[] => C.eventStockParents(w, "Third").map((x) => x.label).filter((l) => l.includes("the Sea Marauder"));
  // after the raid's window: the copy's kit short of Air Res (10 of 12) holds it — task 134 (B): a window of 12 fights is a record of 8
  // now (the copy's 6 asks 9, the 10 held cover it); the kit whole, it is asked
  const air = (w: World): World => ({ ...w, bank: [...w.bank.filter((b) => b.code !== "air_res_potion"), { code: "air_res_potion", quantity: 40 }] });
  const rec8 = (w: World): World => ({ ...w, raids: { ...w.raids, enchanted_fairy: { ...w.raids!.enchanted_fairy, played: [8] } } });
  const restock = (w: World): World => { for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) }; return w; };
  const wHeld = restock(rec8(worldOf(BOTH))), kits = (w: World): string => (w.stages!.find((x) => x.name.startsWith("5"))?.party?.raids ?? []).map((r) => `${r}: ${P.kitPotions(w, r).map((k) => `${k.code} ${k.held.bank + k.held.bags + k.held.worn}/${k.want}${k.brewer ? "" : " (no brewer)"}`).join(", ")}`).join("; ");
  const held = label(wHeld), on = label(air(worldOf(BOTH))), done = label(air(worldOf({ ...BOTH, done: true }))), off = label(air(worldOf({ alone: true })));
  const units = /^a spawn's belt: Greater Health Potion ×\d+ for the Sea Marauder's next hour \(First \d+, Fifth \d+ kills\) — \d+ held; for 50 Sea Marauder kills for secure_the_island \(\d+ in all\), brewed by Third$/;
  cases.push(["5. C: the island's belt — its Greater Health for the next hour; done or unlisted, none", !held.length && on.some((l) => units.test(l)) && !done.length && !off.length,
    `the kits, a record of 8: ${kits(wHeld)} — the belt ${held.length ? "asked" : "held"} · listed: ${on.join(" | ") || "none"}\n     done: ${done.length} · unlisted: ${off.length}`]);
}
{
  const r = parseStages(JSON.stringify({ stages: [{ name: "5", fighters: 50, train: { gearcrafting: ["mithril_platelegs"] }, alone: { nobody_here: [GH], hellhound: "minor_health_potion", [M]: [GH, "iron_bar", "no_such_code", MH] } }] }));
  const want = ["5: alone.nobody_here (not a monster)", "5: alone.hellhound (not a list)", `5: alone.${M} iron_bar (not a potion)`, `5: alone.${M} no_such_code (not a code)`];
  cases.push(["6. a bad field: named and left out, the rest read", want.every((u) => r.unknown.includes(u)) && JSON.stringify(r.stages[0].alone) === JSON.stringify({ [M]: [GH, MH] }) && !!r.stages[0].train,
    `left out: ${r.unknown.join("; ")}\n     read: ${JSON.stringify(r.stages[0].alone)}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-alone: ${failed} of ${cases.length} failed` : `check-alone: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
