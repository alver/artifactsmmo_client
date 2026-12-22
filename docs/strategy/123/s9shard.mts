// S9 decisions, one shard: ROOT=<tree> SHARD=i/n → rows as s9-decisions.mts writes them (one JSON a line).
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
(globalThis as any).localStorage ??= { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 };
(globalThis as any).fetch = () => Promise.reject(new Error("no request"));
const ROOT = process.env.ROOT!, [i, n] = process.env.SHARD!.split("/").map(Number);
const u = (p: string) => pathToFileURL(`${ROOT}/${p}`).href;
const { setDataReader } = await import(u("src/catalog/load.ts"));
const { loadCatalog } = await import(u("src/catalog/index.ts"));
const { coreOf } = await import(u("src/plan/planner/road.ts"));
const { DEFAULTS } = await import(u("src/plan/planner/config.ts"));
const core = coreOf("s9")!;
setDataReader(async (name: string) => JSON.parse(readFileSync(`${ROOT}/public/data/${name}.json`, "utf8")));
await loadCatalog();
const DIR = `${ROOT}/scripts/fixtures`;
const worlds = readdirSync(DIR).filter((x) => /^world-.*\.json$/.test(x)).sort().flatMap((file): [string, any][] => {
  const fx = JSON.parse(readFileSync(`${DIR}/${file}`, "utf8"));
  return fx.world ? [[file, fx.world]] : (fx.worlds ?? []).map((w: any, k: number) => [`${file}#${k}`, w]);
});
const rows: string[] = [];
for (const [k, [f, live]] of worlds.entries()) {
  if (k % n !== i) continue;
  const world = { ...live, config: { ...DEFAULTS, ...live.config, on: { ...DEFAULTS.on, ...live.config?.on } } };
  for (const c of world.characters) {
    try { const s = core(c.name, world).step; rows.push(JSON.stringify({ w: f, who: c.name, key: s.key, rule: s.reason?.rule, units: s.units, why: s.why })); }
    catch (e) { rows.push(JSON.stringify({ w: f, who: c.name, error: (e as Error).message })); }
  }
}
writeFileSync(process.env.OUT!, rows.join("\n") + "\n");
