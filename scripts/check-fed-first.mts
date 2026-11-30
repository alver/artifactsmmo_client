// Task 055: the fighters are fed first — on two zero-call service's Worlds of 11-30, every character on:
//   W12 (scripts/fixtures/world-2026-11-30-1254.json, the live run eutl at 12:54 UTC): First 42 and Fifth 41 at their XP picks,
//   Third on the fighters' trout since 12:09 (its 186 in the bank and still its step), the bank's cooked food 193k HP against the
//   fighters' burn of 314k over 3 h, the kitchen's ask Cooked Trout, gearcrafting 35 waiting on Third at 31, the materials of the
//   Royal Skeleton Ring banked; Second and Fourth (on the walls' coins there) decide, the others' steps in flight;
//   W11 (054's World of 11:35, nothing running): the ask Cooked Wolf Meat, Fourth's step the walls' coins by rule `tool`.
//   1. (A) under the burn a worker takes the food step (rule `fed`, "the fighters' food first: the stock …k HP is under their
//      burn of 3 h (…k)") before a gate's leaf — W12: Second's trout, not the snake hide gearcrafting 35 waits on;
//   2. (A) and before a wall's coins — W11, the ring made, Second and Third on the gate's steps: Fourth's wolf meat, not the
//      coins for the Stormforged Armor (rule `tool`);
//   3. (A) no more workers than close the gap, the one that brings the most HP a worker-second first — W12 with Fourth fishing as
//      Second does (a tie: by name): the gap under a step of either and both free, only that one takes the food, whichever
//      decides; with Fourth's step in flight closing it, Second does not; over a chunk both do;
//   4. (A) over the burn the order is as it is: W12 Second's gate, W11 Fourth's coins;
//   5. (B) a piece that can be made now is made at its crafter's next decision after `cook`: Fourth crafts the Royal Skeleton
//      Ring ×2 (rule `fed`, "a piece first") on W12 under the burn and over it, and on W11.
// On 9089396 every case fails but 4. node --import tsx scripts/check-fed-first.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { decide } from "../src/plan/planner/decide";
import { fedNeed } from "../src/plan/planner/consumables";
import { pickSource } from "../src/plan/planner/pick";
import type { Step, World } from "../src/plan/planner/types";
import type { Character } from "../src/types/api";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const load = async (f: string): Promise<World> => (JSON.parse(await readFile(`scripts/fixtures/${f}`, "utf8")) as { world: World }).world;
const allOn = (w: World): World => ({ ...w, config: { ...w.config, on: Object.fromEntries(ALL.map((n) => [n, true])) } });
const w12 = await load("world-2026-11-30-1254.json");
const { Second: _2, Fourth: _4, ...running } = w12.current; // Second and Fourth are free: they decide
const base = allOn({ ...w12, current: running });
const w11 = allOn({ ...(await load("world-2026-11-30-1135.json")), current: {} });
/** `hp` more HP of cooked `code` in the bank. */
const plus = (w: World, hp: number, code = "cooked_trout", heal = 225): World => ({ ...w, bank: w.bank.map((b) => (b.code === code ? { ...b, quantity: b.quantity + Math.round(hp / heal) } : b)) });
/** The ring made: none of its ogre skin left in the bank. */
const ringless = (w: World): World => ({ ...w, bank: w.bank.filter((b) => b.code !== "ogre_skin") });
/** Decisions in turn, each step in flight for the next. */
const steps = (w: World, who: string[]): Record<string, Step> => { const cur = { ...w.current }; const out: Record<string, Step> = {}; for (const n of who) cur[n] = out[n] = decide(n, { ...w, current: { ...cur } }); return out; };
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
const food = (s: Step, code = "cooked_trout"): boolean => s.reason?.rule === "fed" && /^worker, the fighters' food first: the stock \d+k HP is under their burn of 3 h \(\d+k\)/.test(s.why) && s.parent === `cons:${code}:fed`;
/** W12's gap: the burn less the bank's food, Third's trout in flight and the bags' trout. */
const gap = (w: World): number => { const f = fedNeed(w)!; return f.total - f.stock - (186 + (w.bags?.trout ?? 0) + (w.bags?.cooked_trout ?? 0)) * 225; };
const ring = (x: Step): boolean => x.reason?.rule === "fed" && x.target === "gear:royal_skeleton_ring" && x.units === 2 && x.why.startsWith("worker, a piece first (the bank holds its materials): ");
const cases: [string, boolean, string][] = [];

// ── 1. A: the food before a gate's leaf ──
{
  const s = steps(base, ["Second"]).Second;
  cases.push(["1. (A) W12 under the burn: Second takes the fighters' trout first (rule `fed`), not the gate's snake hide",
    food(s) && s.target === "src:trout", `gap ${Math.round(gap(base) / 1000)}k HP; Second ${said(s)} — ${s.why.slice(0, 160)}`]);
}

