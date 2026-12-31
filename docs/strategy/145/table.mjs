// Task 145 (B, C): farm.mts's --json lines as B's table and C's costs. node docs/strategy/145/table.mjs <file.jsonl>…
import { readFileSync } from "node:fs";
// each potion's chain to its leaves, s a unit (xp.ts potionSec on the catalog of 12-31); the Champagne is bought for a Star Dust
const SEC = { health_splash_potion: 206.5, health_boost_potion: 431.5, fire_res_potion: 672, air_res_potion: 672, greater_health_potion: 441.5, enhanced_health_splash_potion: 826.5, water_boost_potion: 367.5, champagne: 0 };
const rows = process.argv.slice(2).flatMap((f) => readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
const chainH = (total) => Object.entries(total).reduce((t, [c, q]) => t + q * (SEC[c] ?? NaN), 0) / 3600;
const short = (s) => s.replace(/_potion/g, "").replace("health_splash", "HS").replace("health_boost", "HB").replace("fire_res", "FR").replace("air_res", "AR").replace("greater_health", "GH").replace("champagne", "Ch");
console.log("| variant | aura runes | party | p | s a win | a win, by member | chain h a win | trio h for 400 wins |");
console.log("|---|---|---|---|---|---|---|---|");
for (const r of rows) for (const k of r.kept) {
  const pots = k.pots.map(short).join(" · ");
  console.log(`| ${r.variant} | ${r.runes} | ${k.members.join(" + ")} | ${(k.p * 100).toFixed(1)}% | ${k.cycle == null ? "-" : Math.round(k.cycle)} | ${pots} | ${chainH(k.total).toFixed(2)} | ${k.cycle == null ? "-" : ((400 * k.cycle) / 3600).toFixed(0)} |`);
}
// --best: a variant a row — its party with the fewest seconds a win with the potions at their chain (the cycle + the potions' chain
// seconds a win, kitSec's ranking without a loss's cost)
if (process.env.BEST) {
  console.log("\n| variant | aura runes | kept | best party | p | s a win | potions a win | chain h a win | s a win, potions priced |");
  console.log("|---|---|---|---|---|---|---|---|---|");
  for (const r of rows) {
    const ks = r.kept.filter((k) => k.cycle != null).map((k) => ({ ...k, priced: k.cycle + chainH(k.total) * 3600 })).sort((a, b) => a.priced - b.priced);
    const k = ks[0];
    if (!k) { console.log(`| ${r.variant} | ${r.runes} | 0 | none | | | | | |`); continue; }
    const tot = Object.entries(k.total).map(([c, q]) => `${q.toFixed(1)} ${short(c)}`).join(" + ");
    console.log(`| ${r.variant} | ${r.runes} | ${r.kept.length} | ${k.members.join(" + ")} | ${(k.p * 100).toFixed(1)}% | ${Math.round(k.cycle)} | ${tot} | ${chainH(k.total).toFixed(2)} | ${Math.round(k.priced)} |`);
  }
}
