// Task 109: the stage file's `priorities` — the planner's numbers and who it plays read from stage.json in place of the stored config's — on
// the live World of 11:36 UTC on 12-14 (scripts/fixtures/world-2026-12-14-1136.json: First and Fifth 50, Second 43; 249,553 gold, 190 slots,
// 152 codes, the next expansion 448,000; the day's own gold 4,030; 8 Enchanted Potions banked, the raid's next window 12-15 21:00; the stored
// config: the market 25,000 a day and 20,000 a purchase, goldDay 30,000, expansionCap 250,000, no risk and no raidGold — 0.75 and 0 by
// DEFAULTS), nothing running, with a scratch field parsed as the service parses it (stage.ts parseStages, withPriorities):
//   1. minWin 0.85: Second at 1,240 HP against the Bat (p 0.815 on its set) admitted at the stored 0.75, refused at the field's 0.85;
//   2. market.piece 10,000: an Obsidian Battleaxe at 15,000 (no source of ours; a made-up ask, 7 days' trades at 14,000) refused, the why
//      "a purchase at most 10,000"; with the stored 20,000 bought;
//   3. goldDay 10,000: the day's 4,030 spent leave 5,970 — the same battleaxe refused by the day's gold; with the stored 30,000 bought;
//   4. expansionCap (the stage asking 200 slots): the expansion at 448,000 due under the field's 500,000, not due under its 400,000;
//   5. raidGold at the raid's pull, no Enchanted Potion banked (the way in by the fare, 5,000 a member): 0 (and the stored 0) — none by the
//      fare, the party waits naming the potions; 60,000 — the party goes, every member's fare 5,000;
//   6. on without Third: Third is off, the four's steps as with the stored config's Third switched off (the 🧭's way);
//   7. a key left out reads the stored value (goldDay alone: the market, the floor, the cap, the raid's purse and who is played stored);
//   8. a bad value and an unknown key — named, left out, the rest kept;
//   9. no field: the config is the stored one and the five steps as on 494697d (108) but Fourth's (task 117: `short`); today's numbers in the field: the same.
// The runtime's side (the file changed while the service runs, one `config` record, setPlannerConfig refused, a hero handed back, the
// executor's floor) is the scenario's (stage-priorities). On 494697d every case but 9 fails. npm run check -- check-priorities
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { loadAtlas } from "../src/catalog/atlas";
import { DEFAULTS } from "../src/plan/planner/config";
import { rank } from "../src/plan/planner/decide";
import { admitted, minWinOf } from "../src/plan/planner/reach";
import { marketQuote } from "../src/plan/planner/market";
import { dayLeft } from "../src/plan/planner/stock";
import { expansionDue } from "../src/plan/planner/bank";
import { raidChoice } from "../src/plan/planner/party";
import * as S from "../src/plan/planner/stage";
import type { PlannerConfig, World } from "../src/plan/planner/types";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();
await loadAtlas();

type Pri = Record<string, unknown>;
const fx = JSON.parse(await readFile("scripts/fixtures/world-2026-12-14-1136.json", "utf8")) as { world: World; planner: { config: Partial<PlannerConfig> } };
const ALL = ["First", "Second", "Third", "Fourth", "Fifth"];
const patch = fx.planner.config, stored: PlannerConfig = { ...DEFAULTS, ...patch, on: { ...DEFAULTS.on, ...patch.on } };
const withP = ((S as Record<string, unknown>).withPriorities ?? ((c: PlannerConfig) => c)) as (c: PlannerConfig, p: unknown) => PlannerConfig;
const parse = (pri: Pri | undefined) => S.parseStages(JSON.stringify({ stages: [{ name: "s", fighters: 50 }], ...(pri ? { priorities: pri } : {}) }), ALL) as ReturnType<typeof S.parseStages> & { priorities?: Pri };
/** The fixture's World with the config the service would read: the stored one, the field's keys over it. */
const W = (pri?: Pri, o: Partial<World> = {}, cfg: PlannerConfig = stored): World => ({ ...fx.world, current: {}, ...o, config: withP(cfg, parse(pri).priorities) });
const TODAY = { minWin: 0.75, market: { day: 25000, piece: 20000 }, goldDay: 30000, expansionCap: 250000, raidGold: 0, on: ALL };
const cases: [string, boolean, string][] = [];

