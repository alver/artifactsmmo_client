// Task 093: the lab's door — the hellhound's collars for the Cultist Cloak, on the live World of 12-07 13:25 UTC
// (scripts/fixtures/world-2026-12-07-1325.json: First and Fifth 50, Third gearcrafting 39 under its gate 40, the cloak's bill held but
// for 4 Hellhound Collars, no Mithril Platelegs, no Small Health Potion banked; stage 5 with the gateOrder gearcrafting first), nothing
// running, the World's stocks as the runtime carries them (World.stocks: two decisions' passes):
// A. a listed piece's drop at an ordinary monster (no boss, no event's) gets its stock and its hunter —
//   1. gearcrafting 40, the bought pair of Mithril Platelegs banked: Fifth wins the hellhound on the gear alone (83%) — the
//      collar's leaf stands, no stock asked (the table's row; worn, the solve's search misses that set: 0%);
//   2. gearcrafting 40 as the copy: nobody admitted on the gear held (task 136: no Health Potion banked — no stock's now), Fifth's
//      brewed plan (Small Health Potion) — its stock asked of the brewer (`stock:small_health_potion`, "for the Hellhound's kills"), the
//      capped fighters' why says what the kill waits for;
//   3. that stock banked: the hunter's (Fifth's) kit step at the hellhound, First's not (one hunter a drop);
//   4. 4 collars and the hair banked: no stock, no step at the hellhound;
//   5. no brewed plan for the hellhound (the potions' recipes taken out but the emperor's stock's — task 136: its Minor Health alone): no
//      source of ours — the steps as on the start's commit;
//   6. the listed pieces of the hellhound held (the cloak, the shield, the boots banked): no stock — and no stock of these cases asks
//      for a training's leaf.
// B. a kill one gate ahead (gearcrafting 39, the gate in hand) —
//   7. the stock banked, the weaponcrafting gate's leaves covered (eyes and cloth banked): Fifth "a kill one gate ahead: … (gearcrafting
//      39 → 40 in hand)", First the gate's gather;
//   8. the stock banked, the copy's eyes open: the gate's kill first (rule `kit`), the kill ahead a candidate below it;
//   9. nothing else of the piece ahead: a capped fighter's candidates of the cloak are kills alone;
//  10. weaponcrafting's pieces (the gate not in hand): nothing ahead.
// D. a listed piece is never silently out —
//  11. case 2's World: the cloak's line ("waits for: Hellhound Collar 0 of 4 — the Hellhound: First 0%, Fifth 0% on the gear held;
//      admits: …, Small Health Potion (Fifth: 0 of 100, brewed by Third); none on sale; …"), on the Stage card's row;
//  12. cases 3 and 4: no line for the cloak;
//  13. case 5 with the collar out of the stage's bids: the cloak's bill out (no source of ours, none on sale) and no set would take it
//      with the collars banked (the platelegs alone are the emperor's) — no line ("not asked by the road"); the Mithril Shield's
//      hair, a set would take it — its line.
// C is check-bids' (15–18). On 75e5e51 cases 2, 3, 7–11 and 13 fail (D:/Temp/ammo-093/red-check-lab.txt). npm run check -- check-lab
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { stageOf } from "../src/plan/planner/stage";
import { rank } from "../src/plan/planner/decide";
import * as C from "../src/plan/planner/consumables";
import * as T from "../src/plan/planner/train";
import { fleetSec } from "../src/plan/planner/supply";
import { candidatesOf } from "../src/plan/planner/gear";
import { setStageText, stageTick } from "../src/state/stage";
import type { Ranking } from "../src/plan/planner/decide";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-07-1325.json", "utf8")) as { world: World }).world;
const fn = <T,>(k: string, m: object): T | undefined => (m as Record<string, unknown>)[k] as T | undefined; // 75e5e51 has none
type O = { bank?: Record<string, number>; gc?: number; stage?: (s: Stage) => Stage };
/** The fixture with Third's gearcrafting at `gc` (39), the bank as `bank` sets it; the World's stocks of two passes (the runtime's:
 *  the last decision's). */
