// Task 054: the shield first — on the zero-call service's World of 11:35 UTC on 11-30 (scripts/fixtures/world-2026-11-30-1135.json:
// First 42, Fifth 41, both roads ending at 45, stage 3 with the board's wolfrider set listed and gearcrafting 36, Third the
// gearcrafting holder at 31, the game down since 10:23), every character on:
//   1. (A) a wall's set by the hours it saves after its G: the Gold Shield's G holds the Portal (Demon)'s calendar for its horns,
//      and no wall asks it any more (053's least G took it at 46);
//   2. (A) gear work (a) on the walled road: each fighter's road asks the Dreadful Shield against the Goblin Wolfrider (the flip
//      two levels up 053 never weighed: its H0 was ∞), H0 finite, the hours it saves at least its G;
//   3. (A) a craft level the stage trains to anyway is the stage's road: the shield's G holds no gearcrafting road under stage 3
//      (36), and holds it with the stage's gearcrafting at 34;
//   4. (A) the card and the order: the shield asked by First and Fifth, waiting on gearcrafting 35 and on the Gemstone Merchant for
//      its obsidian (a purchase a copy inside the piece budget); the merchant's order holds the shields' and the axes' obsidian;
//   5. (B) the gating craft is the piece's need: Second hunts the training's material and Third trains gearcrafting (in its
//      gearcrafting's turn: task 061, its lanes take a turn each by the chunk; since 066 the Royal Skeleton Pants' training,
//      its leaf first: Third crafts their Skeleton Pants), both by rule `gate`, their why naming the
//      shield; the fighters keep their XP picks — with the bank's cooked food over the fighters' burn; on the road's World
//      (under it) the kitchen's stock rule stays first (Third cooks) and Second's step is the gate (task 061: no food first);
//      task 091 (B): the training's fewer runs in Third's craft set leave Second no leaf — its tool's coins, now and on the road;
//   6. (B) a stage whose gearcrafting stops below the pieces' level gates nothing: no rule `gate`.
// On de0767e cases 1–5 fail. node --import tsx scripts/check-shield.mts
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { decide } from "../src/plan/planner/decide";
import { gearNeeds, makeHours, wallsOf } from "../src/plan/planner/gear";
import { needsOf } from "../src/plan/planner/needs";
import { baseParents } from "../src/plan/planner/consumables";
import { npcBuys } from "../src/plan/planner/supply";
import { materialCal } from "../src/plan/planner/events";
import { bankPlus } from "../src/plan/planner/forward";
import { CHUNK_SEC } from "../src/plan/planner/config";
import type { Step, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-30-1135.json", "utf8")) as { world: World }).world;
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"], FIGHTERS = ["First", "Fifth"];
// task 062: a roomy bank (bankSlots undefined): the rare ingredients' pieces would go first (Second's tidy), and the tidy is not this check
const base = { ...fx, current: {}, bankSlots: undefined, config: { ...fx.config, on: Object.fromEntries(ALL.map((n) => [n, true])) } } as World;
/** The stage in force with gearcrafting at `gc`. */
const gcAt = (gc: number): World => ({ ...base, stages: base.stages!.map((s) => (s.name.startsWith("3") ? { ...s, crafts: { ...s.crafts, gearcrafting: gc } } : s)) });
/** The forward model's World (road.ts): bags banked, no bank slots, market, merchants. */
const roadOf = (w: World): World => ({ ...w, bank: bankPlus(w.bank, new Map(Object.entries(w.bags ?? {}))), bags: undefined, bankSlots: undefined, nextExpansion: undefined, market: undefined, cut: undefined, offerings: undefined, merchants: undefined });
const ch = (w: World, n: string) => w.characters.find((c) => c.name === n)!;
/** Each character's decision in turn, the others' steps in flight (state/planner.ts). */
const steps = (w: World): Record<string, Step> => { const cur: Record<string, Step> = {}; for (const n of ALL) cur[n] = decide(n, { ...w, current: { ...cur } }); return cur; };
const said = (s: Step): string => `${s.reason?.rule} ${s.target}${s.work.kind === "kill" ? ` (${s.work.monster})` : ""} ×${s.units}`;
const cases: [string, boolean, string][] = [];

// ── 1. A: the event's wait is in G, and the wall takes the set that saves most after it — no Gold Shield ──
{
  const g = makeHours(new Map([["gold_shield", 1]]), ch(base, "First"), base), cal = materialCal("demon_horn", 4, base);
  const walls = FIGHTERS.flatMap((f) => wallsOf(ch(base, f), base).map((wl) => ({ f, wl })));
  const gold = walls.filter((x) => x.wl.pieces.has("gold_shield"));
  cases.push(["1. (A) the Gold Shield's G holds the demon's calendar; no wall asks it (the set that saves most after its G)",
    cal.hours > 0 && g.G >= cal.hours && !!walls.length && !gold.length,
    `Gold Shield G ${g.G.toFixed(1)} h, the horns' calendar ${cal.hours.toFixed(1)} h; walls ${walls.map((x) => `${x.f} ${x.wl.level}: ${[...x.wl.pieces.keys()].join("+") || "-"} (G ${x.wl.G.toFixed(1)}, H1 ${x.wl.H1.toFixed(1)})`).join("; ")}`]);
}

// ── 2. A: gear work (a) priced on the walled road asks the Dreadful Shield against the Goblin Wolfrider ──
{
  const ns = FIGHTERS.map((f) => ({ f, n: gearNeeds(base).needs.find((n) => n.for === f && n.key.startsWith("lvl:combat:") && !n.work.startsWith("the wall") && n.pieces.has("dreadful_shield")) }));
  cases.push(["2. (A) gear work (a) on the walled road: each fighter's road asks the Dreadful Shield against the Goblin Wolfrider, H0 finite, saving at least its G",
    ns.every(({ n }) => !!n && n.monster === "goblin_wolfrider" && Number.isFinite(n.H0) && n.H0 - n.H1 >= n.G),
    ns.map(({ f, n }) => `${f}: ${n ? `${n.work} vs ${n.monster}: H0 ${n.H0.toFixed(1)}, H1 ${n.H1.toFixed(1)}, G ${n.G.toFixed(1)}` : "no (a) need for the shield"}`).join(" | ")]);
}

// ── 3. A: the stage's craft road is not the piece's G ──
{
  const at = (w: World) => makeHours(new Map([["dreadful_shield", 1]]), ch(w, "First"), w);
  const in36 = at(base), in34 = at(gcAt(34));
  cases.push(["3. (A) the shield's G holds no gearcrafting road while the stage trains gearcrafting to 36, and holds it at 34",
    in36.parts.levels === 0 && in34.parts.levels > 0 && in34.G > in36.G,
    `stage 36: G ${in36.G.toFixed(1)} (levels ${in36.parts.levels.toFixed(1)}); stage 34: G ${in34.G.toFixed(1)} (levels ${in34.parts.levels.toFixed(1)})`]);
}

// ── 4. A: the card's line and the merchant's order ──
{
  const rows = needsOf(base), card = rows.find((r) => r.code === "dreadful_shield" && r.kind === "gear");
  const obs = card?.short.find((s) => s.code === "piece_of_obsidian"), axe = rows.find((r) => r.code === "obsidian_battleaxe" && r.kind === "gear")?.short.find((s) => s.code === "piece_of_obsidian");
  const order = npcBuys(base, baseParents(base, ""), "gemstone_merchant").find((b) => b.code === "piece_of_obsidian")?.qty ?? 0;
  cases.push(["4. (A) the card: the shield asked by First and Fifth, waiting on gearcrafting 35 and the Gemstone Merchant; the order holds the shields' and the axes' obsidian",
    !!card && FIGHTERS.every((f) => card.for.includes(f)) && card.craft?.skill === "gearcrafting" && card.craft.asked === 35 && obs?.buy?.npc === "gemstone_merchant" && !!axe?.buy && order >= obs.buy.qty + axe.buy.qty,
    `asked by ${card?.for.join(", ") || "nobody"}; craft ${card?.craft ? `${card.craft.skill} ${card.craft.asked} (${card.craft.crafter} at ${card.craft.level})` : "-"}; obsidian ${obs ? `${obs.qty}${obs.buy ? ` bought (${obs.buy.qty} at ${obs.buy.price})` : ` (${obs.source})`}` : "none short"}; the axes' ${axe?.buy?.qty ?? 0}; the order ${order}`]);
}

// ── 5. B: the gating craft is the piece's need — the workers' rule `gate`, the fighters' picks, the kitchen first ──
{
  // the bank's cooked food over the fighters' burn (no cook step); the road's World stays under it: the cook first. Task 061:
  // Third's gate in its gearcrafting's turn — of three clocks a chunk apart, the one where Third trains
  const over: World = { ...base, bank: [...base.bank.filter((b) => b.code !== "cooked_beef"), { code: "cooked_beef", quantity: 8000 }] };
  const slot = Math.floor(over.now / (CHUNK_SEC * 1000));
  const turns = [0, 1, 2].map((k) => steps({ ...over, now: (slot + k) * CHUNK_SEC * 1000 + 60_000 }));
  const s = turns.find((x) => x.Third.reason?.rule === "gate") ?? turns[0], r = steps(roadOf(base));
  const gate = (x: Step): boolean => x.reason?.rule === "gate" && /^worker, gearcrafting 31 → 35 for .*Dreadful Shield/.test(x.why);
  // task 091 (B): in Third's craft set (its wisdom) the training takes fewer runs and the bank's Ash Planks cover them — no leaf is
  // left for Second (on 090: Ash Plank ×7, rule `gate`), which goes to its tool's coins (rule `tool`), now and on the road
  const tool = (x: Step): boolean => x.reason?.rule === "tool";
  cases.push(["5. (B) over the burn Third by rule `gate` (it trains gearcrafting in its turn), the why naming the shield, Second at its tool (091: no leaf left); the fighters' XP picks; on the road's World (under it) Third cooks first",
    tool(s.Second) && gate(s.Third) && ((s.Third.work.kind === "train" && s.Third.work.lane === "gearcrafting") || s.Third.parent === "train:gearcrafting") && FIGHTERS.every((f) => s[f].reason?.rule === "xp-pick") && r.Third.reason?.rule === "cook" && tool(r.Second),
    `now: ${ALL.map((n) => `${n} ${said(s[n])}`).join(", ")} | road: ${ALL.map((n) => `${n} ${said(r[n])}`).join(", ")} | ${s.Third.why.slice(0, 200)}`]);
}

// ── 6. B: nothing gated where the stage's gearcrafting stops below the pieces ──
{
  const s = steps(gcAt(34));
  cases.push(["6. (B) the stage's gearcrafting at 34: no rule `gate`",
    ALL.every((n) => s[n].reason?.rule !== "gate"), ALL.map((n) => `${n} ${said(s[n])}`).join(", ")]);
}

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}
     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