{ // 1
  const weak = (w: World): World => ({ ...w, characters: w.characters.map((c) => (c.name === "Second" ? { ...c, max_hp: 1240, hp: 1240 } : c)) });
  const a = weak(W()), b = weak(W({ minWin: 0.85 })), ch = (w: World) => w.characters.find((c) => c.name === "Second")!;
  cases.push(["1. minWin 0.85: Second at 1,240 HP against the Bat (p 0.815) admitted at the stored 0.75, refused at the field's 0.85",
    minWinOf(a) === 0.75 && admitted(ch(a), a, "bat") && minWinOf(b) === 0.85 && !admitted(ch(b), b, "bat"),
    `stored: floor ${minWinOf(a)}, ${admitted(ch(a), a, "bat") ? "admitted" : "refused"} · field: floor ${minWinOf(b)}, ${admitted(ch(b), b, "bat") ? "admitted" : "refused"}`]);
}
// a made-up ask (the only one of its code): an Obsidian Battleaxe at 15,000, 7 days' trades at 14,000
const AXE = "obsidian_battleaxe", m0 = fx.world.market!;
const market = { ...m0, refs: { ...m0.refs, [AXE]: { price: 14000, n: 10, from: "trades", lo: 13000, hi: 15000 } }, orders: [...m0.orders.filter((o) => o.code !== AXE), { id: "x1", code: AXE, price: 15000, quantity: 1, account: "someone", at: fx.world.now - 3_600_000 }] } as World["market"];
const quote = (pri?: Pri): string => marketQuote(W(pri, { market }), "Fourth", AXE, 1)?.why ?? "none";
{ // 2
  const a = quote(), b = quote({ market: { piece: 10000 } });
  cases.push(["2. market.piece 10,000: the battleaxe at 15,000 refused (\"a purchase at most 10,000\"); with the stored 20,000 bought",
    a === "no source of ours: bought, 1 for 15,000" && b.endsWith("Obsidian Battleaxe at 15,000: a purchase at most 10,000"), `stored: ${a} · field: ${b}`]);
}
{ // 3
  const a = quote(), b = quote({ goldDay: 10000 }), left = dayLeft(W({ goldDay: 10000 }), "Fourth");
  cases.push(["3. goldDay 10,000: the day's 4,030 spent leave 5,970 — the battleaxe at 15,000 refused by the day's gold; with the stored 30,000 bought",
    left === 5970 && dayLeft(W(), "Fourth") === 25970 && a.includes("bought") && b.includes("Obsidian Battleaxe at 15,000: ") && b.includes("4,030"),
    `left ${left} (stored ${dayLeft(W(), "Fourth")}) · stored: ${a} · field: ${b}`]);
}
{ // 4
  const ask = { bankTo: 200 }, a = expansionDue(W({ expansionCap: 500000 }, ask)), b = expansionDue(W({ expansionCap: 400000 }, ask)), c = expansionDue(W(undefined, ask));
  cases.push(["4. expansionCap, the stage asking 200 slots: the expansion at 448,000 due under 500,000, not under 400,000 (nor the stored 250,000)",
    a.gold === 448000 && a.why.includes("under its cap of 500,000") && b.gold === 0 && b.why === "not due — above its cap of 400,000" && c.why === "not due — above its cap of 250,000",
    `500,000: ${a.why} · 400,000: ${b.why} · stored: ${c.why}`]);
}
{ // 5
  const raid = fx.world.raids!.enchanted_fairy, pull = raid.next - 5 * 60_000;
  const bank = [...fx.world.bank.filter((b) => b.code !== "enchanted_potion")];
  const pc = (pri?: Pri) => raidChoice(W(pri, { now: pull, bank }), "First");
  const a = pc({ raidGold: 0 }), b = pc({ raidGold: 60000 }), c = pc();
  cases.push(["5. raidGold at the pull, the way in by the fare: 0 (and the stored 0) — none by the fare, the party waits; 60,000 — it goes, every fare 5,000",
    a?.waits === "3 Enchanted Potion an entry, 0 held" && c?.waits === a.waits && !!b && !b.waits && b.members.every((m) => m.toll?.gold === 5000),
    `0: ${a ? a.waits ?? "goes" : "no party"} · 60,000: ${b ? `${b.members.map((m) => `${m.name} ${m.toll?.gold}`).join(", ")}${b.waits ? `, waits: ${b.waits}` : ""}` : "no party"}`]);
}
const steps = (w: World, names = ALL): string => names.map((n) => { const s = rank(n, w).step; return `${n} ${s.target} [${s.reason?.rule}] ×${s.units}`; }).join(" | ");
{ // 6
  const four = ALL.filter((n) => n !== "Third"), w = W({ on: four }), off = W(undefined, {}, { ...stored, on: { ...stored.on, Third: false } });
  const a = steps(w, four), b = steps(off, four);
  cases.push(["6. on without Third: Third off, the four's steps as with the stored config's Third switched off", w.config.on.Third === false && four.every((n) => w.config.on[n]) && a === b, `${JSON.stringify(w.config.on)} · ${a}${a === b ? "" : ` · the 🧭's: ${b}`}`]);
}
{ // 7
  const c = W({ goldDay: 25000 }).config;
  cases.push(["7. goldDay alone: 25,000 from the field, every other key the stored one", c.goldDay === 25000 && JSON.stringify({ ...c, goldDay: stored.goldDay }) === JSON.stringify(stored),
    `goldDay ${c.goldDay}, floor ${c.risk.minWin}, market ${JSON.stringify(c.market)}, cap ${c.expansionCap}, raid ${c.raidGold}, on ${JSON.stringify(c.on)}`]);
}
{ // 8
  const pri = { minWin: 1.2, goldDay: "30000", raidGold: -5, goldday: 1, market: { day: 20000, peice: 3 }, on: ["First", "Sixth"], expansionCap: 300000 };
  const p = parse(pri), c = W(pri).config;
  const named = ["priorities: minWin 1.2 (outside 0.5–0.99)", "priorities: goldDay \"30000\" (not a number)", "priorities: raidGold -5 (a negative gold)", "priorities: goldday (unknown key)", "priorities: market.peice (unknown key)", "priorities: on \"Sixth\" (no character of the account)"];
  cases.push(["8. a bad value and an unknown key: each named, left out — the rest kept (the market's day 20,000, the cap 300,000, First alone played)",
    named.every((l) => p.unknown.includes(l)) && p.unknown.length === named.length && JSON.stringify(p.priorities) === JSON.stringify({ market: { day: 20000 }, on: ["First"], expansionCap: 300000 })
      && c.risk.minWin === 0.75 && c.goldDay === 30000 && c.raidGold === 0 && c.expansionCap === 300000 && JSON.stringify(c.market) === JSON.stringify({ day: 20000, piece: 20000 }) && ALL.every((n) => !!c.on[n] === (n === "First")),
    `left out: ${p.unknown.join("; ")} · kept ${JSON.stringify(p.priorities)}`]);
}
{ // 9: 494697d's steps on this World (D:/Temp/ammo-109/red-check-priorities.txt)
  // task 117 (C): Fourth's step adamantite_mastery's bars the bank feeds in part (rule `short`) in its need's place — the other four's steps as on 494697d
  // task 129 (B): Second's lone fight rests "the bank's cooked food is the fighters': 133k HP against their day's 1754k" (was "no food in the bank")
  // task 133 (B): Fifth's gate gather for the lich's party pieces, its chain at a roll a member a win (~12 h, was ~23 h)
  const AS_108 = "4dfa6b31c9e5";
  const h = (w: World): string => createHash("sha1").update(ALL.map((n) => { const s = rank(n, w).step; return `${s.target}|${s.reason?.rule}|${s.units}|${s.why}`; }).join("\n")).digest("hex").slice(0, 12);
  const none = W(), today = W(TODAY), a = h(none), b = h(today);
  cases.push(["9. no field: the stored config, the five steps as on 494697d but Fourth's (117's short); today's numbers in the field: the same config and steps",
    JSON.stringify(none.config) === JSON.stringify(stored) && JSON.stringify(today.config) === JSON.stringify(stored) && a === AS_108 && b === AS_108,
    `no field ${a}, today's numbers ${b} · ${steps(none)}`]);
}

let bad = 0;
for (const [name, ok, detail] of cases) {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`);
}
console.log(`\n${cases.length - bad} of ${cases.length} hold`);
process.exit(bad ? 1 : 0);