const worldOf = (o: O = {}): World => {
  const characters = fx.characters.map((c) => ({ ...c, ...(c.name === "Third" ? { gearcrafting_level: o.gc ?? 39, gearcrafting_xp: 0 } : {}) }));
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  let w: World = { ...fx, characters, bank, current: {}, blocked: {}, events: [], stocks: undefined, stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s)), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  for (let i = 0; i < 2; i++) { const st = C.stocksOf(w); w = { ...w, stocks: st }; }
  return w;
};
const ranks = new Map<string, Ranking>();
const rk = (w: World, n: string): Ranking => { const k = `${n}|${w.characters.map((c) => c.gearcrafting_level).join()}|${JSON.stringify(w.stocks)}|${w.bank.map((b) => `${b.code}:${b.quantity}`).join(",")}|${JSON.stringify(stageOf(w)?.bids)}`; let r = ranks.get(k); if (!r) ranks.set(k, (r = rank(n, w))); return r; };
const said = (r: Ranking): string => `${r.step.character} [${r.step.reason?.rule}] ${r.step.target} — ${r.step.why.slice(0, 200)}`;
const hellStock = (w: World): C.EventStock[] => C.eventStocks(w).filter((s) => s.monster === "hellhound");
const atHell = (r: Ranking): boolean => r.step.work.kind === "kill" && r.step.work.monster === "hellhound";
const waitsOf = (w: World): { piece: string; line: string }[] => fn<(w: World) => { piece: string; line: string }[]>("pieceWaits", C)?.(w) ?? [];
const asks: string[] = []; // every monster stock's asks, for case 6
const noteAsks = (w: World): void => { for (const s of C.eventStocks(w)) if (!s.event) asks.push(...s.asks.map((i) => i.key)); };
const cases: [string, boolean, string][] = [];
const STOCK = { small_health_potion: 100 };

