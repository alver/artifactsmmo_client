// Task 112 (C): the gate priced — the three 21-day roads of road.mts (the copy of 12-14 21:10 UTC, A's and B's engine) read into
// docs/strategy/112/gate.md: the stage as it stands (base), with the_worm_turns and around_the_world (worm), with closing_the_gate and
// welcome_to_hell too on 111 F's `alone` (gate). Read-only: the roads' .jsonl files.
//   node docs/strategy/112/gate.mts <dir with base.jsonl, worm.jsonl, gate.jsonl>   (plain node: no engine)
import { readFileSync, writeFileSync } from "node:fs";
const dir = process.argv[2] ?? "D:/Temp/ammo-112/roads";
type R = Record<string, any>;
const RUNS = [["base", "the stage as it stands"], ["worm", "+ the_worm_turns, around_the_world"], ["gate", "+ closing_the_gate, welcome_to_hell (111 F's `alone`)"]] as const;
const items = JSON.parse(readFileSync("public/data/items.json", "utf8")) as { code: string; name: string; type: string; effects?: { code: string; value: number }[] }[];
const heal = (c: string): number => items.find((i) => i.code === c)?.effects?.find((e) => e.code === "heal")?.value ?? 0;
const name = (c: string): string => items.find((i) => i.code === c)?.name ?? c;
const BELT = ["minor_health_potion", "enhanced_health_potion", "health_boost_potion"];
const read = (k: string): R[] => readFileSync(`${dir}/${k}.jsonl`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const runs = Object.fromEntries(RUNS.map(([k]) => [k, read(k)])) as Record<string, R[]>;
const days = (rs: R[]): R[] => rs.filter((r) => r.k === "day");
const steps = (rs: R[]): R[] => rs.filter((r) => r.k === "step");
const done = (rs: R[]): R => rs.find((r) => r.k === "done") ?? {};
const prog = (d: R, ach: string, target: string): number => { const o = (d.obj?.[ach] ?? []).find((x: string) => x.startsWith(`${target}:`)); return o ? Number(o.split(":")[1].split("/")[0]) : NaN; };
const fallOf = (rs: R[], ach: string, target: string, total: number): string => days(rs).find((d) => prog(d, ach, target) >= total)?.day ?? "—";
const r1 = (x: number): string => (Math.round(x * 10) / 10).toLocaleString("en-US");
const r0 = (x: number): string => Math.round(x).toLocaleString("en-US");
const md = (head: string[], rows: (string | number)[][]): string => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const out: string[] = [];
const t = done(runs.base);
out.push(`# 112 C — the gate priced\n\nWritten by \`docs/strategy/112/gate.mts\` from three roads of \`road.mts\` (the forward model on A's and B's engine; no market, no raid, no offerings; the World as the outlook's \`road.ts\` makes it), 21 days from the copy of 2026-12-14 21:10 UTC (\`scripts/fixtures/world-2026-12-14-2110.json\`): ${RUNS.map(([k, l]) => `**${k}** ${l}`).join("; ")}. Seconds of the model: ${RUNS.map(([k]) => `${k} ${r0(done(runs[k]).sec ?? 0)} s, ${done(runs[k]).steps ?? "?"} steps`).join("; ")}. Out Of The Ground's spawns in the model: one a mean gap of 56.3 h (\`gapSec\`); the journal saw 10 in 23.2 days (55.7 h).`);
// points by day
const all = [...new Set(RUNS.flatMap(([k]) => days(runs[k]).map((d) => d.day)))].sort();
out.push(`\n## Points by day\n\n${md(["run", ...all.map((d) => d.slice(5))], RUNS.map(([k]) => [k, ...all.map((d) => days(runs[k]).find((x) => x.day === d)?.points ?? "")]))}`);
out.push(`\nCompleted: ${RUNS.map(([k]) => `**${k}** ${(done(runs[k]).completed ?? []).map((c: R) => `${c.code} ${new Date(c.at).toISOString().slice(5, 10)}`).join(", ") || "none"}`).join("; ")}.`);
// the efreets and grimlets, the Duskworm
const last = (k: string): R => days(runs[k]).at(-1) ?? {};
const evs = (k: string, code: string): R[] => steps(runs[k]).filter((s) => String(s.key).startsWith(`event:${code}@`));
const killsAt = (k: string, code: string): number => evs(k, code).reduce((a, s) => a + (!s.lead || s.lead === s.who ? s.units : 0), 0);
const rows = RUNS.map(([k]) => {
  const ef = prog(last(k), "closing_the_gate", "efreet_sultan"), gr = prog(last(k), "closing_the_gate", "grimlet");
  return [k, r0(killsAt(k, "portal_efreet_sultan")), Number.isFinite(ef) ? `${r0(ef)} (${fallOf(runs[k], "closing_the_gate", "efreet_sultan", 500)})` : "—", r0(killsAt(k, "corrupted_portal")), Number.isFinite(gr) ? `${r0(gr)} (${fallOf(runs[k], "closing_the_gate", "grimlet", 500)})` : "—", r1(killsAt(k, "out_of_the_ground")), (done(runs[k]).completed ?? []).find((c: R) => c.code === "the_worm_turns") ? new Date((done(runs[k]).completed as R[]).find((c) => c.code === "the_worm_turns")!.at).toISOString().slice(5, 16).replace("T", " ") : "—"];
});
out.push(`\n## The kills\n\n${md(["run", "efreets killed (event steps)", "closing_the_gate's efreets (the day 500 falls)", "grimlets killed", "closing_the_gate's grimlets (the day 500 falls)", "Duskworm wins", "the_worm_turns done"], rows)}`);
// per spawn hour: the efreet's kills a spawn (its share of the model's hours)
const evh = (k: string, code: string): number => runs[k].filter((r) => r.k === "ev" && r.code === code).reduce((a, r) => a + (r.hours ?? 0), 0);
out.push(`\nThe efreet's event hours (every member's, the model's expectation): ${RUNS.map(([k]) => `${k} ${r1(evh(k, "portal_efreet_sultan"))} h for ${r0(killsAt(k, "portal_efreet_sultan"))} kills`).join("; ")}. 111's road: 91 in 21 days.`);
// the potions laid up and drunk
const brewed = (k: string, c: string): number => steps(runs[k]).filter((s) => s.kind === "craft" && s.code === c).reduce((a, s) => a + s.units, 0);
const drunk = (k: string, c: string): number => steps(runs[k]).filter((s) => String(s.key).startsWith("event:") && s.withdraw?.[c]).reduce((a, s) => a + s.withdraw[c], 0);
const pot = (k: string, c: string): number => last(k).pot?.[c] ?? 0;
out.push(`\n## The belt's potions\n\n${md(["run", ...BELT.flatMap((c) => [`${name(c)}: brewed`, "drunk at the spawns", "banked at the end"])], RUNS.map(([k]) => [k, ...BELT.flatMap((c) => [r0(brewed(k, c)), r0(drunk(k, c)), r0(pot(k, c))])]))}`);
// hours on the stock's leaves and brewing
const stockH = (k: string): Record<string, Record<string, number>> => {
  const o: Record<string, Record<string, number>> = {};
  for (const s of steps(runs[k])) if (String(s.parent ?? "").startsWith("stock:")) { const w = (o[s.who] ??= {}); const kind = s.kind === "craft" ? "brew" : s.kind; w[kind] = (w[kind] ?? 0) + (s.hours ?? 0); }
  return o;
};
const who = ["First", "Second", "Third", "Fourth", "Fifth"];
out.push(`\n## Hours on the stocks' leaves and brewing (steps whose parent is \`stock:<potion>\`), by character\n\n${md(["run", ...who], RUNS.map(([k]) => { const h = stockH(k); return [k, ...who.map((n) => Object.entries(h[n] ?? {}).map(([kind, x]) => `${kind} ${r1(x)}`).join(", ") || "—")]; }))}`);
// what moved
const cooked = (k: string): number => steps(runs[k]).filter((s) => s.kind === "craft" && heal(s.code) > 0 && s.rule === "cook").reduce((a, s) => a + s.units * heal(s.code), 0) / 21;
const farmWins = (k: string): number => steps(runs[k]).filter((s) => s.farm && s.lead === s.who).reduce((a, s) => a + s.units, 0);
const combat = (k: string, n: string): number => steps(runs[k]).filter((s) => s.who === n && s.kind === "kill").reduce((a, s) => a + (s.hours ?? 0), 0) / 24;
const at50 = (k: string, lane: string): string => runs[k].find((r) => r.k === "crafts" && r.crafts?.[lane] >= 50)?.t?.slice(5, 10) ?? "—";
const brewH = (k: string, n: string): number => steps(runs[k]).filter((s) => s.who === n && s.kind === "craft" && /potion/.test(String(s.code))).reduce((a, s) => a + (s.hours ?? 0), 0);
out.push(`\n## What moved\n\n${md(["run", "cooked HP a day", "the farm's wins", "Second's combat days", "Fourth's combat days", "jewelrycrafting (the ring) at 50", "weaponcrafting at 50", "Third's brewing h", "the raid's kit"], RUNS.map(([k]) => [k, r0(cooked(k)), r0(farmWins(k)), r1(combat(k, "Second")), r1(combat(k, "Fourth")), at50(k, "jewelrycrafting"), at50(k, "weaponcrafting"), r1(brewH(k, "Third")), "not in the model (it plays no raid)"]))}`);
// the line
const pts = (k: string): number => done(runs[k]).points ?? 0;
const dayOf = (k: string, p: number): string => days(runs[k]).find((d) => d.points >= p)?.day?.slice(5) ?? "—";
out.push(`\n## The line\n\nPoints at the end: ${RUNS.map(([k]) => `${k} ${pts(k)}`).join(", ")}. The gate against the worm road: ${pts("gate") - pts("worm") >= 0 ? "+" : ""}${pts("gate") - pts("worm")} points; the worm road against the base: ${pts("worm") - pts("base") >= 0 ? "+" : ""}${pts("worm") - pts("base")}. The worm road's points reached by the gate road: ${[...new Set(days(runs.worm).map((d) => d.points))].map((p) => `${p} (worm ${dayOf("worm", p)}, gate ${dayOf("gate", p)})`).join(", ")}.`);
writeFileSync("docs/strategy/112/gate.md", out.join("\n") + "\n");
console.log(out.join("\n"));
