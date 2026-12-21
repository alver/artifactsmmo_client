// Task 121 (E, F): the fights' tables from fights.mts's answers (D:/Temp/ammo-121/fights*/<monster>.json) — alone: First's p, the
// potions' chain a win (h) and the seconds a win (winSecOf, the potions at their chain in it); a party: the trio's p, chain h a win, sim
// damage a fight. Writes docs/strategy/121/fights.json (every row kept, the sets cut to their codes) and prints the markdown.
//   node docs/strategy/121/tables.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
const DIRS = ["fights", "fights3", "fights4", "fights2", "fights5", "fights6", "fights7"].map((d) => `D:/Temp/ammo-121/${d}`);
const rows = {};
for (const d of DIRS) if (existsSync(d)) for (const f of readdirSync(d)) {
  const j = JSON.parse(readFileSync(`${d}/${f}`, "utf8"));
  const r = (rows[j.code] ??= { level: j.level, type: j.type, kits: {} });
  for (const [k, v] of Object.entries(j.kits)) r.kits[k] = { ...(r.kits[k] ?? {}), ...v }; // the later dirs' rows win (fights5: damage)
}
writeFileSync("D:/Temp/ammo-121/wt/docs/strategy/121/fights.json", JSON.stringify(rows, null, 1));
const ALONE = ["baby_red_dragon", "efreet_sultan", "grimlet", "dusk_beetle", "sandwarden", "desert_scorpion", "sand_snake", "sea_marauder", "fennec", "solar_desert_scorpion", "red_dragon", "flameche"];
const KA = ["held", "fire", "flame", "sun_fire_flame", "moon", "adsword", "dust", "whip", "reaper", "bow", "ad3", "ad3_flame", "ad50", "ad50_flame"];
const cellA = (r) => (r ? `${Math.round(r.p * 100)}% ${r.chainH}` : "–");
const out = [];
out.push(`| monster (level) | ${KA.join(" | ")} |`, `|---|${KA.map(() => "---").join("|")}|`);
for (const m of ALONE) if (rows[m]) out.push(`| ${m} (${rows[m].level}) | ${KA.map((k) => cellA(rows[m].kits[k]?.First)).join(" | ")} |`);
const PARTY = ["rosenblood", "duskworm", "sandwhisper_empress", "sonnengott"];
const KP = ["held", "fire", "flame", "sun_fire_flame", "flame3", "adsword", "dust", "ad3", "ad3_flame", "ad50", "ad50_flame", "emp_ad3", "emp_ad", "emp111"];
const cellP = (r) => (r ? `${Math.round(r.p * 100)}% ${r.chainH}${r.dmg ? ` ${Math.round(r.dmg / 1000)}k` : ""}` : "–");
out.push("", `| boss: First + Fifth + Second | ${KP.join(" | ")} |`, `|---|${KP.map(() => "---").join("|")}|`);
for (const m of PARTY) if (rows[m]) out.push(`| ${m} | ${KP.map((k) => cellP(rows[m].kits[k]?.["First+Fifth+Second"])).join(" | ")} |`);
out.push("", `| boss: First + Fifth + Fourth | ${KP.join(" | ")} |`, `|---|${KP.map(() => "---").join("|")}|`);
for (const m of PARTY) if (rows[m]) out.push(`| ${m} | ${KP.map((k) => cellP(rows[m].kits[k]?.["First+Fifth+Fourth"])).join(" | ")} |`);
console.log(out.join("\n"));
