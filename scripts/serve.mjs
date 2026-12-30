// Supervisor for the local game service (src/server/main.ts, run under tsx).
// Restarts it whenever it exits — crash, out-of-memory, the one-time browser
// import — with a doubling delay (1s → 5min, reset after 5 healthy minutes):
// every start does one boot sync (5 reads of the ~300/hr budget), so a crash
// loop must not spin. Exit code 3 (port busy) is final; exit code 4 is the service's watchdog
// (src/state/planner.ts WEDGE_EXIT: no hero acted for 20 minutes) — restarted the same way, with its own line.
// Task 126: and when it hangs. The service sends a beat over the IPC channel every 15 s and at each decision's start (main.ts);
// HANG_MS of this supervisor's own ticks with none (FIRST_MS before the first) is a hang: the look (scripts/service/stack.mjs, at
// most 60 s), the whole tree killed, the restart as after an exit, and the next run writes the `hang` record (AMMO_HANG).
//
//   node scripts/serve.mjs          # npm start — serves the built dist/
//   node scripts/serve.mjs --watch  # npm run dev — Vite inside + restart on engine .ts edits

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, watch } from "node:fs";
import { parseEnv } from "node:util";

const dev = process.argv.includes("--watch");
// S10-17: PORT and AMMO_API from the process's environment, else from .env (a home's: scripts/sandbox/README.md), for this supervisor
// and its service; .env's other lines are main.ts's to read at each start (a TOKEN changed there is read by the next one)
try {
  const env = parseEnv(readFileSync(".env", "utf8"));
  for (const k of ["PORT", "AMMO_API"]) if (!process.env[k] && env[k]) process.env[k] = env[k];
} catch {
  /* no .env */
}
mkdirSync(".ammo", { recursive: true });
const args = [
  "--import", "tsx",
  "--experimental-webstorage", "--localstorage-file=.ammo/storage.db",
  "--disable-warning=ExperimentalWarning",
  "src/server/main.ts",
  ...(dev ? ["--dev"] : []),
];
const TICK_MS = 5000;
const HANG_MS = (Number(process.env.AMMO_HANG_SEC) || 180) * 1000; // the longest ordinary block found: a cold first decision, ~45 s
const FIRST_MS = (HANG_MS * 5) / 3; // a start to its first beat: the imports, the catalog
const PORT = process.env.PORT || "5173";
const SANDBOX = !!process.env.AMMO_API && new URL(process.env.AMMO_API).hostname !== "api.artifactsmmo.com";
const LOGS = PORT === "5173" || SANDBOX ? "logs" : `logs/port-${PORT}`; // as main.ts: a spare port's service writes under logs/port-<N>/, a home logs/
const iso = (t) => new Date(t).toISOString();

let child = null;
let timer = null;
let quick = false; // restart requested by a file change, not a crash
let delay = 1000;
let startedAt = 0;
let quiet = 0; // ms of this supervisor's own ticks since the last beat — not the clock's: a computer that slept wakes to no kill
let beat = null; // the last beat: { beat, run, who? } (who: a decision began then)
let hang = null; // a hang's facts, the next run's `hang` record

function schedule(ms) {
  clearTimeout(timer);
  timer = setTimeout(start, ms);
}

function start() {
  startedAt = Date.now();
  quiet = 0;
  beat = null;
  const env = hang ? { ...process.env, AMMO_HANG: JSON.stringify(hang) } : process.env;
  // ipc channel: the server exits when this supervisor dies (no orphan runners), and it carries the beats
  const c = (child = spawn(process.execPath, args, { stdio: ["inherit", "inherit", "inherit", "ipc"], env }));
  c.on("message", (m) => {
    if (m?.beat) (beat = m), (quiet = 0);
  });
  c.on("exit", (code) => {
    if (child === c) child = null;
    if (code === 3) process.exit(3);
    if (quick) {
      quick = false;
      return schedule(0);
    }
    if (Date.now() - startedAt > 5 * 60_000) delay = 1000; // it ran fine for a while — not a crash loop
    if (hang) hang.killed ??= iso(Date.now()); // the hang's line is said: no second one
    else console.error(code === 4 ? "[serve] wedged — restarting" : `[serve] service exited (code ${code}) — restarting in ${delay / 1000}s`);
    schedule(delay);
    delay = Math.min(delay * 2, 5 * 60_000);
  });
  hang = null;
}

setInterval(() => {
  if (!child || hang) return;
  quiet += TICK_MS;
  if (quiet >= (beat ? HANG_MS : FIRST_MS)) void hung(child);
}, TICK_MS);

/** No beat: the look (the stacks, a copy of .ammo), then the whole tree killed; the exit handler restarts it. */
async function hung(c) {
  const stamp = iso(Date.now()).slice(0, 19).replace(/[-:]/g, "");
  const out = `${LOGS}/hang/${stamp}.txt`;
  const limit = beat ? HANG_MS : FIRST_MS;
  console.error(`[serve] hung — no beat for ${limit % 60_000 ? `${limit / 1000} s` : `${limit / 60_000} min`} — restarting`);
  // its own name for the facts: a service that dies by itself during the look (an endless loop out of heap) is restarted by the exit
  // handler, which hands `hang` on and clears it — a write to null here would end this supervisor
  const h = (hang = { beat: beat ? iso(beat.beat) : undefined, hung: beat?.run, ...(beat?.who ? { who: beat.who, since: iso(beat.beat) } : {}) });
  // the look holds the restart 60 s at most, and its failure never stops it
  try {
    mkdirSync(`${LOGS}/hang`, { recursive: true });
    const look = spawn(process.execPath, ["scripts/service/stack.mjs", "--pid", String(c.pid), "--out", out], { stdio: "ignore", windowsHide: true });
    const end = await Promise.race([
      new Promise((r) => look.on("exit", (code) => r(`exit ${code}`)).on("error", (e) => r(e.message))),
      new Promise((r) => setTimeout(r, 60_000, "60 s: stopped")),
    ]);
    if (end === "60 s: stopped") look.kill();
    const text = readFileSync(out, "utf8");
    h.stack = out;
    h.top = /^the loop: (.+)$/m.exec(text)?.[1];
    if (!h.top) h.look = `${end}: ${text.trim().split("\n").pop()}`;
  } catch (e) {
    h.look = `failed: ${e.message}`;
  }
  if (child !== c) return; // gone already: its exit restarted it
  // the whole tree: a hard kill runs none of the service's exit handlers, so the outlook's child would live on
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(c.pid), "/T", "/F"], { stdio: "ignore" });
  else spawnSync("pkill", ["-KILL", "-P", String(c.pid)], { stdio: "ignore" });
  h.killed = iso(Date.now());
  c.kill("SIGKILL");
}

if (dev) {
  let debounce = null;
  // .tsx/.css are the UI — Vite hot-reloads those without touching the runners
  watch("src", { recursive: true }, (_ev, file) => {
    if (!file?.endsWith(".ts")) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      console.error(`[serve] ${file} changed — restarting the service`);
      if (child) {
        quick = true;
        child.kill();
      } else schedule(0);
    }, 300);
  });
}

start();
