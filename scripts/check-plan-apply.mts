// S10-23: the applier's candidate and its writer (scripts/season/apply.mts, docs/arch/outlook.md), on made-up files and the World of
// 16:35 UTC on 11-27 (scripts/fixtures/world-2026-11-27-1635.json: First and Fifth, the fighters, at combat 31), no play:
//   1. a file with no `v` refused; 2. nothing to apply (the same stage, no row);
//   3. a line ended by `held` taken out, and still out when the count has fallen; an ended stage taken out;
//   4. the book's stage put where no stage holds its milestone, in its place by level (and past the last stage, at the end);
//   5. the book's older stage replaced, and left when no field differs; 6. a chat's stage in force: "chat over book", nothing put;
//   7. `milestone` null: "no row"; a milestone behind the stage in force: "behind";
//   8. every line and chat's stage byte for byte, the top keys' order kept, the candidate read by the engine's parser with nothing left out;
//   9. the writer: accepted writes and logs; refused writes nothing and logs the gate's line; only what ended: written, no play.
// npm run check -- check-plan-apply
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { setDataReader } from "../src/catalog/load";
import { loadCatalog } from "../src/catalog";
import { DEFAULTS } from "../src/plan/planner/config";
import { parseStages, reached } from "../src/plan/planner/stage";
import type { Character } from "../src/types/api";
import type { World } from "../src/plan/planner/types";
import { candidateOf, commit, type Book, type Candidate } from "./season/apply.mts";
setDataReader(async (name) => JSON.parse(await readFile(`public/data/${name}.json`, "utf8")));
await loadCatalog();

const lx = (JSON.parse(await readFile("scripts/fixtures/world-2026-11-27-1635.json", "utf8")) as { world: World }).world;
const HEROES = lx.characters.map((c) => c.name);
const worldOf = (level?: number, more: Partial<World> = {}): World => ({
  ...lx, current: {}, characters: lx.characters.map((c) => ({ ...c, ...(level != null && c.level === 31 ? { level } : {}) }) as Character),
  config: { ...DEFAULTS, ...lx.config, on: { ...DEFAULTS.on, ...lx.config.on } } as World["config"], ...more,
});
const w0 = worldOf();
const gem = lx.bank.find((b) => b.code === "ruby_stone")!; // 481 in the bank, in no bag, worn by none
const open = lx.achievements.find((a) => !a.completed_at)!.code;
const fallen = worldOf(undefined, { bank: lx.bank.map((b) => (b === gem ? { ...b, quantity: gem.quantity - 1 } : b)) });

// the made-up file: its elements as written, so "byte for byte" is checked against these strings
const LINE1 = `{ "name": "rubies", "from": "chat 12-31: hold the rubies", "until": { "held": { "ruby_stone": ${gem.quantity} } }, "pieces": ["copper_ring"] }`;
const LINE2 = `{
      "from": "chat 12-31: the cook",
      "until": { "level": 45, "skill": "cooking" },
      "noCookAhead": ["cooked_gudgeon"]
    }`;
const S30 = `{ "name": "to 30", "from": "book 2026-11-25/0000Z", "until": { "level": 30 }, "crafts": { "weaponcrafting": 25 } }`;
const S35 = `{
      "name": "to 35",
      "from": "book 2026-11-26/0000Z",
      "until": { "level": 35 },
      "crafts": { "weaponcrafting": 30 },
      "pieces": ["steel_boots"],
      "achievements": ["novice"],
      "train": {}
    }`;
const S45 = `{ "name": "to 45", "from": "chat 12-31: hold to 45", "until": { "level": 45 }, "crafts": { "gearcrafting": 35 } }`;
const fileOf = (stages: string[], lines = [LINE1, LINE2], v = `"v": 2,\n  `): string =>
  `{\n  ${v}"about": "made up",\n  "budget": { "reserve": 5000 },\n  "lines": [\n    ${lines.join(",\n    ")}\n  ],\n  "stages": [${stages.length ? `\n    ${stages.join(",\n    ")}\n  ` : ""}]\n}\n`;
const FILE = fileOf([S30, S35, S45]);
const bookOf = (N: number | null, fields: Record<string, unknown> = { crafts: { weaponcrafting: 30 }, pieces: ["steel_boots"], achievements: ["novice"], train: {} }): Book =>
  ({ built: "2026-11-27/1400Z", milestone: N == null ? null : String(N), ...(N == null ? {} : { stage: { name: `book: fighters to ${N}`, fighters: N, gathering: {}, ...fields } }) });