// ── A ──
{
  const w = worldOf({ gc: 40, bank: { mithril_platelegs: 2 } }), f = rk(w, "Fifth"), leaf = f.supply.find((c) => c.target.key === "src:hellhound_collar");
  noteAsks(w);
  cases.push(["1. A: gearcrafting 40, the platelegs banked — Fifth wins the hellhound on the gear alone: the collar's leaf stands, no stock", !!leaf && !hellStock(w).length,
    `the leaf: ${leaf ? `${leaf.step.character} ${leaf.target.key} (${leaf.step.why.slice(0, 120)})` : "none"} · the hellhound's stock: ${hellStock(w).map((s) => `${s.code} ${s.want}`).join(", ") || "none"} · ${said(f)}`]);
}
// task 136 (B): the emperor's stock is its hour of Minor Health now — the bank's 86 Health Potion are no stock's, and would win the
// hellhound for every hero: none banked here
const w2 = worldOf({ gc: 40, bank: { health_potion: 0 } });
{
  noteAsks(w2);
  const st = hellStock(w2), par = C.eventStockParents(w2, "Third").filter((p) => /for the Hellhound's kills/.test(p.label)), r1 = rk(w2, "First"), r5 = rk(w2, "Fifth");
  const waits = [r1, r5].every((r) => /the Hellhound's kill waits for Small Health Potion 0 of 100, brewed by Third \(4 Hellhound Collar for the Cultist Cloak/.test(r.step.why));
  cases.push(["2. A: gearcrafting 40 as the copy — Fifth's brewed plan: Small Health Potion ×100 asked of Third, the 50s' why says what the kill waits for", st.length === 1 && st[0].code === "small_health_potion" && st[0].want === 100 && st[0].fighters.join() === "Fifth" && par.length === 1 && waits,
    `stocks: ${st.map((s) => `${s.code} ${s.want} for ${s.fighters} (${s.asks.map((i) => i.what).join(", ")})`).join("; ") || "none"} · Third's parent: ${par.map((p) => p.label.slice(0, 150)).join(" | ") || "none"} · ${said(r5)}`]);
}
{
  const w = worldOf({ gc: 40, bank: STOCK }), r1 = rk(w, "First"), r5 = rk(w, "Fifth");
  noteAsks(w);
  cases.push(["3. A: the stock banked — the hunter's (Fifth's) kit step at the hellhound, First's not", atHell(r5) && r5.step.reason?.rule === "kit" && !atHell(r1), `${said(r5)} · ${said(r1)}`]);
}
{
  const w = worldOf({ gc: 40, bank: { hellhound_collar: 4, hellhound_hair: 10 } }), r1 = rk(w, "First"), r5 = rk(w, "Fifth");
  cases.push(["4. A: 4 collars and the hair banked — no stock, no step at the hellhound", !hellStock(w).length && !atHell(r1) && !atHell(r5), `stocks: ${hellStock(w).map((s) => s.code).join(", ") || "none"} · ${said(r5)} · ${said(r1)}`]);
}
{
  const w = worldOf({ gc: 40, bank: { cultist_cloak: 1, mithril_shield: 2, mithril_boots: 2 } });
  noteAsks(w);
  const train = asks.filter((k) => k.startsWith("train:"));
  cases.push(["6. A: the hellhound's listed pieces held — no stock; no monster's stock of these cases asks for a training's leaf", !hellStock(w).length && !train.length, `stocks: ${hellStock(w).map((s) => s.code).join(", ") || "none"} · the asks seen: ${[...new Set(asks)].join(", ")}`]);
}
// ── B ──
const COVERED = { cyclops_eye: 600, red_cloth: 600, ...STOCK };
{
  const w = worldOf({ bank: COVERED }), r1 = rk(w, "First"), r5 = rk(w, "Fifth");
  cases.push(["7. B: gearcrafting 39 with the gate in hand, the stock banked, only gathers open — Fifth's kill one gate ahead, First's gather", r5.step.reason?.rule === "ahead" && atHell(r5) && /^fighter, at the cap: a kill one gate ahead: .*Cultist Cloak.*\(gearcrafting 39 → 40 in hand\)/.test(r5.step.why) && r1.step.reason?.rule === "gate-gather",
    `${said(r5)} · ${said(r1)}`]);
  const of = [...w.characters.filter((c) => c.name === "First" || c.name === "Fifth").map((c) => rk(w, c.name))].flatMap((r) => r.supply.filter((c) => c.step.parent === "gear:cultist_cloak"));
  cases.push(["9. B: nothing else of the cloak ahead — a capped fighter's candidates of it are kills alone, flagged ahead", of.length > 0 && of.every((c) => c.step.work.kind === "kill" && !!(c as { ahead?: boolean }).ahead && c.target.key.startsWith("src:")),
    of.map((c) => `${c.step.character} ${c.target.key} ${c.step.work.kind}${(c as { ahead?: boolean }).ahead ? " ahead" : ""}`).join(", ") || "none"]);
}
{
  const w = worldOf({ bank: STOCK }), r5 = rk(w, "Fifth"), ah = r5.supply.filter((c) => (c as { ahead?: boolean }).ahead);
  cases.push(["8. B: the copy's eyes open — the gate's kill first (rule kit), the kill ahead a candidate below it", r5.step.reason?.rule === "kit" && r5.step.target === "src:cyclops_eye" && ah.some((c) => c.target.key === "src:hellhound_collar"),
    `${said(r5)} · ahead: ${ah.map((c) => c.target.key).join(", ") || "none"}`]);
}
{
  const w = worldOf({ bank: COVERED }), ahead = fn<(w: World, c: string) => string | undefined>("oneGateAhead", T);
  const pieces = ["bloodblade", "mithril_sword"], cands = ["First", "Fifth"].flatMap((n) => rk(w, n).supply).filter((c) => pieces.some((p) => c.step.parent === `gear:${p}`));
  cases.push(["10. B: weaponcrafting's pieces (the gate not in hand) — nothing ahead", !!ahead && pieces.every((p) => !ahead(w, p)) && !!ahead(w, "cultist_cloak") && !cands.length,
    `${pieces.map((p) => `${p}: ${ahead?.(w, p) ?? "-"}`).join(", ")}; cultist_cloak: ${ahead?.(w, "cultist_cloak") ?? "-"} · candidates: ${cands.map((c) => c.target.key).join(", ") || "none"}`]);
}
// ── D ──
{
  const ws = waitsOf(w2), cloak = ws.find((x) => x.piece === "cultist_cloak");
  setStageText(JSON.stringify({ stages: w2.stages }), w2.now);
  const row = stageTick(w2, [], [], ws)?.pieces.find((p) => p.code === "cultist_cloak");
  cases.push(["11. D: case 2's World — the cloak's line, on the Stage card's row", !!cloak && /^waits for: Hellhound Collar 0 of 4 — the Hellhound: First 0%, Fifth 0% on the gear held; admits: .*Small Health Potion \(Fifth: 0 of 100, brewed by Third\); none on sale/.test(cloak.line) && row?.waits === cloak.line,
    `${cloak?.line ?? "no line"} · the row: ${row?.waits ?? "-"}`]);
}
{
  const a = waitsOf(worldOf({ gc: 40, bank: STOCK })), b = waitsOf(worldOf({ gc: 40, bank: { hellhound_collar: 4 } }));
  cases.push(["12. D: the stock banked, the collars banked — no line for the cloak", !a.some((x) => x.piece === "cultist_cloak") && !b.some((x) => x.piece === "cultist_cloak"), `stock: ${a.map((x) => `${x.piece}: ${x.line.slice(0, 60)}`).join(" | ") || "none"} · collars: ${b.map((x) => `${x.piece}: ${x.line.slice(0, 60)}`).join(" | ") || "none"}`]);
}
// ── no plan of ours: the potions' recipes taken out but the emperor's stock's (the catalog's, for the rest of this process) ──
// task 136 (B): the emperor's stock is its hour of Minor Health now (a stack worn, the rest in the bag) — the Health Potion's recipe goes
// too, and its 86 banked with it in 5 and 13 (no stock's now, they would win the hellhound for every hero)
for (const it of catalog().items.values()) if (it.type === "utility" && it.code !== "minor_health_potion") delete (it as { craft?: unknown }).craft;
// 75e5e51's steps on case 5's World (D:/Temp/ammo-093/red-check-lab.txt)
const PINS_START: Record<string, string> = { First: "src:cyclops_eye [kit]", Fifth: "src:cyclops_eye [kit]" };
{
  const w = worldOf({ gc: 40, bank: { health_potion: 0 } }), sec = fleetSec({ kind: "kill", monster: "hellhound" }, [], w), steps = ["First", "Fifth"].map((n) => rk(w, n));
  const now = Object.fromEntries(steps.map((r) => [r.step.character, `${r.step.target} [${r.step.reason?.rule}]`]));
  cases.push(["5. A: no brewed plan for the hellhound — no source of ours: the hellhound unpriced, the steps as on the start's commit", !Number.isFinite(sec) && !hellStock(w).length && Object.entries(PINS_START).every(([n, s]) => now[n] === s),
    `fleetSec ${sec} · ${JSON.stringify(now)}`]);
}
{
  const w = worldOf({ gc: 40, bank: { health_potion: 0 }, stage: (s) => ({ ...s, bids: Object.fromEntries(Object.entries(s.bids ?? {}).filter(([c]) => c !== "hellhound_collar")) }) }), ws = waitsOf(w);
  const cloak = ws.find((x) => x.piece === "cultist_cloak"), shield = ws.find((x) => x.piece === "mithril_shield");
  const out = ["First", "Fifth"].some((n) => candidatesOf(w.characters.find((c) => c.name === n)!, w).rejected.some((r) => r.piece === "cultist_cloak" && /Hellhound Collar: no source of ours; market: none on sale/.test(r.why)));
  cases.push(["13. D: no plan, the collar off the stage's bids — the cloak's bill out and no set takes it: no line; the shield's hair: its line", out && !cloak && !!shield && /^waits for: Hellhound Hair 0 of \d — the Hellhound: .*none on sale$/.test(shield.line),
    `the cloak out: ${out} · its line: ${cloak?.line ?? "none"} · the shield's: ${shield?.line ?? "none"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases.sort((a, b) => parseInt(a[0]) - parseInt(b[0]))) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-lab: ${failed} of ${cases.length} failed` : `check-lab: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
