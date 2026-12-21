// Task 121 (A, G): the board's accounts at 100+ against our open achievements — from the board watch's newest read of every
// account's achievements (logs/board/<day>/<hour>/acc-*-achievements-1.json.gz, public reads, the 91 on one page) and the
// summary (logs/board/derived/summary.json: the levels and the set worn longest a day). Writes board.json beside --out.
//   node docs/strategy/121/board.mjs --read logs/board/2026-12-21/1200Z --open D:/Temp/ammo-121/points116.json --out docs/strategy/121/board.json
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const READ = arg("--read"), OUT = arg("--out");
const open = JSON.parse(readFileSync(arg("--open"), "utf8")).rows.map((r) => r.code);
const sum = JSON.parse(readFileSync("logs/board/derived/summary.json", "utf8"));
const DAY1 = Date.parse("2026-10-31T00:00:00Z");
const sday = (iso) => Math.floor((Date.parse(iso) - DAY1) / 864e5) + 1;
const acc = {};
for (const f of readdirSync(READ).filter((f) => /^acc-.+-achievements-1\.json\.gz$/.test(f))) {
  const a = f.slice(4, -"-achievements-1.json.gz".length);
  const j = JSON.parse(gunzipSync(readFileSync(`${READ}/${f}`)).toString());
  acc[a] = j.data;
}
const pts = (a) => acc[a].filter((x) => x.completed_at).reduce((t, x) => t + x.points, 0);
const ranked = Object.keys(acc).map((a) => ({ a, p: pts(a) })).sort((x, y) => y.p - x.p);
const top = ranked.filter((x) => x.p >= 100 && x.a !== "alverus");
const lvOn = (a, iso) => {
  const d = iso.slice(0, 10), chars = sum.accounts[a]?.chars ?? {};
  return Object.entries(chars).map(([c, days]) => { const k = Object.keys(days).filter((x) => x <= d).sort().pop(); return k ? Number(days[k].lv.split(" ")[0]) : undefined; }).filter((x) => x != null).sort((x, y) => y - x);
};
const rows = [];
for (const code of open) {
  const by = top.map(({ a, p }) => { const x = acc[a].find((y) => y.code === code); return { a, p, done: x?.completed_at, prog: x ? x.objectives.map((o) => `${o.progress}/${o.total}`).join(" ") : "" }; });
  const held = by.filter((x) => x.done).sort((x, y) => (x.done < y.done ? -1 : 1));
  const pointsOf = acc.alverus.find((y) => y.code === code)?.points;
  rows.push({ code, points: pointsOf, held: held.length, of: top.length,
    first: held.map((x) => ({ a: x.a, at: x.done.slice(0, 16), day: sday(x.done), cb: lvOn(x.a, x.done).join("/") })),
    open: by.filter((x) => !x.done).map((x) => ({ a: x.a, prog: x.prog })) });
}
writeFileSync(OUT, JSON.stringify({ read: READ, top: top.map((x) => [x.a, x.p]), ours: pts("alverus"), rows }, null, 1));
console.log("accounts at 100+:", top.map((x) => `${x.a} ${x.p}`).join(", "), "| ours", pts("alverus"));
for (const r of rows.sort((x, y) => y.held - x.held)) console.log(`${r.code} (${r.points}): ${r.held}/${r.of} — ${r.first.map((f) => `${f.a} d${f.day} ${f.at.slice(5, 10)}`).join(", ")}`);
