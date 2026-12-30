// S10-17 (C): the sandbox account of a home (scripts/sandbox/README.md) — run in the home, with its .env's AMMO_API and TOKEN.
//   node scripts/sandbox/account.mjs                  the server, the account, whether it is a member, its characters
//   node scripts/sandbox/account.mjs --create         the five where the account has none, the missing ones of its five (start.mjs)
//   node scripts/sandbox/account.mjs --reset [--yes]  the sandbox's Reset Account: what it erases, then, with --yes, erased
// It plays the sandbox's address alone: the live one (or any other) is refused, whatever it is asked. The paths and bodies, from the sandbox's OpenAPI document (/openapi.json, read
// 12-30): GET / · GET /my/details · GET /my/characters · GET /characters/{name} (404: the name is free) · POST /characters/create
// {name, skin} · POST /sandbox/reset_account (no body).
// The engine keys a hero by its name in the planner's config alone (config.ts DEFAULTS.roles and .on: First … Fifth). The five take
// those names when the server has them free, else one suffix for all; whenever the account's characters are one suffix's five,
// --create writes the home's config (.ammo/storage.db, ammo:v1:planner's config): each suffixed name on with the role of its place,
// the live names off. Characters of other names: a line says the planner plays none of them.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../..", import.meta.url)));
try {
  process.loadEnvFile(".env");
} catch {
  /* no .env: the environment's alone */
}
const flag = (f) => process.argv.includes(f);
const stop = (line) => (console.log(line), process.exit(1));

const API = process.env.AMMO_API ?? "", SANDBOX = "https://api.sandbox.artifactsmmo.com";
let base = "";
try {
  base = new URL(API).origin;
} catch {
  /* not an address */
}
if (base !== SANDBOX) stop(`refused: ${API ? `${API} is not the sandbox's address` : "AMMO_API is not set: the live address"} — this script plays the sandbox alone: AMMO_API=${SANDBOX} in .env`);
if (!process.env.TOKEN?.trim()) stop("refused: no token — paste the sandbox account's token after TOKEN= in .env");
if (flag("--create") && flag("--reset")) stop("refused: --create or --reset, one at a time");

// the home's config is written in the storage the service reads: this script again, with the service's storage flags and tsx (for config.ts)
if (flag("--create") && !process.execArgv.some((a) => a.startsWith("--localstorage-file"))) {
  mkdirSync(".ammo", { recursive: true });
  const r = spawnSync(process.execPath, ["--import", "tsx", "--experimental-webstorage", "--localstorage-file=.ammo/storage.db", "--disable-warning=ExperimentalWarning", ...process.argv.slice(1)], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}

async function call(method, path, body) {
  const r = await fetch(base + path, { method, headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${process.env.TOKEN.trim()}` }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, data: j.data, error: j.error };
}
async function need(method, path, body) {
  const r = await call(method, path, body);
  if (r.error || r.status >= 400) stop(`${method} ${path}: ${r.error?.code ?? r.status} ${r.error?.message ?? "no answer of the game"}`);
  return r.data;
}

const server = await need("GET", "/");
const me = await need("GET", "/my/details");
const chars = await need("GET", "/my/characters");
console.log(`server: ${base} — version ${server.version}, season ${server.season?.number} (${server.season?.name})`);
console.log(`account: ${me.username} — ${me.member ? `a member${me.member_expiration ? ` until ${me.member_expiration}` : ""}` : "not a member (the sandbox is for members)"}`);
console.log(`characters: ${chars.length ? chars.map((c) => `${c.name} (level ${c.level})`).join(", ") : "none"}`);

if (flag("--create")) {
  const FIVE = ["First", "Second", "Third", "Fourth", "Fifth"], SUFFIXES = ["", "_sb", "_sb2", "_sb3"];
  const SKINS = ["men1", "men2", "men3", "women1", "women2"]; // shortcut: the game's default skins, not read from GET /skins — read them if a create answers 550
  const have = new Set(chars.map((c) => c.name));
  // the account's characters are one suffix's five (all or some): that suffix; none: the first suffix the server has all five free of
  let suffix = chars.length ? SUFFIXES.find((s) => chars.every((c) => FIVE.some((n) => c.name === n + s))) : undefined;
  if (chars.length && suffix === undefined) stop(`create: the account's characters are not the five (First … Fifth, or one suffix's) — none made, and the planner plays none of them: it plays the names its config holds`);
  for (const s of chars.length ? [] : SUFFIXES) {
    const taken = [];
    for (const n of FIVE) if ((await call("GET", `/characters/${n}${s}`)).status !== 404) taken.push(n + s);
    if (!taken.length) {
      suffix = s;
      break;
    }
    console.log(`create: ${taken.join(", ")} taken on this server`);
  }
  if (suffix === undefined) stop("create: no suffix with the five free — none made");
  for (const [i, n] of FIVE.entries()) {
    if (have.has(n + suffix)) continue;
    await need("POST", "/characters/create", { name: n + suffix, skin: SKINS[i] });
    console.log(`create: ${n + suffix} (${SKINS[i]})`);
  }
  if (have.size === 5) console.log("create: the account has the five — none made");
  if (suffix) {
    const { DEFAULTS } = await import("../../src/plan/planner/config.ts");
    const KEY = "ammo:v1:planner", st = JSON.parse(localStorage.getItem(KEY) || "{}");
    st.config = {
      ...st.config,
      on: Object.fromEntries(FIVE.flatMap((n) => [[n, false], [n + suffix, true]])),
      roles: Object.fromEntries(FIVE.map((n) => [n + suffix, DEFAULTS.roles[n]])),
    };
    localStorage.setItem(KEY, JSON.stringify(st));
    console.log(`create: the home's config plays ${FIVE.map((n) => n + suffix).join(", ")}, each with its place's role`);
  }
}

if (flag("--reset")) {
  console.log(`reset: Reset Account erases, on ${base}, the account ${me.username}'s characters (${chars.length ? chars.map((c) => c.name).join(", ") : "none"}), its bank items, pending items, logs, achievements and progress`);
  if (!flag("--yes")) stop("reset: nothing erased — run it again with --yes to erase it");
  await need("POST", "/sandbox/reset_account");
  console.log("reset: done. The home's .ammo\\ still holds the old characters' state: delete it before the next start (scripts/sandbox/README.md)");
}
