// Task 142: the three artifact slots — on the 12-30 00:00 snapshot (scripts/fixtures/world-2026-12-30-0000.json: the five at the stage's
// levels, Third at combat 46 with `lone` 0; the Novice Guide and the Lost World Map worn by all five; 3 stars, 5 pearls, 2 dolls, the
// Life Crystal banked) with the five Altar Totems banked, nothing running:
//   1. First's and Fifth's kill steps wear the star, the totem and a third, and neither wisdom artifact (stage.ts wisdomAsked: no XP
//      asked at the cap); their verdict counts no pinned artifact;
//   2. Second's gather set at the Magic Tree (woodcutting 50, its lane at the stage's number) holds the doll, the star and the pearl;
//   3. the pin holds where the XP is asked: First at 49 (under `fighters` 50) — its kill step's solve wears both wisdom artifacts;
//      Fourth's woodcutting under its `hands` 35 — its gather set keeps both; Second's weaponcrafting in training (45 of the stage's
//      50: a training is under its craft's number) — its craft set keeps both;
//   4. four totems banked: the fighters, then the party's thirds get them (star.ts starOut, any banked combat artifact) — Third's pool
//      holds none, its kill step falls back to the star and is made;
//   5. the differ: a reset with `unpin` takes the guide and the map off (to the bank) and converges; without it they stay.
// On the start (1216d14) 1, 2, 4 and 5 fail (the two wisdom artifacts pinned in every job, one slot left; the totem in a worker's pool).
// node --import tsx scripts/check-slots.mts [debug]
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { stocksOf } from "../src/plan/planner/consumables";
import { poolBank } from "../src/plan/planner/stock";
import { jobGear, nextGearAction } from "../src/plan/jobgear";
import * as stage from "../src/plan/planner/stage";
import type { Character, GearSlot } from "../src/types/api";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const debug = process.argv[2] === "debug";
const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-30-0000.json", "utf8")) as { world: World }).world;
const worldOf = (o: { bank?: Record<string, number>; patch?: Record<string, Partial<Character>>; blocked?: World["blocked"] } = {}): World => {
  const want = { altar_totem: 5, star_dust: 0, ...o.bank }; // no dust: no star trip ahead of the rules tested
  const w: World = { ...fx, current: {}, market: undefined, events: [], blocked: o.blocked ?? {}, raids: undefined, raidPlans: undefined,
    bank: fx.bank.filter((b) => !(b.code in want)).concat(Object.entries(want).filter(([, q]) => q > 0).map(([code, quantity]) => ({ code, quantity }))),
    characters: fx.characters.map((c) => ({ ...c, ...o.patch?.[c.name] }) as Character),
    config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on } } as World["config"] };
  return { ...w, stocks: stocksOf(w) };
};
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const ARTS: GearSlot[] = ["artifact1", "artifact2", "artifact3"];
const arts = (m: Partial<Record<string, string>> | undefined): string[] => ARTS.map((g) => m?.[g] ?? "").filter(Boolean).sort();
const WISDOM = ["novice_guide", "lost_world_map"];
/** `name`'s first kill step down its order: each other step taken blocked in turn (at most 12). */
function killOf(name: string, o: Parameters<typeof worldOf>[0] = {}): Step | undefined {
  const blocked: World["blocked"] = {};
  for (let i = 0; i < 12; i++) {
    const s = rank(name, worldOf({ ...o, blocked })).step;
    if (s.work.kind === "kill" && !s.party) return s;
    if (s.as === "fallback") return undefined;
    blocked[`${s.target}@${name}`] = { until: fx.now + 864e5, why: "check" };
  }
  return undefined;
}
const cases: [string, boolean, string][] = [];
const check = (name: string, ok: boolean, detail: string): void => { cases.push([name, ok, detail]); if (debug) console.log(ok ? "ok  " : "FAIL", name, "—", detail); };
const said = (s: Step | undefined): string => (s ? `${s.key}: ${arts(s.wear).join(",")} (${s.fight ? `${Math.round(s.fight.p * 100)}%, ${Math.round(s.fight.sec)} s` : "no verdict"})` : "no kill step");

// ── 1. the fighters at the cap ──
{
  const w = worldOf(), red = typeof stage.wisdomAsked !== "function";
  const ks = ["First", "Fifth"].map((n) => killOf(n));
  const ok = !red && ks.every((s) => { const a = arts(s?.wear); return !!s && a.length === 3 && a.includes("new_year_star") && a.includes("altar_totem") && !a.some((c) => WISDOM.includes(c)); });
  check("1. First's and Fifth's kill steps wear the star, the totem and a third, neither wisdom artifact", ok, `${red ? "no wisdomAsked; " : ""}${ks.map(said).join(" | ")}; asked: ${red ? "-" : ["First", "Fifth"].map((n) => stage.wisdomAsked(ch(w, n), w, "combat")).join(",")}`);
}

// ── 2. Second at the Magic Tree ──
{
  const w = worldOf(), s = ch(w, "Second"), unpin = typeof stage.wisdomAsked === "function" && !stage.wisdomAsked(s, w, "woodcutting");
  // the planner's pool, and the bank the reset reads (exec.ts desiredForJob: the bank less the others' bookings — none here)
  const a = arts(jobGear(s, poolBank(w, "Second"), { kind: "gather", skill: "woodcutting" }, undefined, unpin)), r = arts(jobGear(s, w.bank, { kind: "gather", skill: "woodcutting" }, undefined, unpin));
  check("2. Second's gather set at the Magic Tree holds the doll, the star and the pearl", a.join(",") === "altar_doll,new_year_star,perfect_pearl" && r.join() === a.join(), `unpin ${unpin}: pool ${a.join(",")}; bank ${r.join(",")}`);
}

