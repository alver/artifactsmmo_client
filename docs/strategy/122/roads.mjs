// Task 122 (proof 3): the forward roads' tables — points by day beside the base, the day each piece of the weapons' road stands (the bank's
// first count of one), heartbound's and potion_brewer's days, weaponcrafting 50, and the belts' hours: the steps for "a kill's belt"
// (the brew and its leaves) by character, the hunter's kills at the dusk beetle and the sandwarden (steps, kills, hours, fares).
//   node docs/strategy/122/roads.mjs D:/Temp/ammo-122/road-lines-noev.jsonl D:/Temp/ammo-122/road-base-noev.jsonl
import { readFileSync } from "node:fs";
const T0 = Date.parse("2026-12-21T14:35:11.440Z");
const read = (f) => readFileSync(f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
const at = (t) => new Date(t).toISOString().slice(5, 16).replace("T", " ");
for (const f of process.argv.slice(2)) {
  const rs = read(f), days = rs.filter((r) => r.k === "day"), steps = rs.filter((r) => r.k === "step"), done = rs.find((r) => r.k === "done");
  const end = Math.max(...steps.map((s) => s.end));
  console.log(`\n## ${f.split(/[\\/]/).pop()} — ${steps.length} steps to ${at(end)}Z (${((end - T0) / 864e5).toFixed(1)} days)${done ? `, done: ${done.start} → ${done.points}` : ""}`);
  console.log(`points by day: ${days.map((d) => `${d.day.slice(5)} ${d.points}`).join(" · ")}`);
  const first = (code) => { const d = days.find((x) => (x.pieces?.[code] ?? 0) >= 1); return d ? d.day.slice(5) : "—"; };
  console.log(`pieces (the first day's end banked): ${["fire_shield", "darkforged_shield", "white_knight_pants", "greater_emerald_amulet", "adamantite_sword", "heart_amulet", "adamantite_boots", "hell_reaper"].map((c) => `${c} ${first(c)}`).join(", ")}`);
  // a crafted piece by its step's end (gear: steps), to the hour
  const made = new Map();
  for (const s of steps) if (String(s.key).startsWith("gear:") && !made.has(s.code)) made.set(s.code, `${at(s.end)} (${s.who})`);
  console.log(`made (gear: steps): ${[...made].map(([c, t]) => `${c} ${t}`).join(", ") || "none"}`);
  const ach = (code) => { const d = days.find((x) => (x.obj?.[code] ?? []).length && x.obj[code].every((o) => { const m = /:(\d+(?:\.\d+)?)\/(\d+)$/.exec(o); return m && Number(m[1]) >= Number(m[2]); })); return d ? d.day.slice(5) : "—"; };
  console.log(`done by the day's end: heartbound ${ach("heartbound")}, potion_brewer ${ach("potion_brewer")}, welcome_to_hell ${ach("welcome_to_hell")}; weaponcrafting 50: ${days.find((d) => d.crafts?.weaponcrafting >= 50)?.day.slice(5) ?? "—"}`);
  const last = days.at(-1);
  if (last) console.log(`last day ${last.day}: heartbound ${JSON.stringify(last.obj?.heartbound)}, closing_the_gate ${JSON.stringify(last.obj?.closing_the_gate)}, shells ${last.pieces?.dusk_beetle_shell}, golden dust ${last.pieces?.golden_dust}`);
  // the belts' hours: every step whose why or parent is a kill's belt
  const belt = steps.filter((s) => /a kill's belt/.test(s.why ?? ""));
  const by = {};
  for (const s of belt) { const k = `${s.who} ${s.kind}`; by[k] = (by[k] ?? 0) + (s.hours ?? 0); }
  console.log(`a kill's belt, hours by who and kind: ${Object.entries(by).map(([k, h]) => `${k} ${h.toFixed(1)}`).join(", ") || "none"}`);
  const hunt = (m) => steps.filter((s) => s.monster === m && s.kind === "kill" && !String(s.key).startsWith("event:"));
  for (const m of ["dusk_beetle", "sandwarden"]) {
    const h = hunt(m);
    if (h.length) console.log(`${m}: ${h.length} steps (${[...new Set(h.map((s) => s.who))].join(", ")}), ${Math.round(h.reduce((t, s) => t + s.units, 0))} kills, ${h.reduce((t, s) => t + s.hours, 0).toFixed(1)} h, fares ${h.reduce((t, s) => t + (s.fare ?? 0), 0)}`);
  }
}