const names = (c: Candidate): string => (JSON.parse(c.text!) as { stages: { name: string }[] }).stages.map((s) => s.name).join(" | ");
const j = (x: unknown): string => JSON.stringify(x);

const cases: [string, boolean, string][] = [];
const built = async (name: string, f: () => [boolean, string] | Promise<[boolean, string]>): Promise<void> => {
  try { const [ok, d] = await f(); cases.push([name, ok, d]); } catch (e) { cases.push([name, false, `not built: ${(e as Error).stack?.slice(0, 400)}`]); }
};

await built("1. a file with no v refused", () => {
  const c = candidateOf(fileOf([S35], [], ""), bookOf(35), w0), d = candidateOf(fileOf([S35], [], `"v": 3,\n  `), bookOf(35), w0);
  return [!!c.refused?.startsWith(`no "v": 2`) && !c.text && !!d.refused?.includes("v 3"), `${c.refused} · ${d.refused}`];
});

await built("2. nothing to apply: the same stage in force; no row", () => {
  const f = fileOf([S35, S45]), same = candidateOf(f, bookOf(35), fallen), none = candidateOf(f, bookOf(null), fallen);
  return [same.text == null && same.left === "the same: to 35" && !same.taken.length && none.text == null && none.left === "no row", `${j(same)} · ${j(none)}`];
});

await built("3. a held line taken out, still out when the count has fallen; an ended stage taken out", () => {
  const f = fileOf([S30, S35, S45]), c = candidateOf(f, bookOf(null), w0);
  const again = candidateOf(c.text!, bookOf(null), fallen), kept = candidateOf(f, bookOf(null), fallen);
  const lines = (t: string): string => (JSON.parse(t) as { lines: { from: string }[] }).lines.map((l) => l.from).join(" | ");
  const ok = reached({ held: { ruby_stone: gem.quantity } }, w0) && !reached({ held: { ruby_stone: gem.quantity } }, fallen)
    && j(c.taken) === j(["to 30 (every fighter at 30: First 31, Fifth 31)", `rubies (held: Ruby Stone ${gem.quantity} of ${gem.quantity})`])
    && lines(c.text!) === "chat 12-31: the cook" && names(c) === "to 35 | to 45" && c.left === "no row"
    && again.text == null && !again.taken.length && kept.taken.length === 1 && lines(kept.text!) === "chat 12-31: hold the rubies | chat 12-31: the cook";
  return [ok, `${j(c.taken)} · lines ${lines(c.text!)} · fallen, the candidate: ${again.text == null ? "nothing to apply" : "changed"}; the file: ${j(kept.taken)}`];
});

await built("4. the book's stage put where no stage holds its milestone, by level; past the last stage, at the end", () => {
  const c = candidateOf(FILE, bookOf(40), w0), past = candidateOf(fileOf([S30]), bookOf(35), w0);
  const put = (JSON.parse(c.text!) as { stages: Record<string, unknown>[] }).stages[1];
  const ok = c.put === "to 40 before to 45" && names(c) === "to 35 | to 40 | to 45" && j(put) === j({ name: "to 40", from: "book 2026-11-27/1400Z", until: { level: 40 },
    crafts: { weaponcrafting: 30 }, gathering: {}, pieces: ["steel_boots"], achievements: ["novice"], train: {} }) && past.put === "to 35" && names(past) === "to 35";
  return [ok, `${c.put}: ${names(c)} · ${j(put)} · past the last: ${past.put}: ${names(past)}`];
});

await built("5. the book's older stage replaced; left when no field differs", () => {
  const c = candidateOf(FILE, bookOf(35, { crafts: { weaponcrafting: 32 }, pieces: ["steel_boots", "iron_ring"], achievements: ["novice"], train: {} }), w0);
  const st = (JSON.parse(c.text!) as { stages: Record<string, unknown>[] }).stages[0];
  const same = candidateOf(FILE, bookOf(35, { train: {}, achievements: ["novice"], pieces: ["steel_boots"], crafts: { weaponcrafting: 30 } }), w0);
  const ok = c.replaced === "to 35" && st.from === "book 2026-11-27/1400Z" && j(st.crafts) === j({ weaponcrafting: 32 }) && names(c) === "to 35 | to 45"
    && same.left === "the same: to 35" && !same.replaced && !same.put && same.taken.length === 2;
  return [ok, `${c.replaced}: ${j(st)} · ${same.left}`];
});

