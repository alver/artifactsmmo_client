// Task 061: no hunt for food — the kitchen cooks what the bank and the fishing lane bring. On 055's World of 11-30 12:54 UTC
// (scripts/fixtures/world-2026-11-30-1254.json: First 42 and Fifth 41 at their XP picks, the bank's cooked food 193k HP against
// the fighters' burn of 314k over 3 h, gearcrafting 35 waiting on Third at 31), every character on, Second and Fourth free, the
// others' steps in flight (W12); and on it with the stock at zero — no cooked food, no raw food in the bank or the bags (W0):
//   1. no worker takes a kill or a gather for the fighters' food — no such candidate, on W12 and W0, whoever decides;
//   2. Second's and Fourth's next steps are the gate's leaves, a tool, a piece or their lanes — W12 and W0;
//   3. the cook still cooks the banked raw — W12, Third free: rule `cook`;
//   4. Third fishes, and Second does not — W0, Third free, at three clocks a chunk apart: a turn each of its lanes under the
//      stage's numbers, its fishing to the stage's (rule `fed`, "worker, the fishing lane"), the alchemy, the gearcrafting;
//      no fishing candidate of Second's or Fourth's, on W12 and W0;
//   5. the fighters go on with no food — W0: First's and Fifth's steps are their fights (resting).
// On 766580d cases 1, 2 and 4 fail (055's rule 5: Second fishes trout for the fighters). node --import tsx scripts/check-fed-first.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, item, loadCatalog, resource } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { rank } from "../src/plan/planner/decide";
import type { Candidate } from "../src/plan/planner/decide";
import { CHUNK_SEC } from "../src/plan/planner/config";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const ALL = ["First", "Second", "Third", "Fourth", "Fifth"], WORKERS = ["Second", "Third", "Fourth"];
const w12 = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-30-1254.json", "utf8")) as { world: World }).world;
const allOn = (w: World): World => ({ ...w, config: { ...w.config, on: Object.fromEntries(ALL.map((n) => [n, true])) } });
const { Second: _2, Fourth: _4, ...running } = w12.current; // Second and Fourth are free: they decide
// task 062: a roomy bank (bankSlots undefined): the rare ingredients' pieces would go first (Second's tidy), and the tidy is not this check
const W12 = allOn({ ...w12, current: running, bankSlots: undefined });
/** A healing food, or what a cooking recipe of one takes. */
const food = (code: string): boolean => item(code)?.type === "consumable" && (item(code)?.effects ?? []).some((e) => e.code === "heal");
/** Every healing food and what a cooking recipe of one takes: none of it in W0's bank or bags. */
const RAW = new Set([...catalog().items.values()].flatMap((it) => (food(it.code) ? [it.code, ...(it.craft?.skill === "cooking" ? it.craft.items.map((g) => g.code) : [])] : [])));
const W0: World = { ...W12, bank: W12.bank.filter((b) => !RAW.has(b.code)), bags: Object.fromEntries(Object.entries(W12.bags ?? {}).filter(([c]) => !RAW.has(c))) };
const { Third: _3, ...noThird } = W12.current;
const free3 = (w: World): World => ({ ...w, current: Object.fromEntries(Object.entries(noThird).filter(([n]) => n !== "Second" && n !== "Fourth")) });

