// Task 122: each hero's decision on the copy's World (121's world.mts → world.json), the chat's lines played on it.
// LIST=<file>: stage 5 patched — `pieces`, `achievements` appended; `alone` merged (stage 5's entries stay); `bids`, `buy` merged.
// BANK=<file>: {code: qty} added to the bank. SET=<file>: {"<name>": {"<field>": value}} set on a character (weaponcrafting_level 50).
// Two passes, as the runtime: the first decision's stocks (stocksOf) are the second's World.stocks. Prints rule, key, why; the stocks and
// their parents. No request, no storage.
//   node --import tsx docs/strategy/122/decide.mts D:/Temp/ammo-122/world.json
import { readFileSync } from "node:fs";
(globalThis as { localStorage?: unknown }).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as { fetch: unknown }).fetch = () => Promise.reject(new Error("no request"));
const { setDataReader } = await import("../../../src/catalog/load");
const { loadCatalog } = await import("../../../src/catalog");
const { loadAtlas } = await import("../../../src/catalog/atlas");
const { rank } = await import("../../../src/plan/planner/decide");
const { stocksOf, eventStocks, eventStockParents, eventWaits, pieceWaits } = await import("../../../src/plan/planner/consumables");
const { DEFAULTS } = await import("../../../src/plan/planner/config");
setDataReader(async (n: string) => JSON.parse(readFileSync(`public/data/${n}.json`, "utf8")));
await loadCatalog(); await loadAtlas();
const snap = JSON.parse(readFileSync(process.argv[2], "utf8"));
const w = snap.world;
w.config = { ...DEFAULTS, ...w.config, on: { ...DEFAULTS.on, ...w.config.on } };
const patch = process.env.LIST ? JSON.parse(readFileSync(process.env.LIST, "utf8")) : undefined;
if (patch) w.stages = w.stages.map((s: any) => (s.name.startsWith("5") ? {
  ...s, ...patch,
  achievements: [...new Set([...(s.achievements ?? []), ...(patch.achievements ?? [])])],
  pieces: [...new Set([...(s.pieces ?? []), ...(patch.pieces ?? [])])],
  alone: { ...(s.alone ?? {}), ...(patch.alone ?? {}) },
  ...(patch.bids ? { bids: { ...(s.bids ?? {}), ...patch.bids } } : {}),
  ...(patch.buy ? { buy: { ...(s.buy ?? {}), ...patch.buy } } : {}),
} : s));
if (process.env.BANK) for (const [c, q] of Object.entries<number>(JSON.parse(readFileSync(process.env.BANK, "utf8")))) { const b = w.bank.find((x: any) => x.code === c); if (b) b.quantity += q; else w.bank.push({ code: c, quantity: q }); }
// BOOK=<code>:<price>x<qty>,…: that code's sell orders as a newer read of the book saw them (other accounts' ids kept, in order)
if (process.env.BOOK) {
  const [code, list] = process.env.BOOK.split(":"), want = list.split(",").map((x) => x.split("x").map(Number));
  const had = w.market.orders.filter((o: any) => o.code === code);
  w.market.orders = [...w.market.orders.filter((o: any) => o.code !== code), ...want.map(([price, quantity]: number[], i: number) => ({ ...(had[i] ?? had[0]), id: had[i]?.id ?? `book-${i}`, price, quantity }))];
}
// the tidy of the copy's hour (21 free slots: the Feather deleted) done, so the decisions past it show
w.bank = w.bank.filter((b: any) => b.quantity > 0 && !(process.env.KEEP_DROP ? [] : ["feather"]).includes(b.code));
if (process.env.SET) for (const [n, f] of Object.entries<any>(JSON.parse(readFileSync(process.env.SET, "utf8")))) Object.assign(w.characters.find((c: any) => c.name === n), f);
const names = (process.env.WHO ?? "First,Second,Third,Fourth,Fifth").split(",");
const show = (x: any): string => `${x.step.character}: [${x.step.reason?.rule}] ${x.step.key} ×${x.step.units} — ${x.step.why}`;
for (const name of names) try { rank(name, w); } catch (e) { console.log(name, "throws", String(e)); }
const w2 = { ...w, stocks: stocksOf(w) };
console.log("stocks:", JSON.stringify(w2.stocks));
for (const s of eventStocks(w2)) console.log(` stock ${s.event || "(always up)"} ${s.monster} ${s.code} want ${s.want} held ${JSON.stringify(s.held)} fighters ${s.fighters} kills ${Math.round(s.kills)}${s.belt ? ` belt ${JSON.stringify(s.belt)}` : ""}`);
for (const p of eventStockParents(w2, "Third")) console.log(` parent ${p.key}: ${p.label}`);
for (const x of eventWaits(w2)) console.log(` waits ${x.monster}: ${x.line}`);
for (const x of pieceWaits(w2)) console.log(` piece waits ${x.piece}: ${x.line}`);
for (const name of names) try { console.log(show(rank(name, w2))); } catch (e) { console.log(name, "throws", String(e)); }
if (process.env.DIAG) {
  const { gearPieces } = await import("../../../src/plan/planner/gear");
  const { openLeaves } = await import("../../../src/plan/planner/events");
  const { stockPlans } = await import("../../../src/plan/planner/consumables");
  for (const [code, p] of gearPieces(w2, "")) console.log(` asked ${code}: ${[...p.copies].map(([n, k]) => `${n} ×${k} (${p.works.get(n)})`).join("; ")}`);
  for (const s of openLeaves(w2, "")) if (s.kind === "src" && s.work.kind === "kill") console.log(` leaf ${s.key} short ${Math.round(s.short)} via ${s.via.join(",")} parent ${s.parent.key} fit ${s.parent.fit.toExponential(2)} hours ${Math.round(s.parent.hours)}`);
  for (const [m, sp] of stockPlans(w2)) console.log(` plan ${m}: ${sp.hunter} ${Math.round(sp.sec)} s ${JSON.stringify(sp.use)} kills ${Math.round(sp.kills)}`);
}
if (process.env.MKT) for (const name of names) {
  const r = rank(name, w2);
  for (const o of r.market ?? []) if (!process.env.MKT.length || process.env.MKT.split(",").includes(o.code)) console.log(` ${name} market ${o.code} rule ${o.rule}: ${o.why}`);
  for (const b of r.bids ?? []) console.log(` ${name} bid ${b.code} ${b.act ?? "-"} ${b.units}@${b.price}: ${b.why}`);
}
// EVENT=<code>[,<code>]: each spawn taken as up (events.ts spawnOf) — its members and every hero's why (eventPlans)
if (process.env.EVENT) {
  const { eventPlans, spawnOf, eventOf } = await import("../../../src/plan/planner/events");
  for (const code of process.env.EVENT.split(",")) {
    const sp = spawnOf(eventOf(code)!, w2.now);
    if (!sp) { console.log(` event ${code}: no spawn`); continue; }
    for (const p of eventPlans([sp], { ...w2, events: [...w2.events, sp] })) {
      console.log(` event ${code}: members ${p.members.map((m: any) => m.name).join(", ") || "none"} — ${String((p as any).why ?? "").slice(0, 300)}`);
      for (const v of [...p.members, ...((p as any).others ?? [])]) console.log(`   ${v.name}${v.member ? " (member)" : ""}: ${String(v.why).slice(0, 500)}`);
    }
  }
}
