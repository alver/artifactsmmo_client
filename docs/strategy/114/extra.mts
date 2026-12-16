// Task 114 (D): what the Sorceress's goods add elsewhere — 111's solves again (docs/strategy/111/fights.mts: its World of 12-14,
// its kits held / today / fifty with the belt) with a Powerful Rune, a Sonnengott Cloak, or both banked: Flameche alone (First,
// Fifth: reach.ts fightRec) and the Sandwhisper Empress as a party (First + Fifth + Second at 50, party.ts partyPlan "held").
//   node --import tsx docs/strategy/114/extra.mts      → docs/strategy/114/extra.md
import { writeFileSync } from "node:fs";
const F = await import("../111/fights.mts");
const { bankPlus } = await import("../../../src/plan/planner/forward");
const { fightRec, winSecOf } = await import("../../../src/plan/planner/reach");
const { partyPlan } = await import("../../../src/plan/planner/party");
const { itemName } = await import("../../../src/catalog");
const pc = (p: number): string => `${(Math.round(p * 1000) / 10).toFixed(1)}%`;
const ADDS: [string, Record<string, number>][] = [["as 111", {}], ["+ Powerful Rune", { powerful_rune: 1 }], ["+ Sonnengott Cloak", { sonnengott_cloak: 1 }], ["+ both", { powerful_rune: 1, sonnengott_cloak: 1 }]];
const o: string[] = ["# 114 D — the Sorceress's goods at Flameche and the Empress (111's solves)", "", "111's World of 12-14 and its kits with the belt (`docs/strategy/111/fights.mts`); the rune or the cloak banked beside. Flameche: First and Fifth alone (`fightRec`); the Empress: First + Fifth + Second at 50 (`partyPlan` \"held\").", "", "| kit | added | Flameche: First · Fifth (s a win) | worn by the better | Empress: p · damage turns | the rune and cloak worn by |", "|---|---|---|---|---|---|"];
for (const [k, crafts] of F.KITS) for (const [lab, add] of ADDS) {
  const W0 = F.kitWorld(crafts, "belt");
  const W = { ...W0, bank: bankPlus(W0.bank, new Map(Object.entries(add))) };
  const solo = ["First", "Fifth"].map((n) => { const c = W.characters.find((x) => x.name === n)!, r = fightRec(c, W, "flameche"); return { n, r, sec: r && r.p > 0 ? winSecOf(r, W, n, "flameche") : Infinity }; });
  const b = solo.reduce((a, x) => ((x.r?.p ?? 0) > (a.r?.p ?? 0) ? x : a));
  const pp = partyPlan(W, ["First", "Fifth", "Second"], "sandwhisper_empress", { Second: 50 }, "held");
  const worn = pp ? pp.members.flatMap((m) => m.codes.filter((c) => add[c]).map((c) => `${m.name}: ${itemName(c)}`)).join(", ") : "";
  o.push(`| ${k} | ${lab} | ${solo.map((x) => `${pc(x.r?.p ?? 0)}${Number.isFinite(x.sec) ? ` (${Math.round(x.sec)} s)` : ""}`).join(" · ")} | ${b.r ? b.r.codes.filter((c) => add[c]).map(itemName).join(", ") || "—" : "—"} | ${pp ? `${pc(pp.p)} · ${Math.round(pp.turns)}` : "—"} | ${worn || "—"} |`);
  console.error(k, lab, solo.map((x) => x.r?.p).join("/"), pp?.p);
}
writeFileSync("docs/strategy/114/extra.md", o.join("\n") + "\n");
console.log(o.join("\n"));