const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
const fishing = (s: Step): boolean => s.work.kind === "gather" && resource(s.work.resource)?.skill === "fishing";
/** A field step for the fighters' food: a kill or a gather under a food's parent, or by the fed rule's food whys. */
const forFood = (s: Step): boolean => (s.work.kind === "kill" || s.work.kind === "gather")
  && (food((/^cons:([^:]+):/.exec(s.parent ?? "") ?? [])[1] ?? "") || /^worker, the fighters' (food|raw)/.test(s.why));
const cands = (n: string, w: World): Candidate[] => { const r = rank(n, w); return [{ step: r.step } as Candidate, ...r.objectives, ...r.levels, ...r.supply]; };
const decideFree = (n: string, w: World): Step => rank(n, { ...w, current: Object.fromEntries(Object.entries(w.current).filter(([x]) => x !== n)) }).step;
/** The gate's leaves, a tool, a piece, or its lanes (a level, a batch, a need, today's rule, the fallback). */
const own = (s: Step): boolean => !forFood(s) && !fishing(s) && (["gate", "tool", "train", "need", "need-cons", "short", "craft-ahead", "today", "fallback"].includes(s.reason?.rule ?? "")
  || (s.reason?.rule === "fed" && (s.target.startsWith("gear:") || (s.parent ?? "").startsWith("gear:"))));
const cases: [string, boolean, string][] = [];

// ── 1. no field step for food, whoever decides ──
{
  const bad = [W12, W0].flatMap((w, i) => WORKERS.flatMap((n) => cands(n, { ...w, current: Object.fromEntries(Object.entries(w.current).filter(([x]) => x !== n)) }).filter((c) => forFood(c.step)).map((c) => `${["W12", "W0"][i]} ${n} ${said(c.step)} for ${c.step.parent}`)));
  cases.push(["1. no worker takes a kill or a gather for the fighters' food (W12, W0; no such candidate)", !bad.length, bad.slice(0, 4).join("; ") || "none"]);
}

// ── 2. Second's and Fourth's next steps: the gate's leaves, a tool, a piece or their lanes ──
{
  const s = [W12, W0].flatMap((w) => ["Second", "Fourth"].map((n) => decideFree(n, w)));
  cases.push(["2. Second's and Fourth's next steps are the gate's leaves, a tool, a piece or their lanes (W12, W0)", s.every(own),
    s.map((x, i) => `${["W12", "W0"][i >> 1]} ${x.character} ${said(x)} — ${x.why.slice(0, 90)}`).join(" | ")]);
}

// ── 3. the cook still cooks the banked raw ──
{
  const s = decideFree("Third", free3(W12));
  cases.push(["3. W12, Third free: the cook cooks the banked raw (rule `cook`)", s.reason?.rule === "cook" && s.work.kind === "craft" && food(s.work.code), `Third ${said(s)} — ${s.why.slice(0, 140)}`]);
}

// ── 4. Third fishes, and Second does not; Third's lanes share its hours ──
{
  // W0, Third free, at three clocks a chunk apart: a turn each — its fishing, the stage's alchemy, the gearcrafting train step
  const slot = Math.floor(W0.now / (CHUNK_SEC * 1000));
  const three = [0, 1, 2].map((k) => decideFree("Third", free3({ ...W0, now: (slot + k) * CHUNK_SEC * 1000 + 60_000 })));
  const lane = (s: Step): string => (fishing(s) ? "fishing" : s.target.startsWith("lvl:") ? s.target.split(":")[1] : /^train:(.+)$/.exec(s.parent ?? "")?.[1] ?? "other");
  const f = three.find(fishing);
  const others = [W12, W0].flatMap((w) => ["Second", "Fourth"].flatMap((n) => cands(n, { ...w, current: Object.fromEntries(Object.entries(w.current).filter(([x]) => x !== n)) }).filter((c) => fishing(c.step)).map((c) => `${n} ${said(c.step)}`)));
  cases.push(["4. W0, Third free at three clocks a chunk apart: a turn each — it fishes to the stage's (rule `fed`, the fishing lane), the alchemy, the gearcrafting; no fishing candidate of Second's or Fourth's (W12, W0)",
    !!f && f.reason?.rule === "fed" && f.target.startsWith("lvl:fishing:") && f.why.startsWith("worker, the fishing lane: ") && new Set(three.map(lane)).size === 3 && ["fishing", "alchemy", "gearcrafting"].every((l) => three.some((s) => lane(s) === l)) && !others.length,
    `Third ${three.map((s) => `${lane(s)}: ${said(s)}`).join(" | ")}; ${f ? f.why.slice(0, 100) : ""}; Second/Fourth fishing: ${others.slice(0, 3).join(", ") || "none"}`]);
}

// ── 5. the fighters go on with no food ──
{
  const s = ["First", "Fifth"].map((n) => decideFree(n, W0));
  cases.push(["5. W0: First and Fifth fight on, resting (no food in the bank)", s.every((x) => x.work.kind === "kill" && !Object.keys(x.withdraw ?? {}).some(food)),
    s.map((x) => `${x.character} ${said(x)} — ${x.why.slice(0, 100)}`).join(" | ")]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
