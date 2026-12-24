// Task 095 (D): a stage names the recipes a craft trains on — on the live World of 12-08 15:07 UTC
// (scripts/fixtures/world-2026-12-08-1507.json: Third gearcrafting 40, Second weaponcrafting 40, Fourth jewelrycrafting 41, First and
// Fifth 50; 7 Mithril Bars and 8,168 ore banked, no Dark Essence, no Cultist Cloak; the bank full, 170 of 170), nothing running:
//   0. the stage as it stands (no `train`): every character's step and why, the market's offers, the bids' lines and every event's
//      line assumed up, on three Worlds (as it is; a slot free; a day's gold of 20,000 with none spent) — as recorded on bab16f3
//      (scripts/fixtures/whys-095.json; `--record` writes it: run on the start's commit only); task 127: a capped fighter's task now
//      given back by the draw's value (12-08 15:07's Fifth: a Goblin Wolfrider task, 2.5 h left) moves alone;
//      task 129: a spawn member's food take (the bag's room, the capped workers' own the fleet's) moves alone;
//   1. `train.gearcrafting ["mithril_platelegs"]`: the picker's recipe is the platelegs (listed), the training has its parent
//      ("gearcrafting 40 → 41 (Mithril Platelegs ×14)": past the gates no piece waits on a level, so no training has one on the
//      start's commit), the capped fighters take its kills (rule `train-kill`) and Fourth its bars (rule `need`);
//   2. the bank feeding a batch: the holder's train step crafts the platelegs, marked `listed`;
//   3. `bidsOf`: a code the platelegs take is counted for them ("… (Mithril Platelegs: N runs to the gate)"); the skins and horns
//      are counted for no gearcrafting recipe off the list (the Mithril Shield, the Gold Mask of the start's commit);
//   4. a list whose recipes cannot be made now (`train.weaponcrafting` the Mithril Pickaxe and Axe: Dark Essence 0, the alchemist
//      behind the cloak): the pick is the first's and says what it waits for, no train step, its other materials are the training's
//      leaves (Fourth smelts its bars), no recipe off the list (the Elderwood Staff) is taken, and the Stage card's row says it;
//   5. a craft the field leaves out trains by today's picker; so does a holder below every listed recipe's level;
//   6. a listed training buys only what the stage's `bids` lists: its tooth on sale at a fair ask is no offer; listed, it is;
//   7. a listed recipe is recycled where the game recycles it (xp.ts trainRecycles, spentShare: a rare ingredient counted as
//      spent), a tool's first copy kept for its lane's holder (`keep` 1 with none held, 0 with one banked);
//   8. the parser: a key that is no gear craft, a code that is no recipe of the craft, a code the catalog lacks — left out, named.
//   9. task 104 (A.1), on the live World of 12-12 22:40 UTC (scripts/fixtures/world-2026-12-12-2240.json: Third gearcrafting 48, its
//      craft set 415 wisdom; 1 Lizard Eye banked): a platelegs run gives XP at 48 (xp.ts craftXpOf, the docs' rule: none only past ten
//      levels; the journal's runs paid 1,575 at 46 and 1,572–1,607 at 47); the picker takes no recipe (the eye, the Bandit Camp's drop,
//      short of a batch: task 063's D1) and the Stage card's row says so — "48 → 49: Mithril Platelegs (1604 XP a run) — Lizard Eye 1
//      of 10 for a batch: the Bandit Camp's drop, waits for its spawn", not "none of the stage's recipes gives XP"; 10 eyes banked: the
//      platelegs again.
// On bab16f3 cases 1–8 fail or cannot run (D:/Temp/ammo-095/red-check-train-list.txt); on 5df7f45 case 9.
// npm run check -- check-train-list
import { readFile, writeFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { catalog, loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { eventMembers, spawnOf } from "../src/plan/planner/events";
import * as C from "../src/plan/planner/consumables";
import * as M from "../src/plan/planner/market";
import * as S from "../src/plan/planner/stage";
import * as T from "../src/plan/planner/train";
import * as X from "../src/plan/xp";
import type { Character } from "../src/types/api";
import type { Stage, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

const fx = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-08-1507.json", "utf8")) as { world: World }).world;
const NAMES = ["First", "Second", "Third", "Fourth", "Fifth"];
type O = { slots?: number; bank?: Record<string, number>; stage?: (s: Stage) => Stage; goldDay?: number; level?: Record<string, Record<string, number>>; market?: boolean };
/** The fixture, nothing running: `slots` the bank's, `bank` codes set, `stage` stage 5 changed, `goldDay` a ceiling with none
 *  spent, `level` a character's skill levels; the stocks of two passes. */
const worldOf = (o: O = {}): World => {
  const bank = fx.bank.filter((b) => !(b.code in (o.bank ?? {})));
  for (const [code, quantity] of Object.entries(o.bank ?? {})) if (quantity > 0) bank.push({ code, quantity });
  const characters = fx.characters.map((c) => (o.level?.[c.name] ? ({ ...c, ...Object.fromEntries(Object.entries(o.level[c.name]).flatMap(([l, n]) => [[`${l}_level`, n], [`${l}_xp`, 0]])) } as Character) : c));
  let w: World = { ...fx, characters, bank, current: {}, blocked: {}, events: [], stocks: undefined, ...(o.slots ? { bankSlots: o.slots } : {}),
    spentDay: o.goldDay ? { day: new Date(fx.now).toISOString().slice(0, 10), gold: 0 } : undefined,
    stages: fx.stages!.map((s) => (s.name.startsWith("5") && o.stage ? o.stage(s) : s)), config: { ...DEFAULTS, ...fx.config, on: { ...DEFAULTS.on, ...fx.config.on }, goldDay: o.goldDay ?? 0 } as World["config"] };
  if (o.market === false) w = { ...w, market: undefined };
  for (let i = 0; i < 2; i++) w = { ...w, stocks: C.stocksOf(w) };
  return w;
};
const ch = (w: World, n: string): Character => w.characters.find((c) => c.name === n)!;
const said = (s: { character: string; target: string; hours: number; why: string; reason?: { rule: string } }): string => `${s.character} [${s.reason?.rule}] ${s.target} — ${s.why.slice(0, 170)}`;
const cases: [string, boolean, string][] = [];
const trainOf = (list: Record<string, string[]>, more: Partial<Stage> = {}) => (s: Stage): Stage => ({ ...s, train: list, ...more } as Stage);
const stageTrain = (w: World): unknown => (S.stageOf(w) as { train?: unknown } | undefined)?.train;

// ── 0: the stage as it stands ──
/** A World's lines: each character's step (key, rule, hours, toll, why), its market offers and bid lines; each event's line. */
const linesOf = (w: World): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const n of NAMES) {
    const r = rank(n, w), s = r.step;
    out[n] = { key: s.key, rule: s.reason?.rule, hours: Math.round(s.hours * 1e4) / 1e4, units: s.units, toll: s.toll?.gold ?? 0, gold: s.withdraw?.gold ?? 0, why: s.why, market: (r.market ?? []).map((o) => o.why), bids: (r.bids ?? []).map((b) => b.why) };
  }
  const ev: Record<string, string> = {};
  for (const e of catalog().events.values()) { const sp = spawnOf(e, w.now); if (sp) ev[e.code] = eventMembers(sp, { ...w, events: [...w.events, sp] }).line; }
  out.events = ev;
  return out;
};
const AS_IS: [string, O][] = [["as it is", {}], ["a slot free", { slots: 180 }], ["a day's gold of 20,000", { goldDay: 20000, slots: 180 }]];
const REC = "scripts/fixtures/whys-095.json";
if (process.argv.includes("--record")) {
  await writeFile(REC, JSON.stringify(Object.fromEntries(AS_IS.map(([tag, o]) => [tag, linesOf(worldOf(o))])), null, 1) + "\n");
  console.log(`recorded ${REC}`);
  process.exit(0);
}
{
  const rec = JSON.parse(await readFile(REC, "utf8")) as Record<string, Record<string, unknown>>;
  const diffs: string[] = [], moved: string[] = [];
  let n = 0;
  for (const [tag, o] of AS_IS) {
    const got = linesOf(worldOf(o)) as Record<string, Record<string, unknown>>, want = rec[tag] as Record<string, Record<string, unknown>>;
    // an event's line where the start's commit has one (it assumed no spawn behind a fare: check-island-bank holds those)
    // task 107 (B): a worker whose recorded fallback is now its lone fight (rule `lone`) is that move alone — its step is not compared
    // task 127 (A): a capped fighter whose recorded task kills are now that task given back (a fresh draw's hours count a bad draw given
    // back) is that move alone
    const lone = (k: string): boolean => (got[k]?.rule === "lone" && want?.[k]?.rule === "fallback")
      || (got[k]?.rule === "task" && want?.[k]?.rule === "task" && /cancels task .* a fresh draw [\d.]+ h \+ a coin/.test(String(got[k]?.why)) && !/cancels task/.test(String(want?.[k]?.why)));
    // task 110 (B): a spawn whose listed objective's item the fighters leave takes the workers after them — the line's demand and its
    // fighters' members as recorded; the workers "after the fighters", or held after them (no more "the hunter"), move alone
    const fighters = (l: unknown): string => { const s = String(l), m = /members: (.*?)(; not: |$)/.exec(s)?.[1] ?? ""; return s.slice(0, s.indexOf("members:")) + m.split(/, (?=[A-Z][a-z]+ \()/).filter((x) => !x.includes("(after the fighters")).join(", "); };
    // task 129 (B): a member's food take (the bag's room, the capped workers' own the fleet's) moves alone — the line without its takes the same
    const untaken = (l: unknown): string => String(l).replace(/ with [^;()]*?(?= \(|\)|, [A-Z][a-z]+ \(|; |$)/g, "");
    const eats = (k: string, f: string): boolean => k === "events" && (untaken(got[k]?.[f]) === untaken(want?.[k]?.[f])
      || (String(want?.[k]?.[f]).includes("(the hunter)") && !String(got[k]?.[f]).includes("(the hunter)") && fighters(untaken(got[k]?.[f])) === fighters(untaken(want?.[k]?.[f])))); // and 110's move with it
    const after = (k: string, f: string): boolean => k === "events" && String(want?.[k]?.[f]).includes("(the hunter)") && !String(got[k]?.[f]).includes("(the hunter)") && fighters(got[k]?.[f]) === fighters(want?.[k]?.[f]);
    for (const k of new Set([...Object.keys(got), ...Object.keys(want ?? {})].filter((k) => !lone(k) || !moved.push(`${tag} · ${k}`)))) for (const f of k === "events" ? Object.keys(want?.[k] ?? {}) : new Set([...Object.keys(got[k] ?? {}), ...Object.keys(want?.[k] ?? {})])) {
      n++;
      if (after(k, f)) moved.push(`${tag} · ${f}: the workers after the fighters (110)`);
      else if (JSON.stringify(got[k]?.[f]) !== JSON.stringify(want?.[k]?.[f]) && eats(k, f)) moved.push(`${tag} · ${f}: a member's food take (129)`);
      else if (JSON.stringify(got[k]?.[f]) !== JSON.stringify(want?.[k]?.[f])) diffs.push(`${tag} · ${k}.${f}: ${JSON.stringify(got[k]?.[f])?.slice(0, 200)} ≠ ${JSON.stringify(want?.[k]?.[f])?.slice(0, 200)}`);
    }
  }
  cases.push(["0. the stage as it stands: every step, why, market, bid and event line as recorded on bab16f3", !diffs.length && !stageTrain(worldOf()), diffs.length ? diffs.slice(0, 6).join("\n     ") : `${n} values on ${AS_IS.length} Worlds equal; moved alone (107: the fallback now its lone fight; 110: the workers after the fighters): ${moved.join(", ") || "none"}`]);
}

// ── 1–3: the platelegs ──
const LEGS = { gearcrafting: ["mithril_platelegs"] };
{
  const w = worldOf({ stage: trainOf(LEGS) }), p = T.trainPick("gearcrafting", ch(w, "Third"), w) as (ReturnType<typeof T.trainPick> & { listed?: boolean }) | undefined;
  const par = T.trainParents(w, "Fourth", 1000).find((x) => x.key === "train:gearcrafting"), was = T.trainParents(worldOf(), "Fourth", 1000);
  const f1 = rank("First", w).step, f4 = rank("Fourth", w).step;
  cases.push(["1. train.gearcrafting [platelegs]: the pick is listed, the training has its parent, the 50s hunt for it, Fourth smelts", p?.code === "mithril_platelegs" && !!p.listed && !!par && par.label.includes("Mithril Platelegs") && !was.length
    && f1.reason?.rule === "train-kill" && f1.parent === "train:gearcrafting" && f4.reason?.rule === "need" && f4.target === "mat:mithril_bar",
    `pick ${p?.code}${p?.listed ? " (listed)" : ""}, ${p?.xp} XP a run, ${p?.runs} runs · parent ${par?.label ?? "none"} (with no train: ${was.length} parents)\n     ${said(f1)}\n     ${said(f4)}`]);
}
{
  const w = worldOf({ stage: trainOf(LEGS), bank: { mithril_bar: 80, lizard_eye: 40, demoniac_dust: 40, vampire_tooth: 40, owlbear_hair: 40 } }), t = T.trainPlan("gearcrafting", ch(w, "Third"), w), s = rank("Third", w).step;
  const wk = t?.work as { code?: string; listed?: boolean; runs?: number } | undefined;
  cases.push(["2. the bank feeding a batch: the holder's train step crafts the platelegs, marked listed", wk?.code === "mithril_platelegs" && !!wk.listed && (wk.runs ?? 0) >= 1 && !!t?.covered,
    `${t?.what ?? "no train step"} · ${JSON.stringify(t?.work)}\n     ${said(s)}`]);
}
{
  const bids = { vampire_tooth: { max: 30 }, lizard_skin: { max: 200 }, demon_horn: { max: 700 } };
  const w = worldOf({ stage: trainOf(LEGS, { bids }) }), w0 = worldOf({ stage: (s) => ({ ...s, bids }) });
  const by = (x: World): Record<string, string> => Object.fromEntries(M.bidsOf(x, "Fourth").map((b) => [b.code, b.for]));
  const a = by(w), b = by(w0);
  cases.push(["3. bidsOf: the tooth is counted for the platelegs; the skins and horns for no gearcrafting recipe off the list", /Mithril Platelegs: \d+ runs/.test(a.vampire_tooth ?? "") && !/gearcrafting/.test(`${a.lizard_skin}${a.demon_horn}`) && /Mithril Shield/.test(b.lizard_skin ?? "") && /Gold Mask/.test(b.demon_horn ?? ""),
    `with train: tooth "${a.vampire_tooth}", skin "${a.lizard_skin}", horn "${a.demon_horn}"\n     with none:  skin "${b.lizard_skin}", horn "${b.demon_horn}"`]);
}

// ── 4: a list that cannot be made now ──
{
  const w = worldOf({ stage: trainOf({ weaponcrafting: ["mithril_pickaxe", "mithril_axe"] }) }), sec = ch(w, "Second");
  const p = T.trainPick("weaponcrafting", sec, w) as (ReturnType<typeof T.trainPick> & { waits?: string }) | undefined, t = T.trainPlan("weaponcrafting", sec, w);
  const par = T.trainParents(w, "Fourth", 1000).find((x) => x.key === "train:weaponcrafting"), f4 = rank("Fourth", w), s2 = rank("Second", w);
  const line = (T as { trainLine?: (w: World, l: string) => string | undefined }).trainLine?.(w, "weaponcrafting");
  const staff = [...s2.levels, ...s2.supply].some((c) => JSON.stringify(c.step.work).includes("elderwood_staff")) || JSON.stringify(s2.step.work).includes("elderwood_staff");
  cases.push(["4. the pickaxe and the axe listed, Dark Essence 0: the first's, what it waits for, no train step, its bars asked, no staff", p?.code === "mithril_pickaxe" && /Dark Essence 0 of 3: the Cultist Alchemist/.test(p.waits ?? "") && !t && !!par?.demand.some(([c]) => c === "mithril_bar")
    && f4.step.target === "mat:mithril_bar" && f4.step.parent === "train:weaponcrafting" && !staff && /^40 → 41: Mithril Pickaxe — .*Dark Essence 0 of 3/.test(line ?? ""),
    `pick ${p?.code}: ${p?.waits ?? "no waits"} · train step ${t ? t.what : "none"}\n     ${said(f4.step)}\n     ${said(s2.step)}\n     card: weaponcrafting ${line}`]);
}

// ── 5: off the list, below the list ──
{
  const w = worldOf({ stage: trainOf(LEGS) }), w0 = worldOf(), low = worldOf({ stage: trainOf(LEGS), level: { Third: { gearcrafting: 39 } } }), low0 = worldOf({ level: { Third: { gearcrafting: 39 } } });
  const wc = T.trainPick("weaponcrafting", ch(w, "Second"), w)?.code, wc0 = T.trainPick("weaponcrafting", ch(w0, "Second"), w0)?.code;
  const g39 = T.trainPick("gearcrafting", ch(low, "Third"), low) as { code?: string; listed?: boolean } | undefined, g390 = T.trainPick("gearcrafting", ch(low0, "Third"), low0)?.code;
  cases.push(["5. a craft the field leaves out, and a holder below every listed recipe's level: today's picker", !!stageTrain(w) && wc === wc0 && !!wc && g39?.code === g390 && !g39?.listed,
    `weaponcrafting with gearcrafting listed: ${wc} (with no train: ${wc0}) · gearcrafting 39: ${g39?.code}${g39?.listed ? " (listed)" : ""} (with no train: ${g390})`]);
}

// ── 6: a listed training buys only what `bids` lists ──
{
  const ask = { id: "t095", code: "vampire_tooth", price: 24, quantity: 500, account: "someone" };
  const mk = (bids?: Stage["bids"]): World => { const w = worldOf({ stage: trainOf(LEGS, bids ? { bids } : {}), slots: 180 }); return { ...w, market: { ...w.market!, orders: [...w.market!.orders.filter((o) => o.code !== "vampire_tooth"), ask], refs: { ...w.market!.refs, vampire_tooth: { price: 23, n: 7, from: "trades" } } } }; };
  const off = rank("Third", mk()), on = rank("Third", mk({ vampire_tooth: { max: 30 } }));
  const has = (r: typeof off): boolean => (r.market ?? []).some((o) => o.code === "vampire_tooth");
  cases.push(["6. a listed training's tooth at a fair ask: no offer; listed in bids, an offer", !!stageTrain(mk()) && !has(off) && off.step.reason?.rule !== "market" && has(on),
    `bids without it: ${has(off) ? "an offer" : "no offer"} — ${said(off.step)}\n     bids with it: ${(on.market ?? []).filter((o) => o.code === "vampire_tooth").map((o) => o.why).join("; ").slice(0, 200) || "no offer"}`]);
}

// ── 7: recycled where the game recycles it; a tool's copy kept ──
{
  const tr = X.trainRecycles as (c: string, listed?: boolean) => boolean, sh = X.spentShare as (p: string, m: string, listed?: boolean) => number;
  const pick = (bank?: Record<string, number>): { keep?: number } | undefined => { const w = worldOf({ stage: trainOf({ weaponcrafting: ["mithril_pickaxe"] }), bank }); return T.trainPick("weaponcrafting", ch(w, "Second"), w) as { keep?: number } | undefined; };
  const none = pick(), one = pick({ mithril_pickaxe: 1 });
  cases.push(["7. a listed recipe recycles where the game does, a rare ingredient spent; a tool's first copy is kept", !tr("obsidian_helmet") && tr("obsidian_helmet", true) && sh("obsidian_helmet", "emerald", true) === 1 && sh("obsidian_helmet", "obsidian_bar", true) < 1 && sh("obsidian_helmet", "obsidian_bar") === 1 && none?.keep === 1 && !one?.keep,
    `obsidian_helmet: trainRecycles ${tr("obsidian_helmet")} → listed ${tr("obsidian_helmet", true)}; spent emerald ${sh("obsidian_helmet", "emerald", true)}, obsidian bar ${sh("obsidian_helmet", "obsidian_bar", true).toFixed(2)} · the pickaxe's keep: ${none?.keep ?? 0} with none held, ${one?.keep ?? 0} with one banked`]);
}

// ── 8: the parser ──
{
  const text = JSON.stringify({ stages: [{ name: "s", fighters: 50, train: { gearcrafting: ["mithril_platelegs", "mithril_pickaxe", "nope"], cooking: ["cooked_beef"], weaponcrafting: "mithril_axe" } }] });
  const r = S.parseStages(text), st = r.stages[0] as { train?: Record<string, string[]> };
  const want = ["s: train.gearcrafting mithril_pickaxe (no gearcrafting recipe)", "s: train.gearcrafting nope (not a code)", "s: train.cooking (not a gear craft)", "s: train.weaponcrafting (not a list)"];
  cases.push(["8. the parser: a bad key, a recipe of another craft, an unknown code — left out and named", JSON.stringify(st.train) === JSON.stringify({ gearcrafting: ["mithril_platelegs"] }) && want.every((x) => r.unknown.includes(x)),
    `train ${JSON.stringify(st.train)} · left out: ${r.unknown.join("; ") || "nothing"}`]);
}

{
  const f104 = (JSON.parse(await readFile("scripts/fixtures/world-2026-12-12-2240.json", "utf8")) as { world: World }).world;
  const at = (eyes?: number): World => ({ ...f104, bank: eyes == null ? f104.bank : [...f104.bank.filter((b) => b.code !== "lizard_eye"), { code: "lizard_eye", quantity: eyes }], current: {}, config: { ...DEFAULTS, ...f104.config, on: { ...DEFAULTS.on, ...f104.config.on } } as World["config"] });
  const w = at(), third = ch(w, "Third"), W = (await import("../src/plan/planner/reach")).craftWisdom(third, w, "gearcrafting");
  const xp = (await import("../src/plan/planner/xp")).craftXpOf("mithril_platelegs", 48, W), line = T.trainLine(w, "gearcrafting"), p = T.trainPick("gearcrafting", third, w);
  const p10 = T.trainPick("gearcrafting", ch(at(10), "Third"), at(10));
  cases.push(["9. A.1: the platelegs give XP at 48; with the eye short the card names the Bandit Camp's drop, not \"no XP\"; 10 eyes banked: the platelegs", third.gearcrafting_level === 48 && xp > 1500 && !p
    && line === `48 → 49: Mithril Platelegs (${xp} XP a run) — Lizard Eye 1 of 10 for a batch: the Bandit Camp's drop, waits for its spawn` && p10?.code === "mithril_platelegs" && p10.xp === xp,
    `craftXpOf at 48, wisdom ${W}: ${xp} · the pick ${p?.code ?? "none"} · the line "${line}" · 10 eyes: ${p10 ? `${p10.code} ×${p10.runs} (${p10.xp} XP a run)` : "none"}`]);
}

let failed = 0;
for (const [name, ok, detail] of cases) { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); }
console.log(failed ? `check-train-list: ${failed} of ${cases.length} failed` : `check-train-list: ${cases.length} cases ok`);
process.exit(failed ? 1 : 0);
