// Task 038: the fighters fight fed. Made-up worlds of the core (pure, no harness) from the live World of 09:46 UTC on 11-28
// (scripts/fixtures/world-2026-11-28-0946.json, a zero-call service's snapshot: First at combat 35, Fifth at 33, stage 1),
// every character on, nothing running, no block and no measured cost (the seconds are the model's), the bank's food and raw
// food out but what a case puts in:
//   2. one stock, 120 Cooked Trout, two fighters → First's step, then Fifth's with First's running, both carry trout, split by
//      the HP their fights lose a second (within 10 points of the burns' shares);
//   3. 5 Cooked Trout → the Owlbear's kill is priced with its rest (over 1.3 × its seconds fed with 2,000) and First's XP pick
//      is a monster that loses less; with 2,000 it is the Owlbear.
// On 0a38c06 both fail (case 1, the kitchen's ask's field leaf, went with task 061: check-fed-first). node --import tsx scripts/check-fed.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, monster } from "../src/catalog";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { actionSec } from "../src/plan/planner/cost";
import { fightRec } from "../src/plan/planner/reach";
import * as C from "../src/plan/planner/consumables";
import type { Character } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
import { toolsMade } from "./tools-made.mts"; // task 046: the open tools made — what this check tests is not the tool rule
// 038's roles (Second a worker): what this check tests is not Second's role (task 039b made it a fighter)
const ROLES_038 = { ...DEFAULTS.roles, Second: { role: "worker", craft: ["weaponcrafting"], gather: ["woodcutting"] } } as World["config"]["roles"];
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-28-0946.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const FOODS = [...catalog().items.values()].filter((i) => i.type === "consumable" && (i.effects ?? []).some((e) => e.code === "heal"));
const RAW = new Set(FOODS.flatMap((i) => (i.craft?.items ?? []).map((g) => g.code)));
const FOOD = new Set(FOODS.map((i) => i.code));
function worldOf(o: { bank?: Record<string, number>; patch?: Record<string, Partial<Character>>; blocked?: World["blocked"]; current?: World["current"]; live?: boolean; off?: string[] } = {}): World {
  return toolsMade({
    ...fx, current: o.current ?? {}, blocked: o.blocked ?? {}, costs: {}, bags: undefined, bankSlots: undefined, // task 052: a roomy bank — the tidy (the fighters' margin outdates level-20 gear) is not what this check tests
    bank: [...fx.bank.filter((b) => o.live || (!FOOD.has(b.code) && !RAW.has(b.code))), ...Object.entries(o.bank ?? {}).map(([code, quantity]) => ({ code, quantity }))],
    characters: fx.characters.map((c) => ({ ...c, bag_slot: "satchel", ...o.patch?.[c.name] }) as Character), // task 044: a bag each (the bag need is check-wears')
    config: { ...DEFAULTS, ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, !o.off?.includes(n)])), roles: ROLES_038 } as World["config"],
  });
}
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const mon = (s: Step | undefined): string | undefined => (s?.work.kind === "kill" ? s.work.monster : undefined);
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${mon(s) ? ` (${mon(s)})` : ""} ${JSON.stringify(s.withdraw ?? {})}`;
const cases: [string, boolean, string][] = [];

// ── 2. one stock, two fighters: each step's food by its burn ──
{
  const w = worldOf({ bank: { cooked_trout: 120 } });
  const s1 = rank("First", w).step;
  const w2 = { ...w, current: { First: s1 } };
  const s2 = rank("Fifth", w2).step;
  const t1 = s1.withdraw?.cooked_trout ?? 0, t2 = s2.withdraw?.cooked_trout ?? 0;
  const rate = (wx: World, n: string, s: Step): number => {
    const m = mon(s), r = m ? fightRec(ch(wx, n), wx, m) : undefined;
    return r && C.burnOf ? C.burnOf(wx, ch(wx, n), r.forecast, r.p, m!, r.codes).rate : NaN;
  };
  const r1 = rate(w, "First", s1), r2 = rate(w2, "Fifth", s2), want = r1 / (r1 + r2), got = t1 / Math.max(1, t1 + t2);
  cases.push(["2. one stock, two fighters → both steps carry it by their burns", t1 >= 1 && t2 >= 1 && t1 + t2 <= 120 && Math.abs(got - want) <= 0.1,
    `First ${said(s1)} (${r1.toFixed(1)} HP/s); Fifth ${said(s2)} (${r2.toFixed(1)} HP/s); First's share ${(100 * got).toFixed(0)}% against ${(100 * want).toFixed(0)}%`]);
}

// ── 3. sent short of food: priced with its rest, the pick a monster that burns less ──
{
  const w5 = worldOf({ bank: { cooked_trout: 5 } }), wp = worldOf({ bank: { cooked_trout: 2000 } });
  const s5 = rank("First", w5).step, sp = rank("First", wp).step;
  const owl = { kind: "kill" as const, monster: "owlbear" };
  const a5 = actionSec(owl, ch(w5, "First"), w5), ap = actionSec(owl, ch(wp, "First"), wp);
  const lost = (w: World, m: string): number => { const r = fightRec(ch(w, "First"), w, m)!; return r.forecast.maxHp - r.forecast.hpRemaining; };
  cases.push(["3. 5 Cooked Trout → the Owlbear priced with its rest, the pick a monster that loses less; 2,000 → the Owlbear",
    mon(sp) === "owlbear" && sp.reason?.rule === "xp-pick" && s5.reason?.rule === "xp-pick" && !!mon(s5) && mon(s5) !== "owlbear" && lost(w5, mon(s5)!) < lost(w5, "owlbear") && a5 > 1.3 * ap,
    `the Owlbear ${Math.round(a5)} s a kill with 5, ${Math.round(ap)} s with 2,000; First with 5: ${said(s5)}, loses ${mon(s5) ? Math.round(lost(w5, mon(s5)!)) : "—"} HP against the Owlbear's ${Math.round(lost(w5, "owlbear"))} (${monster(mon(s5) ?? "")?.name ?? "—"}); with 2,000: ${said(sp)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