// ── 2. A: the food before a wall's coins ──
// Second and Third on the gate's steps (as decided over the burn), Fourth decides under it
const gates11 = ((w) => ({ ...w, current: { Second: decide("Second", plus(w, 300_000, "cooked_wolf_meat", 200)), Third: decide("Third", w) } }))(ringless(w11));
{
  const s = decide("Fourth", gates11), f = fedNeed(gates11)!;
  cases.push(["2. (A) W11 under the burn, Second and Third on the gate: Fourth's wolf meat first, not the walls' coins (rule `tool`)",
    gates11.current.Second?.reason?.rule === "gate" && gates11.current.Third?.reason?.rule === "gate" && food(s, "cooked_wolf_meat"),
    `the burn ${Math.round(f.total / 1000)}k, the bank ${Math.round(f.stock / 1000)}k; Second ${said(gates11.current.Second!)}, Third ${said(gates11.current.Third!)}; Fourth ${said(s)} — ${s.why.slice(0, 140)}`]);
}

// ── 3. A: no more workers than close the gap, the most HP a worker-second first ──
{
  // Fourth fishing as Second does; the ring made
  const w = ringless({ ...base, characters: base.characters.map((c) => (c.name === "Fourth" ? { ...c, fishing_level: 24 } : c)) as Character[] });
  const sec = (n: string) => { const p = pickSource("trout", w.characters.find((c) => c.name === n)!, w)!; return p.sec * p.per; };
  const best = sec("Second") < sec("Fourth") - 1e-9 ? "Second" : "Fourth"; // a tie goes by name: Fourth
  const chunk = Math.min(...["Second", "Fourth"].map((n) => (225 * 5400) / sec(n)));
  const small = plus(w, gap(w) - 9000); // the gap at 40 trout, under a step of either (191)
  const fed = (x: Step): boolean => food(x);
  // both free: only the better one (a tie: by name) takes it, whichever decides
  const s2 = decide("Second", small), s4 = decide("Fourth", small);
  // Fourth's half bag of trout in flight (decided over the gap of 58k): Second does not
  const f4 = decide("Fourth", w), s2b = decide("Second", { ...small, current: { ...small.current, Fourth: f4 } });
  const both = steps(w, ["Second", "Fourth"]); // over a chunk: both
  cases.push(["3. (A) W12, two fishers: the gap under a step — only the one that brings the most HP a worker-second takes the food, whichever decides; none more once a step in flight closes it; over a chunk both do",
    gap(small) > 0 && fed(best === "Second" ? s2 : s4) && !fed(best === "Second" ? s4 : s2) && fed(f4) && f4.units * 225 > gap(small) && !fed(s2b) && fed(both.Second) && fed(both.Fourth) && gap(w) > chunk,
    `trout ${sec("Second").toFixed(1)} s (Second), ${sec("Fourth").toFixed(1)} s (Fourth); gap ${Math.round(gap(small) / 1000)}k, a chunk ${Math.round(chunk / 1000)}k: Second ${said(s2)}, Fourth ${said(s4)}; Fourth's ${said(f4)} in flight: Second ${said(s2b)} | gap ${Math.round(gap(w) / 1000)}k: Second ${said(both.Second)}, then Fourth ${said(both.Fourth)}`]);
}

// ── 4. A: over the burn the order is as it is ──
{
  const over = plus(base, 300_000), s = steps(over, ["Second"]).Second;
  const o11 = plus(gates11, 300_000, "cooked_wolf_meat", 200), t = decide("Fourth", o11);
  cases.push(["4. (A) over the burn: W12 Second's gate first; W11 Fourth's walls' coins (rule `tool`)",
    gap(over) < 0 && s.reason?.rule === "gate" && t.reason?.rule === "tool" && t.target === "src:tasks_coin", `gap ${Math.round(gap(over) / 1000)}k; Second ${said(s)}; W11: Fourth ${said(t)} — ${t.why.slice(0, 120)}`]);
}

// ── 5. B: a piece that can be made now is made ──
{
  const s = steps(base, ["Second", "Fourth"]).Fourth, o = steps(plus(base, 300_000), ["Second", "Fourth"]).Fourth, e = steps(w11, ALL).Fourth;
  cases.push(["5. (B) Fourth crafts the Royal Skeleton Ring ×2 (rule `fed`, a piece first): W12 under the burn and over it, W11",
    ring(s) && ring(o) && ring(e), `W12 under: Fourth ${said(s)}; over: ${said(o)}; W11: ${said(e)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