await built("6. a chat's stage in force: chat over book, nothing put", () => {
  const w = worldOf(36), c = candidateOf(FILE, bookOf(45), w), d = candidateOf(fileOf([S30, S35, S45.replace("to 45", "hold").replace('"level": 45', `"done": "${open}"`)]), bookOf(40), worldOf(36));
  const ok = c.left === "chat over book: to 45" && !c.put && !c.replaced && c.taken.length === 3 && names(c) === "to 45" && d.left === "chat over book: hold";
  return [ok, `${c.left} (taken ${c.taken.length}: ${names(c)}) · a done until: ${d.left}`];
});

await built("7. milestone null: no row; a milestone behind: behind", () => {
  const a = candidateOf(FILE, bookOf(null), w0), b = candidateOf(FILE, bookOf(30), w0);
  return [a.left === "no row" && !a.put && b.left === "behind: the book's 30 under to 35" && !b.put && !b.replaced, `${a.left} · ${b.left}`];
});

await built("8. every line and chat's stage byte for byte, the keys' order kept, the candidate parsed with nothing left out", () => {
  const out = [candidateOf(FILE, bookOf(40), fallen), candidateOf(FILE, bookOf(35, { crafts: { weaponcrafting: 32 } }), fallen), candidateOf(FILE, bookOf(null), w0)];
  const kept = [[LINE1, LINE2, S45], [LINE1, LINE2, S45], [LINE2, S45]].map((xs, i) => xs.every((x) => out[i].text!.includes(x)));
  const keys = out.map((c) => Object.keys(JSON.parse(c.text!)).join(",")), parsed = out.map((c) => parseStages(c.text!, HEROES).unknown);
  const ok = kept.every(Boolean) && keys.every((k) => k === "v,about,budget,lines,stages") && parsed.every((u) => !u.length)
    && out[0].text!.startsWith(FILE.slice(0, FILE.indexOf('"stages"'))); // the top and the lines untouched where nothing of them ended
  return [ok, `kept ${j(kept)} · keys ${keys[0]} · left out ${j(parsed)}`];
});

await built("9. the writer: accepted writes and logs; refused writes nothing and logs the line; only what ended, written with no play", async () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "plan-apply-")), file = path.join(dir, "stage.json"), log = path.join(dir, "applied.jsonl");
  const run = async (cand: Candidate, gate: { code: number; print: string } | null, book = bookOf(40)) => {
    writeFileSync(file, FILE);
    let played = 0;
    const r = await commit({ file, snapshot: "made-up.json", book, cand, out: path.join(dir, "out"), write: true, log, gate: async () => { played++; return gate!; } });
    return { ...r, played, now: readFileSync(file, "utf8") };
  };
  const c = candidateOf(FILE, bookOf(40), w0);
  const acc = await run(c, { code: 0, print: "the gate: …\npoints 30·31\naccepted\n" });
  const ref = await run(c, { code: 1, print: "the gate: …\nrefused: First's 40 never for 3.2\n" });
  const only = await run(candidateOf(FILE, bookOf(null), w0), null, bookOf(null));
  const recs = readFileSync(log, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
  const ok = acc.code === 0 && acc.played === 1 && acc.now === c.text && recs[0].verdict === "accepted" && recs[0].written === true && (recs[0].sha256 as string[])[0] !== (recs[0].sha256 as string[])[1]
    && ref.code === 1 && ref.now === FILE && recs[1].verdict === "refused: First's 40 never for 3.2" && recs[1].written === false && j(recs[1].sha256) === j([(recs[1].sha256 as string[])[0], (recs[1].sha256 as string[])[0]])
    && recs[1].put === "to 40 before to 45" && recs[1].built === "2026-11-27/1400Z" && recs[1].milestone === "40"
    && only.code === 0 && only.played === 0 && only.now !== FILE && recs[2].verdict === "only what ended: no play" && recs[2].left === "no row" && (recs[2].taken as string[]).length === 2
    && readFileSync(path.join(dir, "out/gate.txt"), "utf8").includes("refused");
  return [ok, `${recs.map((r) => `${r.verdict} (written ${r.written}, exit ${[acc, ref, only][recs.indexOf(r)].code}, played ${[acc, ref, only][recs.indexOf(r)].played})`).join(" · ")} · ${j(recs[1])}`];
});

let bad = 0;
for (const [name, ok, detail] of cases) { console.log(`${ok ? "ok  " : "FAIL"} ${name}\n     ${detail}`); if (!ok) bad++; }
console.log(bad ? `${bad} of ${cases.length} cases failed` : `OK (${cases.length} cases)`);
process.exit(bad ? 1 : 0);
