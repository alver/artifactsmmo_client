// Task 122 (C): a listed objective's leaf the stage's `bids` lists is bought though it is a potion's ingredient — on the live copy of 12-21
// 14:35 UTC (scripts/fixtures/copy-2026-12-21-1435.json: potion_brewer listed, `bids.lava_fish` {max 500, count 50}; the book of 12-21
// 00:00 UTC: 207 Lava Fish on sale at 500, another's bid at 8; the Lava Fish spot on a layer no route of ours reaches):
//   1. a sell order at `max`: the buy step takes it — "Lava Fish ×50 at 500 (the stage's bids line, at most 500 each) … for potion_brewer";
//      up to `count` less what is held or in flight (20 banked and another's step buying 10: ×20);
//   2. above `max` (the asks at 600): refused ("ask 600 above the stage's 500") and a bid placed at most `max`;
//   3. off `bids`: nothing bought or bid — the objective's half waits for the spot, as on 07f4b87 (rule 1 stands for a potion's leaf).
// Task 136 (D): 4. a listed raid's way-in key on `bids` (the 12-27 snapshot, `bids.sonnengott_key`): the raid's next window's keys
//    (party.ts keyWants) less the held, "for a listed raid's way in"; on 2c7b2c7 none ("no training under its gate takes it").
// On 07f4b87 (121): 1 and 2 fail (the splash half is no parent: its Lava Fish is out of reach; a bid serves a training's codes only).
//   npm run check -- check-listed-bid
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { keyWants } from "../src/plan/planner/party";
import { stageOf } from "../src/plan/planner/stage";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/copy-2026-12-21-1435.json", "utf8")) as { world: World }).world;
// the copy's hour, the Feather's tidy done (21 free slots); no step in flight
const W: World = { ...fx, current: {}, away: undefined, inside: undefined, bank: fx.bank.filter((b) => b.code !== "feather"), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
const st = stageOf(W)!;
const FISH = "lava_fish";
const cases: [string, boolean, string][] = [];
const fishLines = (w: World, who = "Second") => { const r = rank(who, w); return { step: r.step, market: (r.market ?? []).filter((o) => o.code === FISH), bids: (r.bids ?? []).filter((b) => b.code === FISH) }; };

{
  const a = fishLines(W);
  // 20 banked, another's buy step in flight on 10 (Fourth's)
  const fly: Step = { ...a.step, key: `buy:${FISH}@Fourth#1`, character: "Fourth", units: 10, withdraw: { gold: 5000 } };
  const held: World = { ...W, bank: [...W.bank, { code: FISH, quantity: 20 }], current: { Fourth: fly } };
  const b = fishLines(held);
  cases.push(["1. a sell order at max: bought, up to the count less what is held or in flight", a.step.target === `buy:${FISH}` && a.step.units === 50 && /^worker, the market: supply: Lava Fish ×50 at 500 \(the stage's bids line, at most 500 each\): .*; for potion_brewer$/.test(a.step.why)
      && b.step.target === `buy:${FISH}` && b.step.units === 20,
    `${a.step.key}: ${a.step.why.slice(0, 200)} | 20 held, 10 in flight: ${b.step.key} ×${b.step.units}`]);
}
{
  const dear: World = { ...W, market: { ...W.market!, orders: W.market!.orders.map((o) => (o.code === FISH ? { ...o, price: 600 } : o)) } };
  const a = fishLines(dear), bid = a.bids.find((x) => x.act === "place");
  cases.push(["2. above max: refused, and a bid at most max", a.market.some((o) => o.rule === 3 && /ask 600 above the stage's 500/.test(o.why)) && !!bid && bid.price <= 500 && bid.units === 50 && a.step.target === `bid:${FISH}`,
    `${a.market.map((o) => `rule ${o.rule}: ${o.why}`).join("; ")} | ${a.bids.map((x) => `${x.act ?? "-"} ×${x.units} at ${x.price}: ${x.why}`).join("; ").slice(0, 300)} | ${a.step.key}`]);
}
{
  const { [FISH]: _, ...rest } = st.bids ?? {};
  const off: World = { ...W, stages: W.stages!.map((s) => (s.name === st.name ? { ...s, bids: rest } : s)) };
  const a = fishLines(off);
  cases.push(["3. off bids: nothing bought or bid — the half waits for its spot, as before", a.step.target !== `buy:${FISH}` && !a.market.some((o) => o.rule === 0) && !a.bids.length,
    `${a.step.key} | market: ${a.market.map((o) => `rule ${o.rule}`).join(", ") || "no line"} | bids: ${a.bids.length}`]);
}
{
  // task 136 (D): a listed raid's way-in key on `bids` — the raid's next window's keys (party.ts keyWants) less the held are bid for
  // on the 00:00 snapshot of 12-27 (scripts/fixtures/world-2026-12-27-0000.json: the god of the sun listed, 4 keys held of 10)
  const fk = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-27-0000.json", "utf8")) as { world: World }).world;
  const K: World = { ...fk, current: {}, config: { ...DEFAULTS, ...fk.config, on: { ...DEFAULTS.on, ...fk.config.on } } as World["config"] }, sk = stageOf(K)!;
  const KEY = "sonnengott_key", kw = keyWants(K).find((k) => k.key === KEY);
  const w: World = { ...K, market: { ...K.market!, orders: K.market!.orders.filter((o) => o.code !== KEY) }, stages: K.stages!.map((s) => (s.name === sk.name ? { ...s, bids: { ...s.bids, [KEY]: { max: 3000 } } } : s)) };
  const b = (rank("Second", w).bids ?? []).filter((x) => x.code === KEY), line = b[0];
  cases.push(["4. a listed raid's key on bids: its next window's keys less the held, for the raid's way in", !!kw && kw.want > kw.held && !!line && line.for === "a listed raid's way in" && (line.act !== "place" || line.units === kw.want - kw.held),
    `keys: ${kw ? `${kw.held} of ${kw.want} (${kw.raid})` : "no raid's key"} | ${b.map((x) => `${x.act ?? "-"} ×${x.units} at ${x.price} for ${x.for}: ${x.why}`).join("; ").slice(0, 300) || "no line"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}: ${detail}`);
}
console.log(`check-listed-bid: ${cases.length - failed} of ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
