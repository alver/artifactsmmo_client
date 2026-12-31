// S10-17 (D): the sandbox home's start, run by start.cmd (a double click, or the scheduled task "ArtifactsMMO sandbox" at logon) in the
// home (scripts/sandbox/README.md), and by update.cmd. S10-21: first the home to rework's top (update.mjs; a refusal is one line and
// the start goes on with what the home holds, a failed npm ci stops it; once HEAD moved, the start again from the new code). It refuses, one line each, an
// address not the sandbox's (the live one), port 5173, an empty token, a stage.json whose "v" is not 2 (none: the opening's,
// docs/season10/opening/stage.json, copied; one there is never written over); waits for the sandbox (a logon's network comes late);
// makes the five when the account has none (account.mjs --create, never a reset); brings the catalog from the sandbox when the home's
// manifest (public/data/manifest.json) names another address, version or season than its GET /. Then start.cmd opens the console.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { update } from "./update.mjs";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
if (!process.argv.includes("--updated")) {
  const u = update();
  console.log(`[sandbox] the update: ${u.line}`);
  if (u.stop) process.exit(1);
  if (u.moved) process.exit(spawnSync(process.execPath, [fileURLToPath(import.meta.url), "--updated"], { stdio: "inherit" }).status ?? 1);
}
try {
  process.loadEnvFile(".env");
} catch {
  /* no .env: the environment's alone */
}
const stop = (line) => (console.log(`[sandbox] ${line}`), process.exit(1));
const { AMMO_API = "", PORT = "", TOKEN = "" } = process.env, SANDBOX = "https://api.sandbox.artifactsmmo.com";
let base = "";
try {
  base = new URL(AMMO_API).origin;
} catch {
  /* not an address */
}
if (base !== SANDBOX) stop(`refused: ${AMMO_API ? `${AMMO_API} is not the sandbox's address` : "AMMO_API is not set: the live address"} — the home has AMMO_API=${SANDBOX} in .env`);
if ((Number(PORT) || 5173) === 5173) stop(`refused: port 5173 (${PORT ? `PORT=${PORT}` : "PORT is not set"}) is the live service's — the home has PORT=5174 in .env`);
if (!TOKEN.trim()) stop("refused: no token — paste the sandbox account's token after TOKEN= in .env");
const OPENING = "docs/season10/opening/stage.json";
if (!existsSync("stage.json")) (copyFileSync(OPENING, "stage.json"), console.log(`[sandbox] stage.json: none here — the opening's copied (${OPENING})`));
let v;
try {
  v = JSON.parse(readFileSync("stage.json", "utf8")).v;
} catch (e) {
  stop(`refused: stage.json does not parse (${e.message}) — mend it, or delete it and the start copies the opening's`);
}
if (v !== 2) stop(`refused: stage.json has ${v == null ? 'no "v"' : `"v": ${JSON.stringify(v)}`} — the home plays a "v": 2 file (scripts/sandbox/README.md); delete it and the start copies the opening's`);
console.log('[sandbox] stage.json: "v": 2, taken');

let root;
for (let i = 1; !root; i++) {
  try {
    root = (await (await fetch(`${base}/`)).json()).data;
    if (!root) throw new Error("no data in its answer");
  } catch (e) {
    if (i === 10) stop(`the sandbox does not answer (${e.message}) — nothing started`);
    console.log(`[sandbox] the sandbox does not answer (${e.message}) — again in 30 s (${i} of 9)`);
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

const node = (args) => spawnSync(process.execPath, args, { stdio: "inherit" }).status;
if (node(["scripts/sandbox/account.mjs", "--create"])) stop("the account's step failed (its line above): nothing started");

const FILE = "public/data/manifest.json";
let m = {};
try {
  m = JSON.parse(readFileSync(FILE, "utf8"));
} catch {
  /* none: fetched */
}
const was = `${m.base_url} ${m.server?.version}, season ${m.server?.season?.number}`, now = `${base} ${root.version}, season ${root.season?.number}`;
if (was === now) console.log(`[sandbox] the catalog: ${now}, as it stands`);
else {
  console.log(`[sandbox] the catalog: ${was} → ${now}: fetched`);
  if (node(["--import", pathToFileURL("scripts/sandbox/to-sandbox.mjs").href, "scripts/fetch-data.mjs"])) stop("the catalog's fetch failed (its line above): nothing started");
  // fetch-data.mjs writes its own (live) address: the manifest names the server it came from
  writeFileSync(FILE, JSON.stringify({ ...JSON.parse(readFileSync(FILE, "utf8")), base_url: base }, null, 2) + "\n");
}