// ── 3. the pin where the XP is asked ──
{
  const k = killOf("First", { patch: { First: { level: 49 } } }), a = arts(k?.wear);
  const w = worldOf({ patch: { Fourth: { woodcutting_level: 30 } } }), f = ch(w, "Fourth"), asked = typeof stage.wisdomAsked !== "function" || stage.wisdomAsked(f, w, "woodcutting");
  const g = arts(jobGear(f, poolBank(w, "Fourth"), { kind: "gather", skill: "woodcutting" }, undefined, !asked));
  // a training: Second's weaponcrafting under the stage's `crafts` 50 (its lane's holder) — the training's craft keeps both
  const t = worldOf({ patch: { Second: { weaponcrafting_level: 45 } } }), s2 = ch(t, "Second"), tAsked = typeof stage.wisdomAsked !== "function" || stage.wisdomAsked(s2, t, "weaponcrafting");
  const c = arts(jobGear(s2, poolBank(t, "Second"), { kind: "craft", skill: "weaponcrafting" }, undefined, !tAsked));
  check("3. First at 49 under `fighters` 50 keeps both wisdom artifacts in its kill step; Fourth's woodcutting under `hands` 35 keeps both in its gather; Second's weaponcrafting in training (45 of 50) keeps both in its craft",
    WISDOM.every((x) => a.includes(x)) && asked && WISDOM.every((x) => g.includes(x)) && tAsked && WISDOM.every((x) => c.includes(x)), `First at 49: ${said(k)}; Fourth at woodcutting 30: asked ${asked}, ${g.join(",")}; Second at weaponcrafting 45: asked ${tAsked}, ${c.join(",")}`);
}

// ── 4. four totems: the fighters, then the thirds ──
{
  const o = { bank: { altar_totem: 4 } }, w = worldOf(o), pool = (n: string): number => poolBank(w, n).reduce((t, b) => t + (b.code === "altar_totem" ? b.quantity : 0), 0);
  const k = killOf("Third", o), a = arts(k?.wear);
  check("4. four totems banked: in First's, Fifth's, Second's and Fourth's pools, out of Third's; Third's kill step falls back (the star) and is made",
    ["First", "Fifth", "Second", "Fourth"].every((n) => pool(n) >= 1) && pool("Third") === 0 && !!k && !a.includes("altar_totem"),
    `pools: ${["First", "Fifth", "Second", "Fourth", "Third"].map((n) => `${n} ${pool(n)}`).join(", ")}; Third: ${said(k)}`);
}

// ── 5. the differ ──
{
  const w = worldOf(), s0 = ch(w, "Second");
  const desired = jobGear(s0, w.bank, { kind: "gather", skill: "woodcutting" }, undefined, true)!;
  const run = (unpin: boolean): string => {
    let c: Character = { ...s0, x: 4, y: 1 }, bank = w.bank.map((b) => ({ ...b }));
    const seen: string[] = [];
    for (let i = 0; i < 12; i++) {
      const act = nextGearAction(c, bank, { utility1: "", utility2: "", ...desired }, { reset: true, unpin, keep: [] });
      if (!act) return `${seen.join(" → ")} | ${ARTS.map((g) => slotOf(c, g)).filter(Boolean).sort().join(",")}${bank.some((b) => WISDOM.includes(b.code)) ? " (banked: the wisdom ones)" : ""}`;
      seen.push(act.kind);
      const inv = new Map((c.inventory ?? []).filter((x) => x.code).map((x) => [x.code, x.quantity]));
      const put = (code: string, q: number): void => { inv.set(code, (inv.get(code) ?? 0) + q); };
      const bq = (code: string, q: number): void => { const b = bank.find((x) => x.code === code); if (b) b.quantity += q; else bank.push({ code, quantity: q }); bank = bank.filter((x) => x.quantity > 0); };
      if (act.kind === "unequip") for (const sl of act.slots) { put(slotOf(c, sl.slot), 1); c = { ...c, [`${sl.slot}_slot`]: "" }; }
      else if (act.kind === "equip") for (const it of act.items) { put(it.code, -it.quantity); c = { ...c, [`${it.slot}_slot`]: it.code }; }
      else if (act.kind === "withdraw") for (const it of act.items) { bq(it.code, -it.quantity); put(it.code, it.quantity); }
      else if (act.kind === "deposit") for (const it of act.items) { bq(it.code, it.quantity); put(it.code, -it.quantity); }
      else if (act.kind === "deposit-gold") c = { ...c, gold: c.gold - act.quantity };
      else if (act.kind === "goto-bank") c = { ...c, x: 4, y: 1 };
      c = { ...c, inventory: [...inv].filter(([, q]) => q > 0).map(([code, quantity], j) => ({ slot: j + 1, code, quantity })) };
    }
    return `no convergence: ${seen.join(" → ")}`;
  };
  const on = run(true), off = run(false);
  check("5. a reset with `unpin` banks the guide and the map and wears the doll, the star and the pearl, converged; without it they stay",
    on.endsWith("altar_doll,new_year_star,perfect_pearl (banked: the wisdom ones)") && WISDOM.every((c) => off.includes(c)), `unpin: ${on}; pinned: ${off}`);
}
function slotOf(c: Character, g: string): string { return (c as unknown as Record<string, string>)[`${g}_slot`] ?? ""; }

const bad = cases.filter(([, ok]) => !ok);
for (const [n, ok, d] of cases) console.log(`${ok ? "ok  " : "FAIL"} ${n}: ${d}`);
console.log(`check-slots: ${bad.length ? `${bad.length} of ${cases.length} failed` : `${cases.length} of ${cases.length} cases ok`}`);
process.exit(bad.length ? 1 : 0);
