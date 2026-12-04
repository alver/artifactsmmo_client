// Task 034: the page — scripts/board/view/{index.html,app.js} and the data derive.mjs made (logs/board/derived/data.js) copied
// into logs/board/view/, which opens by a double click (file://, no network). `npm run board:view` = derive.mjs, roads.mjs,
// then this. Task 085b: roads.mjs's rows (logs/board/roads/roads.json) beside them as roads.js, loaded by the Roads view.
import { copyFileSync, mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, "../../.."), OUT = join(ROOT, "logs/board/view");
const DATA = join(ROOT, "logs/board/derived/data.js"), ROADS = join(ROOT, "logs/board/roads/roads.json");
if (!existsSync(DATA)) { console.error("board:view — no logs/board/derived/data.js: run node scripts/board/derive.mjs first"); process.exit(1); }
mkdirSync(OUT, { recursive: true });
for (const f of ["index.html", "app.js"]) copyFileSync(join(HERE, f), join(OUT, f));
copyFileSync(DATA, join(OUT, "data.js"));
// no roads.json (roads.mjs never ran): the page is built all the same, its Roads view says so
if (existsSync(ROADS)) writeFileSync(join(OUT, "roads.js"), `window.ROADS=${readFileSync(ROADS, "utf8")};\n`);
else console.log("board:view — no logs/board/roads/roads.json: the Roads view stays empty (npm run board:roads)");
console.log(`board:view — ${join(OUT, "index.html")}`);
