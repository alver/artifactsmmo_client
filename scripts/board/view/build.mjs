// Task 034: the page — scripts/board/view/{index.html,app.js} and the data derive.mjs made (logs/board/derived/data.js) copied
// into logs/board/view/, which opens by a double click (file://, no network). `npm run board:view` = derive.mjs, roads.mjs,
// then this. Task 085b: roads.mjs's rows (logs/board/roads/roads.json) beside them as roads.js, loaded by the Roads view.
// S10-14: the newest season that has a data.js and the one before it (scripts/board/season.mjs): the newest as data.js and
// roads.js, the one before as data-<n>.js and roads-<n>.js; seasons.js lists them (the page opens on the first, ?season=<n>
// shows another).   node scripts/board/view/build.mjs [--home <dir>]
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { dataDir, homeOf, seasons } from "../season.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../../.."), HOME = homeOf(ROOT), OUT = join(HOME, "view");
const S = seasons(join(HOME, "reads.jsonl"), []), dataOf = (n) => join(dataDir(HOME, n), "derived/data.js");
const shown = [S.newest, S.newest - 1].filter((n) => n >= 9 && existsSync(dataOf(n)));
if (!shown.length) { console.error(`board:view — no ${dataOf(S.newest)}: run node scripts/board/derive.mjs first`); process.exit(1); }
mkdirSync(OUT, { recursive: true });
for (const f of ["index.html", "app.js"]) copyFileSync(join(HERE, f), join(OUT, f));
const list = shown.map((n, i) => ({ n, day1: S.day1(n), data: i ? `data-${n}.js` : "data.js", roads: i ? `roads-${n}.js` : "roads.js" }));
for (const s of list) {
  copyFileSync(dataOf(s.n), join(OUT, s.data));
  // no roads.json (roads.mjs never ran): the page is built all the same, its Roads view says so
  const roads = join(dataDir(HOME, s.n), "roads/roads.json");
  if (existsSync(roads)) writeFileSync(join(OUT, s.roads), `window.ROADS=${readFileSync(roads, "utf8")};\n`);
  else console.log(`board:view — no ${roads}: season ${s.n}'s Roads view stays empty (npm run board:roads)`);
}
writeFileSync(join(OUT, "seasons.js"), `window.SEASONS=${JSON.stringify(list)};\n`);
console.log(`board:view — ${join(OUT, "index.html")} (season ${list.map((s) => s.n).join(", season ")})`);
